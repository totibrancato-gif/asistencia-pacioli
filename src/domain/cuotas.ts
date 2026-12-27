import type { Alumno, CuotaPaga } from '../data/types'

// Los cursos del instituto arrancan en marzo: enero y febrero no llevan cuota.
const MESES_SIN_CUOTA = [1, 2]

// AAAA-MM
export function periodoDe(fecha: Date): string {
  return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}`
}

export function periodosEntre(desde: string, hasta: string): string[] {
  const periodos: string[] = []
  let [anio, mes] = desde.split('-').map(Number)
  const [anioFin, mesFin] = hasta.split('-').map(Number)
  while (anio < anioFin || (anio === anioFin && mes <= mesFin)) {
    if (!MESES_SIN_CUOTA.includes(mes)) periodos.push(`${anio}-${String(mes).padStart(2, '0')}`)
    mes++
    if (mes > 12) {
      mes = 1
      anio++
    }
  }
  return periodos
}

// El último mes que lleva cuota: en enero y febrero es diciembre del año anterior.
export function ultimoPeriodoConCuota(periodo: string): string {
  const [anio, mes] = periodo.split('-').map(Number)
  return MESES_SIN_CUOTA.includes(mes) ? `${anio - 1}-12` : periodo
}

// El primer mes que paga quien se sumó en ese período: si se sumó en enero o febrero, marzo.
export function primerPeriodoConCuota(periodo: string): string {
  const [anio, mes] = periodo.split('-').map(Number)
  return MESES_SIN_CUOTA.includes(mes) ? `${anio}-03` : periodo
}

export function estaPaga(alumnoId: string, periodo: string, pagas: CuotaPaga[]): boolean {
  return pagas.some((p) => p.alumnoId === alumnoId && p.periodo === periodo)
}

// Las cuotas sin marcar como pagas, desde que el alumno se sumó hasta el mes actual.
export function cuotasAdeudadas(alumno: Alumno, pagas: CuotaPaga[], actual: string): string[] {
  return periodosEntre(alumno.cuotasDesde, actual).filter((p) => !estaPaga(alumno.id, p, pagas))
}
