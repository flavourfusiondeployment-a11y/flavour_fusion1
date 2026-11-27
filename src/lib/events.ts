import type { EventType } from '../data/business'

const EVENT = 'ff:select-event-type'

/** Lets any CTA pre-select the event type in the inquiry form before scrolling to it. */
export function selectEventType(type: EventType) {
  window.dispatchEvent(new CustomEvent<EventType>(EVENT, { detail: type }))
}

export function onSelectEventType(handler: (type: EventType) => void) {
  const listener = (e: Event) => handler((e as CustomEvent<EventType>).detail)
  window.addEventListener(EVENT, listener)
  return () => window.removeEventListener(EVENT, listener)
}
