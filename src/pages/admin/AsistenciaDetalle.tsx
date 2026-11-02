import { useLocation, useParams } from 'react-router-dom'
import { Cargando, EnlaceVolver, MensajeError, NoEncontrado, Vacio } from '../../components/Estados'
import { EtiquetaEstado, Totales } from '../../components/EstadoAsistencia'
import { repo } from '../../data'
import { filasDeLista, totalesDeLista } from '../../domain/asistencia'
import { formatearFecha } from '../../domain/fechas'
import { useDatos } from '../../hooks/useDatos'

const LISTA = '/admin/asistencia'

export function AsistenciaDetalle() {
  const { materiaId = '', fecha = '' } = useParams()
  const { state } = useLocation()
  const { datos, error } = useDatos(async () => {
    const [lista, materias, usuarios, cursos] = await Promise.all([
      repo.obtenerLista(materiaId, fecha),
      repo.listarMaterias(),
      repo.listarUsuarios(),
      repo.listarCursos(),
    ])
    return { lista, materias, usuarios, cursos }
  }, [materiaId, fecha])
  if (error) return <MensajeError>{error}</MensajeError>
  if (!datos) return <Cargando />

  const materia = datos.materias.find((m) => m.id === materiaId)
  const { lista } = datos
  if (!lista || !materia) {
    return <NoEncontrado mensaje="No encontramos esa lista de asistencia." a={LISTA} volver="Volver a asistencia" />
  }

  const filas = filasDeLista(lista, materia, datos.usuarios)
  const sinDato = filas.filter((f) => f.estado === null).length
  const nombreDeCurso = (id: string) => datos.cursos.find((c) => c.id === id)?.nombre ?? 'otro curso'
  const volver = (state as { volver?: string } | null)?.volver ?? ''

  return (
    <>
      <EnlaceVolver a={LISTA + volver}>Volver a asistencia</EnlaceVolver>
      <h1 className="titulo">{materia.nombre}</h1>
      <p className="mt-1 text-tinta-suave">
        {formatearFecha(lista.fecha)} · {nombreDeCurso(lista.cursoId)} · {lista.profesorNombre ?? 'Profesor sin registrar'}
      </p>
      {lista.cursoId !== materia.cursoId && (
        <p className="pista">Esta lista se pasó cuando la materia era de {nombreDeCurso(lista.cursoId)}. Ahora es de {nombreDeCurso(materia.cursoId)}.</p>
      )}

      <div className="mt-4">
        <Totales totales={totalesDeLista(lista)} sinDato={sinDato} />
      </div>

      {filas.length === 0 ? (
        <div className="mt-6">
          <Vacio>Esta lista no tiene alumnos.</Vacio>
        </div>
      ) : (
        <ul className="lista mt-6">
          {filas.map(({ alumno, estado }) => (
            <li key={alumno.id} className="lista-fila">
              <span className="min-w-0">
                <span className="block font-semibold">{alumno.nombre}</span>
                {alumno.cursoId !== lista.cursoId && (
                  <span className="block text-sm text-tinta-suave">Ahora en {nombreDeCurso(alumno.cursoId)}</span>
                )}
              </span>
              <span className="shrink-0">
                <EtiquetaEstado estado={estado} />
              </span>
            </li>
          ))}
        </ul>
      )}

      {sinDato > 0 && (
        <p className="pista mt-3">"Sin dato" es un alumno del curso que no tiene registro en esta lista, por ejemplo porque se sumó después.</p>
      )}
    </>
  )
}
