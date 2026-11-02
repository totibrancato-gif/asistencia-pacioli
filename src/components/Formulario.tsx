import { CircleAlert } from 'lucide-react'
import { flushSync } from 'react-dom'

export type Errores<C extends string> = Partial<Record<C, string>>

export function idCampo(campo: string): string {
  return `campo-${campo}`
}

// Atributos para que el campo anuncie su error.
export function propsError(campo: string, error?: string) {
  return { 'aria-invalid': error ? true : undefined, 'aria-describedby': error ? `error-${campo}` : undefined }
}

export function ErrorCampo({ campo, mensaje }: { campo: string; mensaje?: string }) {
  if (!mensaje) return null
  return (
    <p id={`error-${campo}`} className="error-campo">
      <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
      {mensaje}
    </p>
  )
}

// Muestra los errores ya mismo y lleva el foco al primero, en el orden del formulario.
export function mostrarErrores<C extends string>(
  errores: Errores<C>,
  orden: readonly C[],
  setErrores: (errores: Errores<C>) => void,
) {
  flushSync(() => setErrores(errores))
  const primero = orden.find((campo) => errores[campo])
  if (primero) document.getElementById(idCampo(primero))?.focus()
}
