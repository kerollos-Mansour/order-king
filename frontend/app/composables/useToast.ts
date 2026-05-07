/**
 * useToast — push success/error/info toasts from anywhere.
 */
export function useToast() {
  const state = useState<{ id: number; message: string; type: 'success' | 'error' | 'info' }[]>(
    'toasts',
    () => [],
  )
  let counter = 0

  function show(message: string, type: 'success' | 'error' | 'info' = 'info', duration = 3500) {
    const id = ++counter
    state.value = [...state.value, { id, message, type }]
    setTimeout(() => {
      state.value = state.value.filter((t) => t.id !== id)
    }, duration)
  }

  return {
    success: (msg: string) => show(msg, 'success'),
    error: (msg: string) => show(msg, 'error'),
    info: (msg: string) => show(msg, 'info'),
  }
}
