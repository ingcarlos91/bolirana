import { useEffect, useState } from 'react'
import { listGames } from '../api'
import { PhotoControl } from '../components/PhotoControl'
import { knownPlayers } from '../domain/labels'
import { photoKey, usePhotos } from '../photos'
import { useIsEditor } from '../session'

/** Editor-only: take each player's photo for the ranking. */
export function PlayersScreen() {
  const isEditor = useIsEditor()
  const [players, setPlayers] = useState<string[] | null>(null)
  const [error, setError] = useState('')
  const photos = usePhotos()

  useEffect(() => {
    listGames()
      .then((games) => setPlayers(knownPlayers(games)))
      .catch((e: Error) => setError(e.message))
  }, [])

  if (!isEditor) {
    return (
      <p>
        Para tomar fotos hay que entrar al <a href="#/anotador">modo anotador</a>.
      </p>
    )
  }

  // Photos whose player is no longer in any game, so they can still be removed.
  const orphans = players ? [...photos.keys()].filter((key) => !players.some((name) => photoKey(name) === key)) : []

  return (
    <>
      <h2>Fotos de los jugadores</h2>
      <p className="muted">Tómale la foto a cada uno; aparece en el ranking y en las partidas.</p>
      {error && <p className="error">{error}</p>}
      {players === null && !error && <p className="muted">Cargando…</p>}
      {players?.length === 0 && orphans.length === 0 && <p className="muted">Todavía no hay jugadores. Crea una partida primero.</p>}
      <div className="photo-list">{players?.map((name) => <PhotoControl key={name} name={name} />)}</div>
      {orphans.length > 0 && (
        <>
          <h3>Fotos de jugadores sin partida</h3>
          <div className="photo-list">
            {orphans.map((name) => (
              <PhotoControl key={name} name={name} />
            ))}
          </div>
        </>
      )}
    </>
  )
}
