import { useRef, useState } from 'react'
import { deletePlayerPhoto, setPlayerPhoto } from '../api'
import { photoKey, refreshPhotos, toThumbnail, usePhotos } from '../photos'
import { Avatar } from './Avatar'

/** Editor-only: take or replace a player's photo with the phone camera. */
export function PhotoControl({ name }: { name: string }) {
  const input = useRef<HTMLInputElement>(null)
  const hasPhoto = usePhotos().has(photoKey(name))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setError('')
    try {
      await action()
      await refreshPhotos()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  function onFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    void run(async () => setPlayerPhoto(name, await toThumbnail(file)))
  }

  return (
    <div className="photo-control">
      <Avatar name={name} size={48} />
      <span className="photo-name">
        <strong>{name}</strong>
        {error && <span className="error">{error}</span>}
      </span>
      <input ref={input} type="file" accept="image/*" capture="user" hidden onChange={onFile} />
      <button type="button" className="button small" disabled={busy} onClick={() => input.current?.click()}>
        {busy ? 'Subiendo…' : hasPhoto ? '📷 Cambiar' : '📷 Tomar foto'}
      </button>
      {hasPhoto && (
        <button type="button" className="link" disabled={busy} onClick={() => void run(() => deletePlayerPhoto(name))}>
          Quitar
        </button>
      )}
    </div>
  )
}
