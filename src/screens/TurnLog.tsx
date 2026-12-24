import { parsePoints, toggleSign } from '../domain/points'
import { useState } from 'react'
import { Avatar } from '../components/Avatar'
import type { Game, Turn } from '../domain/types'

interface Props {
  game: Game
  turns: Turn[]
  /** When given, each throw can be corrected or removed. */
  onEdit?: (turn: Turn, points: number) => void
  onDelete?: (turn: Turn) => void
  busy: boolean
}

/** Throws of a game, newest first. The scorer can fix a wrong score in place. */
export function TurnLog({ game, turns, onEdit, onDelete, busy }: Props) {
  const [editing, setEditing] = useState<string | null>(null)
  const [value, setValue] = useState('')
  const [confirming, setConfirming] = useState<string | null>(null)

  if (turns.length === 0) return <p className="muted">Aún no hay lanzamientos.</p>

  function save(turn: Turn) {
    const points = parsePoints(value)
    if (points === null) return
    onEdit?.(turn, points)
    setEditing(null)
  }

  return (
    <ol className="log">
      {[...turns].reverse().map((turn, i) => (
        <li key={turn.id}>
          <span className="log-number">{turns.length - i}</span>
          <Avatar name={turn.player_name} size={32} />
          <span className="log-who">
            <strong>{turn.player_name}</strong>
            <span className="muted">{game.teams[turn.team_index]?.name}</span>
          </span>
          {editing === turn.id ? (
            <form
              className="log-edit"
              onSubmit={(event) => {
                event.preventDefault()
                save(turn)
              }}
            >
              <input
                type="text"
                inputMode="numeric"
                autoComplete="off"
                autoFocus
                aria-label={`Puntos de ${turn.player_name}`}
                value={value}
                onChange={(e) => setValue(e.target.value)}
              />
              <button
                type="button"
                className="button small sign"
                aria-label="Cambiar entre positivo y negativo"
                aria-pressed={value.trim().startsWith('-')}
                onClick={() => setValue(toggleSign(value))}
              >
                +/−
              </button>
              <button className="button small primary" disabled={busy}>
                Guardar
              </button>
              <button type="button" className="link" onClick={() => setEditing(null)}>
                Cancelar
              </button>
            </form>
          ) : (
            <>
              <strong className={turn.points < 0 ? 'log-points negative' : 'log-points'}>{turn.points}</strong>
              {onEdit && (
                <button
                  className="link"
                  disabled={busy}
                  onClick={() => {
                    setEditing(turn.id)
                    setValue(String(turn.points))
                    setConfirming(null)
                  }}
                >
                  Editar
                </button>
              )}
              {onDelete &&
                (confirming === turn.id ? (
                  <button className="link danger" disabled={busy} onClick={() => onDelete(turn)}>
                    ¿Borrar?
                  </button>
                ) : (
                  <button className="link" disabled={busy} onClick={() => setConfirming(turn.id)}>
                    Borrar
                  </button>
                ))}
            </>
          )}
        </li>
      ))}
    </ol>
  )
}
