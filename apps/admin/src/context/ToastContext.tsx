import React, { createContext, useCallback, useContext, useRef, useState } from 'react'

export type ToastTone = 'info' | 'success' | 'warning' | 'error' | 'live'

export interface ToastInput {
  title?: string
  message?: string
  tone?: ToastTone
  duration?: number
}

interface ToastItem extends ToastInput {
  id: number
}

interface ToastContextValue {
  push: (toast: ToastInput) => number
  dismiss: (id: number) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

let toastCounter = 0

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const timersRef = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map())

  const dismiss = useCallback((id: number) => {
    const t = timersRef.current.get(id)
    if (t) {
      clearTimeout(t)
      timersRef.current.delete(id)
    }
    setToasts((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const push = useCallback(
    ({ title, message, tone = 'info', duration = 5000 }: ToastInput) => {
      const id = ++toastCounter
      setToasts((prev) => [...prev.slice(-4), { id, title, message, tone }])
      if (duration > 0) {
        const timer = setTimeout(() => dismiss(id), duration)
        timersRef.current.set(id, timer)
      }
      return id
    },
    [dismiss]
  )

  const pauseTimer = useCallback((id: number) => {
    const t = timersRef.current.get(id)
    if (t) {
      clearTimeout(t)
      timersRef.current.delete(id)
    }
  }, [])

  const resumeTimer = useCallback(
    (id: number) => {
      if (timersRef.current.has(id)) return
      const timer = setTimeout(() => dismiss(id), 3500)
      timersRef.current.set(id, timer)
    },
    [dismiss]
  )

  const toneStyles: Record<ToastTone, string> = {
    info: 'border-ink bg-paper text-ink',
    success: 'border-emerald-700 bg-emerald-50 text-emerald-950',
    warning: 'border-amber-700 bg-amber-50 text-amber-950',
    error: 'border-nb-red bg-red-50 text-red-950',
    live: 'border-nb-red bg-ink text-cream',
  }

  return (
    <ToastContext.Provider value={{ push, dismiss }}>
      {children}
      <div
        role="region"
        aria-label="Notifications"
        aria-live="polite"
        className="pointer-events-none fixed right-4 bottom-4 z-[9999] flex w-full max-w-[380px] flex-col gap-2.5 max-[480px]:right-2 max-[480px]:left-2 max-[480px]:w-auto"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            onMouseEnter={() => pauseTimer(t.id)}
            onMouseLeave={() => resumeTimer(t.id)}
            onFocus={() => pauseTimer(t.id)}
            onBlur={() => resumeTimer(t.id)}
            className={`pointer-events-auto flex items-start justify-between gap-3 rounded-2xl border-2 px-4 py-3 shadow-[0_14px_30px_rgba(0,0,0,0.18)] ${
              toneStyles[t.tone || 'info']
            }`}
          >
            <div className="min-w-0">
              {t.title && (
                <p className="m-0 font-body text-[13px] font-bold tracking-[0.06em] uppercase">
                  {t.title}
                </p>
              )}
              {t.message && (
                <p className="m-0 mt-0.5 font-mono text-[12px] leading-snug opacity-90">
                  {t.message}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              aria-label="Close notification"
              className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-black/10 font-body text-[16px] leading-none text-current hover:bg-black/20"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used inside ToastProvider')
  return ctx
}
