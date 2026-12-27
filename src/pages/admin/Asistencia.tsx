import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { Cargando, MensajeError, Vacio } from '../../components/Estados'
import { AvisoFaltas, VistasAsistencia } from '../../components/Faltas'
import { Totales } from '../../components/EstadoAsistencia'
import { ExportarCsv } from '../../components/ExportarCsv'
import { SelectorMateria } from '../../components/SelectorMateria'
import { Celda, Fila, TablaApilable } from '../../components/TablaApilable'
import { repo } from '../../data'
import { nombreDeMateria, resumenPorAlumno, superaLimiteDeFaltas, totalesDeLista } from '../../domain/asistencia'
import { formatearFecha } from '../../domain/fechas'
import { useDatos } from '../../hooks/useDatos'

async function cargar() {
  const [listas, cursos, materias, usuarios] = await Promise.all([
    repo.listarListas(),
    repo.listarCursos(),
    repo.listarMaterias(),
    repo.listarUsuarios(),
  ])
  return { listas, cursos, materias, usuarios }
}

export function Asistencia() {
  const { datos, error } = useDatos(cargar)
  const [parametros, setParametros] = useSearchParams()
  const { search } = useLocation()
  if (error) return <MensajeError>{error}</MensajeError>
  if (!datos) return <Cargando />

  const pedida = parametros.get('materia')
  const materiaElegida = datos.materias.find((m) => m.id === pedida)
  const visibles = materiaElegida ? datos.listas.filter((l) => l.materiaId === materiaElegida.id) : datos.listas

  const conMuchasFaltas = resumenPorAlumno(datos.usuarios, datos.listas).filter((r) => superaLimiteDeFaltas(r.resumen)).length

  return (
    <>
      <h1 className="titulo">Asistencia</h1>
      <p className="mt-1 text-tinta-suave">Las listas que pasaron los profesores, de la más reciente a la más antigua.</p>
      <VistasAsistencia />
      <AvisoFaltas cantidad={conMuchasFaltas} enlace />

      <div className="mt-6 max-w-xl">
        <SelectorMateria
          id="filtro-materia"
          opciones={datos.materias}
          todas={datos.materias}
          cursos={datos.cursos}
          valor={materiaElegida?.id ?? ''}
          vacia="Todas las materias"
          onCambiar={(id) => setParametros(id ? { materia: id } : {}, { replace: true })}
        />
      </div>

      <div className="mt-4">
        <ExportarCsv
          key={materiaElegida?.id ?? 'todas'}
          materia={materiaElegida ?? null}
          materias={datos.materias}
          cursos={datos.cursos}
          cantidadListas={visibles.length}
        />
      </div>

      {visibles.length === 0 ? (
        <Vacio>
          {materiaElegida
            ? `${materiaElegida.nombre} todavía no tiene listas guardadas. Aparecen acá cuando el profesor pasa lista.`
            : 'Todavía no hay listas guardadas. Aparecen acá cuando un profesor pasa lista.'}
        </Vacio>
      ) : (
        <TablaApilable
          etiqueta="Listas de asistencia"
          columnas={[
            { titulo: 'Fecha' },
            { titulo: 'Materia' },
            { titulo: 'Profesor' },
            { titulo: 'Totales' },
            { titulo: 'Acciones', acciones: true },
          ]}
        >
          {visibles.map((lista) => {
            const materia = datos.materias.find((m) => m.id === lista.materiaId)
            const fecha = formatearFecha(lista.fecha)
            return (
              <Fila key={`${lista.materiaId}|${lista.fecha}`}>
                <Celda rotulo="Fecha" tipo="principal">
                  <span className="lg:whitespace-nowrap">{fecha}</span>
                </Celda>
                <Celda rotulo="Materia">
                  {materia ? nombreDeMateria(materia, datos.materias, datos.cursos) : 'Materia no disponible'}
                </Celda>
                <Celda rotulo="Profesor">{lista.profesorNombre ?? 'Sin registrar'}</Celda>
                <Celda rotulo="Totales">
                  <Totales totales={totalesDeLista(lista)} />
                </Celda>
                <Celda rotulo="Acciones" tipo="acciones">
                  <Link
                    to={`/admin/asistencia/${lista.materiaId}/${lista.fecha}`}
                    state={{ volver: search }}
                    className="btn btn-secundario btn-fila"
                    aria-label={`Ver detalle de ${materia?.nombre ?? 'la materia'}, ${fecha}`}
                  >
                    Ver detalle
                  </Link>
                </Celda>
              </Fila>
            )
          })}
        </TablaApilable>
      )}
    </>
  )
}
