import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Cargando, EnlaceVolver, MensajeError, NoEncontrado } from '../../components/Estados'
import { ErrorCampo, idCampo, mostrarErrores, propsError, type Errores } from '../../components/Formulario'
import { repo } from '../../data'
import type { Curso } from '../../data/types'
import { normalizar } from '../../domain/textos'
import { useDatos } from '../../hooks/useDatos'

const VOLVER = '/admin/cursos'
const CAMPOS = ['nombre'] as const

export function CursoFormulario() {
  const { id } = useParams()
  const { datos: cursos, error } = useDatos(() => repo.listarCursos())
  if (error) return <MensajeError>{error}</MensajeError>
  if (!cursos) return <Cargando />

  const curso = cursos.find((c) => c.id === id)
  if (id && !curso) {
    return <NoEncontrado mensaje="No encontramos ese curso." a={VOLVER} volver="Volver a cursos y materias" />
  }
  return <Formulario curso={curso} cursos={cursos} />
}

function Formulario({ curso, cursos }: { curso?: Curso; cursos: Curso[] }) {
  const navigate = useNavigate()
  const [nombre, setNombre] = useState(curso?.nombre ?? '')
  const [errores, setErrores] = useState<Errores<'nombre'>>({})
  const [enviando, setEnviando] = useState(false)

  async function enviar(e: FormEvent) {
    e.preventDefault()
    const limpio = nombre.trim().replace(/\s+/g, ' ')
    const repetido = cursos.some((c) => c.id !== curso?.id && normalizar(c.nombre) === normalizar(limpio))
    if (!limpio || repetido) {
      const mensaje = limpio ? `Ya existe un curso llamado "${limpio}". Elegí otro nombre.` : 'Escribí el nombre del curso.'
      mostrarErrores({ nombre: mensaje }, CAMPOS, setErrores)
      return
    }
    setEnviando(true)
    await repo.guardarCurso({ id: curso?.id, nombre: limpio })
    navigate(VOLVER, { state: { aviso: curso ? `Se guardó el curso ${limpio}.` : `Se creó el curso ${limpio}.` } })
  }

  return (
    <div className="formulario-pagina">
      <EnlaceVolver a={VOLVER}>Volver a cursos y materias</EnlaceVolver>
      <h1 className="titulo">{curso ? 'Editar curso' : 'Nuevo curso'}</h1>

      <form onSubmit={enviar} noValidate autoComplete="off" className="mt-6 space-y-5">
        <div>
          <label htmlFor={idCampo('nombre')} className="etiqueta">
            Nombre del curso
          </label>
          <input
            id={idCampo('nombre')}
            className="campo"
            value={nombre}
            onChange={(e) => {
              setNombre(e.target.value)
              setErrores({})
            }}
            {...propsError('nombre', errores.nombre)}
          />
          <ErrorCampo campo="nombre" mensaje={errores.nombre} />
        </div>

        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row">
          <Link to={VOLVER} className="btn btn-secundario">
            Cancelar
          </Link>
          <button type="submit" className="btn btn-primario" disabled={enviando}>
            {enviando ? 'Guardando…' : curso ? 'Guardar cambios' : 'Crear curso'}
          </button>
        </div>
      </form>
    </div>
  )
}
