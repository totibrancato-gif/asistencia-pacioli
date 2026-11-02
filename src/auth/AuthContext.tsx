import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { repo } from '../data'
import type { Rol, Usuario } from '../data/types'

interface Auth {
  usuario: Usuario | null
  cargando: boolean
  aviso: string | null
  ingresar(usuario: string, contrasena: string): Promise<boolean>
  salir(): Promise<void>
  reiniciarDemo(): Promise<void>
}

const AuthContext = createContext<Auth | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null)
  const [cargando, setCargando] = useState(true)
  const [aviso, setAviso] = useState<string | null>(null)

  useEffect(() => {
    repo.usuarioActual().then((actual) => {
      setUsuario(actual)
      setCargando(false)
    })
  }, [])

  const ingresar = useCallback(async (nombre: string, contrasena: string) => {
    const encontrado = await repo.iniciarSesion(nombre, contrasena)
    setUsuario(encontrado)
    setAviso(null)
    return encontrado !== null
  }, [])

  const salir = useCallback(async () => {
    await repo.cerrarSesion()
    setUsuario(null)
  }, [])

  const reiniciarDemo = useCallback(async () => {
    await repo.reiniciar()
    setUsuario(null)
    setAviso('La demo volvió a los datos de ejemplo.')
  }, [])

  const valor = useMemo(
    () => ({ usuario, cargando, aviso, ingresar, salir, reiniciarDemo }),
    [usuario, cargando, aviso, ingresar, salir, reiniciarDemo],
  )

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}

export function useAuth(): Auth {
  const auth = useContext(AuthContext)
  if (!auth) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return auth
}

export const INICIO_POR_ROL: Record<Rol, string> = {
  admin: '/admin',
  profesor: '/profesor',
  alumno: '/alumno',
}
