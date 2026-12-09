import { useEffect } from 'react'
import type { MouseEvent, ReactNode } from 'react'
import { createPortal } from 'react-dom'
import './index.scss'

type ModalProps = {
  isOpen: boolean
  onClose: () => void
  children: ReactNode
  className?: string
}

export function Modal({ isOpen, onClose, children, className }: ModalProps) {
  useEffect(() => {
    if (!isOpen) {
      return
    }

    const html = document.documentElement
    const previousBodyOverflow = document.body.style.overflow
    const previousHtmlOverflow = html.style.overflow

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    function preventBackgroundScroll(event: Event) {
      const target = event.target
      if (!(target instanceof Element)) {
        return
      }
      if (target.closest('.modal-module .card')) {
        return
      }
      event.preventDefault()
    }

    html.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('wheel', preventBackgroundScroll, { passive: false })
    document.addEventListener('touchmove', preventBackgroundScroll, { passive: false })

    return () => {
      html.style.overflow = previousHtmlOverflow
      document.body.style.overflow = previousBodyOverflow
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('wheel', preventBackgroundScroll)
      document.removeEventListener('touchmove', preventBackgroundScroll)
    }
  }, [isOpen, onClose])

  if (!isOpen) {
    return null
  }

  function handleOverlayClick(event: MouseEvent<HTMLDivElement>) {
    if (event.target === event.currentTarget) {
      onClose()
    }
  }

  return createPortal(
    <div className="modal-module" onClick={handleOverlayClick}>
      <div className={className ? `card ${className}` : 'card'}>
        <button type="button" className="close" onClick={onClose}>
          ×
        </button>
        <div>{children}</div>
      </div>
    </div>,
    document.body,
  )
}
