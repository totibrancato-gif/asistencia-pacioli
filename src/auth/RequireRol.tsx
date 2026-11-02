import { Navigate, Outlet } from 'react-router-dom'
import type { Rol } from '../data/types'
import { INICIO_POR_ROL, useAuth } from './AuthContext'

// Sin sesión lleva al login; con el rol equivocado, a la pantalla propia.
// En la demo esto solo ordena las pantallas: la seguridad real va en el servidor.
export function RequireRol({ rol }: { rol: Rol }) {
  const { usuario, cargando } = useAuth()
  if (cargando) return null
  if (!usuario) return <Navigate to="/login" replace />
  if (usuario.rol !== rol) return <Navigate to={INICIO_POR_ROL[usuario.rol]} replace />
  return <Outlet />
}
