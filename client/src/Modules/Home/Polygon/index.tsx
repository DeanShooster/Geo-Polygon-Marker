import { useDictionary } from '../../../Context/DictionaryContext'
import './index.scss'

type PolygonPanelProps = {
  toolsOpen: boolean
  drawing: boolean
  pointCount: number
  canSave: boolean
  canDelete: boolean
  pending: boolean
  onAdd: () => void
  onSave: () => void
  onDelete: () => void
}

export function Polygon({
  toolsOpen,
  drawing,
  pointCount,
  canSave,
  canDelete,
  pending,
  onAdd,
  onSave,
  onDelete,
}: PolygonPanelProps) {
  const { get } = useDictionary()

  return (
    <section className="polygon-panel" aria-labelledby="polygon-heading">
      <h2 id="polygon-heading">{get('Polygon.Title')}</h2>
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
            <button type="button" onClick={onAdd} disabled={drawing || pending}>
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
      <p className="hint">
        {drawing
          ? get('Polygon.Drawing', { count: pointCount, suffix: pointCount === 1 ? '' : 's' })
          : get('Polygon.Hint')}
      </p>
    </section>
  )
}
