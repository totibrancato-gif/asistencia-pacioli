import type {
  Alumno,
  CuotaPaga,
  Curso,
  ListaAsistencia,
  Materia,
  Usuario,
  UsuarioInput,
} from './types'

// Todo lo que las pantallas le pueden pedir a los datos.
// Es asíncrono a propósito: una versión con servidor implementa esta misma interfaz.
export interface Repository {
  iniciarSesion(usuario: string, contrasena: string): Promise<Usuario | null>
  usuarioActual(): Promise<Usuario | null>
  cerrarSesion(): Promise<void>

  listarUsuarios(): Promise<Usuario[]>
  guardarUsuario(datos: UsuarioInput): Promise<Usuario>
  eliminarUsuario(id: string): Promise<void>

  listarCursos(): Promise<Curso[]>
  guardarCurso(datos: Omit<Curso, 'id'> & { id?: string }): Promise<Curso>

  listarMaterias(): Promise<Materia[]>
  guardarMateria(datos: Omit<Materia, 'id'> & { id?: string }): Promise<Materia>
  listarAlumnosDeMateria(materiaId: string): Promise<Alumno[]>

  listarListas(materiaId?: string): Promise<ListaAsistencia[]>
  obtenerLista(materiaId: string, fecha: string): Promise<ListaAsistencia | null>
  guardarLista(lista: ListaAsistencia): Promise<void>

  listarCuotasPagas(): Promise<CuotaPaga[]>
  marcarCuota(alumnoId: string, periodo: string, pagada: boolean): Promise<void>

  reiniciar(): Promise<void>
}
