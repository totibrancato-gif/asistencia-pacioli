import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Cargando, EnlaceVolver, MensajeError, NoEncontrado } from '../../components/Estados'
import { ErrorCampo, idCampo, mostrarErrores, propsError, type Errores } from '../../components/Formulario'
import { repo } from '../../data'
import type { Alumno, Curso, Materia, Profesor, UsuarioInput } from '../../data/types'
import { NOMBRE_ROL } from '../../domain/textos'
import { useDatos } from '../../hooks/useDatos'

const CAMPOS = ['nombre', 'usuario', 'contrasena', 'materias', 'curso'] as const
type Campo = (typeof CAMPOS)[number]
type RolEditable = 'profesor' | 'alumno'

const VOLVER = '/admin/usuarios'

async function cargar() {
  const [usuarios, cursos, materias] = await Promise.all([
    repo.listarUsuarios(),
    repo.listarCursos(),
    repo.listarMaterias(),
  ])
  return { usuarios, cursos, materias }
}

export function UsuarioFormulario() {
  const { id } = useParams()
  const { datos, error } = useDatos(cargar)
  if (error) return <MensajeError>{error}</MensajeError>
  if (!datos) return <Cargando />

  if (!id) return <Formulario cursos={datos.cursos} materias={datos.materias} />

  const usuario = datos.usuarios.find((u) => u.id === id)
  if (!usuario || usuario.rol === 'admin') {
    return <NoEncontrado mensaje="No encontramos ese usuario. Puede que ya se haya eliminado." a={VOLVER} volver="Volver a usuarios" />
  }
  return <Formulario usuario={usuario} cursos={datos.cursos} materias={datos.materias} />
}

