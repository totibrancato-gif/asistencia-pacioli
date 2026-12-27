import { Check, X } from 'lucide-react'
import { useState } from 'react'
import { Cargando, MensajeError, Vacio } from '../../components/Estados'
import { repo } from '../../data'
import type { Alumno } from '../../data/types'
import {
  cuotasAdeudadas,
  estaPaga,
  periodoDe,
  periodosEntre,
  primerPeriodoConCuota,
  ultimoPeriodoConCuota,
} from '../../domain/cuotas'
import { formatearPeriodo } from '../../domain/fechas'
import { normalizar, plural } from '../../domain/textos'
import { useDatos } from '../../hooks/useDatos'

async function cargar() {
  const [usuarios, cursos, cuotasPagas] = await Promise.all([
    repo.listarUsuarios(),
    repo.listarCursos(),
    repo.listarCuotasPagas(),
  ])
  return { usuarios, cursos, cuotasPagas }
}

export function Cuotas() {
  const { datos, error, recargar } = useDatos(cargar)
  // En enero y febrero no hay cuota: la pantalla abre en diciembre.
  const actual = ultimoPeriodoConCuota(periodoDe(new Date()))
  const [busqueda, setBusqueda] = useState('')
  const [filtroCurso, setFiltroCurso] = useState('')
  const [periodo, setPeriodo] = useState(actual)
  const [soloDeben, setSoloDeben] = useState(false)
  const [errorMarcar, setErrorMarcar] = useState<string | null>(null)

  if (error) return <MensajeError>{error}</MensajeError>
  if (!datos) return <Cargando />

  const { cursos, cuotasPagas } = datos
  const alumnos = datos.usuarios
    .filter((u): u is Alumno => u.rol === 'alumno')
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))

  const primero = alumnos.reduce((min, a) => (a.cuotasDesde < min ? a.cuotasDesde : min), actual)
  const periodos = periodosEntre(primero, actual).reverse()

  const delCurso = alumnos.filter((a) => !filtroCurso || a.cursoId === filtroCurso)
  // A un alumno que se sumó después no le corresponde pagar los meses anteriores.
  const corresponde = (a: Alumno) => a.cuotasDesde <= periodo
  const conCuota = delCurso.filter(corresponde)
  const pagaron = conCuota.filter((a) => estaPaga(a.id, periodo, cuotasPagas)).length
  const buscado = normalizar(busqueda)
  const visibles = delCurso.filter(
    (a) =>
      (!soloDeben || (corresponde(a) && !estaPaga(a.id, periodo, cuotasPagas))) &&
      (normalizar(a.nombre).includes(buscado) || normalizar(a.usuario).includes(buscado)),
  )
  const mes = formatearPeriodo(periodo)

  async function marcar(alumnoId: string, pagada: boolean) {
    setErrorMarcar(null)
    try {
      await repo.marcarCuota(alumnoId, periodo, pagada)
      await recargar()
    } catch {
      setErrorMarcar('No se pudo guardar la cuota. Probá de nuevo.')
    }
  }

  return (
    <>
      <h1 className="titulo">Cuotas</h1>
      <p className="mt-1 text-tinta-suave">Marcá si cada alumno pagó. Cada cambio se guarda solo y el alumno lo ve en su pantalla.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_14rem_12rem]">
        <div className="sm:col-span-2 lg:col-span-3">
          <label htmlFor="busqueda" className="etiqueta">
            Buscar alumno por nombre o usuario
          </label>
          <input
            id="busqueda"
            type="search"
            className="campo"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            autoComplete="off"
            spellCheck={false}
          />
        </div>
        <div className="sm:col-span-2 lg:col-span-1">
          <label htmlFor="filtro-curso" className="etiqueta">
            Curso
          </label>
          <select id="filtro-curso" className="campo" value={filtroCurso} onChange={(e) => setFiltroCurso(e.target.value)}>
            <option value="">Todos los cursos</option>
            {cursos.map((curso) => (
              <option key={curso.id} value={curso.id}>
                {curso.nombre}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="filtro-mes" className="etiqueta">
            Mes
          </label>
          <select id="filtro-mes" className="campo" value={periodo} onChange={(e) => setPeriodo(e.target.value)}>
            {periodos.map((p) => (
              <option key={p} value={p}>
                {formatearPeriodo(p)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="filtro-estado" className="etiqueta">
            Mostrar
          </label>
          <select
            id="filtro-estado"
            className="campo"
            value={soloDeben ? 'deben' : 'todos'}
            onChange={(e) => setSoloDeben(e.target.value === 'deben')}
          >
            <option value="todos">Todos</option>
            <option value="deben">Solo los que deben</option>
          </select>
        </div>
      </div>

      <p aria-live="polite" className="mt-4 mb-2 text-sm text-tinta-suave">
        {pagaron} de {plural(conCuota.length, 'alumno', 'alumnos')} pagaron {mes}
      </p>

      {errorMarcar && (
        <div className="mb-3">
          <MensajeError>{errorMarcar}</MensajeError>
        </div>
      )}

      {visibles.length === 0 ? (
        <Vacio>
          {buscado
            ? 'Ningún alumno coincide con la búsqueda y estos filtros.'
            : soloDeben
              ? `Nadie debe ${mes} con estos filtros.`
              : 'No hay alumnos en este curso. Se agregan desde Usuarios.'}
        </Vacio>
      ) : (
        <ul className="lista">
          {visibles.map((alumno) => {
            const debidas = cuotasAdeudadas(alumno, cuotasPagas, actual).length
            const paga = estaPaga(alumno.id, periodo, cuotasPagas)
            const idNombre = `nombre-${alumno.id}`
            return (
              <li key={alumno.id} className="fila-asistencia">
                <div className="min-w-0">
                  <p id={idNombre} className="font-semibold">
                    {alumno.nombre}
                  </p>
                  <p className="text-sm text-tinta-suave">
                    {cursos.find((c) => c.id === alumno.cursoId)?.nombre ?? 'Sin curso'} ·{' '}
                    {debidas === 0 ? 'Al día' : `Debe ${plural(debidas, 'cuota', 'cuotas')}`}
                  </p>
                </div>
                {corresponde(alumno) ? (
                  <div role="radiogroup" aria-labelledby={idNombre} className="opciones-estado opciones-cuota">
                    <label className="opcion-estado opcion-presente">
                      <input type="radio" name={`cuota-${alumno.id}`} checked={paga} onChange={() => marcar(alumno.id, true)} />
                      <Check aria-hidden className="size-4 shrink-0" />
                      Pagó
                    </label>
                    <label className="opcion-estado opcion-ausente">
                      <input type="radio" name={`cuota-${alumno.id}`} checked={!paga} onChange={() => marcar(alumno.id, false)} />
                      <X aria-hidden className="size-4 shrink-0" />
                      Debe
                    </label>
                  </div>
                ) : (
                  <p className="self-center text-sm text-tinta-suave">
                    No corresponde: paga desde {formatearPeriodo(primerPeriodoConCuota(alumno.cuotasDesde))}
                  </p>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
