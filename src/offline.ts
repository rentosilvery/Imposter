import { useSyncExternalStore } from 'react'
import { registerSW } from 'virtual:pwa-register'

/** saving: still downloading. ready: works with no connection. failed: this browser can't, or the download broke. */
export type OfflineStatus = 'saving' | 'ready' | 'failed'

let status: OfflineStatus = 'saving'
const listeners = new Set<() => void>()

function set(next: OfflineStatus) {
  if (status === 'ready') return
  status = next
  listeners.forEach((l) => l())
}

export function startOffline() {
  // In-app browsers (links opened inside chat apps) often have no service workers at all.
  if (!('serviceWorker' in navigator)) return set('failed')
  registerSW({ immediate: true, onRegisterError: () => set('failed') })
  // Resolves only once every file has been saved.
  navigator.serviceWorker.ready.then(() => set('ready'))
  // Ask the browser not to clear the saved game when space is short.
  navigator.storage?.persist?.().catch(() => {})
}

export const useOffline = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => status,
  )

/**
 * True in Safari on iPhone and iPad, false in the Home Screen app. iOS gives the Home Screen app its
 * own empty storage, so being saved in Safari doesn't help it: it must be opened once while online.
 */
export const needsHomeScreenLaunch = (navigator as { standalone?: boolean }).standalone === false
