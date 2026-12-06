/**
 * A tiny typed publish/subscribe bus, so one store can react to another
 * without importing it. What listens to what is wired in app/domainIntegrations.ts.
 * Mock-era: it goes away as each module moves its rules to the backend.
 */
export type Listener<T> = (payload: T) => void
export type Unsubscribe = () => void

export function createEventBus<EventMap extends Record<string, unknown>>() {
  const listenersByEvent = new Map<keyof EventMap, Set<Listener<never>>>()

  function on<EventName extends keyof EventMap>(event: EventName, listener: Listener<EventMap[EventName]>): Unsubscribe {
    const listeners = listenersByEvent.get(event) ?? new Set()
    listeners.add(listener as Listener<never>)
    listenersByEvent.set(event, listeners)
    return () => listeners.delete(listener as Listener<never>)
  }

  function emit<EventName extends keyof EventMap>(event: EventName, payload: EventMap[EventName]): void {
    listenersByEvent.get(event)?.forEach((listener) => listener(payload as never))
  }

  return { on, emit }
}
