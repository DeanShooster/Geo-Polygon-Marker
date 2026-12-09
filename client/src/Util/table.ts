import type { MapObject } from '../Api/objects'
import type { LatLngPoint, MapPolygon } from '../Api/polygons'

export type TablePoint = {
  key: string
  label: string
  lat: number
  lng: number
}

export type TableEntry = {
  key: string
  kind: 'polygon' | 'object'
  id: string
  name: string
  lat: number
  lng: number
  points: TablePoint[]
}

function average(points: LatLngPoint[]) {
  if (points.length === 0) {
    return { lat: 0, lng: 0 }
  }

  const totals = points.reduce(
    (sum, point) => ({ lat: sum.lat + point.lat, lng: sum.lng + point.lng }),
    { lat: 0, lng: 0 },
  )

  return { lat: totals.lat / points.length, lng: totals.lng / points.length }
}

export function buildTableRows(polygons: MapPolygon[], objects: MapObject[]): TableEntry[] {
  const objectRows = objects.map((object) => ({
    key: object.id,
    kind: 'object' as const,
    id: object.id,
    name: object.name,
    lat: object.lat,
    lng: object.lng,
    points: [],
  }))

  const polygonRows = polygons.map((polygon) => {
    const center = average(polygon.coordinates)
    return {
      key: polygon.id,
      kind: 'polygon' as const,
      id: polygon.id,
      name: polygon.name,
      lat: center.lat,
      lng: center.lng,
      points: polygon.coordinates.map((point, index) => ({
        key: `${polygon.id}-${index}`,
        label: String(index + 1),
        lat: point.lat,
        lng: point.lng,
      })),
    }
  })

  return [...objectRows, ...polygonRows]
}

export function formatCoordinate(value: number) {
  return value.toFixed(5)
}
