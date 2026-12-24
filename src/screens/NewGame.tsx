import { useState } from 'react'
import { createGame, listGames } from '../api'
import { drawTeams, parseNames } from '../domain/draw'
import { Avatar } from '../components/Avatar'
import { PhotoControl } from '../components/PhotoControl'
import { roster, slotLabel } from '../domain/labels'
import type { Team } from '../domain/types'
import { useIsEditor } from '../session'

export function NewGame() {
  const isEditor = useIsEditor()
  const [name, setName] = useState(`Partida ${new Date().toLocaleDateString('es-CO')}`)
  const [target, setTarget] = useState('5000')
  const [teamCount, setTeamCount] = useState('2')
  const [namesText, setNamesText] = useState('')
  const [teams, setTeams] = useState<Team[] | null>(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const names = parseNames(namesText)

  function draw() {
    setError('')
    try {
      setTeams(drawTeams(names, Number(teamCount)))
    } catch (e) {
      setTeams(null)
      setError((e as Error).message)
    }
  }

  // Saves retyping the list when the same group plays again.
  async function loadLastPlayers() {
    setError('')
    try {
      const [last] = await listGames()
      if (!last) {
        setError('Todavía no hay una partida anterior')
        return
      }
      setNamesText(roster(last.teams).join('\n'))
      setTeamCount(String(last.teams.length))
      setTeams(null)
    } catch (e) {
      setError((e as Error).message)
    }
  }

  async function start() {
    if (!teams) return
    const targetScore = Number(target)
    if (!Number.isInteger(targetScore) || targetScore < 1) {
      setError('El puntaje para ganar debe ser un número mayor que 0')
      return
    }
    setSaving(true)
    setError('')
    try {
      const game = await createGame({ name: name.trim() || 'Partida', target_score: targetScore, teams })
      window.location.hash = `#/partida/${game.id}`
    } catch (e) {
      setError((e as Error).message)
      setSaving(false)
    }
  }

  if (!isEditor) {
    return (
      <p>
        Para crear partidas hay que entrar al <a href="#/anotador">modo anotador</a>.
      </p>
    )
  }

  return (
    <>
      <h2>Nueva partida</h2>
      <label>
        Nombre de la partida
        <input value={name} maxLength={80} onChange={(e) => setName(e.target.value)} />
      </label>
      <div className="row">
        <label>
          Puntaje para ganar
          <input type="number" inputMode="numeric" min={1} value={target} onChange={(e) => setTarget(e.target.value)} />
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
              setTeams(null)
            }}
          />
        </label>
      </div>
      <label>
        Jugadores (uno por línea o separados por coma)
        <textarea
          rows={8}
          value={namesText}
          placeholder={'Ana\nLuis\nMarta\nPedro'}
          onChange={(e) => {
            setNamesText(e.target.value)
            setTeams(null)
          }}
        />
      </label>
      <p className="muted">{names.length} jugadores</p>

      <div className="actions">
        <button className="button primary" onClick={draw} disabled={names.length < 2}>
          🎲 {teams ? 'Volver a sortear' : 'Sortear equipos'}
        </button>
        <button type="button" className="button" onClick={() => void loadLastPlayers()}>
          Usar los jugadores de la última partida
        </button>
      </div>
      {error && <p className="error">{error}</p>}

      {teams && (
        <>
          <div className="teams">
            {teams.map((team, ti) => (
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
          {teams.some((t) => t.members.some((m) => m.repeat)) && (
            <p className="muted">
              Los equipos no quedaban parejos, así que un jugador de cada equipo corto lanza dos veces por ronda.
            </p>
          )}
          <details className="photos-block">
            <summary>📷 Tomar fotos de los jugadores</summary>
            <div className="photo-list">
              {names.map((n) => (
                <PhotoControl key={n} name={n} />
              ))}
            </div>
          </details>
          <button className="button primary block" onClick={start} disabled={saving}>
            {saving ? 'Guardando…' : 'Empezar partida'}
          </button>
        </>
      )}
    </>
  )
}
