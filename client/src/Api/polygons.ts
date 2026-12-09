import useSWR from 'swr'
import { ENDPOINTS, serverAPI } from './config'

export type LatLngPoint = {
  lat: number
  lng: number
}

export type MapPolygon = {
  id: string
  name: string
  coordinates: LatLngPoint[]
}

export type NewPolygon = {
  name: string
  coordinates: LatLngPoint[]
}

export function useGetPolygons() {
  return useSWR(ENDPOINTS.POLYGONS, async () => {
    const response = await serverAPI.get<MapPolygon[]>(ENDPOINTS.POLYGONS)
    return response.data
  })
}

export function savePolygon(polygon: NewPolygon) {
  return serverAPI.post<MapPolygon[]>(ENDPOINTS.POLYGONS, polygon).then((response) => response.data)
}

export function deletePolygon(id: string) {
  return serverAPI.delete<MapPolygon[]>(`${ENDPOINTS.POLYGONS}/${id}`).then((response) => response.data)
}

export function deleteAllPolygons() {
  return serverAPI.delete<MapPolygon[]>(ENDPOINTS.POLYGONS).then((response) => response.data)
}
