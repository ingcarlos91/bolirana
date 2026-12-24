import { Avatar } from '../components/Avatar'
import { playerSlots } from '../domain/labels'
import { withPlaces } from '../domain/hosts'
import { standings } from '../domain/stats'
import type { Game, Turn } from '../domain/types'
import { setMe } from '../session'

interface Props {
  me: string
  /** The game being viewed, when there is one. */
  game?: Game
  /** Turns of that game, or every turn when no game is given. */
  turns: Turn[]
  /** Every game, for the all-time position. Omit inside a game. */
  games?: Game[]
}

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase()

/** "Your own numbers" panel for the visitor who said who they are. */
export function MyCard({ me, game, turns, games }: Props) {
  const mine = turns.filter((t) => same(t.player_name, me))
  const total = mine.reduce((sum, t) => sum + t.points, 0)
  const slots = game ? playerSlots(game.teams, me) : []
  const table = games ? standings(games, turns) : []
  const mineInTable = withPlaces(table).find((p) => same(p.row.name, me))

  return (
    <section className="my-card">
      <div className="my-head">
        <span className="my-id">
          <Avatar name={me} size={44} />
          <span>
            Hola, <strong>{me}</strong>
          </span>
        </span>
        <button className="link" onClick={() => setMe(null)}>
          No soy yo
        </button>
      </div>
      {game &&
        (slots.length > 0 ? (
          <p className="my-slot">
            Eres{' '}
            {slots.map((s, i) => (
              <span key={s.label}>
                {i > 0 && ' y '}
                <span className="slot big">{s.label}</span>
              </span>
            ))}{' '}
            · {game.teams[slots[0].teamIndex].name}
          </p>
        ) : (
          <p className="muted">No estás en esta partida.</p>
        ))}
      <div className="my-figures">
        <div>
          <strong>{total}</strong>
          <span className="muted">{game ? 'puntos en esta partida' : 'puntos en total'}</span>
        </div>
        <div>
          <strong>{mine.length}</strong>
          <span className="muted">{mine.length === 1 ? 'turno' : 'turnos'}</span>
        </div>
        {games && (
          <div>
            <strong>{!mineInTable ? '—' : mineInTable.place === null ? '🏠' : `#${mineInTable.place + 1}`}</strong>
            <span className="muted">{mineInTable?.host ? 'anfitrión, no compites' : 'en el ranking'}</span>
          </div>
        )}
      </div>
    </section>
  )
}
