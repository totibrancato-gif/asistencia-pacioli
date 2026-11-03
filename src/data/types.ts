export type Rol = 'admin' | 'profesor' | 'alumno'

interface UsuarioBase {
  id: string
  nombre: string
  usuario: string
  contrasena: string
}

export interface Admin extends UsuarioBase {
  rol: 'admin'
}

export interface Profesor extends UsuarioBase {
  rol: 'profesor'
  materiaIds: string[]
}

export interface Alumno extends UsuarioBase {
  rol: 'alumno'
  cursoId: string
  cuotasDesde: string // AAAA-MM: primer mes en que le corresponde pagar.
}

export type Usuario = Admin | Profesor | Alumno

// Datos para crear o editar: sin id, el repositorio lo genera.
export type UsuarioInput =
  | (Omit<Profesor, 'id'> & { id?: string })
  | (Omit<Alumno, 'id' | 'cuotasDesde'> & { id?: string; cuotasDesde?: string })

export interface Curso {
  id: string
  nombre: string
}

export interface Materia {
  id: string
  nombre: string
  cursoId: string
}

export type EstadoAsistencia = 'presente' | 'ausente' | 'tarde'

// Una lista por materia y fecha. Los alumnos no se guardan en la materia:
// salen de su curso (ver domain/asistencia.ts).
export interface ListaAsistencia {
  materiaId: string
  fecha: string // AAAA-MM-DD
  // Quién la pasó y en qué curso: no cambian aunque después se reasigne o se mueva la materia.
  cursoId: string
  profesorNombre: string | null
  registros: Record<string, EstadoAsistencia>
}

// Solo se guardan las pagas: un mes sin registro es un mes que se debe.
export interface CuotaPaga {
  alumnoId: string
  periodo: string // AAAA-MM
}

export interface DatosDemo {
  usuarios: Usuario[]
  cursos: Curso[]
  materias: Materia[]
  listas: ListaAsistencia[]
  cuotasPagas: CuotaPaga[]
}
