import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useBlocker } from 'react-router-dom'
import { ConfirmDialog } from './ConfirmDialog'

interface CambiosSinGuardar {
  avisarCambios(hay: boolean): void
  // Corre la acción, o primero pide confirmar si hay cambios sin guardar.
  intentar(accion: () => void, alCancelar?: () => void): void
}

const Contexto = createContext<CambiosSinGuardar | null>(null)

export function CambiosSinGuardarProvider({ children }: { children: ReactNode }) {
  const [hayCambios, setHayCambios] = useState(false)
  const [pendiente, setPendiente] = useState<{ accion: () => void; alCancelar?: () => void } | null>(null)

  // En una ref: al descartar, la navegación que sigue tiene que pasar sin esperar otro render.
  const bloquear = useRef(false)
  const blocker = useBlocker(() => bloquear.current)

  useEffect(() => {
    if (!hayCambios) return
    const avisar = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', avisar)
    return () => window.removeEventListener('beforeunload', avisar)
  }, [hayCambios])

  const avisarCambios = useCallback((hay: boolean) => {
    bloquear.current = hay
    setHayCambios(hay)
  }, [])

  const intentar = useCallback(
    (accion: () => void, alCancelar?: () => void) => {
      if (hayCambios) setPendiente({ accion, alCancelar })
      else accion()
    },
    [hayCambios],
  )

  const valor = useMemo(() => ({ avisarCambios, intentar }), [avisarCambios, intentar])

  return (
    <Contexto.Provider value={valor}>
      {children}
      <ConfirmDialog
        abierto={pendiente !== null || blocker.state === 'blocked'}
        titulo="¿Descartar los cambios sin guardar?"
        confirmar="Descartar cambios"
        onCancelar={() => {
          pendiente?.alCancelar?.()
          setPendiente(null)
          blocker.reset?.()
        }}
        onConfirmar={() => {
          avisarCambios(false)
          setPendiente(null)
          pendiente?.accion()
          blocker.proceed?.()
        }}
      >
        Marcaste alumnos en esta lista y todavía no la guardaste. Si seguís, esas marcas se pierden.
      </ConfirmDialog>
    </Contexto.Provider>
  )
}

export function useCambiosSinGuardar(): CambiosSinGuardar {
  const contexto = useContext(Contexto)
  if (!contexto) throw new Error('useCambiosSinGuardar debe usarse dentro de CambiosSinGuardarProvider')
  return contexto
}
