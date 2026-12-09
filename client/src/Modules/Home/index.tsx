import { useState } from 'react'
import { deleteObject, saveObjects, useGetObjects } from '../../Api/objects'
import { deletePolygon, savePolygon, useGetPolygons } from '../../Api/polygons'
import type { LatLngPoint } from '../../Api/polygons'
import { useDictionary } from '../../Context/DictionaryContext'
import { handleErrorMsg } from '../../Util/ErrorHandler'
import { buildTableRows } from '../../Util/table'
import type { TableEntry } from '../../Util/table'
import { Map } from './Map'
import type { MapFocus } from './Map'
import { MapData } from './MapData'
import { Objects } from './Objects'
import { Polygon } from './Polygon'
import { PolygonNameDialog } from './Polygon/NameDialog'
import type { DraftObject, DraftPolygon, Selection } from './types'
import './index.scss'

type MapMode = 'idle' | 'draw-polygon' | 'place-object'

export function Home() {
  const { get } = useDictionary()
  const polygons = useGetPolygons()
  const objects = useGetObjects()
  const [draftPolygons, setDraftPolygons] = useState<DraftPolygon[]>([])
  const [draftObjects, setDraftObjects] = useState<DraftObject[]>([])
  const [drawPoints, setDrawPoints] = useState<LatLngPoint[]>([])
  const [mode, setMode] = useState<MapMode>('idle')
  const [polygonToolsOpen, setPolygonToolsOpen] = useState(false)
  const [objectToolsOpen, setObjectToolsOpen] = useState(false)
  const [selection, setSelection] = useState<Selection | null>(null)
  const [pending, setPending] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [polygonToName, setPolygonToName] = useState<DraftPolygon | null>(null)
  const [objectToName, setObjectToName] = useState<DraftObject | null>(null)
  const [mapFocus, setMapFocus] = useState<MapFocus | null>(null)

  const storedPolygons = polygons.data ?? []
  const storedObjects = objects.data ?? []
  const loadError = polygons.error ?? objects.error

  function addPoint(point: LatLngPoint) {
    setDrawPoints((current) => [...current, point])
  }

  function closePolygon() {
    const id = crypto.randomUUID()
    setDraftPolygons((current) => [
      ...current,
      {
        id,
        name: get('Polygon.Name', { n: storedPolygons.length + current.length + 1 }),
        coordinates: drawPoints,
      },
    ])
    setDrawPoints([])
    setMode('idle')
    setSelection({ kind: 'polygon', id, source: 'draft' })
  }

  function placeObject(point: LatLngPoint) {
    const id = crypto.randomUUID()
    setDraftObjects((current) => [
      ...current,
      {
        id,
        name: get('Objects.Name', { n: storedObjects.length + current.length + 1 }),
        symbol: 'marker',
        lat: point.lat,
        lng: point.lng,
      },
    ])
    setMode('idle')
    setSelection({ kind: 'object', id, source: 'draft' })
  }

  function openPolygonName() {
    if (selection?.kind !== 'polygon' || selection.source !== 'draft') {
      return
    }

    const draft = draftPolygons.find((polygon) => polygon.id === selection.id)
    if (!draft) {
      return
    }

    setPolygonToName(draft)
  }

  async function saveNamedPolygon(name: string) {
    if (!polygonToName) {
      return
    }

    setPending(true)
    setNotice(null)
    try {
      const latest = await savePolygon({ name, coordinates: polygonToName.coordinates })
      await polygons.mutate(latest, { revalidate: false })
      setDraftPolygons((current) => current.filter((polygon) => polygon.id !== polygonToName.id))
      setSelection(null)
      setPolygonToName(null)
    } catch (error) {
      setNotice(handleErrorMsg(error, get('Error.Polygon.Save')))
    } finally {
      setPending(false)
    }
  }

  async function removePolygon() {
    if (mode === 'draw-polygon' && drawPoints.length > 0) {
      setDrawPoints([])
      setMode('idle')
      return
    }

    if (mode === 'draw-polygon') {
      setDrawPoints([])
      setMode('idle')
    }

    if (selection?.kind !== 'polygon') {
      return
    }

    if (selection.source === 'draft') {
      setDraftPolygons((current) => current.filter((polygon) => polygon.id !== selection.id))
      setSelection(null)
      return
    }

    setPending(true)
    setNotice(null)
    try {
      const latest = await deletePolygon(selection.id)
      await polygons.mutate(latest, { revalidate: false })
      setSelection(null)
    } catch (error) {
      setNotice(handleErrorMsg(error, get('Error.Polygon.Delete')))
    } finally {
      setPending(false)
    }
  }

  function openObjectName() {
    if (selection?.kind !== 'object' || selection.source !== 'draft') {
      return
    }

    const draft = draftObjects.find((object) => object.id === selection.id)
    if (!draft) {
      return
    }

    setObjectToName(draft)
  }

  async function saveNamedObject(name: string, mark: string | null) {
    if (!objectToName) {
      return
    }

    setPending(true)
    setNotice(null)
    try {
      const latest = await saveObjects([
        {
          name,
          symbol: mark ? 'custom' : 'marker',
          image: mark,
          lat: objectToName.lat,
          lng: objectToName.lng,
        },
      ])
      await objects.mutate(latest, { revalidate: false })
      setDraftObjects((current) => current.filter((object) => object.id !== objectToName.id))
      setSelection(null)
      setObjectToName(null)
    } catch (error) {
      setNotice(handleErrorMsg(error, get('Error.Objects.Save')))
    } finally {
      setPending(false)
    }
  }

  async function removeObject() {
    if (mode === 'place-object') {
      setMode('idle')
    }

    if (selection?.kind !== 'object') {
      return
    }

    if (selection.source === 'draft') {
      setDraftObjects((current) => current.filter((object) => object.id !== selection.id))
      setSelection(null)
      return
    }

    setPending(true)
    setNotice(null)
    try {
      const latest = await deleteObject(selection.id)
      await objects.mutate(latest, { revalidate: false })
      setSelection(null)
    } catch (error) {
      setNotice(handleErrorMsg(error, get('Error.Objects.Delete')))
    } finally {
      setPending(false)
    }
  }

  async function deleteRow(row: TableEntry) {
    setPending(true)
    setNotice(null)
    try {
      if (row.kind === 'polygon') {
        const latest = await deletePolygon(row.id)
        await polygons.mutate(latest, { revalidate: false })
      } else {
        const latest = await deleteObject(row.id)
        await objects.mutate(latest, { revalidate: false })
      }
      if (selection?.id === row.id) {
        setSelection(null)
      }
    } catch (error) {
      const fallback = row.kind === 'polygon' ? get('Error.Polygon.Delete') : get('Error.Objects.Delete')
      setNotice(handleErrorMsg(error, fallback))
    } finally {
      setPending(false)
    }
  }

  function showOnMap(next: Selection, points: LatLngPoint[]) {
    setSelection(next)
    if (points.length === 0) {
      return
    }
    setMapFocus((current) => ({ key: (current?.key ?? 0) + 1, points }))
  }

  const message = notice ?? (loadError ? handleErrorMsg(loadError, get('Error.MapData.Load')) : null)

  return (
    <div className="page">
      <div className="page__backdrop" aria-hidden="true">
        <div className="page__grid" />
        <div className="page__orb page__orb--one" />
        <div className="page__orb page__orb--two" />
        <div className="page__vignette" />
      </div>
      <div className="page__content">
        {message && (
          <p className="banner" role="alert">
            {message}
          </p>
        )}
        <main className="workspace">
          <Map
            mode={mode}
            polygons={storedPolygons}
            objects={storedObjects}
            drafts={draftPolygons}
            draftObjects={draftObjects}
            drawPoints={drawPoints}
            selection={selection}
            focus={mapFocus}
            onAddPoint={addPoint}
            onClosePolygon={closePolygon}
            onPlaceObject={placeObject}
            onSelect={setSelection}
          />
          <div className="side">
            <Polygon
              toolsOpen={polygonToolsOpen}
              drawing={mode === 'draw-polygon'}
              pointCount={drawPoints.length}
              canSave={selection?.kind === 'polygon' && selection.source === 'draft'}
              canDelete={mode === 'draw-polygon' || selection?.kind === 'polygon'}
              pending={pending}
              onAdd={() => {
                setPolygonToolsOpen(true)
                setMode('draw-polygon')
                setDrawPoints([])
              }}
              onSave={openPolygonName}
              onDelete={() => void removePolygon()}
            />
            <PolygonNameDialog
              open={polygonToName !== null}
              title={get('Polygon.NameTitle')}
              prompt={get('Polygon.NamePrompt')}
              defaultName={polygonToName?.name ?? ''}
              pending={pending}
              onClose={() => setPolygonToName(null)}
              onConfirm={(name) => void saveNamedPolygon(name)}
            />
            <Objects
              toolsOpen={objectToolsOpen}
              placing={mode === 'place-object'}
              canSave={selection?.kind === 'object' && selection.source === 'draft'}
              canDelete={mode === 'place-object' || selection?.kind === 'object'}
              pending={pending}
              onAdd={() => {
                setObjectToolsOpen(true)
                setMode('place-object')
                setDrawPoints([])
              }}
              onSave={openObjectName}
              onDelete={() => void removeObject()}
            />
            <PolygonNameDialog
              open={objectToName !== null}
              title={get('Objects.NameTitle')}
              prompt={get('Objects.NamePrompt')}
              defaultName={objectToName?.name ?? ''}
              markLabel={get('Objects.Mark')}
              pending={pending}
              onClose={() => setObjectToName(null)}
              onConfirm={(name, mark) => void saveNamedObject(name, mark)}
            />
            <MapData
              rows={buildTableRows(storedPolygons, storedObjects)}
              loading={polygons.isLoading || objects.isLoading}
              pending={pending}
              selection={selection}
              onShow={showOnMap}
              onDelete={(row) => void deleteRow(row)}
            />
          </div>
        </main>
      </div>
    </div>
  )
}
