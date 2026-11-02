import type { ReactNode } from 'react'

// Tabla en pantallas anchas; en celular cada fila se apila con sus rótulos, sin scroll horizontal.
// Los roles explícitos conservan la semántica de tabla cuando el CSS cambia el display.
export function TablaApilable({
  etiqueta,
  columnas,
  children,
}: {
  etiqueta: string
  columnas: { titulo: string; numero?: boolean; acciones?: boolean }[]
  children: ReactNode
}) {
  return (
    <table role="table" aria-label={etiqueta} className="tabla tabla-apilable">
      <thead role="rowgroup">
        <tr role="row">
          {columnas.map((c) => (
            <th key={c.titulo} role="columnheader" className={c.numero || c.acciones ? 'derecha' : undefined}>
              {c.titulo}
            </th>
          ))}
        </tr>
      </thead>
      <tbody role="rowgroup">{children}</tbody>
    </table>
  )
}

export function Fila({ children }: { children: ReactNode }) {
  return <tr role="row">{children}</tr>
}

const CLASE_TIPO = { principal: 'celda-principal', numero: 'derecha', acciones: 'celda-acciones derecha' }

export function Celda({
  rotulo,
  tipo,
  children,
}: {
  rotulo: string
  tipo?: keyof typeof CLASE_TIPO
  children: ReactNode
}) {
  return (
    <td role="cell" data-rotulo={rotulo} className={tipo && CLASE_TIPO[tipo]}>
      <span>{children}</span>
    </td>
  )
}
