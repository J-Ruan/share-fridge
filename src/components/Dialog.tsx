import { useEffect, useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

type DialogProps = {
  title: string
  onClose: () => void
  busy?: boolean
  children: ReactNode
}

export default function Dialog({
  title,
  onClose,
  busy = false,
  children,
}: DialogProps) {
  const titleId = useId()
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const element = dialog.current!
    const previous =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    if (element.showModal) element.showModal()
    else element.setAttribute('open', '')
    return () => {
      if (element.close) element.close()
      document.body.style.overflow = overflow
      previous?.focus({ preventScroll: true })
    }
  }, [])

  return createPortal(
    <dialog
      ref={dialog}
      className="ui-dialog ui-glass"
      aria-modal="true"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        if (!busy) onClose()
      }}
      onClick={(event) => {
        if (!busy && event.target === event.currentTarget) onClose()
      }}
    >
      <div className="ui-dialog-content">
        <header>
          <h2 id={titleId}>{title}</h2>
          <button
            type="button"
            className="ui-icon-button"
            aria-label="关闭弹窗"
            disabled={busy}
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </header>
        {children}
      </div>
    </dialog>,
    document.body,
  )
}
