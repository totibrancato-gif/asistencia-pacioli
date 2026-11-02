import { ArrowLeft, CircleAlert, CircleCheck, Info } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

export function Cargando() {
  return (
    <div role="status" aria-label="Cargando" className="space-y-3">
      <div className="h-8 w-56 max-w-full animate-pulse rounded bg-linea motion-reduce:animate-none" />
      <div className="h-5 w-80 max-w-full animate-pulse rounded bg-linea/70 motion-reduce:animate-none" />
      <div className="mt-6 h-32 animate-pulse rounded-lg bg-linea/50 motion-reduce:animate-none" />
    </div>
  )
}

export function MensajeError({ children }: { children: string }) {
  return (
    <p role="alert" className="flex gap-2 rounded-lg bg-peligro-fondo px-4 py-3 text-peligro">
      <CircleAlert aria-hidden className="mt-0.5 size-5 shrink-0" />
      {children}
    </p>
  )
}

export function Aviso({ children }: { children: string }) {
  return (
    <p role="status" className="mt-4 flex gap-2 rounded-lg bg-verde-tenue px-4 py-3 text-verde-profundo">
      <CircleCheck aria-hidden className="mt-0.5 size-5 shrink-0" />
      {children}
    </p>
  )
}

export function Nota({ children }: { children: ReactNode }) {
  return (
    <div className="mt-4 flex gap-2 rounded-lg bg-verde-tenue px-4 py-3 text-verde-profundo">
      <Info aria-hidden className="mt-0.5 size-5 shrink-0" />
      <div>{children}</div>
    </div>
  )
}

export function Vacio({ children, accion }: { children: ReactNode; accion?: ReactNode }) {
  return (
    <div className="vacio">
      <p>{children}</p>
      {accion && <div className="mt-3 flex flex-wrap gap-2">{accion}</div>}
    </div>
  )
}

export function EnlaceVolver({ a, children }: { a: string; children: string }) {
  return (
    <Link to={a} className="btn-texto mb-2">
      <ArrowLeft aria-hidden className="size-4" />
      {children}
    </Link>
  )
}

export function NoEncontrado({ mensaje, a, volver }: { mensaje: string; a: string; volver: string }) {
  return (
    <>
      <MensajeError>{mensaje}</MensajeError>
      <div className="mt-2">
        <EnlaceVolver a={a}>{volver}</EnlaceVolver>
      </div>
    </>
  )
}
