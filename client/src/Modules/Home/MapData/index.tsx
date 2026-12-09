import { Fragment, useState } from 'react'
import type { LatLngPoint } from '../../../Api/polygons'
import { useDictionary } from '../../../Context/DictionaryContext'
import { formatCoordinate } from '../../../Util/table'
import type { TableEntry } from '../../../Util/table'
import type { Selection } from '../types'
import './index.scss'

type MapDataPanelProps = {
  rows: TableEntry[]
  loading: boolean
  pending: boolean
  selection: Selection | null
  onShow: (selection: Selection, points: LatLngPoint[]) => void
  onDelete: (row: TableEntry) => void
}

export function MapData({ rows, loading, pending, selection, onShow, onDelete }: MapDataPanelProps) {
  const { get } = useDictionary()
  const [openIds, setOpenIds] = useState<string[]>([])
  const blanks = rows.length === 0 ? 4 : 0

  function showPolygon(row: TableEntry) {
    onShow(
      { kind: 'polygon', id: row.id, source: 'saved' },
      row.points.map((point) => ({ lat: point.lat, lng: point.lng })),
    )
    setOpenIds((current) =>
      current.includes(row.id) ? current.filter((item) => item !== row.id) : [...current, row.id],
    )
  }

  return (
    <section className="data-panel" aria-labelledby="data-heading">
      <h2 id="data-heading">{get('MapData.Title')}</h2>
      {loading && <p className="hint">{get('MapData.Loading')}</p>}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>{get('MapData.Object')}</th>
              <th>{get('MapData.Lat')}</th>
              <th>{get('MapData.Lon')}</th>
              <th className="col-delete">
                <span className="sr-only">{get('General.Delete')}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const open = row.kind === 'polygon' && openIds.includes(row.id)
              const selected = selection?.id === row.id
              return (
                <Fragment key={row.key}>
                  <tr
                    className={selected ? 'is-selected' : undefined}
                    aria-expanded={row.kind === 'polygon' ? open : undefined}
                    onClick={() =>
                      row.kind === 'polygon'
                        ? showPolygon(row)
                        : onShow({ kind: 'object', id: row.id, source: 'saved' }, [{ lat: row.lat, lng: row.lng }])
                    }
                  >
                    <td>
                      {row.kind === 'polygon' && (
                        <span className={open ? 'row-toggle is-open' : 'row-toggle'} aria-hidden="true" />
                      )}
                      {row.name}
                    </td>
                    <td>{formatCoordinate(row.lat)}</td>
                    <td>{formatCoordinate(row.lng)}</td>
                    <td className="col-delete">
                      <button
                        type="button"
                        className="row-delete"
                        aria-label={get('MapData.Delete', { name: row.name })}
                        disabled={pending}
                        onClick={(event) => {
                          event.stopPropagation()
                          onDelete(row)
                        }}
                      >
                        ×
                      </button>
                    </td>
                  </tr>
                  {open &&
                    row.points.map((point) => (
                      <tr
                        key={point.key}
                        className="is-point"
                        onClick={() =>
                          onShow({ kind: 'polygon', id: row.id, source: 'saved' }, [{ lat: point.lat, lng: point.lng }])
                        }
                      >
                        <td>{point.label}</td>
                        <td>{formatCoordinate(point.lat)}</td>
                        <td>{formatCoordinate(point.lng)}</td>
                        <td />
                      </tr>
                    ))}
                </Fragment>
              )
            })}
            {Array.from({ length: blanks }, (_, index) => (
              <tr key={`empty-${index}`}>
                <td>&nbsp;</td>
                <td>&nbsp;</td>
                <td>&nbsp;</td>
                <td />
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
