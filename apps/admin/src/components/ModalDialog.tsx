import React, { useEffect, useId, useRef } from 'react'

interface ModalDialogProps {
  open: boolean
  onClose?: () => void
  title: string
  subtitle?: string
  maxWidth?: string
  closeOnBackdrop?: boolean
  children: React.ReactNode
}

/**
 * Accessible native <dialog> modal following modern-web-guidance:
 * - Opens with showModal() for native top-layer, inert background, and Esc handling.
 * - Supports click-outside dismissal when closeOnBackdrop=true (with Safari pointer fallback).
 */
export default function ModalDialog({
  open,
  onClose,
  title,
  subtitle,
  maxWidth = 'max-w-[640px]',
  closeOnBackdrop = true,
  children,
}: ModalDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null)
  const titleId = useId()
  const pressedOutsideRef = useRef(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open && !dialog.open) {
      dialog.showModal()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    const handleCancel = (e: Event) => {
      e.preventDefault()
      onClose?.()
    }
    const handleClose = () => {
      dialog.returnValue = ''
      if (open) onClose?.()
    }

    dialog.addEventListener('cancel', handleCancel)
    dialog.addEventListener('close', handleClose)
    return () => {
      dialog.removeEventListener('cancel', handleCancel)
      dialog.removeEventListener('close', handleClose)
    }
  }, [open, onClose])

  const isOutside = (e: React.PointerEvent<HTMLDialogElement>, dialog: HTMLDialogElement): boolean => {
    const r = dialog.getBoundingClientRect()
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
  }

  return (
    <dialog
      ref={dialogRef}
      closedby={closeOnBackdrop ? 'any' : 'closerequest'}
      aria-labelledby={titleId}
      onPointerDown={(e) => {
        const dialog = dialogRef.current
        if (!dialog || !closeOnBackdrop) return
        pressedOutsideRef.current = isOutside(e, dialog)
      }}
      onPointerUp={(e) => {
        const dialog = dialogRef.current
        if (!dialog || !closeOnBackdrop) return
        if (pressedOutsideRef.current && isOutside(e, dialog)) {
          onClose?.()
        }
        pressedOutsideRef.current = false
      }}
      className={`m-auto w-[calc(100%-24px)] ${maxWidth} max-h-[90dvh] overflow-y-auto rounded-[20px] border-2 border-ink bg-cream p-0 text-ink shadow-[0_28px_64px_-16px_rgba(0,0,0,0.45)]`}
    >
      <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-black/10 bg-cream px-6 py-4">
        <div className="min-w-0">
          <h1 id={titleId} className="m-0 font-brand text-[24px] leading-tight tracking-[-0.02em] text-ink uppercase">
            {title}
          </h1>
          {subtitle && (
            <p className="m-0 mt-1 font-mono text-[12px] text-muted">{subtitle}</p>
          )}
        </div>
        <button
          type="button"
          onClick={() => onClose?.()}
          aria-label="Close dialog"
          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border-[1.5px] border-black/15 bg-paper font-body text-[20px] leading-none text-ink transition-colors hover:bg-ink hover:text-cream"
        >
          ×
        </button>
      </div>
      <div className="p-6">{children}</div>
    </dialog>
  )
}
