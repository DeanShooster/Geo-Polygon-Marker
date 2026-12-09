import useSWR from 'swr'
import { ENDPOINTS, serverAPI } from './config'

export type MapSymbol = 'marker' | 'jeep' | 'custom'

export type MapObject = {
  id: string
  name: string
  symbol: MapSymbol
  image: string | null
  lat: number
  lng: number
}

export type NewObject = {
  name: string
  symbol: MapSymbol
  image?: string | null
  lat: number
  lng: number
}

export function useGetObjects() {
  return useSWR(ENDPOINTS.OBJECTS, async () => {
    const response = await serverAPI.get<MapObject[]>(ENDPOINTS.OBJECTS)
    return response.data
  })
}

export function saveObjects(objects: NewObject[]) {
  return serverAPI.post<MapObject[]>(ENDPOINTS.OBJECTS, objects).then((response) => response.data)
}

export function deleteObject(id: string) {
  return serverAPI.delete<MapObject[]>(`${ENDPOINTS.OBJECTS}/${id}`).then((response) => response.data)
}
