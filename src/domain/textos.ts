import type { Rol } from '../data/types'

export const NOMBRE_ROL: Record<Rol, string> = {
  admin: 'Administrador',
  profesor: 'Profesor',
  alumno: 'Alumno',
}

// Para buscar y comparar sin que importen mayúsculas, acentos ni espacios de más.
export function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ')
}

export function plural(cantidad: number, singular: string, varios: string): string {
  return `${cantidad} ${cantidad === 1 ? singular : varios}`
}
