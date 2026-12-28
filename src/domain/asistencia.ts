import type { Alumno, Curso, EstadoAsistencia, ListaAsistencia, Materia, Profesor, Usuario } from '../data/types'
import { normalizar } from './textos'

export function alumnosDeCurso(cursoId: string, usuarios: Usuario[]): Alumno[] {
  return usuarios
    .filter((u): u is Alumno => u.rol === 'alumno' && u.cursoId === cursoId)
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
}

// Regla clave: los alumnos de una materia son los de su curso.
// No hay inscripción aparte, así que un alumno nuevo aparece solo en todas las listas.
export function alumnosDeMateria(materia: Materia, usuarios: Usuario[]): Alumno[] {
  return alumnosDeCurso(materia.cursoId, usuarios)
}

export function materiasDeProfesor(profesor: Profesor, materias: Materia[]): Materia[] {
  return materias.filter((m) => profesor.materiaIds.includes(m.id))
}

export function materiasDeAlumno(alumno: Alumno, materias: Materia[]): Materia[] {
  return materias.filter((m) => m.cursoId === alumno.cursoId)
}

export function profesoresDeMateria(materiaId: string, usuarios: Usuario[]): Profesor[] {
  return usuarios.filter((u): u is Profesor => u.rol === 'profesor' && u.materiaIds.includes(materiaId))
}

// El nombre solo, salvo que otra materia se llame igual: ahí se aclara el curso.
export function nombreDeMateria(materia: Materia, materias: Materia[], cursos: Curso[]): string {
  const repetida = materias.some((m) => m.id !== materia.id && normalizar(m.nombre) === normalizar(materia.nombre))
  const curso = cursos.find((c) => c.id === materia.cursoId)
  return repetida && curso ? `${materia.nombre} · ${curso.nombre}` : materia.nombre
}

export type TotalesLista =Record<EstadoAsistencia, number>

export function contarEstados(estados: EstadoAsistencia[]): TotalesLista {
  const totales: TotalesLista = { presente: 0, ausente: 0, tarde: 0 }
  for (const estado of estados) totales[estado]++
  return totales
}

export function totalesDeLista(lista: ListaAsistencia): TotalesLista {
  return contarEstados(Object.values(lista.registros))
}

// Cuánto de una falta vale una llegada tarde. Cambiarlo acá alcanza para pantallas, texto y CSV.
export const VALOR_FALTA_TARDE = 0.5

export interface ResumenFaltas {
  clases: number
  totales: TotalesLista
  faltas: number
  porcentaje: number | null // null: sin clases, que no es lo mismo que 0 %.
}

export function resumirFaltas(estados: EstadoAsistencia[]): ResumenFaltas {
  const totales = contarEstados(estados)
  const clases = estados.length
  const faltas = totales.ausente + totales.tarde * VALOR_FALTA_TARDE
  return { clases, totales, faltas, porcentaje: clases > 0 ? (faltas / clases) * 100 : null }
}

export function formatearNumero(valor: number, decimales = 1): string {
  return valor.toLocaleString('es-UY', { maximumFractionDigits: decimales, useGrouping: false })
}

export const SIN_CLASES = 'Sin clases registradas'

export function formatearPorcentaje(porcentaje: number | null): string {
  return porcentaje === null ? SIN_CLASES : `${formatearNumero(porcentaje)} %`
}

export function reglaDeTardes(valor = VALOR_FALTA_TARDE): string {
  if (valor === 0) return 'Las llegadas tarde no cuentan como falta'
  if (valor === 0.5) return 'Cada llegada tarde cuenta como media falta'
  if (valor === 1) return 'Cada llegada tarde cuenta como una falta'
  return `Cada llegada tarde cuenta como ${formatearNumero(valor, 2)} de falta`
}

export interface ClaseDeAlumno {
  fecha: string
  estado: EstadoAsistencia
}

// Solo lo que el alumno puede ver: sin autor de la lista ni registros de otros alumnos.
export interface MateriaDeAlumno {
  id: string
  nombre: string
  clases: ClaseDeAlumno[] // De la más reciente a la más antigua.
  resumen: ResumenFaltas
}

export interface AsistenciaDeAlumno {
  actuales: MateriaDeAlumno[]
  anteriores: MateriaDeAlumno[] // Ya no son de su curso, pero tiene registros en ellas.
}

function clasesDeAlumno(alumnoId: string, materiaId: string, listas: ListaAsistencia[]): ClaseDeAlumno[] {
  return listas
    .filter((l) => l.materiaId === materiaId && l.registros[alumnoId])
    .map((l) => ({ fecha: l.fecha, estado: l.registros[alumnoId] }))
    .sort((a, b) => b.fecha.localeCompare(a.fecha))
}

