import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { Aviso, Cargando, MensajeError, Vacio } from '../../components/Estados'
import { Celda, Fila, TablaApilable } from '../../components/TablaApilable'
import { repo } from '../../data'
import type { Alumno, Curso, Materia, Profesor } from '../../data/types'
import { materiasDeProfesor, nombreDeMateria } from '../../domain/asistencia'
import { NOMBRE_ROL, normalizar, plural } from '../../domain/textos'
import { useAvisoDeRuta } from '../../hooks/useAvisoDeRuta'
import { useDatos } from '../../hooks/useDatos'

type FiltroRol = 'todos' | 'profesor' | 'alumno'

async function cargar() {
  const [usuarios, cursos, materias] = await Promise.all([
    repo.listarUsuarios(),
    repo.listarCursos(),
    repo.listarMaterias(),
  ])
  return { usuarios, cursos, materias }
}

function asignacion(usuario: Profesor | Alumno, cursos: Curso[], materias: Materia[]): string {
  if (usuario.rol === 'alumno') return cursos.find((c) => c.id === usuario.cursoId)?.nombre ?? 'Sin curso'
  return materiasDeProfesor(usuario, materias).map((m) => nombreDeMateria(m, materias, cursos)).join(', ') || 'Sin materias'
}

// El alumno cursa en él; el profesor dicta alguna de sus materias.
function esDelCurso(usuario: Profesor | Alumno, cursoId: string, materias: Materia[]): boolean {
  if (usuario.rol === 'alumno') return usuario.cursoId === cursoId
  return materiasDeProfesor(usuario, materias).some((m) => m.cursoId === cursoId)
}

