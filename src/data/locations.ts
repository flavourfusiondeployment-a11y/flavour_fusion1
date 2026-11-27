/**
 * Map points. Coordinates are approximate label positions (state centres; neighbourhood centres),
 * not service boundaries. The kitchen pin is placed at 248-54 Jericho Turnpike — confirm it
 * against the client's Google Maps listing before launch.
 */
export type LabelSide = 'right' | 'left' | 'top' | 'bottom'

export interface MapPoint {
  name: string
  lat: number
  lng: number
  side: LabelSide
  note?: string
}

export const KITCHEN: MapPoint = {
  name: 'Our Kitchen',
  note: '24854 Jericho Turnpike, Floral Park',
  lat: 40.7243,
  lng: -73.7176,
  side: 'bottom',
}

/** The four neighbourhoods around the kitchen. */
export const LOCAL_TOWNS: MapPoint[] = [
  { name: 'Floral Park', lat: 40.7237, lng: -73.7049, side: 'right' },
  { name: 'Bellerose', lat: 40.7312, lng: -73.7232, side: 'top' },
  { name: 'Queens Village', lat: 40.7177, lng: -73.7409, side: 'top' },
  { name: 'Elmont', lat: 40.7009, lng: -73.7129, side: 'right' },
]

/** The five coverage states, pinned at roughly their centres. */
export const STATES: MapPoint[] = [
  { name: 'New York', lat: 42.95, lng: -75.5, side: 'right' },
  { name: 'New Jersey', lat: 40.15, lng: -74.62, side: 'left' },
  { name: 'Connecticut', lat: 41.62, lng: -72.73, side: 'bottom' },
  { name: 'Pennsylvania', lat: 40.9, lng: -77.75, side: 'right' },
  { name: 'Massachusetts', lat: 42.35, lng: -72.05, side: 'top' },
]
