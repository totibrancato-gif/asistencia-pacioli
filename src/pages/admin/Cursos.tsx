import { Pencil, Plus } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { Aviso, Cargando, MensajeError, Vacio } from '../../components/Estados'
import { Celda, Fila, TablaApilable } from '../../components/TablaApilable'
import { repo } from '../../data'
import { alumnosDeCurso, alumnosDeMateria, profesoresDeMateria } from '../../domain/asistencia'
import { plural } from '../../domain/textos'
import { useAvisoDeRuta } from '../../hooks/useAvisoDeRuta'
import { useDatos } from '../../hooks/useDatos'

async function cargar() {
  const [cursos, materias, usuarios] = await Promise.all([
    repo.listarCursos(),
    repo.listarMaterias(),
    repo.listarUsuarios(),
  ])
  return { cursos, materias, usuarios }
}

export function Cursos() {
  const { datos, error } = useDatos(cargar)
  const [aviso] = useAvisoDeRuta()
  const [parametros, setParametros] = useSearchParams()
  if (error) return <MensajeError>{error}</MensajeError>
  if (!datos) return <Cargando />

  // Un curso que no existe en el enlace equivale a "Todos los cursos".
  const cursoElegido = datos.cursos.find((c) => c.id === parametros.get('curso'))

  return (
    <>
      <div className="encabezado-pagina">
        <h1 className="titulo">Cursos y materias</h1>
        <Link to="/admin/cursos/nuevo" className="btn btn-primario">
          <Plus aria-hidden className="size-4" />
          Nuevo curso
        </Link>
      </div>

      {aviso && <Aviso>{aviso}</Aviso>}

      {datos.cursos.length === 0 && (
        <div className="mt-6">
          <Vacio>Todavía no hay cursos. Creá el primero con "Nuevo curso".</Vacio>
        </div>
      )}

      {datos.cursos.length > 1 && (
        <div className="mt-6 max-w-xl">
          <label htmlFor="filtro-curso" className="etiqueta">
            Curso
          </label>
          <select
            id="filtro-curso"
            className="campo"
            value={cursoElegido?.id ?? ''}
            onChange={(e) => setParametros(e.target.value ? { curso: e.target.value } : {}, { replace: true })}
          >
            <option value="">Todos los cursos</option>
            {datos.cursos.map((curso) => (
              <option key={curso.id} value={curso.id}>
                {curso.nombre}
              </option>
            ))}
          </select>
          <p aria-live="polite" className="mt-2 text-sm text-tinta-suave">
            {cursoElegido ? `Mostrando 1 de ${datos.cursos.length} cursos` : plural(datos.cursos.length, 'curso', 'cursos')}
          </p>
        </div>
      )}

      {(cursoElegido ? [cursoElegido] : datos.cursos).map((curso) => {
        const materias = datos.materias.filter((m) => m.cursoId === curso.id)
        return (
          <section key={curso.id} className="mt-8">
            <div className="encabezado-pagina bloque-verde items-center">
              <div>
                <h2 className="subtitulo">{curso.nombre}</h2>
                <Link
                  to={`/admin/usuarios?rol=alumno&curso=${curso.id}`}
                  className="btn-texto text-sm"
                  aria-label={`Ver los alumnos de ${curso.nombre}`}
                >
                  {plural(alumnosDeCurso(curso.id, datos.usuarios).length, 'alumno', 'alumnos')}
                </Link>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link to={`/admin/cursos/${curso.id}`} className="btn btn-secundario btn-fila" aria-label={`Editar el curso ${curso.nombre}`}>
                  <Pencil aria-hidden className="size-4" />
                  Editar curso
                </Link>
                {materias.length > 0 && (
                  <Link
                    to={`/admin/cursos/${curso.id}/materias/nueva`}
                    className="btn btn-secundario btn-fila"
                    aria-label={`Agregar una materia a ${curso.nombre}`}
                  >
                    <Plus aria-hidden className="size-4" />
                    Agregar materia
                  </Link>
                )}
              </div>
            </div>

            <div className="mt-3">
              {materias.length === 0 ? (
                <Vacio
                  accion={
                    <Link to={`/admin/cursos/${curso.id}/materias/nueva`} className="btn btn-primario">
                      <Plus aria-hidden className="size-4" />
                      Crear la primera materia
                    </Link>
                  }
                >
                  Este curso todavía no tiene materias.
                </Vacio>
              ) : (
                <TablaApilable
                  etiqueta={`Materias de ${curso.nombre}`}
                  columnas={[
                    { titulo: 'Materia' },
                    { titulo: 'Profesor' },
                    { titulo: 'Alumnos', numero: true },
                    { titulo: 'Acciones', acciones: true },
                  ]}
                >
                  {materias.map((materia) => (
                    <Fila key={materia.id}>
                      <Celda rotulo="Materia" tipo="principal">
                        {materia.nombre}
                      </Celda>
                      <Celda rotulo="Profesor">
                        {profesoresDeMateria(materia.id, datos.usuarios)
                          .map((p) => p.nombre)
                          .join(', ') || 'Sin asignar'}
                      </Celda>
                      <Celda rotulo="Alumnos" tipo="numero">
                        {alumnosDeMateria(materia, datos.usuarios).length}
                      </Celda>
                      <Celda rotulo="Acciones" tipo="acciones">
                        <Link
                          to={`/admin/cursos/materias/${materia.id}`}
                          className="btn btn-secundario btn-fila"
                          aria-label={`Editar la materia ${materia.nombre}`}
                        >
                          <Pencil aria-hidden className="size-4" />
                          Editar
                        </Link>
                      </Celda>
                    </Fila>
                  ))}
                </TablaApilable>
              )}
            </div>
          </section>
        )
      })}
    </>
  )
}