export function Usuarios() {
  const { datos, error, recargar } = useDatos(cargar)
  const [aviso, setAviso] = useAvisoDeRuta()
  const [parametros] = useSearchParams()
  const [filtroRol, setFiltroRol] = useState<FiltroRol>(parametros.get('rol') === 'alumno' ? 'alumno' : 'todos')
  const [filtroCurso, setFiltroCurso] = useState(parametros.get('curso') ?? '')
  const [busqueda, setBusqueda] = useState('')
  const [aEliminar, setAEliminar] = useState<Profesor | Alumno | null>(null)
  const [errorEliminar, setErrorEliminar] = useState<string | null>(null)

  if (error) return <MensajeError>{error}</MensajeError>
  if (!datos) return <Cargando />

  const personas = datos.usuarios
    .filter((u): u is Profesor | Alumno => u.rol !== 'admin')
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))

  const buscado = normalizar(busqueda)
  // Un curso que ya no existe en el enlace equivale a "Todos".
  const cursoElegido = datos.cursos.find((c) => c.id === filtroCurso)
  const visibles = personas.filter(
    (u) =>
      (filtroRol === 'todos' || u.rol === filtroRol) &&
      (!cursoElegido || esDelCurso(u, cursoElegido.id, datos.materias)) &&
      (normalizar(u.nombre).includes(buscado) || normalizar(u.usuario).includes(buscado)),
  )

  async function eliminar() {
    if (!aEliminar) return
    const { id, nombre } = aEliminar
    setAEliminar(null)
    try {
      await repo.eliminarUsuario(id)
      await recargar()
      setErrorEliminar(null)
      setAviso(`Se eliminó a ${nombre}.`)
    } catch {
      setAviso(null)
      setErrorEliminar(`No se pudo eliminar a ${nombre}. Probá de nuevo.`)
    }
  }

  return (
    <>
      <div className="encabezado-pagina">
        <h1 className="titulo">Usuarios</h1>
        <Link to="/admin/usuarios/nuevo" className="btn btn-primario">
          <Plus aria-hidden className="size-4" />
          Nuevo usuario
        </Link>
      </div>

      {aviso && <Aviso>{aviso}</Aviso>}
      {errorEliminar && (
        <div className="mt-4">
          <MensajeError>{errorEliminar}</MensajeError>
        </div>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_12rem_16rem]">
        <div className="sm:col-span-2 lg:col-span-1">
          <label htmlFor="busqueda" className="etiqueta">
            Buscar por nombre o usuario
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
        <div>
          <label htmlFor="filtro-rol" className="etiqueta">
            Rol
          </label>
          <select
            id="filtro-rol"
            className="campo"
            value={filtroRol}
            onChange={(e) => setFiltroRol(e.target.value as FiltroRol)}
          >
            <option value="todos">Todos</option>
            <option value="profesor">Profesores</option>
            <option value="alumno">Alumnos</option>
          </select>
        </div>
        <div>
          <label htmlFor="filtro-curso" className="etiqueta">
            Curso
          </label>
          <select
            id="filtro-curso"
            className="campo"
            value={cursoElegido?.id ?? ''}
            onChange={(e) => setFiltroCurso(e.target.value)}
          >
            <option value="">Todos</option>
            {datos.cursos.map((curso) => (
              <option key={curso.id} value={curso.id}>
                {curso.nombre}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p aria-live="polite" className="mt-4 mb-2 text-sm text-tinta-suave">
        {plural(visibles.length, 'usuario', 'usuarios')}
      </p>

      {personas.length === 0 ? (
        <Vacio
          accion={
            <Link to="/admin/usuarios/nuevo" className="btn btn-primario">
              <Plus aria-hidden className="size-4" />
              Crear el primero
            </Link>
          }
        >
          Todavía no hay profesores ni alumnos.
        </Vacio>
      ) : visibles.length === 0 ? (
        <Vacio
          accion={
            <button
              type="button"
              className="btn btn-secundario"
              onClick={() => {
                setBusqueda('')
                setFiltroRol('todos')
                setFiltroCurso('')
              }}
            >
              Ver todos los usuarios
            </button>
          }
        >
          No hay {filtroRol === 'todos' ? 'usuarios' : filtroRol === 'profesor' ? 'profesores' : 'alumnos'}
          {cursoElegido && ` en ${cursoElegido.nombre}`}
          {busqueda.trim() && ` que coincidan con "${busqueda.trim()}"`}. Probá con otra búsqueda o cambiá los filtros.
        </Vacio>
      ) : (
        <TablaApilable
          etiqueta="Profesores y alumnos"
          columnas={[
            { titulo: 'Nombre' },
            { titulo: 'Usuario' },
            { titulo: 'Rol' },
            { titulo: 'Asignación' },
            { titulo: 'Acciones', acciones: true },
          ]}
        >
          {visibles.map((u) => (
            <Fila key={u.id}>
              <Celda rotulo="Nombre" tipo="principal">
                {u.nombre}
              </Celda>
              <Celda rotulo="Usuario">{u.usuario}</Celda>
              <Celda rotulo="Rol">{NOMBRE_ROL[u.rol]}</Celda>
              <Celda rotulo="Asignación">{asignacion(u, datos.cursos, datos.materias)}</Celda>
              <Celda rotulo="Acciones" tipo="acciones">
                <Link to={`/admin/usuarios/${u.id}`} className="btn btn-secundario btn-fila" aria-label={`Editar a ${u.nombre}`}>
                  <Pencil aria-hidden className="size-4" />
                  Editar
                </Link>
                <button
                  type="button"
                  className="btn btn-borde-peligro btn-fila"
                  aria-label={`Eliminar a ${u.nombre}`}
                  onClick={() => setAEliminar(u)}
                >
                  <Trash2 aria-hidden className="size-4" />
                  Eliminar
                </button>
              </Celda>
            </Fila>
          ))}
        </TablaApilable>
      )}

      <ConfirmDialog
        abierto={aEliminar !== null}
        titulo={aEliminar ? `¿Eliminar a ${aEliminar.nombre}?` : ''}
        confirmar="Eliminar"
        onCancelar={() => setAEliminar(null)}
        onConfirmar={eliminar}
      >
        {aEliminar?.rol === 'alumno'
          ? 'También se borra su asistencia en todas las listas. No se puede deshacer.'
          : 'Las listas que ya guardó se conservan. Sus materias quedan sin este profesor. No se puede deshacer.'}
      </ConfirmDialog>
    </>
  )
}
