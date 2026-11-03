import { Check, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { Totales } from '../../components/EstadoAsistencia'
import { Cargando, MensajeError, Vacio } from '../../components/Estados'
import { SIN_CLASES, formatearPorcentaje, reglaDeTardes, type MateriaDeAlumno } from '../../domain/asistencia'
import { formatearPeriodo } from '../../domain/fechas'
import { plural } from '../../domain/textos'
import { useDatos } from '../../hooks/useDatos'
import { cargarAsistencia } from './cargarAsistencia'

function FilaMateria({ materia }: { materia: MateriaDeAlumno }) {
  const { resumen } = materia
  if (resumen.clases === 0) {
    return (
      <li className="lista-fila">
        <p className="font-semibold">{materia.nombre}</p>
        <p className="shrink-0 text-sm text-tinta-suave">{SIN_CLASES}</p>
      </li>
    )
  }
  return (
    <li className="fila-materia">
      <div className="fila-materia-nombre">
        <p className="font-semibold">{materia.nombre}</p>
        <p className="text-sm text-tinta-suave">{plural(resumen.clases, 'clase registrada', 'clases registradas')}</p>
      </div>
      <p className="fila-materia-faltas">
        <span className="dato-faltas">{formatearPorcentaje(resumen.porcentaje)}</span>
        <span className="block text-sm text-tinta-suave">de faltas</span>
      </p>
      <div className="fila-materia-totales">
        <Totales totales={resumen.totales} />
      </div>
      <Link to={`/alumno/materias/${materia.id}`} className="btn btn-secundario btn-fila fila-materia-accion" aria-label={`Ver clases de ${materia.nombre}`}>
        Ver clases
      </Link>
    </li>
  )
}

function EstadoCuota({ debidas }: { debidas: string[] }) {
  const alDia = debidas.length === 0
  return (
    <section aria-labelledby="titulo-cuota" className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1">
      <h2 id="titulo-cuota" className="subtitulo">
        Cuota
      </h2>
      <span className={`estado ${alDia ? 'estado-presente' : 'estado-ausente'}`}>
        {alDia ? <Check aria-hidden className="size-4" /> : <X aria-hidden className="size-4" />}
        {alDia ? 'Al día' : 'Debe'}
      </span>
      {!alDia && (
        <p className="w-full text-sm text-tinta-suave">
          {debidas.length === 1 ? 'Debés 1 cuota' : `Debés ${debidas.length} cuotas`}:{' '}
          {new Intl.ListFormat('es').format(debidas.map(formatearPeriodo))}. Consultá en administración.
        </p>
      )}
    </section>
  )
}

function ListaMaterias({ materias }: { materias: MateriaDeAlumno[] }) {
  return (
    <ul className="lista">
      {materias.map((materia) => (
        <FilaMateria key={materia.id} materia={materia} />
      ))}
    </ul>
  )
}

export function AlumnoInicio() {
  const { usuario } = useAuth()
  const alumno = usuario?.rol === 'alumno' ? usuario : null
  const { datos, error } = useDatos(() => (alumno ? cargarAsistencia(alumno) : Promise.resolve(null)), [alumno?.id])
  if (error) return <MensajeError>{error}</MensajeError>
  if (!datos) return <Cargando />

  const { cursoNombre, actuales, anteriores, cuotasDebidas } = datos
  const hayClases = [...actuales, ...anteriores].some((m) => m.clases.length > 0)

  return (
    <>
      <h1 className="titulo">Tu asistencia</h1>
      {cursoNombre && <p className="mt-1 text-tinta-suave">{cursoNombre}</p>}
      {hayClases && <p className="mt-1 text-sm text-tinta-suave">{reglaDeTardes()}.</p>}

      <EstadoCuota debidas={cuotasDebidas} />

      <div className="mt-6">
        {actuales.length === 0 ? (
          <Vacio>Tu curso todavía no tiene materias. Aparecen acá cuando el administrador las carga.</Vacio>
        ) : (
          <ListaMaterias materias={actuales} />
        )}
      </div>

      {anteriores.length > 0 && (
        <section className="mt-10">
          <h2 className="subtitulo mb-3">Materias de cursos anteriores</h2>
          <ListaMaterias materias={anteriores} />
        </section>
      )}
    </>
  )
}
