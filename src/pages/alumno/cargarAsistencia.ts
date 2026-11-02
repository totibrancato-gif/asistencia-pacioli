import { repo } from '../../data'
import type { Alumno } from '../../data/types'
import { asistenciaDeAlumno } from '../../domain/asistencia'

// repo.listarListas trae a todos: a las pantallas del alumno solo les llega lo suyo.
export async function cargarAsistencia(alumno: Alumno) {
  const [cursos, materias, listas] = await Promise.all([repo.listarCursos(), repo.listarMaterias(), repo.listarListas()])
  return {
    cursoNombre: cursos.find((c) => c.id === alumno.cursoId)?.nombre ?? null,
    ...asistenciaDeAlumno(alumno, materias, cursos, listas),
  }
}
