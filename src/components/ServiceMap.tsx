import { useEffect, useRef, useState } from 'react'
import type { LatLngBoundsExpression, Map as LeafletMap } from 'leaflet'
import { KITCHEN, LOCAL_TOWNS, STATES, type MapPoint } from '../data/locations'
import { prefersReducedMotion } from '../lib/gsap'

export type MapView = 'region' | 'local'

/** Zoom level at which the map switches from state pins to neighbourhood pins. */
const LOCAL_ZOOM = 10

const REGION_BOUNDS: LatLngBoundsExpression = STATES.map((p) => [p.lat, p.lng] as [number, number])
const LOCAL_BOUNDS: LatLngBoundsExpression = [...LOCAL_TOWNS, KITCHEN].map((p) => [p.lat, p.lng] as [number, number])

/** Labels sit beside the pins, so narrow maps need extra side room to keep names on screen. */
function localPadding(el: HTMLElement): [number, number] {
  return el.clientWidth < 560 ? [110, 50] : [40, 40]
}

/** Label HTML for a pin. The kitchen address lives in the marker title, keeping labels compact. */
function pinHtml(p: MapPoint, kind: 'state' | 'town' | 'kitchen') {
  return `<span class="map-pin map-pin--${kind}"></span><span class="map-label map-label--${p.side}"><span class="map-name">${p.name}</span></span>`
}

/**
 * Light, warm-toned map (OpenStreetMap tiles, desaturated in CSS to match the site palette). For
 * high-traffic production use, switch to a keyed tile provider per the OSM tile usage policy. Leaflet is imported
 * only when the map approaches the viewport. Scroll-wheel zoom is off so the page scroll is
 * never hijacked; the view is driven by the region / kitchen buttons and the zoom control.
 */
export function ServiceMap({ view }: { view: MapView }) {
  const elRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<LeafletMap | null>(null)
  const [near, setNear] = useState(false)
  const [failed, setFailed] = useState(false)
  const viewRef = useRef(view)
  viewRef.current = view

  useEffect(() => {
    const el = elRef.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true)
          io.disconnect()
        }
      },
      { rootMargin: '100% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const el = elRef.current
    if (!near || !el) return
    let cancelled = false
    let map: LeafletMap | null = null

    ;(async () => {
      try {
        const L = (await import('leaflet')).default
        await import('leaflet/dist/leaflet.css')
        if (cancelled) return

        map = L.map(el, {
          zoomControl: false,
          scrollWheelZoom: false,
          attributionControl: true,
          minZoom: 5,
          maxZoom: 16,
        })
        L.control.zoom({ position: 'bottomright' }).addTo(map)
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }).addTo(map)

        const icon = (p: MapPoint, kind: 'state' | 'town' | 'kitchen') =>
          L.divIcon({ className: 'map-marker', html: pinHtml(p, kind), iconSize: [0, 0] })

        const states = L.layerGroup(STATES.map((p) => L.marker([p.lat, p.lng], { icon: icon(p, 'state'), title: p.name, alt: p.name })))
        const towns = L.layerGroup(LOCAL_TOWNS.map((p) => L.marker([p.lat, p.lng], { icon: icon(p, 'town'), title: p.name, alt: p.name })))
        L.marker([KITCHEN.lat, KITCHEN.lng], {
          icon: icon(KITCHEN, 'kitchen'),
          title: `${KITCHEN.name} — ${KITCHEN.note}`,
          alt: KITCHEN.name,
          zIndexOffset: 1000,
        }).addTo(map)

        const sync = () => {
          if (!map) return
          const local = map.getZoom() >= LOCAL_ZOOM
          if (local) {
            states.remove()
            towns.addTo(map)
          } else {
            towns.remove()
            states.addTo(map)
          }
          el.dataset.view = local ? 'local' : 'region'
        }
        map.on('zoomend', sync)
        if (viewRef.current === 'local') map.fitBounds(LOCAL_BOUNDS, { padding: localPadding(el) })
        else map.fitBounds(REGION_BOUNDS, { padding: [60, 60] })
        sync()
        mapRef.current = map
      } catch {
        if (!cancelled) setFailed(true)
      }
    })()

    return () => {
      cancelled = true
      map?.remove()
      mapRef.current = null
    }
  }, [near])

  // Fly between the two views.
  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    const bounds = view === 'local' ? LOCAL_BOUNDS : REGION_BOUNDS
    const padding: [number, number] = view === 'local' ? localPadding(map.getContainer()) : [60, 60]
    if (prefersReducedMotion()) map.fitBounds(bounds, { padding, animate: false })
    else map.flyToBounds(bounds, { padding, duration: 1.8 })
  }, [view])

  return (
    <div className="relative h-full w-full">
      <div
        ref={elRef}
        role="region"
        aria-label="Map of the areas Fusion Flavour caters, from the five-state region down to the neighbourhoods around our Floral Park kitchen"
        className="service-map h-full w-full bg-[#f2efe9]"
      />
      {failed && (
        <p className="absolute inset-0 grid place-items-center p-6 text-center text-sm text-muted">
          The map couldn’t load. We cater across New York, New Jersey, Connecticut, Pennsylvania and Massachusetts.
        </p>
      )}
    </div>
  )
}
