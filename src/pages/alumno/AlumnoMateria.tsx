import { useParams } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { EtiquetaEstado, Totales } from '../../components/EstadoAsistencia'
import { Cargando, EnlaceVolver, MensajeError, NoEncontrado, Vacio } from '../../components/Estados'
import { formatearPorcentaje, reglaDeTardes } from '../../domain/asistencia'
import { formatearFecha } from '../../domain/fechas'
import { plural } from '../../domain/textos'
import { useDatos } from '../../hooks/useDatos'
import { cargarAsistencia } from './cargarAsistencia'

const VOLVER = 'Volver a tu asistencia'

export function AlumnoMateria() {
  const { materiaId } = useParams()
  const { usuario } = useAuth()
  const alumno = usuario?.rol === 'alumno' ? usuario : null
  const { datos, error } = useDatos(() => (alumno ? cargarAsistencia(alumno) : Promise.resolve(null)), [alumno?.id])
  if (error) return <MensajeError>{error}</MensajeError>
  if (!datos) return <Cargando />

  const actual = datos.actuales.find((m) => m.id === materiaId)
  const materia = actual ?? datos.anteriores.find((m) => m.id === materiaId)

  if (!materia) {
    return (
      <>
        <h1 className="titulo mb-4">Materia no disponible</h1>
        <NoEncontrado mensaje="Esa materia no está entre las tuyas, así que no se muestra." a="/alumno" volver={VOLVER} />
      </>
    )
  }

  const { resumen, clases } = materia

  return (
    <>
      <EnlaceVolver a="/alumno">{VOLVER}</EnlaceVolver>
      <h1 className="titulo">{materia.nombre}</h1>
      {!actual && <p className="mt-1 text-tinta-suave">De un curso anterior</p>}

      {clases.length === 0 ? (
        <div className="mt-6">
          <Vacio>Todavía no hay clases registradas en esta materia.</Vacio>
        </div>
      ) : (
        <>
          <p className="mt-4">
            <span className="dato-faltas">{formatearPorcentaje(resumen.porcentaje)}</span>{' '}
            <span className="text-tinta-suave">de faltas en {plural(resumen.clases, 'clase registrada', 'clases registradas')}</span>
          </p>
          <div className="mt-2">
            <Totales totales={resumen.totales} />
          </div>
          <p className="mt-2 text-sm text-tinta-suave">{reglaDeTardes()}.</p>

          <h2 className="subtitulo mt-8 mb-3">Clases</h2>
          <ul className="lista max-w-xl">
            {clases.map((clase) => (
              <li key={clase.fecha} className="lista-fila">
                <span className="min-w-0">{formatearFecha(clase.fecha)}</span>
                <EtiquetaEstado estado={clase.estado} />
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  )
}
