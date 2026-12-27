import { useLocation, useParams } from 'react-router-dom'
import { Cargando, EnlaceVolver, MensajeError, NoEncontrado, Vacio } from '../../components/Estados'
import { Totales } from '../../components/EstadoAsistencia'
import { EtiquetaMuchasFaltas } from '../../components/Faltas'
import { Celda, Fila, TablaApilable } from '../../components/TablaApilable'
import { repo } from '../../data'
import type { Alumno } from '../../data/types'
import {
  asistenciaDeAlumno,
  formatearPorcentaje,
  reglaDeTardes,
  resumirFaltas,
  superaLimiteDeFaltas,
} from '../../domain/asistencia'
import { plural } from '../../domain/textos'
import { useDatos } from '../../hooks/useDatos'

const LISTA = '/admin/asistencia/alumnos'

export function AsistenciaAlumno() {
  const { id = '' } = useParams()
  const { state } = useLocation()
  const { datos, error } = useDatos(async () => {
    const [usuarios, cursos, materias, listas] = await Promise.all([
      repo.listarUsuarios(),
      repo.listarCursos(),
      repo.listarMaterias(),
      repo.listarListas(),
    ])
    const alumno = usuarios.find((u): u is Alumno => u.rol === 'alumno' && u.id === id)
    if (!alumno) return { alumno: null }
    const { actuales, anteriores } = asistenciaDeAlumno(alumno, materias, cursos, listas)
    return { alumno, cursos, materias: [...actuales, ...anteriores].filter((m) => m.clases.length > 0) }
  }, [id])
  if (error) return <MensajeError>{error}</MensajeError>
  if (!datos) return <Cargando />
  if (!datos.alumno) return <NoEncontrado mensaje="No encontramos a ese alumno." a={LISTA} volver="Volver a alumnos" />

  const { alumno, cursos, materias } = datos
  const resumen = resumirFaltas(materias.flatMap((m) => m.clases.map((c) => c.estado)))
  const volver = (state as { volver?: string } | null)?.volver ?? ''

  return (
    <>
      <EnlaceVolver a={LISTA + volver}>Volver a alumnos</EnlaceVolver>
      <h1 className="titulo">{alumno.nombre}</h1>
      <p className="mt-1 text-tinta-suave">{cursos.find((c) => c.id === alumno.cursoId)?.nombre ?? 'Sin curso'}</p>

      {materias.length === 0 ? (
        <div className="mt-6">
          <Vacio>Todavía no tiene clases registradas.</Vacio>
        </div>
      ) : (
        <>
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1">
            <p>
              <span className="dato-faltas">{formatearPorcentaje(resumen.porcentaje)}</span>{' '}
              <span className="text-tinta-suave">
                de faltas en {plural(resumen.clases, 'clase registrada', 'clases registradas')}
              </span>
            </p>
            {superaLimiteDeFaltas(resumen) && <EtiquetaMuchasFaltas />}
          </div>
          <p className="mt-2 text-sm text-tinta-suave">{reglaDeTardes()}.</p>

          <h2 className="subtitulo mt-8 mb-3">Por materia</h2>
          <TablaApilable
            etiqueta={`Faltas de ${alumno.nombre} por materia`}
            columnas={[{ titulo: 'Materia' }, { titulo: 'Clases' }, { titulo: 'Faltas' }, { titulo: 'Totales' }]}
          >
            {materias.map((m) => (
              <Fila key={m.id}>
                <Celda rotulo="Materia" tipo="principal">
                  {m.nombre}
                </Celda>
                <Celda rotulo="Clases">{m.resumen.clases}</Celda>
                <Celda rotulo="Faltas">{formatearPorcentaje(m.resumen.porcentaje)}</Celda>
                <Celda rotulo="Totales">
                  <Totales totales={m.resumen.totales} />
                </Celda>
              </Fila>
            ))}
          </TablaApilable>
        </>
      )}
    </>
  )
}
