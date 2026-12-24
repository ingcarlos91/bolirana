import { useState } from 'react'
import { Avatar } from '../components/Avatar'
import { drawTeams, parseNames } from '../domain/draw'
import { roster, slotLabel } from '../domain/labels'
import type { Game, Team } from '../domain/types'

interface Props {
  game: Game
  turnCount: number
  busy: boolean
  /** Restart keeping the current teams (no argument) or with new ones. */
  onRestart: (teams?: Team[]) => void
  onClose: () => void
}

/** Scorer panel to start a game over: same teams, or a new draw with an edited player list. */
export function RestartPanel({ game, turnCount, busy, onRestart, onClose }: Props) {
  const current = roster(game.teams)
  const [namesText, setNamesText] = useState(current.join('\n'))
  const [teamCount, setTeamCount] = useState(String(game.teams.length))
  const [drawn, setDrawn] = useState<Team[] | null>(null)
  const [error, setError] = useState('')

  const names = parseNames(namesText)
  const unchanged = names.join('\n') === current.join('\n') && Number(teamCount) === game.teams.length

  function draw() {
    setError('')
    try {
      setDrawn(drawTeams(names, Number(teamCount)))
    } catch (e) {
      setDrawn(null)
      setError((e as Error).message)
    }
  }

  const warning =
    turnCount === 0
      ? 'Todavía no hay lanzamientos, así que no se pierde nada.'
      : `Se borran ${turnCount === 1 ? 'el lanzamiento anotado' : `los ${turnCount} lanzamientos anotados`} de esta partida y sus puntos salen del ranking.`

  return (
    <section className="restart card">
      <h3>
        Reiniciar partida
        <button type="button" className="link" onClick={onClose}>
          Cerrar
        </button>
      </h3>
      <p className={turnCount === 0 ? 'muted' : 'error'}>{warning}</p>

      <label>
        Jugadores (agrega al que llegó o quita al que se fue)
        <textarea
          rows={Math.min(12, Math.max(4, names.length + 1))}
          value={namesText}
          onChange={(e) => {
            setNamesText(e.target.value)
            setDrawn(null)
          }}
        />
      </label>
      <label>
        Cantidad de equipos
        <input
          type="number"
          inputMode="numeric"
          min={2}
          value={teamCount}
          onChange={(e) => {
            setTeamCount(e.target.value)
            setDrawn(null)
          }}
        />
      </label>
      <p className="muted">{names.length} jugadores</p>
      {error && <p className="error">{error}</p>}

      <div className="actions">
        <button type="button" className="button" disabled={busy || names.length < 2} onClick={draw}>
          🎲 {drawn ? 'Volver a sortear' : 'Sortear de nuevo'}
        </button>
        <button type="button" className="button" disabled={busy || !unchanged} onClick={() => onRestart()}>
          Reiniciar con los mismos equipos
        </button>
      </div>
      {!unchanged && !drawn && <p className="muted">Cambiaste la lista: hay que sortear de nuevo para armar los equipos.</p>}

      {drawn && (
        <>
          <div className="teams">
            {drawn.map((team, ti) => (
              <div className="card" key={team.name}>
                <h3>{team.name}</h3>
                <ol className="members">
                  {team.members.map((m, mi) => (
                    <li key={mi} className="member-row">
                      <span className="slot">{slotLabel(ti, mi)}</span>
                      <Avatar name={m.name} size={28} />
                      <span className="member-name">{m.name}</span>
                      {m.repeat && <span className="tag">repite</span>}
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
          <button type="button" className="button primary block" disabled={busy} onClick={() => onRestart(drawn)}>
            Reiniciar con este sorteo
          </button>
        </>
      )}
    </section>
  )
}
