import { RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { ConfirmDialog } from './ConfirmDialog'

// Aviso de demostración y botón para volver a los datos de ejemplo.
export function DemoBar({ onReiniciada }: { onReiniciada?: () => void }) {
  const { reiniciarDemo } = useAuth()
  const [confirmando, setConfirmando] = useState(false)

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm text-tinta-suave">
      <p>
        <span className="font-medium">Versión de demostración.</span>{' '}
        Los cambios se guardan solo en este dispositivo.
      </p>
      <button type="button" className="btn-texto" onClick={() => setConfirmando(true)}>
        <RotateCcw aria-hidden className="size-4" />
        Reiniciar demo
      </button>
      <ConfirmDialog
        abierto={confirmando}
        titulo="¿Reiniciar la demo?"
        confirmar="Reiniciar demo"
        onCancelar={() => setConfirmando(false)}
        onConfirmar={async () => {
          setConfirmando(false)
          await reiniciarDemo()
          onReiniciada?.()
        }}
      >
        Se borran los cambios hechos en este dispositivo, se vuelve a los datos de ejemplo y se cierra la sesión.
      </ConfirmDialog>
    </div>
  )
}
