import { TriangleAlert } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { LIMITE_FALTAS } from '../domain/asistencia'
import { plural } from '../domain/textos'

export function VistasAsistencia() {
  return (
    <nav aria-label="Vistas de asistencia" className="vistas">
      <NavLink to="/admin/asistencia" end className="btn btn-secundario">
        Por clase
      </NavLink>
      <NavLink to="/admin/asistencia/alumnos" end className="btn btn-secundario">
        Por alumno
      </NavLink>
    </nav>
  )
}

export function EtiquetaMuchasFaltas() {
  return (
    <span className="estado estado-ausente">
      <TriangleAlert aria-hidden className="size-4" />
      Muchas faltas
    </span>
  )
}

export function AvisoFaltas({ cantidad, enlace = false }: { cantidad: number; enlace?: boolean }) {
  if (cantidad === 0) return null
  return (
    <div className="mt-4 flex gap-2 rounded-lg bg-peligro-fondo px-4 py-3 text-peligro">
      <TriangleAlert aria-hidden className="mt-0.5 size-5 shrink-0" />
      <p>
        {plural(cantidad, 'alumno supera', 'alumnos superan')} el {LIMITE_FALTAS} % de faltas.{' '}
        {enlace && (
          <Link to="/admin/asistencia/alumnos?mostrar=faltas" className="font-semibold whitespace-nowrap underline underline-offset-3">
            Ver quiénes son
          </Link>
        )}
      </p>
    </div>
  )
}
