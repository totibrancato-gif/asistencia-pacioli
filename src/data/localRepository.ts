import { alumnosDeMateria } from '../domain/asistencia'
import { periodoDe } from '../domain/cuotas'
import type { Repository } from './repository'
import { crearDatosDeEjemplo } from './seed'
import type { DatosDemo, Usuario } from './types'

const CLAVE_DATOS = 'asistencia-demo:datos:v6'
const CLAVE_SESION = 'asistencia-demo:sesion:v1'

// Si el navegador bloquea localStorage, la demo sigue andando hasta recargar la página.
const memoria = new Map<string, string>()

function leer(clave: string): string | null {
  try {
    return localStorage.getItem(clave)
  } catch {
    return memoria.get(clave) ?? null
  }
}

function escribir(clave: string, valor: string): void {
  try {
    localStorage.setItem(clave, valor)
  } catch {
    memoria.set(clave, valor)
  }
}

function borrar(clave: string): void {
  try {
    localStorage.removeItem(clave)
  } catch {
    // Sin acceso a localStorage, alcanza con limpiar la memoria.
  }
  memoria.delete(clave)
}

function cargar(): DatosDemo {
  const guardado = leer(CLAVE_DATOS)
  if (guardado) {
    try {
      return JSON.parse(guardado) as DatosDemo
    } catch {
      // Datos dañados: se vuelve a los de ejemplo.
    }
  }
  const datos = crearDatosDeEjemplo()
  guardar(datos)
  return datos
}

function guardar(datos: DatosDemo): void {
  escribir(CLAVE_DATOS, JSON.stringify(datos))
}

function nuevoId(prefijo: string): string {
  return `${prefijo}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`
}

function reemplazarOAgregar<T extends { id: string }>(lista: T[], item: T): T[] {
  return lista.some((x) => x.id === item.id)
    ? lista.map((x) => (x.id === item.id ? item : x))
    : [...lista, item]
}

export const localRepository: Repository = {
  async iniciarSesion(usuario, contrasena) {
    const buscado = usuario.trim().toLowerCase()
    const encontrado = cargar().usuarios.find(
      (u) => u.usuario.toLowerCase() === buscado && u.contrasena === contrasena,
    )
    if (!encontrado) return null
    escribir(CLAVE_SESION, encontrado.id)
    return encontrado
  },

  async usuarioActual() {
    const id = leer(CLAVE_SESION)
    if (!id) return null
    return cargar().usuarios.find((u) => u.id === id) ?? null
  },

  async cerrarSesion() {
    borrar(CLAVE_SESION)
  },

  async listarUsuarios() {
    return cargar().usuarios
  },

  async guardarUsuario(datos) {
    const todo = cargar()
    const usuario = datos.usuario.trim()
    const repetido = todo.usuarios.some(
      (u) => u.usuario.toLowerCase() === usuario.toLowerCase() && u.id !== datos.id,
    )
    if (repetido) throw new Error(`Ya existe un usuario llamado "${usuario}". Elegí otro nombre de usuario.`)
    const anterior = todo.usuarios.find((u) => u.id === datos.id)
    const guardado = { ...datos, usuario, id: datos.id ?? nuevoId(datos.rol) } as Usuario
    if (guardado.rol === 'alumno') {
      // Un alumno nuevo paga desde este mes; editarlo no le cambia ese mes.
      guardado.cuotasDesde = anterior?.rol === 'alumno' ? anterior.cuotasDesde : periodoDe(new Date())
    }
    guardar({ ...todo, usuarios: reemplazarOAgregar(todo.usuarios, guardado) })
    return guardado
  },

  async eliminarUsuario(id) {
    const todo = cargar()
    const usuario = todo.usuarios.find((u) => u.id === id)
    if (usuario?.rol === 'admin') throw new Error('El administrador no se puede eliminar.')
    guardar({
      ...todo,
      usuarios: todo.usuarios.filter((u) => u.id !== id),
      // Al eliminar un alumno también se borran su asistencia y sus cuotas.
      listas: todo.listas.map((lista) => {
        const registros = { ...lista.registros }
        delete registros[id]
        return { ...lista, registros }
      }),
      cuotasPagas: todo.cuotasPagas.filter((c) => c.alumnoId !== id),
    })
  },

  async listarCursos() {
    return cargar().cursos
  },

  async guardarCurso(datos) {
    const todo = cargar()
    const curso = { ...datos, id: datos.id ?? nuevoId('curso') }
    guardar({ ...todo, cursos: reemplazarOAgregar(todo.cursos, curso) })
    return curso
  },

  async listarMaterias() {
    return cargar().materias
  },

  async guardarMateria(datos) {
    const todo = cargar()
    const materia = { ...datos, id: datos.id ?? nuevoId('materia') }
    guardar({ ...todo, materias: reemplazarOAgregar(todo.materias, materia) })
    return materia
  },

  async listarAlumnosDeMateria(materiaId) {
    const todo = cargar()
    const materia = todo.materias.find((m) => m.id === materiaId)
    return materia ? alumnosDeMateria(materia, todo.usuarios) : []
  },

  async listarListas(materiaId) {
    return cargar()
      .listas.filter((l) => !materiaId || l.materiaId === materiaId)
      .sort((a, b) => b.fecha.localeCompare(a.fecha))
  },

  async obtenerLista(materiaId, fecha) {
    return cargar().listas.find((l) => l.materiaId === materiaId && l.fecha === fecha) ?? null
  },

  async guardarLista(lista) {
    const todo = cargar()
    const otras = todo.listas.filter((l) => !(l.materiaId === lista.materiaId && l.fecha === lista.fecha))
    guardar({ ...todo, listas: [...otras, lista] })
  },

  async listarCuotasPagas() {
    return cargar().cuotasPagas
  },

  async marcarCuota(alumnoId, periodo, pagada) {
    const todo = cargar()
    const otras = todo.cuotasPagas.filter((c) => !(c.alumnoId === alumnoId && c.periodo === periodo))
    guardar({ ...todo, cuotasPagas: pagada ? [...otras, { alumnoId, periodo }] : otras })
  },

  async reiniciar() {
    borrar(CLAVE_SESION)
    guardar(crearDatosDeEjemplo())
  },
}
