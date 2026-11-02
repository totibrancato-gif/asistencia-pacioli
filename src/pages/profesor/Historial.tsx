import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { Totales } from '../../components/EstadoAsistencia'
import { Cargando, MensajeError, Vacio } from '../../components/Estados'
import { ExportarCsv } from '../../components/ExportarCsv'
import { AvisoMateriaAjena, SelectorMateria } from '../../components/SelectorMateria'
import { Celda, Fila, TablaApilable } from '../../components/TablaApilable'
import { repo } from '../../data'
import { elegirMateria, materiasDeProfesor, nombreDeMateria, totalesDeLista } from '../../domain/asistencia'
import { formatearFecha } from '../../domain/fechas'
import { useDatos } from '../../hooks/useDatos'
import { materiaReciente, useRecordarMateria } from '../../hooks/useMateriaReciente'

async function cargarBase() {
  const [materias, cursos] = await Promise.all([repo.listarMaterias(), repo.listarCursos()])
  return { materias, cursos }
}

export function Historial() {
  const { usuario } = useAuth()
  const [parametros, setParametros] = useSearchParams()
  const { datos, error } = useDatos(cargarBase)

  const propias = datos && usuario?.rol === 'profesor' ? materiasDeProfesor(usuario, datos.materias) : []
  const { materia, ajena } = elegirMateria(parametros.get('materia'), propias, materiaReciente())
  const materiaId = materia?.id ?? null
  useRecordarMateria(materiaId)
  // Solo se piden las listas de una materia propia.
  const { datos: listas, error: errorListas } = useDatos(
    () => (materiaId ? repo.listarListas(materiaId) : Promise.resolve([])),
    [materiaId],
  )

  if (error) return <MensajeError>{error}</MensajeError>
  if (!datos) return <Cargando />

  const titulo = <h1 className="titulo">Historial</h1>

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

  const nombre = materia && nombreDeMateria(materia, datos.materias, datos.cursos)
  const enlaceLista = (fecha?: string) =>
    `/profesor/pasar-lista?materia=${materiaId}${fecha ? `&fecha=${fecha}` : ''}`

  return (
    <>
      {titulo}
      <p className="mt-1 text-tinta-suave">Abrí una lista para verla o corregirla.</p>

      {ajena && (
        <div className="mt-4">
          <AvisoMateriaAjena />
        </div>
      )}

      <div className="mt-6 max-w-sm">
        <SelectorMateria
          id="materia"
          opciones={propias}
          todas={datos.materias}
          cursos={datos.cursos}
          valor={materiaId ?? ''}
          vacia={materiaId ? undefined : 'Elegí una materia'}
          onCambiar={(id) => setParametros(id ? { materia: id } : {}, { replace: true })}
        />
      </div>

      <div className="mt-6">
        {errorListas ? (
          <MensajeError>{errorListas}</MensajeError>
        ) : !materia ? (
          <Vacio>Elegí una materia para ver sus listas.</Vacio>
        ) : !listas ? (
          <Cargando />
        ) : listas.length === 0 ? (
          <Vacio
            accion={
              <Link to={enlaceLista()} className="btn btn-primario">
                Pasar lista de {nombre}
              </Link>
            }
          >
            {nombre} todavía no tiene listas guardadas.
          </Vacio>
        ) : (
          <>
            <ExportarCsv
              key={materia.id}
              materia={materia}
              materias={datos.materias}
              cursos={datos.cursos}
              cantidadListas={listas.length}
            />
            <TablaApilable
              etiqueta={`Listas de ${nombre}`}
              columnas={[
                { titulo: 'Fecha' },
                { titulo: 'La pasó' },
                { titulo: 'Totales' },
                { titulo: 'Acciones', acciones: true },
              ]}
            >
              {listas.map((lista) => {
                const fecha = formatearFecha(lista.fecha)
                return (
                  <Fila key={lista.fecha}>
                    <Celda rotulo="Fecha" tipo="principal">
                      <span className="lg:whitespace-nowrap">{fecha}</span>
                    </Celda>
                    <Celda rotulo="La pasó">{lista.profesorNombre ?? 'Sin registrar'}</Celda>
                    <Celda rotulo="Totales">
                      <Totales totales={totalesDeLista(lista)} />
                    </Celda>
                    <Celda rotulo="Acciones" tipo="acciones">
                      <Link to={enlaceLista(lista.fecha)} className="btn btn-secundario btn-fila" aria-label={`Ver o corregir la lista del ${fecha}`}>
                        Ver o corregir
                      </Link>
                    </Celda>
                  </Fila>
                )
              })}
            </TablaApilable>
          </>
        )}
      </div>
    </>
  )
}
