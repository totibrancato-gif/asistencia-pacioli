import { useEffect, useRef, type ReactNode } from 'react'

interface Props {
  abierto: boolean
  titulo: string
  children: ReactNode
  confirmar: string
  onConfirmar(): void
  onCancelar(): void
}

export function ConfirmDialog({ abierto, titulo, children, confirmar, onConfirmar, onCancelar }: Props) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialogo = ref.current
    if (!dialogo) return
    if (abierto && !dialogo.open) dialogo.showModal()
    if (!abierto && dialogo.open) dialogo.close()
  }, [abierto])

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        onCancelar()
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl bg-panel p-6 text-tinta shadow-[0_16px_48px_rgb(1_77_26/0.2)] backdrop:bg-tinta/50"
    >
      <h2 className="subtitulo">{titulo}</h2>
      <div className="mt-2 text-tinta-suave">{children}</div>
      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" className="btn btn-secundario" onClick={onCancelar}>
          Cancelar
        </button>
        <button type="button" className="btn btn-peligro" onClick={onConfirmar}>
          {confirmar}
        </button>
      </div>
    </dialog>
  )
}
