import type { NewPolygon } from '../../Api/polygons'
import type { NewObject } from '../../Api/objects'

export type DraftPolygon = NewPolygon & { id: string }

export type DraftObject = NewObject & { id: string }

export type Selection = {
  kind: 'polygon' | 'object'
  id: string
  source: 'saved' | 'draft'
}
