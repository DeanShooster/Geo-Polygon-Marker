import { useEffect, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Modal } from '../../../../Components/Modal'
import { useDictionary } from '../../../../Context/DictionaryContext'
import './index.scss'

const maxMarkBytes = 512 * 1024
const markTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/gif']

type PolygonNameDialogProps = {
  open: boolean
  title: string
  prompt: string
  defaultName: string
  markLabel?: string
  pending: boolean
  onClose: () => void
  onConfirm: (name: string, mark: string | null) => void
}

export function PolygonNameDialog({
  open,
  title,
  prompt,
  defaultName,
  markLabel,
  pending,
  onClose,
  onConfirm,
}: PolygonNameDialogProps) {
  const { get } = useDictionary()
  const [name, setName] = useState(defaultName)
  const [mark, setMark] = useState<string | null>(null)
  const [markError, setMarkError] = useState<string | null>(null)

  useEffect(() => {
    if (open) {
      setName(defaultName)
      setMark(null)
      setMarkError(null)
    }
  }, [defaultName, open])

  function chooseMark(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) {
      return
    }

    if (!markTypes.includes(file.type) || file.size > maxMarkBytes) {
      setMark(null)
      setMarkError(get('Objects.MarkInvalid'))
      event.target.value = ''
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      setMark(typeof reader.result === 'string' ? reader.result : null)
      setMarkError(null)
    }
    reader.readAsDataURL(file)
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = name.trim()
    if (!trimmed || pending || markError) {
      return
    }
    onConfirm(trimmed, markLabel ? mark : null)
  }

  return (
    <Modal isOpen={open} onClose={pending ? () => undefined : onClose}>
      <form className="name-dialog" onSubmit={submit}>
        <h2>{title}</h2>
        <p>{prompt}</p>
        <label>
          {get('Polygon.NameLabel')}
          <input
            value={name}
            autoFocus
            onChange={(event) => setName(event.target.value)}
            onFocus={(event) => event.target.select()}
          />
        </label>
        {markLabel && (
          <label>
            {markLabel}
            <input type="file" accept={markTypes.join(',')} onChange={chooseMark} />
            <span className="name-dialog__note">{get('Objects.MarkHint')}</span>
            {mark && <img className="name-dialog__mark" src={mark} alt="" />}
            {markError && <span className="name-dialog__error">{markError}</span>}
          </label>
        )}
        <button type="submit" disabled={pending || name.trim() === '' || markError !== null}>
          {get('General.Save')}
        </button>
      </form>
    </Modal>
  )
}
