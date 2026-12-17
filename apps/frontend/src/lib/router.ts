let current =
  typeof window !== 'undefined' ? window.location.pathname.replace(/\/$/, '') || '/' : '/'

const listeners = new Set<(path: string) => void>()

export function getPath(): string {
  return current
}

export function navigate(to: string): void {
  const next = to.replace(/\/$/, '') || '/'
  if (next === current) return
  const url = new URL(next, window.location.origin)
  window.history.pushState(null, '', url.pathname + url.search + url.hash)
  current = next
  for (const fn of listeners) {
    try {
      fn(next)
    } catch {
      // ignore listener errors
    }
  }
}

export function syncPathFromUrl(): void {
  current = typeof window !== 'undefined' ? window.location.pathname.replace(/\/$/, '') || '/' : '/'
}

export function subscribe(fn: (path: string) => void): () => void {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
