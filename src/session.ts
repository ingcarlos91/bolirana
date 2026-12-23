import { useSyncExternalStore } from 'react'

// Per-device state: the editor code (only on the scorer's phone) and who the
// visitor said they are. Kept in localStorage so it survives reloads.
const CODE_KEY = 'bolirana.editorCode'
const ME_KEY = 'bolirana.me'

const listeners = new Set<() => void>()

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function write(key: string, value: string | null) {
  try {
    if (value === null) window.localStorage.removeItem(key)
    else window.localStorage.setItem(key, value)
  } catch {
    // Private browsing can refuse storage; the value then lasts until reload.
  }
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const getEditorCode = () => read(CODE_KEY)
export const setEditorCode = (code: string | null) => write(CODE_KEY, code)

/** null: not asked yet. Empty string: just watching. Otherwise the player name. */
export const getMe = () => read(ME_KEY)
export const setMe = (name: string | null) => write(ME_KEY, name)

export function useIsEditor(): boolean {
  return useSyncExternalStore(subscribe, () => getEditorCode() !== null)
}

export function useMe(): string | null {
  return useSyncExternalStore(subscribe, getMe)
}
