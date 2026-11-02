import { Check, Clock, Minus, X, type LucideIcon } from 'lucide-react'
import type { EstadoAsistencia } from '../data/types'
import type { TotalesLista } from '../domain/asistencia'

const ESTADOS: Record<EstadoAsistencia, { texto: string; icono: LucideIcon; clase: string }> = {
  presente: { texto: 'Presente', icono: Check, clase: 'estado-presente' },
  ausente: { texto: 'Ausente', icono: X, clase: 'estado-ausente' },
  tarde: { texto: 'Tarde', icono: Clock, clase: 'estado-tarde' },
}

const SIN_DATO = { texto: 'Sin dato', icono: Minus, clase: 'estado-sin-dato' }

export function EtiquetaEstado({ estado, cantidad }: { estado: EstadoAsistencia | null; cantidad?: number }) {
  const { texto, icono: Icono, clase } = estado ? ESTADOS[estado] : SIN_DATO
  return (
    <span className={`estado ${clase}`}>
      <Icono aria-hidden className="size-4" />
      {texto}
      {cantidad !== undefined && `: ${cantidad}`}
    </span>
  )
}

export function Totales({ totales, sinDato = 0 }: { totales: TotalesLista; sinDato?: number }) {
  return (
    <span className="flex flex-wrap gap-1.5 lg:flex-nowrap">
      <EtiquetaEstado estado="presente" cantidad={totales.presente} />
      <EtiquetaEstado estado="ausente" cantidad={totales.ausente} />
      <EtiquetaEstado estado="tarde" cantidad={totales.tarde} />
      {sinDato > 0 && <EtiquetaEstado estado={null} cantidad={sinDato} />}
    </span>
  )
}
