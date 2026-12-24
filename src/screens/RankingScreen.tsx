import { useEffect, useState } from 'react'
import { listAllTurns, listGames } from '../api'
import { Avatar } from '../components/Avatar'
import { withPlaces } from '../domain/hosts'
import { standings } from '../domain/stats'
import type { Standing } from '../domain/stats'
import { refreshPhotos } from '../photos'
import { useMe } from '../session'

const REFRESH_MS = 5000

type SortKey = 'total' | 'average' | 'wins'

const SORTS: { key: SortKey; label: string; unit: string }[] = [
  { key: 'total', label: 'Puntos', unit: 'puntos' },
  { key: 'average', label: 'Promedio', unit: 'por turno' },
  { key: 'wins', label: 'Victorias', unit: 'victorias' },
]

const MEDALS = ['🥇', '🥈', '🥉']
// Podium order on screen: second, first, third.
const PODIUM = [1, 0, 2]

const same = (a: string, b: string | null) => b !== null && a.trim().toLowerCase() === b.trim().toLowerCase()

/** All-time table that refreshes on its own, so players can follow it on their phones. */
export function RankingScreen() {
  const me = useMe()
  const [rows, setRows] = useState<Standing[] | null>(null)
  const [sort, setSort] = useState<SortKey>('total')
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const load = () =>
      Promise.all([listGames(), listAllTurns()])
        .then(([games, turns]) => {
          if (!active) return
          setRows(standings(games, turns))
          setError('')
        })
        .catch((e: Error) => active && setError(e.message))
    void load()
    void refreshPhotos().catch(() => {})
    const timer = window.setInterval(() => void load(), REFRESH_MS)
    return () => {
      active = false
      window.clearInterval(timer)
    }
  }, [])

  const sorted = rows ? [...rows].sort((a, b) => b[sort] - a[sort] || b.total - a.total || a.name.localeCompare(b.name)) : []
  const unit = SORTS.find((s) => s.key === sort)?.unit ?? ''
  // Hosts keep their figures but hold no place: places and medals skip them.
  const placed = withPlaces(sorted)
  const eligible = placed.filter((p) => !p.host)
  // With three or more players who can win, the top three go on the podium and leave the list.
  const hasPodium = eligible.length >= 3
  const onPodium = hasPodium ? eligible.slice(0, 3).map((p) => p.row) : []
  const listed = placed.filter((p) => !onPodium.includes(p.row))
  const hostLeader = placed[0]?.host && eligible.length > 0 ? placed[0].row : null

  return (
    <>
      <h2>Ranking</h2>
      <p className="muted">Acumulado de todas las partidas. Se actualiza solo.</p>

      <div className="tabs" role="tablist">
        {SORTS.map((s) => (
          <button
            key={s.key}
            role="tab"
            aria-selected={sort === s.key}
            className={`tab ${sort === s.key ? 'active' : ''}`}
            onClick={() => setSort(s.key)}
          >
            {s.label}
          </button>
        ))}
      </div>

      {error && <p className="error">{error}</p>}
      {rows === null && !error && <p className="muted">Cargando…</p>}
      {rows?.length === 0 && <p className="empty">Todavía no hay lanzamientos anotados.</p>}

      {hostLeader && (
        <p className="host-note">
          🏠 <strong>{hostLeader.name}</strong> va de primero, pero es anfitrión y no puede ganar. El ganador es{' '}
          <strong>{eligible[0].row.name}</strong>.
        </p>
      )}

      {hasPodium && (
        <div className="podium">
          {PODIUM.map((place) => {
            const row = onPodium[place]
            return (
              <div key={row.name} className={`podium-step place-${place + 1} ${same(row.name, me) ? 'me' : ''}`}>
                <span className="podium-avatar">
                  <Avatar name={row.name} size={place === 0 ? 84 : 64} />
                  <span className="podium-medal">{MEDALS[place]}</span>
                </span>
                <strong className="podium-name">
                  {row.name}
                  {same(row.name, me) && ' (tú)'}
                </strong>
                <span className="podium-figure">{row[sort]}</span>
                <span className="muted">{unit}</span>
              </div>
            )
          })}
        </div>
      )}

      <ol className="standings">
        {listed.map(({ row, host, place }) => (
          <li key={row.name} className={`${place === 0 ? 'first' : ''} ${host ? 'host' : ''} ${same(row.name, me) ? 'me' : ''}`}>
            <span className="position">{place === null ? '🏠' : (MEDALS[place] ?? place + 1)}</span>
            <Avatar name={row.name} size={44} />
            <span className="who">
              <strong>
                {row.name}
                {same(row.name, me) && ' (tú)'}
              </strong>
              {host && <span className="host-tag">Anfitrión · no compite por el primer puesto</span>}
              <span className="muted">
                {row.games} {row.games === 1 ? 'partida' : 'partidas'} · {row.wins} {row.wins === 1 ? 'ganada' : 'ganadas'} ·{' '}
                {row.turns} {row.turns === 1 ? 'turno' : 'turnos'} · mejor {row.best}
              </span>
            </span>
            <span className="figure">
              <strong>{row[sort]}</strong>
              <span className="muted">{unit}</span>
            </span>
          </li>
        ))}
      </ol>
    </>
  )
}
