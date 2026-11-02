import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

// Confirmación que llega de otra pantalla por el estado de la ruta. Se limpia para que no reaparezca al recargar.
export function useAvisoDeRuta() {
  const location = useLocation()
  const navigate = useNavigate()
  const recibido = (location.state as { aviso?: string } | null)?.aviso ?? null
  const [aviso, setAviso] = useState(recibido)

  useEffect(() => {
    if (recibido) navigate(location.pathname + location.search, { replace: true, state: null })
  }, [recibido, navigate, location.pathname, location.search])

  return [aviso, setAviso] as const
}
