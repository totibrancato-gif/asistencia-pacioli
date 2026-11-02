import { useEffect } from 'react'

// Solo en memoria: pasar de Pasar lista a Historial conserva la materia.
// elegirMateria la valida contra las materias del profesor, así que no cruza entre usuarios.
let reciente: string | null = null

export function materiaReciente(): string | null {
  return reciente
}

export function useRecordarMateria(materiaId: string | null): void {
  useEffect(() => {
    if (materiaId) reciente = materiaId
  }, [materiaId])
}
