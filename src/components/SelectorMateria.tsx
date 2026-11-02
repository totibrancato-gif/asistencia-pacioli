import type { Curso, Materia } from '../data/types'
import { nombreDeMateria } from '../domain/asistencia'
import { MensajeError } from './Estados'

export function SelectorMateria({
  id,
  opciones,
  todas,
  cursos,
  valor,
  vacia,
  onCambiar,
}: {
  id: string
  opciones: Materia[]
  todas: Materia[] // Para aclarar nombres repetidos aunque la otra materia no esté entre las opciones.
  cursos: Curso[]
  valor: string
  vacia?: string
  onCambiar(materiaId: string): void
}) {
  return (
    <>
      <label htmlFor={id} className="etiqueta">
        Materia
      </label>
      <select id={id} className="campo" value={valor} onChange={(e) => onCambiar(e.target.value)}>
        {vacia && <option value="">{vacia}</option>}
        {cursos
          .filter((curso) => opciones.some((m) => m.cursoId === curso.id))
          .map((curso) => (
            <optgroup key={curso.id} label={curso.nombre}>
              {opciones
                .filter((m) => m.cursoId === curso.id)
                .map((m) => (
                  <option key={m.id} value={m.id}>
                    {nombreDeMateria(m, todas, cursos)}
                  </option>
                ))}
            </optgroup>
          ))}
      </select>
    </>
  )
}

export function AvisoMateriaAjena() {
  return <MensajeError>La materia del enlace no está entre las tuyas, así que no se muestra. Elegí una de tus materias.</MensajeError>
}
