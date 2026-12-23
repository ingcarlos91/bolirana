import { useEffect, useSyncExternalStore } from 'react'
import { backendConfigured, listPhotos } from './api'

// Player photos, loaded once and shared by every screen. Photos are small
// thumbnails stored inline, so they are not re-fetched on the 5-second poll.
let photos: ReadonlyMap<string, string> = new Map()
let loaded = false
const listeners = new Set<() => void>()

export const photoKey = (name: string) => name.trim().toLowerCase()

export async function refreshPhotos(): Promise<void> {
  if (!backendConfigured) return
  const rows = await listPhotos()
  photos = new Map(rows.map((row) => [row.player_key, row.image]))
  loaded = true
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function usePhotos(): ReadonlyMap<string, string> {
  useEffect(() => {
    if (!loaded) void refreshPhotos().catch(() => {})
  }, [])
  return useSyncExternalStore(subscribe, () => photos)
}

const SIZE = 256

/** Shrinks a camera picture to a square JPEG thumbnail, cropped to the centre. */
export async function toThumbnail(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const side = Math.min(bitmap.width, bitmap.height)
  const canvas = document.createElement('canvas')
  canvas.width = SIZE
  canvas.height = SIZE
  const context = canvas.getContext('2d')
  if (!context) throw new Error('No se pudo procesar la foto')
  context.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, SIZE, SIZE)
  bitmap.close()
  return canvas.toDataURL('image/jpeg', 0.8)
}
