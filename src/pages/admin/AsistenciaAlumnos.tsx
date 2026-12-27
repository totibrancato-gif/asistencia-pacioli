import { useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { Cargando, MensajeError, Vacio } from '../../components/Estados'
import { Totales } from '../../components/EstadoAsistencia'
import { AvisoFaltas, EtiquetaMuchasFaltas, VistasAsistencia } from '../../components/Faltas'
import { Celda, Fila, TablaApilable } from '../../components/TablaApilable'
import { repo } from '../../data'
import { formatearPorcentaje, reglaDeTardes, resumenPorAlumno, superaLimiteDeFaltas } from '../../domain/asistencia'
import { normalizar, plural } from '../../domain/textos'
import { useDatos } from '../../hooks/useDatos'

async function cargar() {
  const [usuarios, cursos, listas] = await Promise.all([repo.listarUsuarios(), repo.listarCursos(), repo.listarListas()])
  return { cursos, resumenes: resumenPorAlumno(usuarios, listas) }
}

export function AsistenciaAlumnos() {
  const { datos, error } = useDatos(cargar)
  const [parametros, setParametros] = useSearchParams()
  const { search } = useLocation()
  const [busqueda, setBusqueda] = useState('')
  if (error) return <MensajeError>{error}</MensajeError>
  if (!datos) return <Cargando />

  const { cursos, resumenes } = datos
  const curso = cursos.find((c) => c.id === parametros.get('curso'))?.id ?? ''
  const soloFaltas = parametros.get('mostrar') === 'faltas'
  const buscado = normalizar(busqueda)
  const visibles = resumenes.filter(
    ({ alumno, resumen }) =>
      (!curso || alumno.cursoId === curso) &&
      (!soloFaltas || superaLimiteDeFaltas(resumen)) &&
      (normalizar(alumno.nombre).includes(buscado) || normalizar(alumno.usuario).includes(buscado)),
  )

  // Los filtros quedan en la URL para conservarlos al volver del detalle.
  function filtrar(clave: string, valor: string) {
    const nuevos = new URLSearchParams(parametros)
    if (valor) nuevos.set(clave, valor)
    else nuevos.delete(clave)
    setParametros(nuevos, { replace: true })
  }

  return (
    <>
      <h1 className="titulo">Asistencia</h1>
      <p className="mt-1 text-tinta-suave">Cuánto faltó cada alumno en todas sus materias. {reglaDeTardes()}.</p>
      <VistasAsistencia />
      <AvisoFaltas cantidad={resumenes.filter((r) => superaLimiteDeFaltas(r.resumen)).length} />

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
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
        <div className="min-w-0">
          <label htmlFor="filtro-curso" className="etiqueta">
            Curso
          </label>
          <select id="filtro-curso" className="campo" value={curso} onChange={(e) => filtrar('curso', e.target.value)}>
            <option value="">Todos los cursos</option>
            {cursos.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre}
              </option>
            ))}
          </select>
        </div>
        <div className="min-w-0">
          <label htmlFor="filtro-faltas" className="etiqueta">
            Mostrar
          </label>
          <select
            id="filtro-faltas"
            className="campo"
            value={soloFaltas ? 'faltas' : ''}
            onChange={(e) => filtrar('mostrar', e.target.value)}
          >
            <option value="">Todos</option>
            <option value="faltas">Solo con muchas faltas</option>
          </select>
        </div>
      </div>

      <p aria-live="polite" className="mt-4 mb-2 text-sm text-tinta-suave">
        {plural(visibles.length, 'alumno', 'alumnos')}, de más a menos faltas
      </p>

      {visibles.length === 0 ? (
        <Vacio>Ningún alumno coincide con estos filtros.</Vacio>
      ) : (
        <TablaApilable
          etiqueta="Faltas por alumno"
          columnas={[{ titulo: 'Alumno' }, { titulo: 'Faltas' }, { titulo: 'Totales' }, { titulo: 'Acciones', acciones: true }]}
        >
          {visibles.map(({ alumno, resumen }) => (
            <Fila key={alumno.id}>
              <Celda rotulo="Alumno" tipo="principal">
                {alumno.nombre}
                <span className="block text-sm font-normal text-tinta-suave">
                  {cursos.find((c) => c.id === alumno.cursoId)?.nombre ?? 'Sin curso'}
                </span>
              </Celda>
              <Celda rotulo="Faltas">
                <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className={resumen.porcentaje === null ? 'text-tinta-suave' : 'font-semibold'}>
                    {formatearPorcentaje(resumen.porcentaje)}
                  </span>
                  {superaLimiteDeFaltas(resumen) && <EtiquetaMuchasFaltas />}
                </span>
              </Celda>
              <Celda rotulo="Totales">{resumen.clases > 0 ? <Totales totales={resumen.totales} /> : '—'}</Celda>
              <Celda rotulo="Acciones" tipo="acciones">
                <Link
                  to={`/admin/asistencia/alumnos/${alumno.id}`}
                  state={{ volver: search }}
                  className="btn btn-secundario btn-fila"
                  aria-label={`Ver materias de ${alumno.nombre}`}
                >
                  Ver materias
                </Link>
              </Celda>
            </Fila>
          ))}
        </TablaApilable>
      )}
    </>
  )
}
