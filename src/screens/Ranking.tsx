import type { PlayerStat } from '../domain/stats'

/** Player table, best first, with the best and worst players called out. */
export function Ranking({ stats }: { stats: PlayerStat[] }) {
  if (stats.length === 0) return <p className="muted">Todavía no hay lanzamientos anotados.</p>

  const best = stats[0]
  const worst = stats.length > 1 ? stats[stats.length - 1] : null

  return (
    <>
      <div className="highlights">
        <div className="highlight best">
          <span className="label">Mejor jugador</span>
          <strong>{best.name}</strong>
          <span>{best.average} por turno</span>
        </div>
        {worst && (
          <div className="highlight worst">
            <span className="label">El más malo</span>
            <strong>{worst.name}</strong>
            <span>{worst.average} por turno</span>
          </div>
        )}
      </div>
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
          {stats.map((s, i) => (
            <tr key={s.name}>
              <td>{i + 1}</td>
              <td>{s.name}</td>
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