function Formulario({
  usuario,
  cursos,
  materias,
}: {
  usuario?: Profesor | Alumno
  cursos: Curso[]
  materias: Materia[]
}) {
  const navigate = useNavigate()
  const [nombre, setNombre] = useState(usuario?.nombre ?? '')
  const [nombreUsuario, setNombreUsuario] = useState(usuario?.usuario ?? '')
  const [contrasena, setContrasena] = useState(usuario?.contrasena ?? '')
  const [rol, setRol] = useState<RolEditable>(usuario?.rol ?? 'alumno')
  const [materiaIds, setMateriaIds] = useState(usuario?.rol === 'profesor' ? usuario.materiaIds : [])
  const [cursoId, setCursoId] = useState(usuario?.rol === 'alumno' ? usuario.cursoId : '')
  const [errores, setErrores] = useState<Errores<Campo>>({})
  const [enviando, setEnviando] = useState(false)

  const grupos = cursos
    .map((curso) => ({ curso, materias: materias.filter((m) => m.cursoId === curso.id) }))
    .filter((g) => g.materias.length > 0)
  const primeraMateria = grupos[0]?.materias[0]?.id

  function limpiarError(campo: Campo) {
    setErrores((actuales) => ({ ...actuales, [campo]: undefined }))
  }

  function validar(): Errores<Campo> {
    const nuevos: Errores<Campo> = {}
    if (!nombre.trim()) nuevos.nombre = 'Escribí el nombre completo.'
    if (!nombreUsuario.trim()) nuevos.usuario = 'Escribí un nombre de usuario.'
    else if (/\s/.test(nombreUsuario.trim())) nuevos.usuario = 'El nombre de usuario no puede tener espacios.'
    if (!contrasena.trim()) nuevos.contrasena = 'Escribí una contraseña.'
    if (rol === 'profesor' && materiaIds.length === 0) nuevos.materias = 'Elegí al menos una materia.'
    if (rol === 'alumno' && !cursoId) nuevos.curso = 'Elegí un curso.'
    return nuevos
  }

  // Hace visible la regla clave: el alumno queda en las materias de su curso sin cargarlo a mano.
  function dondeFigura(): string {
    if (rol !== 'alumno' || (usuario?.rol === 'alumno' && usuario.cursoId === cursoId)) return ''
    const delCurso = materias.filter((m) => m.cursoId === cursoId).map((m) => m.nombre)
    return delCurso.length > 0
      ? ` Ya figura en ${new Intl.ListFormat('es').format(delCurso)}.`
      : ' Va a figurar en las materias que se agreguen a este curso.'
  }

  async function enviar(e: FormEvent) {
    e.preventDefault()
    const nuevos = validar()
    if (Object.keys(nuevos).length > 0) {
      mostrarErrores(nuevos, CAMPOS, setErrores)
      return
    }
    const comunes = { id: usuario?.id, nombre: nombre.trim(), usuario: nombreUsuario.trim(), contrasena }
    const entrada: UsuarioInput =
      rol === 'profesor' ? { ...comunes, rol, materiaIds } : { ...comunes, rol, cursoId }

    setEnviando(true)
    try {
      await repo.guardarUsuario(entrada)
      navigate(VOLVER, { state: { aviso: `${usuario ? `Se guardaron los cambios de ${comunes.nombre}.` : `Se creó a ${comunes.nombre}.`}${dondeFigura()}` } })
    } catch (err) {
      setEnviando(false)
      const usuarioError = err instanceof Error ? err.message : 'No se pudo guardar. Probá de nuevo.'
      mostrarErrores<Campo>({ usuario: usuarioError }, CAMPOS, setErrores)
    }
  }

  return (
    <div className="formulario-pagina">
      <EnlaceVolver a={VOLVER}>Volver a usuarios</EnlaceVolver>
      <h1 className="titulo">{usuario ? 'Editar usuario' : 'Nuevo usuario'}</h1>

      <form onSubmit={enviar} noValidate autoComplete="off" className="mt-6 space-y-5">
        <div>
          <label htmlFor={idCampo('nombre')} className="etiqueta">
            Nombre completo
          </label>
          <input
            id={idCampo('nombre')}
            className="campo"
            value={nombre}
            onChange={(e) => {
              setNombre(e.target.value)
              limpiarError('nombre')
            }}
            {...propsError('nombre', errores.nombre)}
          />
          <ErrorCampo campo="nombre" mensaje={errores.nombre} />
        </div>

        <div>
          <label htmlFor={idCampo('usuario')} className="etiqueta">
            Nombre de usuario
          </label>
          <input
            id={idCampo('usuario')}
            className="campo"
            value={nombreUsuario}
            autoCapitalize="none"
            spellCheck={false}
            onChange={(e) => {
              setNombreUsuario(e.target.value)
              limpiarError('usuario')
            }}
            {...propsError('usuario', errores.usuario)}
          />
          <ErrorCampo campo="usuario" mensaje={errores.usuario} />
        </div>

        <div>
          <label htmlFor={idCampo('contrasena')} className="etiqueta">
            Contraseña
          </label>
          <input
            id={idCampo('contrasena')}
            type="text"
            className="campo"
            value={contrasena}
            autoCapitalize="none"
            spellCheck={false}
            onChange={(e) => {
              setContrasena(e.target.value)
              limpiarError('contrasena')
            }}
            {...propsError('contrasena', errores.contrasena)}
          />
          <p className="pista">Se muestra a la vista porque es una demo.</p>
          <ErrorCampo campo="contrasena" mensaje={errores.contrasena} />
        </div>

        {usuario ? (
          <div>
            <p className="etiqueta">Rol</p>
            <p>{NOMBRE_ROL[usuario.rol]}</p>
            <p className="pista">El rol no se puede cambiar. Para cambiarlo, creá otro usuario.</p>
          </div>
        ) : (
          <fieldset>
            <legend className="etiqueta">Rol</legend>
            <div className="grid grid-cols-2 gap-2">
              {(['alumno', 'profesor'] as const).map((opcion) => (
                <label key={opcion} className="opcion">
                  <input
                    type="radio"
                    name="rol"
                    value={opcion}
                    checked={rol === opcion}
                    onChange={() => {
                      setRol(opcion)
                      setErrores((actuales) => ({ ...actuales, materias: undefined, curso: undefined }))
                    }}
                  />
                  {NOMBRE_ROL[opcion]}
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {rol === 'alumno' ? (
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
                limpiarError('curso')
              }}
              {...propsError('curso', errores.curso)}
            >
              <option value="">Elegí un curso</option>
              {cursos.map((curso) => (
                <option key={curso.id} value={curso.id}>
                  {curso.nombre}
                </option>
              ))}
            </select>
            <p className="pista">Cursa automáticamente todas las materias de este curso.</p>
            <ErrorCampo campo="curso" mensaje={errores.curso} />
          </div>
        ) : (
          <fieldset {...(errores.materias ? { 'aria-describedby': 'error-materias' } : {})}>
            <legend className="etiqueta">Materias</legend>
            <ErrorCampo campo="materias" mensaje={errores.materias} />
            {grupos.map(({ curso, materias: delCurso }) => (
              <div key={curso.id} className="mt-2">
                <p className="text-sm font-semibold text-tinta-suave">{curso.nombre}</p>
                {delCurso.map((materia) => (
                  <label key={materia.id} className="casilla">
                    <input
                      id={materia.id === primeraMateria ? idCampo('materias') : undefined}
                      type="checkbox"
                      checked={materiaIds.includes(materia.id)}
                      onChange={(e) => {
                        setMateriaIds((actuales) =>
                          e.target.checked ? [...actuales, materia.id] : actuales.filter((m) => m !== materia.id),
                        )
                        limpiarError('materias')
                      }}
                    />
                    {materia.nombre}
                  </label>
                ))}
              </div>
            ))}
          </fieldset>
        )}

        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row">
          <Link to={VOLVER} className="btn btn-secundario">
            Cancelar
          </Link>
          <button type="submit" className="btn btn-primario" disabled={enviando}>
            {enviando ? 'Guardando…' : usuario ? 'Guardar cambios' : 'Crear usuario'}
          </button>
        </div>
      </form>
    </div>
  )
}
