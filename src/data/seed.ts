import { profesoresDeMateria } from '../domain/asistencia'
import { fechaLocal } from '../domain/fechas'
import { CURSOS_DEL_INSTITUTO, MATERIAS_DEL_INSTITUTO, OTROS_MODULOS_ADMINISTRACION } from './cursosInstituto'
import { periodoDe, periodosEntre } from '../domain/cuotas'
import type { Alumno, CuotaPaga, DatosDemo, EstadoAsistencia, ListaAsistencia, Materia, Usuario } from './types'

const CURSO_ID = 'curso-adm-2026'

// Las únicas con profesor y listas de ejemplo.
const MATERIAS: Materia[] = [
  { id: 'mat-contabilidad', nombre: 'Contabilidad', cursoId: CURSO_ID },
  { id: 'mat-marketing', nombre: 'Marketing', cursoId: CURSO_ID },
  { id: 'mat-economia', nombre: 'Conceptos Económicos', cursoId: CURSO_ID },
]

// Día de la semana en que se dicta cada materia (0 = domingo).
const DIAS_DE_CLASE: Record<string, number[]> = {
  'mat-contabilidad': [1, 3],
  'mat-marketing': [4],
  'mat-economia': [2],
}

// Todos los nombres son ficticios. El segundo valor es la probabilidad de falta (%).
const ALUMNOS: [string, number][] = [
  ['Sofía Acosta', 18],
  ['Tomás Benítez', 5],
  ['Valentina Castro', 22],
  ['Lucas Díaz', 8],
  ['Camila Giménez', 32],
  ['Mateo Herrera', 10],
  ['Julieta Molina', 3],
  ['Nicolás Paz', 15],
]

const SEMANAS_DE_HISTORIAL = 3

// Mismo resultado para la misma combinación: la demo siempre se reinicia igual.
function numeroEstable(texto: string): number {
  let h = 2166136261
  for (const letra of texto) h = Math.imul(h ^ letra.charCodeAt(0), 16777619)
  h = Math.imul(h ^ (h >>> 13), 1540483477)
  return ((h ^ (h >>> 15)) >>> 0) % 100
}

function estadoDeEjemplo(clave: string, probabilidadFalta: number): EstadoAsistencia {
  const n = numeroEstable(clave)
  if (n < probabilidadFalta) return 'ausente'
  if (n < probabilidadFalta + 10) return 'tarde'
  return 'presente'
}

// Feriados de Uruguay en fechas cercanas: la demo no muestra clases en esos días.
const FERIADOS = ['2026-10-12', '2026-11-02', '2026-12-25', '2027-01-01']
const MAXIMO_AUSENTES_POR_LISTA = 2

function crearListas(alumnos: Alumno[], usuarios: Usuario[], hoy: Date): ListaAsistencia[] {
  const listas: ListaAsistencia[] = []
  for (let atras = SEMANAS_DE_HISTORIAL * 7; atras >= 1; atras--) {
    const dia = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() - atras)
    const fecha = fechaLocal(dia)
    if (FERIADOS.includes(fecha)) continue
    for (const materia of MATERIAS) {
      if (!DIAS_DE_CLASE[materia.id].includes(dia.getDay())) continue
      const registros: ListaAsistencia['registros'] = {}
      let ausentes = 0
      alumnos.forEach((alumno, i) => {
        const estado = estadoDeEjemplo(`${alumno.id}|${materia.id}|${fecha}`, ALUMNOS[i][1])
        if (estado === 'ausente') ausentes++
        registros[alumno.id] = estado === 'ausente' && ausentes > MAXIMO_AUSENTES_POR_LISTA ? 'presente' : estado
      })
      const profesorNombre = profesoresDeMateria(materia.id, usuarios)[0]?.nombre ?? null
      listas.push({ materiaId: materia.id, fecha, cursoId: materia.cursoId, profesorNombre, registros })
    }
  }
  return listas
}

const INICIO_DE_CUOTAS = '2026-03'
// Cuántas cuotas recientes debe cada alumno, por posición en ALUMNOS. Los demás están al día.
const CUOTAS_DEBIDAS: Record<number, number> = { 0: 1, 4: 2, 7: 1 }

function crearCuotasPagas(alumnos: Alumno[], hoy: Date): CuotaPaga[] {
  const periodos = periodosEntre(INICIO_DE_CUOTAS, periodoDe(hoy))
  return alumnos.flatMap((alumno, i) =>
    periodos.slice(0, periodos.length - (CUOTAS_DEBIDAS[i] ?? 0)).map((periodo) => ({ alumnoId: alumno.id, periodo })),
  )
}

export function crearDatosDeEjemplo(hoy = new Date()): DatosDemo {
  const alumnos: Alumno[] = ALUMNOS.map(([nombre], i) => ({
    id: `alumno-${i + 1}`,
    nombre,
    usuario: `alumno${i + 1}`,
    contrasena: '1234',
    rol: 'alumno',
    cursoId: CURSO_ID,
    cuotasDesde: INICIO_DE_CUOTAS,
  }))

  const usuarios: Usuario[] = [
    { id: 'admin-1', nombre: 'Administración', usuario: 'admin', contrasena: 'admin123', rol: 'admin' },
    {
      id: 'profe-1',
      nombre: 'Laura Fernández',
      usuario: 'profe1',
      contrasena: '1234',
      rol: 'profesor',
      materiaIds: ['mat-contabilidad', 'mat-economia'],
    },
    {
      id: 'profe-2',
      nombre: 'Martín Rossi',
      usuario: 'profe2',
      contrasena: '1234',
      rol: 'profesor',
      materiaIds: ['mat-marketing'],
    },
    ...alumnos,
  ]

  return {
    usuarios,
    cursos: [{ id: CURSO_ID, nombre: 'Administración de Empresas 2026' }, ...CURSOS_DEL_INSTITUTO],
    materias: [
      ...MATERIAS,
      ...OTROS_MODULOS_ADMINISTRACION.map((nombre, i) => ({ id: `mat-administracion-${i + 1}`, nombre, cursoId: CURSO_ID })),
      ...MATERIAS_DEL_INSTITUTO,
    ],
    listas: crearListas(alumnos, usuarios, hoy),
    cuotasPagas: crearCuotasPagas(alumnos, hoy),
  }
}

// Lo que muestra la pantalla de login.
export const USUARIOS_DE_PRUEBA = [
  { rol: 'Administrador', detalle: 'Todo el instituto', usuario: 'admin', contrasena: 'admin123' },
  { rol: 'Profesor', detalle: 'Contabilidad y Conceptos Económicos', usuario: 'profe1', contrasena: '1234' },
  { rol: 'Profesor', detalle: 'Marketing', usuario: 'profe2', contrasena: '1234' },
  { rol: 'Alumno', detalle: 'Sofía Acosta', usuario: 'alumno1', contrasena: '1234' },
]
