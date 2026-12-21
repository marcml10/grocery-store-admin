import type { ReactNode } from 'react'
import { useEffect } from 'react'
import { Icon } from './Icon.tsx'

interface ConfirmModalProps {
  open: boolean
  title: string
  confirmLabel: string
  cancelLabel?: string
  destructive?: boolean
  pending?: boolean
  disabled?: boolean
  error?: string | null
  onClose: () => void
  onConfirm: () => void
  children: ReactNode
}

export function ConfirmModal({
  open,
  title,
  confirmLabel,
  cancelLabel = 'Cancel',
  destructive = false,
  pending = false,
  disabled = false,
  error = null,
  onClose,
  onConfirm,
  children,
}: ConfirmModalProps) {
  useEffect(() => {
    if (!open) {
      return
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !pending) {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, pending, onClose])

  if (!open) {
    return null
  }

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget && !pending) {
          onClose()
        }
      }}
    >
      <div
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
      >
        <div className="modal-header">
          <h2 id="confirm-modal-title" className="text-headline-md">
            {title}
          </h2>
          <button
            type="button"
            className="btn btn-icon"
            aria-label="Close modal"
            disabled={pending}
            onClick={onClose}
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        <div className="modal-body">
          {children}
          {error ? (
            <div className="alert alert-error" role="alert">
              <Icon name="error" size={18} />
              <span>{error}</span>
            </div>
          ) : null}
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-secondary"
            disabled={pending}
            onClick={onClose}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            className={destructive ? 'btn btn-destructive' : 'btn btn-primary'}
            disabled={pending || disabled}
            onClick={onConfirm}
          >
            {pending ? 'Processing…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
