import { withPlaces } from '../domain/hosts'
import type { PlayerStat } from '../domain/stats'

/** Player table, best first, with the best and worst players called out. */
export function Ranking({ stats }: { stats: PlayerStat[] }) {
  if (stats.length === 0) return <p className="muted">Todavía no hay lanzamientos anotados.</p>

  // Hosts cannot win: the best player is the first one who is not a host.
  const placed = withPlaces(stats)
  const best = placed.find((p) => !p.host)?.row ?? null
  const hostLeader = placed[0].host && best ? placed[0].row : null
  const worst = stats.length > 1 ? stats[stats.length - 1] : null

  return (
    <>
      <div className="highlights">
        {best && (
          <div className="highlight best">
            <span className="label">Mejor jugador</span>
            <strong>{best.name}</strong>
            <span>{best.average} por turno</span>
          </div>
        )}
        {worst && (
          <div className="highlight worst">
            <span className="label">El más malo</span>
            <strong>{worst.name}</strong>
            <span>{worst.average} por turno</span>
          </div>
        )}
      </div>
      {hostLeader && (
        <p className="host-note">
          🏠 <strong>{hostLeader.name}</strong> tiene el mejor promedio ({hostLeader.average}), pero es anfitrión y no puede
          ganar. El mejor jugador es <strong>{best!.name}</strong>.
        </p>
      )}
      <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Jugador</th>
            <th className="num">Promedio</th>
            <th className="num">Total</th>
            <th className="num">Turnos</th>
            <th className="num">Mejor turno</th>
          </tr>
        </thead>
        <tbody>
          {placed.map(({ row: s, host, place }) => (
            <tr key={s.name}>
              <td>{place === null ? '🏠' : place + 1}</td>
              <td>
                {s.name}
                {host && <span className="host-tag"> Anfitrión</span>}
              </td>
              <td className="num">{s.average}</td>
              <td className="num">{s.total}</td>
              <td className="num">{s.turns}</td>
              <td className="num">{s.best}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </>
  )
}
