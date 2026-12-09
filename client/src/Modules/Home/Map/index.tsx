import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import L from 'leaflet'
import { MapContainer, Marker, Polygon, Polyline, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import type { MapObject } from '../../../Api/objects'
import type { LatLngPoint, MapPolygon } from '../../../Api/polygons'
import { useDictionary } from '../../../Context/DictionaryContext'
import { objectIcon, polygonNameIcon, vertexIcon } from '../../../Util/icons'
import type { DraftObject, DraftPolygon, Selection } from '../types'
import './index.scss'

function toPositions(points: LatLngPoint[]): [number, number][] {
  return points.map((point) => [point.lat, point.lng])
}

function topCenter(points: LatLngPoint[]): LatLngPoint {
  let minLng = Infinity
  let maxLng = -Infinity
  let maxLat = -Infinity
  for (const point of points) {
    minLng = Math.min(minLng, point.lng)
    maxLng = Math.max(maxLng, point.lng)
    maxLat = Math.max(maxLat, point.lat)
  }
  return { lat: maxLat, lng: (minLng + maxLng) / 2 }
}

function PolygonName({ id, name, points }: { id: string; name: string; points: LatLngPoint[] }) {
  if (points.length === 0) {
    return null
  }

  const top = topCenter(points)
  return (
    <Marker
      key={id}
      position={[top.lat, top.lng]}
      icon={polygonNameIcon(name)}
      interactive={false}
      keyboard={false}
    />
  )
}

function VertexNumbers({ points, id }: { points: LatLngPoint[]; id: string }) {
  return points.map((point, index) => (
    <Marker
      key={`${id}-${index}`}
      position={[point.lat, point.lng]}
      icon={vertexIcon(index + 1, index === 0)}
      interactive={false}
      keyboard={false}
    />
  ))
}
import 'leaflet/dist/leaflet.css'

type MapMode = 'idle' | 'draw-polygon' | 'place-object'

type MapPanelProps = {
  mode: MapMode
  polygons: MapPolygon[]
  objects: MapObject[]
  drafts: DraftPolygon[]
  draftObjects: DraftObject[]
  drawPoints: LatLngPoint[]
  selection: Selection | null
  focus: MapFocus | null
  onAddPoint: (point: LatLngPoint) => void
  onClosePolygon: () => void
  onPlaceObject: (point: LatLngPoint) => void
  onSelect: (selection: Selection) => void
}

const closeDistancePx = 14
const dayStartHour = 7
const nightStartHour = 19

function isNight(date: Date) {
  const hour = date.getHours()
  return hour < dayStartHour || hour >= nightStartHour
}

function useNightMap() {
  const [night, setNight] = useState(() => isNight(new Date()))

  useEffect(() => {
    const timer = window.setInterval(() => setNight(isNight(new Date())), 60_000)
    return () => window.clearInterval(timer)
  }, [])

  return night
}

function ThemeControl({
  night,
  onSelect,
}: {
  night: boolean
  onSelect: (night: boolean) => void
}) {
  const map = useMap()
  const { get } = useDictionary()
  const [container, setContainer] = useState<HTMLDivElement | null>(null)

  useEffect(() => {
    const control = new L.Control({ position: 'topleft' })
    control.onAdd = () => {
      const element = L.DomUtil.create('div', 'leaflet-bar map-theme')
      element.setAttribute('role', 'group')
      element.setAttribute('aria-label', get('Map.Appearance'))
      L.DomEvent.disableClickPropagation(element)
      L.DomEvent.disableScrollPropagation(element)
      setContainer(element)
      return element
    }
    control.addTo(map)
    return () => {
      control.remove()
      setContainer(null)
    }
  }, [get, map])

  if (!container) return null

  return createPortal(
    <>
      <button type="button" aria-pressed={!night} onClick={() => onSelect(false)}>
        {get('Map.Day')}
      </button>
      <button type="button" aria-pressed={night} onClick={() => onSelect(true)}>
        {get('Map.Night')}
      </button>
    </>,
    container,
  )
}

export type MapFocus = {
  key: number
  points: LatLngPoint[]
}

function FocusTarget({ focus }: { focus: MapFocus | null }) {
  const map = useMap()

  useEffect(() => {
    if (!focus || focus.points.length === 0) {
      return
    }

    if (focus.points.length === 1) {
      const [point] = focus.points
      map.flyTo([point.lat, point.lng], Math.max(map.getZoom(), 15), { duration: 0.6 })
      return
    }

    const bounds = L.latLngBounds(focus.points.map((point) => [point.lat, point.lng]))
    map.flyToBounds(bounds, { padding: [48, 48], maxZoom: 16, duration: 0.6 })
  }, [focus, map])

  return null
}

function MapInteractions({
  mode,
  drawPoints,
  onAddPoint,
  onClosePolygon,
  onPlaceObject,
}: Pick<MapPanelProps, 'mode' | 'drawPoints' | 'onAddPoint' | 'onClosePolygon' | 'onPlaceObject'>) {
  const map = useMap()

  useMapEvents({
    click(event) {
      const point = { lat: event.latlng.lat, lng: event.latlng.lng }
      if (mode === 'place-object') {
        onPlaceObject(point)
        return
      }

      if (mode !== 'draw-polygon') {
        return
      }

      if (drawPoints.length >= 3) {
        const first = map.latLngToContainerPoint(drawPoints[0])
        const current = map.latLngToContainerPoint(event.latlng)
        if (first.distanceTo(current) <= closeDistancePx) {
          onClosePolygon()
          return
        }
      }

      onAddPoint(point)
    },
  })

  return null
}

export function Map({
  mode,
  polygons,
  objects,
  drafts,
  draftObjects,
  drawPoints,
  selection,
  focus,
  onAddPoint,
  onClosePolygon,
  onPlaceObject,
  onSelect,
}: MapPanelProps) {
  const { get } = useDictionary()
  const clockNight = useNightMap()
  const [forcedNight, setForcedNight] = useState<boolean | null>(null)
  const night = forcedNight ?? clockNight
  const mapClass = ['leaflet-map', mode === 'idle' ? '' : 'leaflet-map--active'].filter(Boolean).join(' ')
  const polygonPaint = night
    ? {
        stroke: '#7f9cb3',
        selected: '#ffffff',
        fill: '#7f9cb3',
        fillOpacity: 0.35,
        draft: '#d7e4ef',
        draftFillOpacity: 0.3,
        line: '#d7e4ef',
        weight: 2,
      }
    : {
        stroke: '#164e78',
        selected: '#0b1f33',
        fill: '#1d6fa5',
        fillOpacity: 0.32,
        draft: '#12344c',
        draftFillOpacity: 0.24,
        line: '#12344c',
        weight: 3,
      }

  return (
    <section className="map-panel" aria-labelledby="map-heading">
      <h1 id="map-heading">{get('Map.Title')}</h1>
      <div className={night ? 'map-frame map-frame--night' : 'map-frame'}>
        <MapContainer
          center={[32.07, 34.78]}
          zoom={12}
          className={mapClass}
          scrollWheelZoom
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ThemeControl night={night} onSelect={setForcedNight} />
          <FocusTarget focus={focus} />
          <MapInteractions
            mode={mode}
            drawPoints={drawPoints}
            onAddPoint={onAddPoint}
            onClosePolygon={onClosePolygon}
            onPlaceObject={onPlaceObject}
          />
          {polygons.map((polygon) => (
            <Polygon
              key={polygon.id}
              positions={toPositions(polygon.coordinates)}
              pathOptions={{
                color: selection?.id === polygon.id ? polygonPaint.selected : polygonPaint.stroke,
                weight: selection?.id === polygon.id ? 4 : polygonPaint.weight,
                fillColor: polygonPaint.fill,
                fillOpacity: polygonPaint.fillOpacity,
              }}
              eventHandlers={{
                click(event) {
                  if (mode !== 'idle') return
                  event.originalEvent.stopPropagation()
                  onSelect({ kind: 'polygon', id: polygon.id, source: 'saved' })
                },
              }}
            />
          ))}
          {polygons.map((polygon) => (
            <VertexNumbers key={`${polygon.id}-vertices`} id={polygon.id} points={polygon.coordinates} />
          ))}
          {polygons.map((polygon) => (
            <PolygonName key={`${polygon.id}-name`} id={polygon.id} name={polygon.name} points={polygon.coordinates} />
          ))}
          {drafts.map((polygon) => (
            <Polygon
              key={polygon.id}
              positions={toPositions(polygon.coordinates)}
              pathOptions={{
                color: polygonPaint.draft,
                weight: selection?.id === polygon.id ? 4 : polygonPaint.weight,
                dashArray: '6 4',
                fillColor: polygonPaint.fill,
                fillOpacity: polygonPaint.draftFillOpacity,
              }}
              eventHandlers={{
                click(event) {
                  if (mode !== 'idle') return
                  event.originalEvent.stopPropagation()
                  onSelect({ kind: 'polygon', id: polygon.id, source: 'draft' })
                },
              }}
            />
          ))}
          {drafts.map((polygon) => (
            <VertexNumbers key={`${polygon.id}-vertices`} id={polygon.id} points={polygon.coordinates} />
          ))}
          {drafts.map((polygon) => (
            <PolygonName key={`${polygon.id}-name`} id={polygon.id} name={polygon.name} points={polygon.coordinates} />
          ))}
          {drawPoints.length > 0 && (
            <>
              <Polyline
                positions={toPositions(drawPoints)}
                interactive={false}
                pathOptions={{ color: polygonPaint.line, weight: polygonPaint.weight }}
              />
              <VertexNumbers id="drawing" points={drawPoints} />
            </>
          )}
          {objects.map((object) => (
            <Marker
              key={object.id}
              position={[object.lat, object.lng]}
              icon={objectIcon(object.symbol, object.name, selection?.id === object.id, object.image)}
              eventHandlers={{
                click(event) {
                  if (mode !== 'idle') return
                  event.originalEvent.stopPropagation()
                  onSelect({ kind: 'object', id: object.id, source: 'saved' })
                },
              }}
            />
          ))}
          {draftObjects.map((object) => (
            <Marker
              key={object.id}
              position={[object.lat, object.lng]}
              icon={objectIcon(object.symbol, object.name, selection?.id === object.id, object.image)}
              eventHandlers={{
                click(event) {
                  if (mode !== 'idle') return
                  event.originalEvent.stopPropagation()
                  onSelect({ kind: 'object', id: object.id, source: 'draft' })
                },
              }}
            />
          ))}
        </MapContainer>
      </div>
    </section>
  )
}
