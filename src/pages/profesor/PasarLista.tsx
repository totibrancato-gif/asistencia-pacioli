import { Check, CheckCheck, Clock, X, type LucideIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { useCambiosSinGuardar } from '../../components/CambiosSinGuardar'
import { EtiquetaEstado, Totales } from '../../components/EstadoAsistencia'
import { Cargando, MensajeError, Nota, Vacio } from '../../components/Estados'
import { ErrorCampo, propsError } from '../../components/Formulario'
import { AvisoMateriaAjena, SelectorMateria } from '../../components/SelectorMateria'
import { repo } from '../../data'
import type { Curso, EstadoAsistencia, ListaAsistencia, Materia, Profesor, Usuario } from '../../data/types'
import {
  elegirMateria,
  filasParaPasarLista,
  hayCambiosEnMarcas,
  listaParaGuardar,
  materiasDeProfesor,
  nombreDeMateria,
  totalesDeLista,
  type Marcas,
} from '../../domain/asistencia'
import { esFechaFutura, esFechaValida, fechaLocal, formatearFecha, formatearFechaCorta } from '../../domain/fechas'
import { plural } from '../../domain/textos'
import { useDatos } from '../../hooks/useDatos'
import { materiaReciente, useRecordarMateria } from '../../hooks/useMateriaReciente'

const FECHA_MINIMA = '2000-01-01'
const ERROR_FUTURA = 'No se puede pasar lista de una fecha futura.'

const OPCIONES: { estado: EstadoAsistencia; texto: string; icono: LucideIcon }[] = [
  { estado: 'presente', texto: 'Presente', icono: Check },
  { estado: 'ausente', texto: 'Ausente', icono: X },
  { estado: 'tarde', texto: 'Tarde', icono: Clock },
]

async function cargarBase() {
  const [materias, cursos, usuarios] = await Promise.all([repo.listarMaterias(), repo.listarCursos(), repo.listarUsuarios()])
  return { materias, cursos, usuarios }
}

export function PasarLista() {
  const { usuario } = useAuth()
  const { intentar } = useCambiosSinGuardar()
  const [parametros, setParametros] = useSearchParams()
  const { datos, error } = useDatos(cargarBase)
  const [fechaEscrita, setFechaEscrita] = useState<string | null>(null)
  const [errorEscrita, setErrorEscrita] = useState<string | null>(null)

  const profesor = usuario?.rol === 'profesor' ? usuario : null
  const propias = datos && profesor ? materiasDeProfesor(profesor, datos.materias) : []
  const { materia, ajena } = elegirMateria(parametros.get('materia'), propias, materiaReciente())
  const materiaId = materia?.id ?? null
  useRecordarMateria(materiaId)

  const hoy = fechaLocal(new Date())
  const fechaPedida = parametros.get('fecha')
  const fechaAceptada = fechaPedida !== null && esFechaValida(fechaPedida) && !esFechaFutura(fechaPedida, hoy)
  const fecha = fechaAceptada ? fechaPedida : hoy
  const errorUrl =
    fechaPedida === null || fechaAceptada
      ? null
      : esFechaValida(fechaPedida)
        ? `${ERROR_FUTURA} Volvimos a hoy.`
        : 'La fecha del enlace no es válida. Volvimos a hoy.'

  // Solo se pide la lista de una materia propia.
  const { datos: cargada, error: errorLista, recargar } = useDatos(
    async () => ({ lista: materiaId ? await repo.obtenerLista(materiaId, fecha) : null }),
    [materiaId, fecha],
  )

  // Deja el contexto en la URL. Un enlace con datos rechazados se conserva para que el aviso no se pierda al recargar.
  useEffect(() => {
    if (!datos || ajena || errorUrl) return
    if (parametros.get('fecha') !== fecha || parametros.get('materia') !== materiaId) {
      setParametros(materiaId ? { materia: materiaId, fecha } : { fecha }, { replace: true })
    }
  }, [datos, ajena, errorUrl, parametros, fecha, materiaId, setParametros])

  if (error) return <MensajeError>{error}</MensajeError>
  if (!datos || !profesor) return <Cargando />

  const titulo = <h1 className="titulo">Pasar lista</h1>

  if (propias.length === 0) {
    return (
      <>
        {titulo}
        <div className="mt-6">
          <Vacio>Todavía no tenés materias asignadas. Las asigna el administrador.</Vacio>
        </div>
      </>
    )
  }

  function cambiarMateria(id: string) {
    intentar(() => setParametros(id ? { materia: id, fecha } : { fecha }, { replace: true }))
  }

  function cambiarFecha(valor: string) {
    setFechaEscrita(valor)
    setErrorEscrita(null)
    // Mientras se escribe el año, el campo pasa por valores como 0002: todavía no es una fecha elegida.
    if (!esFechaValida(valor) || valor < FECHA_MINIMA) return
    if (esFechaFutura(valor, hoy)) {
      setErrorEscrita(ERROR_FUTURA)
      return
    }
    intentar(
      () => {
        setFechaEscrita(null)
        setParametros(materiaId ? { materia: materiaId, fecha: valor } : { fecha: valor }, { replace: true })
      },
      () => setFechaEscrita(null),
    )
  }

  const errorFecha = errorEscrita ?? (fechaEscrita === null ? errorUrl : null)

  return (
    <>
      {titulo}

      {ajena && (
        <div className="mt-4">
          <AvisoMateriaAjena />
        </div>
      )}

      <div className="mt-4 grid max-w-xl grid-cols-2 gap-3">
        <div className="min-w-0">
          <SelectorMateria
            id="materia"
            opciones={propias}
            todas={datos.materias}
            cursos={datos.cursos}
            valor={materiaId ?? ''}
            vacia={materiaId ? undefined : 'Elegí una'}
            onCambiar={cambiarMateria}
          />
        </div>
        <div className="min-w-0">
          <label htmlFor="fecha" className="etiqueta">
            Fecha
          </label>
          <input
            id="fecha"
            type="date"
            className="campo"
            value={fechaEscrita ?? fecha}
            min={FECHA_MINIMA}
            max={hoy}
            onChange={(e) => cambiarFecha(e.target.value)}
            onBlur={() => {
              if (!errorEscrita) setFechaEscrita(null)
            }}
            {...propsError('fecha', errorFecha ?? undefined)}
          />
        </div>
        <div className="col-span-2 -mt-3 empty:hidden">
          <ErrorCampo campo="fecha" mensaje={errorFecha ?? undefined} />
        </div>
      </div>

      <div className="mt-6">
        {errorLista ? (
          <MensajeError>{errorLista}</MensajeError>
        ) : !materia ? (
          <section aria-labelledby="elegi-materia">
            <h2 id="elegi-materia" className="subtitulo">
              ¿De qué materia pasás lista?
            </h2>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              {propias.map((m) => (
                <button key={m.id} type="button" className="btn btn-secundario" onClick={() => cambiarMateria(m.id)}>
                  {nombreDeMateria(m, datos.materias, datos.cursos)}
                </button>
              ))}
            </div>
          </section>
        ) : !cargada ? (
          <Cargando />
        ) : (
          <Planilla
            key={`${materia.id}|${fecha}`}
            materia={materia}
            materias={datos.materias}
            cursos={datos.cursos}
            usuarios={datos.usuarios}
            profesor={profesor}
            fecha={fecha}
            lista={cargada.lista}
            alGuardar={recargar}
          />
        )}
      </div>
    </>
  )
}

function Planilla({
  materia,
  materias,
  cursos,
  usuarios,
  profesor,
  fecha,
  lista,
  alGuardar,
}: {
  materia: Materia
  materias: Materia[]
  cursos: Curso[]
  usuarios: Usuario[]
  profesor: Profesor
  fecha: string
  lista: ListaAsistencia | null
  alGuardar(): Promise<void>
}) {
  const { avisarCambios } = useCambiosSinGuardar()
  const [marcas, setMarcas] = useState<Marcas>(lista?.registros ?? {})
  const [faltantesVisibles, setFaltantesVisibles] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [guardada, setGuardada] = useState<string | null>(null)
  const [errorGuardar, setErrorGuardar] = useState<string | null>(null)

  const hayCambios = hayCambiosEnMarcas(lista, marcas)
  useEffect(() => {
    avisarCambios(hayCambios)
    return () => avisarCambios(false)
  }, [hayCambios, avisarCambios])

  const nombre = nombreDeMateria(materia, materias, cursos)
  const filas = filasParaPasarLista(lista, materia, usuarios)

  if (filas.length === 0) {
    return <Vacio>{nombre} todavía no tiene alumnos. Los suma el administrador al curso.</Vacio>
  }

  const sinMarcar = filas.filter((f) => !marcas[f.alumno.id])
  const vista = listaParaGuardar(lista, materia, fecha, profesor.nombre, marcas)
  const totales = totalesDeLista(vista)
  const nombreDeCurso = (id: string) => cursos.find((c) => c.id === id)?.nombre ?? 'otro curso'

  function marcar(alumnoId: string, estado: EstadoAsistencia) {
    setMarcas((actuales) => ({ ...actuales, [alumnoId]: estado }))
    setGuardada(null)
  }

  function marcarFaltantes() {
    setMarcas((actuales) => {
      const nuevas = { ...actuales }
      for (const { alumno } of sinMarcar) nuevas[alumno.id] = 'presente'
      return nuevas
    })
    setGuardada(null)
  }

  async function guardar() {
    if (!lista && sinMarcar.length > 0) {
      setFaltantesVisibles(true)
      document.getElementById(`opcion-${sinMarcar[0].alumno.id}-presente`)?.focus()
      return
    }
    setEnviando(true)
    setErrorGuardar(null)
    try {
      await repo.guardarLista(vista)
      await alGuardar()
      setFaltantesVisibles(false)
      setGuardada(`Se guardó la lista de ${nombre} del ${formatearFecha(fecha).toLowerCase()}.`)
    } catch {
      setErrorGuardar('No se pudo guardar la lista. Probá de nuevo.')
    } finally {
      setEnviando(false)
    }
  }

  const textoMarcarTodos =
    sinMarcar.length === 0
      ? 'Todos marcados'
      : sinMarcar.length === filas.length
        ? 'Marcar todos presentes'
        : sinMarcar.length === 1
          ? 'Marcar presente al que falta'
          : `Marcar presentes a los ${sinMarcar.length} que faltan`

  const estadoMarcado = lista
    ? sinMarcar.length > 0
      ? `Sin dato: ${sinMarcar.length}`
      : 'Todos con dato'
    : sinMarcar.length > 0
      ? `Faltan marcar: ${sinMarcar.length}`
      : 'Todos marcados'

  return (
    <>
      {lista && !guardada && (
        <div className="-mt-2 mb-4">
          <Nota>
            <p className="font-semibold">
              Corrigiendo la lista de {nombre} del {formatearFecha(fecha).toLowerCase()}.
            </p>
            <p className="text-sm">La pasó {lista.profesorNombre ?? 'un profesor sin registrar'}.</p>
          </Nota>
        </div>
      )}

      <div className="encabezado-pagina items-center">
        <p className="text-sm text-tinta-suave">{plural(filas.length, 'alumno', 'alumnos')}</p>
        <button
          type="button"
          className="btn btn-secundario w-full disabled:cursor-default sm:w-auto"
          disabled={sinMarcar.length === 0}
          onClick={marcarFaltantes}
        >
          <CheckCheck aria-hidden className="size-4" />
          {textoMarcarTodos}
        </button>
      </div>

      <ul className="lista mt-3">
        {filas.map(({ alumno }) => {
          const marca = marcas[alumno.id]
          const idNombre = `nombre-${alumno.id}`
          return (
            <li key={alumno.id} className="fila-asistencia">
              <div className="min-w-0">
                <p id={idNombre} className="font-semibold">
                  {alumno.nombre}
                </p>
                {alumno.cursoId !== vista.cursoId && (
                  <p className="text-sm text-tinta-suave">Ahora en {nombreDeCurso(alumno.cursoId)}</p>
                )}
                {!marca && lista && (
                  <span className="mt-1 inline-block">
                    <EtiquetaEstado estado={null} />
                  </span>
                )}
                {!marca && !lista && faltantesVisibles && <ErrorCampo campo={`falta-${alumno.id}`} mensaje="Falta marcar" />}
              </div>
              <div role="radiogroup" aria-labelledby={idNombre} className="opciones-estado">
                {OPCIONES.map(({ estado, texto, icono: Icono }) => (
                  <label key={estado} className={`opcion-estado opcion-${estado}`}>
                    <input
                      id={`opcion-${alumno.id}-${estado}`}
                      type="radio"
                      name={`estado-${alumno.id}`}
                      checked={marca === estado}
                      onChange={() => marcar(alumno.id, estado)}
                    />
                    <Icono aria-hidden className="size-4 shrink-0" />
                    {texto}
                  </label>
                ))}
              </div>
            </li>
          )
        })}
      </ul>

      <div className="barra-accion">
        <div role="status">
          {guardada && (
            <p className="mb-2 rounded-lg bg-verde-tenue px-3 py-2 text-sm text-verde-profundo">
              {guardada}{' '}
              <Link to={`/profesor/historial?materia=${materia.id}`} className="font-semibold whitespace-nowrap underline underline-offset-3">
                Ver historial
              </Link>
            </p>
          )}
        </div>
        {!lista && faltantesVisibles && sinMarcar.length > 0 && (
          <p role="alert" className="mb-2 text-sm font-medium text-peligro">
            Para guardar hay que marcar a todos. Falta{sinMarcar.length > 1 ? 'n' : ''} {sinMarcar.length}: empezá por {sinMarcar[0].alumno.nombre}.
          </p>
        )}
        {errorGuardar && (
          <p role="alert" className="mb-2 text-sm font-medium text-peligro">
            {errorGuardar}
          </p>
        )}
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0 text-sm">
            <p className="truncate text-tinta-suave">
              {nombre} · {formatearFechaCorta(fecha)}
            </p>
            <p className="font-semibold">
              {guardada ? 'Guardada' : lista ? 'Corrigiendo' : 'Lista nueva'} · {estadoMarcado}
            </p>
            <p className="text-tinta-suave md:hidden">
              Presente {totales.presente} · Ausente {totales.ausente} · Tarde {totales.tarde}
            </p>
            <div className="mt-1 hidden md:block">
              <Totales totales={totales} />
            </div>
          </div>
          {lista && !hayCambios ? (
            <button type="button" className="btn btn-secundario shrink-0 disabled:cursor-default" disabled>
              {guardada ? 'Guardada' : 'Sin cambios'}
            </button>
          ) : (
            <button type="button" className="btn btn-primario shrink-0" disabled={enviando} onClick={guardar}>
              {enviando ? 'Guardando…' : lista ? 'Guardar cambios' : 'Guardar lista'}
            </button>
          )}
        </div>
      </div>
    </>
  )
}