export function asistenciaDeAlumno(
  alumno: Alumno,
  materias: Materia[],
  cursos: Curso[],
  listas: ListaAsistencia[],
): AsistenciaDeAlumno {
  const delCurso = materiasDeAlumno(alumno, materias)
  const anteriores = materias.filter((m) => !delCurso.includes(m) && clasesDeAlumno(alumno.id, m.id, listas).length > 0)
  // El curso solo se aclara si el alumno ve dos materias con el mismo nombre.
  const propias = [...delCurso, ...anteriores]
  const armar = (materia: Materia): MateriaDeAlumno => {
    const clases = clasesDeAlumno(alumno.id, materia.id, listas)
    return {
      id: materia.id,
      nombre: nombreDeMateria(materia, propias, cursos),
      clases,
      resumen: resumirFaltas(clases.map((c) => c.estado)),
    }
  }
  return { actuales: delCurso.map(armar), anteriores: anteriores.map(armar) }
}

// A partir de qué porcentaje de faltas se avisa. Cambiarlo acá alcanza para todas las pantallas.
export const LIMITE_FALTAS = 30

export function superaLimiteDeFaltas(resumen: ResumenFaltas): boolean {
  return resumen.porcentaje !== null && resumen.porcentaje > LIMITE_FALTAS
}

export interface ResumenDeAlumno {
  alumno: Alumno
  resumen: ResumenFaltas
}

// Todas las clases de cada alumno, en todas sus materias. Primero quienes más faltan;
// al final, quienes no tienen clases.
export function resumenPorAlumno(usuarios: Usuario[], listas: ListaAsistencia[]): ResumenDeAlumno[] {
  return usuarios
    .filter((u): u is Alumno => u.rol === 'alumno')
    .map((alumno) => ({
      alumno,
      resumen: resumirFaltas(listas.flatMap((l) => l.registros[alumno.id] ?? [])),
    }))
    .sort(
      (a, b) =>
        (b.resumen.porcentaje ?? -1) - (a.resumen.porcentaje ?? -1) ||
        a.alumno.nombre.localeCompare(b.alumno.nombre, 'es'),
    )
}

export interface FilaLista {
  alumno: Alumno
  estado: EstadoAsistencia | null // null: sin dato, por ejemplo si se sumó después.
}

// Quienes tienen registro, aunque hoy estén en otro curso, más los alumnos actuales del curso.
// Si la materia cambió de curso, los del curso nuevo no suman filas a las listas viejas.
export function filasDeLista(lista: ListaAsistencia, materia: Materia, usuarios: Usuario[]): FilaLista[] {
  const sumaActuales = lista.cursoId === materia.cursoId
  return usuarios
    .filter((u): u is Alumno => u.rol === 'alumno' && (u.id in lista.registros || (sumaActuales && u.cursoId === lista.cursoId)))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
    .map((alumno) => ({ alumno, estado: lista.registros[alumno.id] ?? null }))
}

// Una materia pedida por URL solo vale si es del profesor. Sin pedido, sigue la última que usó;
// con una sola materia, ya queda elegida.
export function elegirMateria(
  pedida: string | null,
  propias: Materia[],
  reciente: string | null = null,
): { materia: Materia | null; ajena: boolean } {
  const encontrada = propias.find((m) => m.id === pedida)
  if (encontrada) return { materia: encontrada, ajena: false }
  const recordada = pedida === null ? propias.find((m) => m.id === reciente) : undefined
  return { materia: recordada ?? (propias.length === 1 ? propias[0] : null), ajena: pedida !== null }
}

export function filasParaPasarLista(lista: ListaAsistencia | null, materia: Materia, usuarios: Usuario[]): FilaLista[] {
  if (lista) return filasDeLista(lista, materia, usuarios)
  return alumnosDeMateria(materia, usuarios).map((alumno) => ({ alumno, estado: null }))
}

export type Marcas = ListaAsistencia['registros']

// Corregir conserva curso, autor y los registros de quienes hoy no están en la pantalla.
export function listaParaGuardar(
  existente: ListaAsistencia | null,
  materia: Materia,
  fecha: string,
  profesorNombre: string,
  marcas: Marcas,
): ListaAsistencia {
  if (existente) return { ...existente, registros: { ...existente.registros, ...marcas } }
  return { materiaId: materia.id, fecha, cursoId: materia.cursoId, profesorNombre, registros: marcas }
}

export function hayCambiosEnMarcas(existente: ListaAsistencia | null, marcas: Marcas): boolean {
  const originales = existente?.registros ?? {}
  return Object.entries(marcas).some(([id, estado]) => originales[id] !== estado)
}
