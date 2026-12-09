import axios from 'axios'

export const serverAPI = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
})

export const ENDPOINTS = {
  POLYGONS: '/polygons',
  OBJECTS: '/objects',
} as const
