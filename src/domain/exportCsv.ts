import type { Alumno, Curso, ListaAsistencia, Materia, EstadoAsistencia } from '../data/types'
import { formatearNumero, nombreDeMateria, resumirFaltas, VALOR_FALTA_TARDE } from './asistencia'
import { fechaLocal, formatearFechaNumerica } from './fechas'
import { normalizar } from './textos'

// Excel en español: separa con punto y coma y necesita el BOM para leer bien los acentos.
const BOM = '﻿'
const SEPARADOR = ';'
const SALTO = '\r\n'

const TEXTO_ESTADO: Record<EstadoAsistencia, string> = {
  presente: 'Presente',
  ausente: 'Ausente',
  tarde: 'Tarde',
}

function escapar(valor: string): string {
  return /[;"\r\n]/.test(valor) ? `"${valor.replace(/"/g, '""')}"` : valor
}

// Sin el apóstrofo, Excel ejecutaría como fórmula un nombre como =HIPERVINCULO(...).
function celdaDeTexto(valor: string): string {
  return escapar(/^[=+\-@\t\r]/.test(valor) ? `'${valor}` : valor)
}

export function generarCsv(materia: Materia, listas: ListaAsistencia[], alumnos: Alumno[]): string {
  const propias = listas.filter((l) => l.materiaId === materia.id).sort((a, b) => a.fecha.localeCompare(b.fecha))
  const incluidos = alumnos
    .filter((a) => a.cursoId === materia.cursoId || propias.some((l) => l.registros[a.id]))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))

  const encabezado = [
    'Alumno',
    ...propias.map((l) => formatearFechaNumerica(l.fecha)),
    'Presentes',
    'Ausentes',
    'Tardes',
    `Faltas (tarde = ${formatearNumero(VALOR_FALTA_TARDE, 2)})`,
    '% de faltas',
  ].map(escapar)

  const filas = incluidos.map((alumno) => {
    const estados = propias.map((l) => l.registros[alumno.id] ?? null)
    const { totales, faltas, porcentaje } = resumirFaltas(estados.filter((e) => e !== null))
    return [
      celdaDeTexto(alumno.nombre),
      ...estados.map((e) => (e ? TEXTO_ESTADO[e] : 'Sin dato')),
      String(totales.presente),
      String(totales.ausente),
      String(totales.tarde),
      formatearNumero(faltas, 2),
      porcentaje === null ? 'Sin dato' : formatearNumero(porcentaje),
    ]
  })

  return BOM + [encabezado, ...filas].map((fila) => fila.join(SEPARADOR) + SALTO).join('')
}

// nombreDeMateria ya suma el curso si hay otra materia con el mismo nombre.
export function nombreDeArchivoCsv(materia: Materia, materias: Materia[], cursos: Curso[], hoy = fechaLocal(new Date())): string {
  const nombre = normalizar(nombreDeMateria(materia, materias, cursos))
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return `asistencia-${nombre || 'materia'}-${hoy}.csv`
}
