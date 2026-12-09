import { createContext, useContext, useMemo } from 'react'
import type { ReactNode } from 'react'
import { Dictionary } from '../Dictionary'

type DictParams = Record<string, string | number>

type LeafPaths<T, Prefix extends string = ''> = {
  [K in keyof T & string]: T[K] extends string ? `${Prefix}${K}` : LeafPaths<T[K], `${Prefix}${K}.`>
}[keyof T & string]

export type DictPath = LeafPaths<typeof Dictionary>

export function getDictionary(path: DictPath, params?: DictParams) {
  const value = path.split('.').reduce<unknown>((node, key) => {
    if (node && typeof node === 'object' && key in node) {
      return (node as Record<string, unknown>)[key]
    }
    return undefined
  }, Dictionary)

  if (typeof value !== 'string') {
    return path
  }

  if (!params) {
    return value
  }

  return Object.entries(params).reduce(
    (text, [key, replacement]) => text.replaceAll(`{${key}}`, String(replacement)),
    value,
  )
}

interface IDictionaryContext {
  get: typeof getDictionary
}

const DictionaryContext = createContext<IDictionaryContext>({
  get: getDictionary,
})

export const DictionaryProvider = ({ children }: { children: ReactNode }) => {
  const value = useMemo<IDictionaryContext>(() => ({ get: getDictionary }), [])

  return <DictionaryContext.Provider value={value}>{children}</DictionaryContext.Provider>
}

export const useDictionary = () => useContext(DictionaryContext)
