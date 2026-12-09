import L from 'leaflet'
import type { MapSymbol } from '../Api/objects'

const pin =
  '<svg viewBox="0 0 24 36" width="28" height="36" aria-hidden="true"><path fill="#c0392b" d="M12 0C5.4 0 0 5.4 0 12c0 9 12 24 12 24s12-15 12-24C24 5.4 18.6 0 12 0z"/><circle cx="12" cy="12" r="4.5" fill="#fff"/></svg>'

const jeep =
  '<svg viewBox="0 0 64 40" width="48" height="30" aria-hidden="true"><rect x="4" y="16" width="40" height="12" rx="2" fill="#2f6b2f"/><path fill="#3e8f3e" d="M24 16l8-10h18v10z"/><rect x="34" y="8" width="8" height="6" fill="#d9ecff"/><circle cx="16" cy="30" r="6" fill="#222"/><circle cx="40" cy="30" r="6" fill="#222"/><circle cx="16" cy="30" r="2.2" fill="#ddd"/><circle cx="40" cy="30" r="2.2" fill="#ddd"/></svg>'

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

function symbolIcon(html: string, name: string, selected: boolean, width: number, height: number, anchorY: number) {
  return L.divIcon({
    className: selected ? 'map-symbol map-symbol--selected' : 'map-symbol',
    html: `<div class="map-symbol__body"><span class="map-name">${escapeHtml(name)}</span>${html}</div>`,
    iconSize: [width, height],
    iconAnchor: [width / 2, anchorY],
  })
}

export function vertexIcon(order: number, first: boolean) {
  return L.divIcon({
    className: first ? 'vertex-label vertex-label--first' : 'vertex-label',
    html: `<span>${order}</span>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  })
}

function customMark(image: string) {
  if (!/^data:image\/(png|jpeg|webp|gif);base64,[a-z0-9+/=\s]+$/i.test(image)) {
    return null
  }

  return `<img class="map-mark" src="${escapeHtml(image)}" alt="" />`
}

export function objectIcon(symbol: MapSymbol, name: string, selected: boolean, image?: string | null) {
  if (symbol === 'custom' && image) {
    const mark = customMark(image)
    if (mark) {
      return symbolIcon(mark, name, selected, 40, 40, 40)
    }
  }

  if (symbol === 'jeep') {
    return symbolIcon(jeep, name, selected, 48, 30, 30)
  }

  return symbolIcon(pin, name, selected, 28, 36, 36)
}

export function polygonNameIcon(name: string) {
  return L.divIcon({
    className: 'polygon-name',
    html: `<span>${escapeHtml(name)}</span>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  })
}
