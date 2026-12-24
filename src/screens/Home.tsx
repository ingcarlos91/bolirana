import { useEffect, useState } from 'react'
import { listAllTurns, listGames } from '../api'
import type { Game, Turn } from '../domain/types'
import { knownPlayers } from '../domain/labels'
import { setMe, useIsEditor, useMe } from '../session'
import { MyCard } from './MyCard'

export function Home() {
  const isEditor = useIsEditor()
  const me = useMe()
  const [games, setGames] = useState<Game[] | null>(null)
  const [turns, setTurns] = useState<Turn[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([listGames(), listAllTurns()])
      .then(([g, t]) => {
        setGames(g)
        setTurns(t)
      })
      .catch((e: Error) => setError(e.message))
  }, [])

  // A remembered name that is no longer in any game (its game was deleted) is forgotten.
  const stale = Boolean(me && games && !knownPlayers(games).some((n) => n.trim().toLowerCase() === me.trim().toLowerCase()))
  useEffect(() => {
    if (stale) setMe(null)
  }, [stale])

  return (
    <>
      {me && games && !stale && <MyCard me={me} turns={turns} games={games} />}
      <div className="actions">
        {isEditor && (
          <a className="button primary" href="#/nueva">
            ＋ Nueva partida
          </a>
        )}
        <a className="button" href="#/ranking">
          🏆 Ver ranking
        </a>
      </div>
      {error && <p className="error">{error}</p>}

      <section>
        <h2>Partidas</h2>
        {games === null && !error && <p className="muted">Cargando…</p>}
        {games?.length === 0 && (
          <p className="empty">{isEditor ? 'Todavía no hay partidas. Crea la primera con "Nueva partida".' : 'Todavía no hay partidas.'}</p>
        )}
        <ul className="list">
          {games?.map((g) => (
            <li key={g.id}>
              <a href={`#/partida/${g.id}`}>
                <strong>{g.name}</strong>
                <span className="muted">
                  {new Date(g.created_at).toLocaleDateString('es-CO')} · {g.teams.length} equipos · a {g.target_score}
                </span>
                <span className={g.finished_at ? 'tag' : 'tag live'}>{g.finished_at ? 'Terminada' : 'En juego'}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
