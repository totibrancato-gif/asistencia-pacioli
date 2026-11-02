import { useCallback, useEffect, useRef, useState } from 'react'

// Carga datos del repositorio. Las pantallas reciben siempre carga, error y datos.
// Vuelve a cargar cuando cambian las dependencias; mientras tanto no muestra los datos anteriores.
// Si llega una respuesta vieja, se descarta.
export function useDatos<T>(cargar: () => Promise<T>, dependencias: readonly unknown[] = []) {
  const clave = JSON.stringify(dependencias)
  const [resultado, setResultado] = useState<{ clave: string; datos: T | null; error: string | null }>({
    clave,
    datos: null,
    error: null,
  })
  const ultimoPedido = useRef(0)
  const cargarActual = useRef(cargar)
  const claveActual = useRef(clave)
  useEffect(() => {
    cargarActual.current = cargar
    claveActual.current = clave
  })

  const recargar = useCallback(() => {
    const pedido = ++ultimoPedido.current
    const paraClave = claveActual.current
    return cargarActual
      .current()
      .then((datos) => {
        if (pedido === ultimoPedido.current) setResultado({ clave: paraClave, datos, error: null })
      })
      .catch(() => {
        if (pedido === ultimoPedido.current) {
          setResultado({ clave: paraClave, datos: null, error: 'No se pudieron cargar los datos. Probá reiniciar la demo.' })
        }
      })
  }, [])

  useEffect(() => {
    recargar()
  }, [clave, recargar])

  const vigente = resultado.clave === clave
  return { datos: vigente ? resultado.datos : null, error: vigente ? resultado.error : null, recargar }
}
