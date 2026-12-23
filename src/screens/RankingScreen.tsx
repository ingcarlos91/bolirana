import { useEffect, useState } from 'react'
import { listAllTurns, listGames } from '../api'
import { standings } from '../domain/stats'
import type { Standing } from '../domain/stats'
import { useMe } from '../session'

const REFRESH_MS = 5000

type SortKey = 'total' | 'average' | 'wins'

const SORTS: { key: SortKey; label: string }[] = [
  { key: 'total', label: 'Puntos' },
  { key: 'average', label: 'Promedio' },
  { key: 'wins', label: 'Victorias' },
]

const MEDALS = ['🥇', '🥈', '🥉']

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
    const timer = window.setInterval(() => void load(), REFRESH_MS)
    return () => {
      active = false
      window.clearInterval(timer)
    }
  }, [])

  const sorted = rows ? [...rows].sort((a, b) => b[sort] - a[sort] || b.total - a.total || a.name.localeCompare(b.name)) : []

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
      {rows?.length === 0 && <p className="muted">Todavía no hay lanzamientos anotados.</p>}

      <ol className="standings">
        {sorted.map((row, i) => (
          <li
            key={row.name}
            className={`${i === 0 ? 'first' : ''} ${me && row.name.trim().toLowerCase() === me.trim().toLowerCase() ? 'me' : ''}`}
          >
            <span className="position">{MEDALS[i] ?? i + 1}</span>
            <span className="who">
              <strong>
                {row.name}
                {me && row.name.trim().toLowerCase() === me.trim().toLowerCase() && ' (tú)'}
              </strong>
              <span className="muted">
                {row.games} {row.games === 1 ? 'partida' : 'partidas'} · {row.wins} {row.wins === 1 ? 'ganada' : 'ganadas'} ·{' '}
                {row.turns} {row.turns === 1 ? 'turno' : 'turnos'} · mejor {row.best}
              </span>
            </span>
            <span className="figure">
              <strong>{sort === 'average' ? row.average : sort === 'wins' ? row.wins : row.total}</strong>
              <span className="muted">{sort === 'average' ? 'por turno' : sort === 'wins' ? 'victorias' : 'puntos'}</span>
            </span>
          </li>
        ))}
      </ol>
    </>
  )
}
