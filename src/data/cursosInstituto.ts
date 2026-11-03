import type { Curso, Materia } from './types'

// Oferta publicada en lucapacioli.edu.uy. El sitio no detalla módulos de los cursos
// con una sola materia: esa materia lleva el nombre del curso.
const OFERTA: { id: string; nombre: string; modulos: string[] }[] = [
  {
    id: 'gestoria',
    nombre: 'Gestoría Comercial',
    modulos: [
      'Contabilidad General',
      'Documentación Comercial',
      'Memory Conty',
      'Memory Fígaro',
      'Cultura y Legislación Laboral (Construcción)',
      'Memory Worky',
      'Informática 1',
      'Informática 2',
      'Gestoría',
      'Impuestos',
      'Taller Integrador',
    ],
  },
  {
    id: 'asistente-contable',
    nombre: 'Asistente Contable Calificado',
    modulos: [
      'Contabilidad General',
      'Documentación Comercial',
      'Memory Conty',
      'Memory Fígaro',
      'Cultura y Legislación Laboral (Construcción)',
      'Memory Worky',
      'Informática 1',
      'Informática 2',
      'Impuestos',
      'Contabilidad Superior',
      'Contabilidad Hotelera',
      'Contabilidad Bancaria',
      'Cálculo Financiero',
      'Taller Integrador',
    ],
  },
  {
    id: 'gestion-personal',
    nombre: 'Administración y Gestión del Personal',
    modulos: [
      'Gestión Estratégica y Operativa del Personal',
      'Cultura y Legislación Laboral (Industria y Comercio)',
      'Cultura y Legislación Laboral (Construcción)',
      'Cultura y Legislación Laboral (Rural)',
      'Memory Worky',
      'Excel Aplicado a la Gestión de Personal',
      'AFAP',
      'Curriculum y Entrevista Laboral',
    ],
  },
  {
    id: 'educador-preescolar',
    nombre: 'Educador/a Preescolar',
    modulos: [
      'Ciencias de la Educación',
      'Planificación',
      'Psicología',
      'Psicomotricidad',
      'Animación Infantil',
      'Expresión Artística y Plástica',
      'Teatro',
      'Práctica Educativa',
      'Inclusión Educativa',
    ],
  },
  {
    id: 'reparacion-pc',
    nombre: 'Reparación y Mantenimiento de PC y Notebook',
    modulos: ['Reparación y Mantenimiento de PC y Notebook'],
  },
  { id: 'reparacion-celulares', nombre: 'Reparación de Celulares', modulos: ['Reparación de Celulares'] },
  {
    id: 'ventas',
    nombre: 'Ventas y Atención al Cliente',
    modulos: ['Comunicaciones', 'Atención al Cliente', 'Marketing y Ventas'],
  },
  { id: 'community-manager', nombre: 'Community Manager', modulos: ['Marketing Digital', 'Gestión de Redes'] },
  {
    id: 'excel',
    nombre: 'Excel Aplicado a la Gestión Empresarial',
    modulos: ['Excel Aplicado a la Gestión Empresarial'],
  },
  { id: 'inclusion', nombre: 'Inclusión Educativa', modulos: ['Inclusión Educativa'] },
  {
    id: 'auxiliar',
    nombre: 'Auxiliar Administrativo Contable',
    modulos: [
      'Contabilidad General',
      'Documentación Comercial',
      'Memory Conty',
      'Cultura y Legislación Laboral (Industria y Comercio)',
      'Informática',
    ],
  },
  {
    id: 'liquidacion-sueldos',
    nombre: 'Técnico en Liquidación de Sueldos',
    modulos: ['Cultura y Legislación Laboral', 'Memory Worky'],
  },
]

// Módulos de Administración de Empresas que no tienen listas de ejemplo.
export const OTROS_MODULOS_ADMINISTRACION = [
  'Taller Integrador',
  'Documentación Comercial',
  'Práctica de Documentación (Memory Fígaro)',
  'Práctica de Contabilidad (Memory Conty)',
  'Cultura y Legislación Laboral (Liquidación de Haberes)',
  'Informática 1',
  'Informática 2',
  'Gestión de Redes',
  'Derecho Comercial',
  'Introducción al Marketing Digital',
]

export const CURSOS_DEL_INSTITUTO: Curso[] = OFERTA.map(({ id, nombre }) => ({ id: `curso-${id}`, nombre }))

export const MATERIAS_DEL_INSTITUTO: Materia[] = OFERTA.flatMap(({ id, modulos }) =>
  modulos.map((nombre, i) => ({ id: `mat-${id}-${i + 1}`, nombre, cursoId: `curso-${id}` })),
)
