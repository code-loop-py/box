type Listener = () => void

const listeners = new Set<Listener>()

/**
 * Aviso global para que las vistas con fetch en el cliente vuelvan a pedir sus
 * datos después de una mutación (crear usuario, reservar, registrar un pago…).
 */
export function notifyDataChange(): void {
  listeners.forEach((listener) => listener())
}

export function subscribeDataChange(listener: Listener): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
