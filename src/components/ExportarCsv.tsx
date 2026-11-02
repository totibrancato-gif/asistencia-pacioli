import { Download } from 'lucide-react'
import { useEffect, useState } from 'react'
import { repo } from '../data'
import type { Alumno, Curso, Materia } from '../data/types'
import { generarCsv, nombreDeArchivoCsv } from '../domain/exportCsv'
import { plural } from '../domain/textos'
import { Aviso, MensajeError } from './Estados'

const DURACION_AVISO_MS = 8000

function descargar(texto: string, nombre: string) {
  const url = URL.createObjectURL(new Blob([texto], { type: 'text/csv;charset=utf-8' }))
  const enlace = document.createElement('a')
  enlace.href = url
  enlace.download = nombre
  enlace.hidden = true
  document.body.append(enlace)
  enlace.click()
  enlace.remove()
  // Liberar la URL en el mismo momento puede cortar la descarga.
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

// Fila con la cantidad de listas y la exportación. Sin listas, solo la cantidad; sin materia elegida, la indicación.
// Usar con key por materia para que la confirmación no quede de otra materia.
export function ExportarCsv({
  materia,
  materias,
  cursos,
  cantidadListas,
}: {
  materia: Materia | null
  materias: Materia[]
  cursos: Curso[]
  cantidadListas: number
}) {
  const [exportando, setExportando] = useState(false)
  const [aviso, setAviso] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!aviso) return
    const temporizador = setTimeout(() => setAviso(null), DURACION_AVISO_MS)
    return () => clearTimeout(temporizador)
  }, [aviso])

  async function exportar() {
    if (!materia) return
    setExportando(true)
    setAviso(null)
    setError(null)
    try {
      const [listas, usuarios] = await Promise.all([repo.listarListas(materia.id), repo.listarUsuarios()])
      const alumnos = usuarios.filter((u): u is Alumno => u.rol === 'alumno')
      const nombre = nombreDeArchivoCsv(materia, materias, cursos)
      descargar(generarCsv(materia, listas, alumnos), nombre)
      setAviso(`Archivo exportado: ${nombre}`)
    } catch {
      setError('No se pudo exportar el archivo. Probá de nuevo; si sigue fallando, reiniciá la demo.')
    } finally {
      setExportando(false)
    }
  }

  return (
    <div className="mb-2">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p aria-live="polite" className="text-sm text-tinta-suave">
          {plural(cantidadListas, 'lista', 'listas')}
        </p>
        {cantidadListas > 0 &&
          (materia ? (
            <button type="button" className="btn btn-secundario" disabled={exportando} onClick={exportar}>
              <Download aria-hidden className="size-4" />
              Exportar a Excel (CSV)
            </button>
          ) : (
            <p className="text-sm text-tinta-suave">Elegí una materia para exportarla a Excel.</p>
          ))}
      </div>
      {aviso && <Aviso>{aviso}</Aviso>}
      {error && (
        <div className="mt-4">
          <MensajeError>{error}</MensajeError>
        </div>
      )}
    </div>
  )
}
