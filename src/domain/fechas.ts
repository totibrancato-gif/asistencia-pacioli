// AAAA-MM-DD en hora local. toISOString usaría UTC y de noche daría el día siguiente.
export function fechaLocal(fecha: Date): string {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')
  return `${fecha.getFullYear()}-${mes}-${dia}`
}

// new Date('AAAA-MM-DD') la leería como UTC y en Argentina mostraría el día anterior.
export function fechaDesdeTexto(texto: string): Date {
  const [anio, mes, dia] = texto.split('-').map(Number)
  return new Date(anio, mes - 1, dia)
}

// Rechaza formatos raros y días que no existen, como 2026-02-31.
export function esFechaValida(texto: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false
  return fechaLocal(fechaDesdeTexto(texto)) === texto
}

export function esFechaFutura(texto: string, hoy = fechaLocal(new Date())): boolean {
  return texto > hoy
}

// "26/10/2026"
export function formatearFechaNumerica(texto: string): string {
  const [anio, mes, dia] = texto.split('-')
  return `${dia}/${mes}/${anio}`
}

const FORMATO_LARGO = new Intl.DateTimeFormat('es-AR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

const FORMATO_CORTO = new Intl.DateTimeFormat('es-AR', { weekday: 'short', day: 'numeric', month: 'short' })

// "lun 26 oct"
export function formatearFechaCorta(texto: string): string {
  return FORMATO_CORTO.format(fechaDesdeTexto(texto)).replace(/[.,]/g, '').replace(/\s+de\s+/g, ' ')
}

// "Lunes 26 de octubre de 2026"
export function formatearFecha(texto: string): string {
  const fecha = FORMATO_LARGO.format(fechaDesdeTexto(texto)).replace(',', '')
  return fecha.charAt(0).toUpperCase() + fecha.slice(1)
}
