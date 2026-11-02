import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Cargando, EnlaceVolver, MensajeError, NoEncontrado } from '../../components/Estados'
import { ErrorCampo, idCampo, mostrarErrores, propsError, type Errores } from '../../components/Formulario'
import { repo } from '../../data'
import type { Curso, Materia } from '../../data/types'
import { normalizar } from '../../domain/textos'
import { useDatos } from '../../hooks/useDatos'

const VOLVER = '/admin/cursos'
const CAMPOS = ['nombre', 'curso'] as const
type Campo = (typeof CAMPOS)[number]

async function cargar() {
  const [cursos, materias] = await Promise.all([repo.listarCursos(), repo.listarMaterias()])
  return { cursos, materias }
}

export function MateriaFormulario() {
  const { id, cursoId } = useParams()
  const { datos, error } = useDatos(cargar)
  if (error) return <MensajeError>{error}</MensajeError>
  if (!datos) return <Cargando />

  const materia = datos.materias.find((m) => m.id === id)
  if (id && !materia) {
    return <NoEncontrado mensaje="No encontramos esa materia." a={VOLVER} volver="Volver a cursos y materias" />
  }
  if (cursoId && !datos.cursos.some((c) => c.id === cursoId)) {
    return <NoEncontrado mensaje="No encontramos ese curso." a={VOLVER} volver="Volver a cursos y materias" />
  }
  return <Formulario materia={materia} cursoInicial={materia?.cursoId ?? cursoId ?? ''} cursos={datos.cursos} materias={datos.materias} />
}

function Formulario({
  materia,
  cursoInicial,
  cursos,
  materias,
}: {
  materia?: Materia
  cursoInicial: string
  cursos: Curso[]
  materias: Materia[]
}) {
  const navigate = useNavigate()
  const [nombre, setNombre] = useState(materia?.nombre ?? '')
  const [cursoId, setCursoId] = useState(cursoInicial)
  const [errores, setErrores] = useState<Errores<Campo>>({})
  const [enviando, setEnviando] = useState(false)

  async function enviar(e: FormEvent) {
    e.preventDefault()
    const limpio = nombre.trim().replace(/\s+/g, ' ')
    const nuevos: Errores<Campo> = {}
    if (!limpio) nuevos.nombre = 'Escribí el nombre de la materia.'
    else if (materias.some((m) => m.id !== materia?.id && m.cursoId === cursoId && normalizar(m.nombre) === normalizar(limpio))) {
      nuevos.nombre = `Este curso ya tiene una materia llamada "${limpio}". Elegí otro nombre.`
    }
    if (!cursoId) nuevos.curso = 'Elegí un curso.'
    if (Object.keys(nuevos).length > 0) {
      mostrarErrores(nuevos, CAMPOS, setErrores)
      return
    }
    setEnviando(true)
    await repo.guardarMateria({ id: materia?.id, nombre: limpio, cursoId })
    navigate(VOLVER, { state: { aviso: materia ? `Se guardó la materia ${limpio}.` : `Se creó la materia ${limpio}.` } })
  }

  return (
    <div className="formulario-pagina">
      <EnlaceVolver a={VOLVER}>Volver a cursos y materias</EnlaceVolver>
      <h1 className="titulo">{materia ? 'Editar materia' : 'Nueva materia'}</h1>

      <form onSubmit={enviar} noValidate autoComplete="off" className="mt-6 space-y-5">
        <div>
          <label htmlFor={idCampo('nombre')} className="etiqueta">
            Nombre de la materia
          </label>
          <input
            id={idCampo('nombre')}
            className="campo"
            value={nombre}
            onChange={(e) => {
              setNombre(e.target.value)
              setErrores((actuales) => ({ ...actuales, nombre: undefined }))
            }}
            {...propsError('nombre', errores.nombre)}
          />
          <ErrorCampo campo="nombre" mensaje={errores.nombre} />
        </div>

        <div>
          <label htmlFor={idCampo('curso')} className="etiqueta">
            Curso
          </label>
          <select
            id={idCampo('curso')}
            className="campo"
            value={cursoId}
            onChange={(e) => {
              setCursoId(e.target.value)
              setErrores({})
            }}
            {...propsError('curso', errores.curso)}
          >
            {!cursoId && <option value="">Elegí un curso</option>}
            {cursos.map((curso) => (
              <option key={curso.id} value={curso.id}>
                {curso.nombre}
              </option>
            ))}
          </select>
          {materia && cursoId !== materia.cursoId && (
            <p className="pista">Sus alumnos pasan a ser los del curso nuevo. Las listas ya guardadas se conservan.</p>
          )}
          <ErrorCampo campo="curso" mensaje={errores.curso} />
        </div>

        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row">
          <Link to={VOLVER} className="btn btn-secundario">
            Cancelar
          </Link>
          <button type="submit" className="btn btn-primario" disabled={enviando}>
            {enviando ? 'Guardando…' : materia ? 'Guardar cambios' : 'Crear materia'}
          </button>
        </div>
      </form>
    </div>
  )
}
