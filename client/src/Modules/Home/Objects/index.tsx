import { useDictionary } from '../../../Context/DictionaryContext'
import './index.scss'

type ObjectsPanelProps = {
  toolsOpen: boolean
  placing: boolean
  canSave: boolean
  canDelete: boolean
  pending: boolean
  onAdd: () => void
  onSave: () => void
  onDelete: () => void
}

export function Objects({
  toolsOpen,
  placing,
  canSave,
  canDelete,
  pending,
  onAdd,
  onSave,
  onDelete,
}: ObjectsPanelProps) {
  const { get } = useDictionary()

  return (
    <section className="objects-panel" aria-labelledby="objects-heading">
      <h2 id="objects-heading">{get('Objects.Title')}</h2>
      <div className="button-row">
        {!toolsOpen && (
          <>
            <button type="button" onClick={onAdd}>
              {get('General.Add')}
            </button>
            <button type="button" onClick={onDelete} disabled={!canDelete || pending}>
              {get('General.Delete')}
            </button>
          </>
        )}
        {toolsOpen && (
          <>
            <button type="button" onClick={onAdd} disabled={placing || pending}>
              {get('General.Add')}
            </button>
            <button type="button" onClick={onDelete} disabled={!canDelete || pending}>
              {get('General.Delete')}
            </button>
            <button type="button" onClick={onSave} disabled={!canSave || pending}>
              {get('General.Save')}
            </button>
          </>
        )}
      </div>
      <p className="hint">{placing ? get('Objects.Placing') : get('Objects.Hint')}</p>
    </section>
  )
}
