import { parsePoints, toggleSign } from '../domain/points'
import { useCallback, useEffect, useState } from 'react'
import { addTurn, deleteGame, deleteTurn, getGame, listTurns, restartGame, setGameFinished, updateTurn } from '../api'
import { Avatar } from '../components/Avatar'
import { gameWinner, playerStats, teamTotals, winnerIndex } from '../domain/stats'
import { slotLabel } from '../domain/labels'
import type { Game, Team, Turn } from '../domain/types'
import { useIsEditor, useMe } from '../session'
import { MyCard } from './MyCard'
import { RestartPanel } from './RestartPanel'
import { TurnLog } from './TurnLog'
import { Ranking } from './Ranking'

const REFRESH_MS = 5000

export function GameView({ gameId }: { gameId: string }) {
  const isEditor = useIsEditor()
  const me = useMe()
  const [game, setGame] = useState<Game | null>(null)
  const [turns, setTurns] = useState<Turn[]>([])
  const [error, setError] = useState('')
  const [points, setPoints] = useState('')
  const [picked, setPicked] = useState<{ teamIndex: number; memberIndex: number } | null>(null)
  const [busy, setBusy] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [restarting, setRestarting] = useState(false)

  const load = useCallback(async () => {
    try {
      const [g, t] = await Promise.all([getGame(gameId), listTurns(gameId)])
      setGame(g)
      setTurns(t)
    } catch (e) {
      setError((e as Error).message)
    }
  }, [gameId])

  // Poll so that several phones following the same game stay in sync.
  useEffect(() => {
    void load()
    const timer = window.setInterval(() => void load(), REFRESH_MS)
    return () => window.clearInterval(timer)
  }, [load])

  if (!game) return <p className={error ? 'error' : 'muted'}>{error || 'Cargando…'}</p>

  const totals = teamTotals(game.teams.length, turns)
  const finished = game.finished_at !== null
  const winner = gameWinner(game, turns)
  // The bolirana machine decides whose turn it is; here the scorer only picks
  // who just threw, so the app never suggests an order of its own.
  const currentMember = picked ? game.teams[picked.teamIndex].members[picked.memberIndex] : null

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setError('')
    try {
      await action()
      await load()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  function submit(event: React.FormEvent) {
    event.preventDefault()
    if (!picked || !currentMember) return
    const value = parsePoints(points)
    if (value === null) {
      setError('Escribe un puntaje válido; puede ser negativo, por ejemplo -50')
      return
    }
    void run(async () => {
      const turn = await addTurn({
        game_id: gameId,
        team_index: picked.teamIndex,
        player_name: currentMember.name,
        points: value,
      })
      if (winnerIndex(game!.teams.length, game!.target_score, [...turns, turn]) !== null) {
        await setGameFinished(gameId, true)
      }
      setPoints('')
      setPicked(null)
    })
  }

  // Keeps "finished" in step with the scores after a throw is fixed or removed.
  async function reconcile(next: Turn[]) {
    const reached = winnerIndex(game!.teams.length, game!.target_score, next) !== null
    if (reached && !finished) await setGameFinished(gameId, true)
    if (!reached && finished) await setGameFinished(gameId, false)
  }

  function removeTurn(turn: Turn) {
    void run(async () => {
      await deleteTurn(turn.id)
      await reconcile(turns.filter((t) => t.id !== turn.id))
    })
  }

  function editTurn(turn: Turn, value: number) {
    void run(async () => {
      const updated = await updateTurn(turn.id, value)
      await reconcile(turns.map((t) => (t.id === turn.id ? updated : t)))
    })
  }

  function restart(teams?: Team[]) {
    void run(async () => {
      await restartGame(gameId, teams)
      setPicked(null)
      setRestarting(false)
    })
  }

  function undo() {
    const last = turns[turns.length - 1]
    if (last) removeTurn(last)
  }

  return (
    <>
      <h2>{game.name}</h2>
      <p className="muted">Se juega a {game.target_score} puntos</p>

      {me && <MyCard me={me} game={game} turns={turns} />}

      {winner !== null && (
        <div className="winner">
          🏆 Ganó <strong>{game.teams[winner].name}</strong> con {totals[winner]} puntos
        </div>
      )}

      <div className="teams">
        {game.teams.map((team, ti) => (
          <div className={`card ${winner === ti ? 'won' : ''}`} key={team.name}>
            <h3>
              {team.name} <span className="score">{totals[ti]}</span>
            </h3>
            <progress max={game.target_score} value={Math.min(totals[ti], game.target_score)} />
            <ol className="members">
              {team.members.map((m, mi) => {
                const active = isEditor && !finished && picked?.teamIndex === ti && picked?.memberIndex === mi
                const isMe = me !== null && me !== '' && m.name.trim().toLowerCase() === me.trim().toLowerCase()
                return (
                  <li key={mi}>
                    <button
                      className={`member ${active ? 'active' : ''} ${isMe ? 'me' : ''}`}
                      disabled={!isEditor || finished}
                      onClick={() => setPicked({ teamIndex: ti, memberIndex: mi })}
                    >
                      <span className="slot">{slotLabel(ti, mi)}</span>
                      <Avatar name={m.name} size={28} />
                      <span className="member-name">{m.name}</span>
                      {m.repeat && <span className="tag">repite</span>}
                    </button>
                  </li>
                )
              })}
            </ol>
          </div>
        ))}
      </div>

      {isEditor && !finished && !currentMember && <p className="hint">Toca el jugador que acaba de lanzar para anotarle los puntos.</p>}
      {isEditor && !finished && picked && currentMember && (
        <form className="entry" onSubmit={submit}>
          <label>
            Puntos de <span className="slot">{slotLabel(picked.teamIndex, picked.memberIndex)}</span>{' '}
            <strong>{currentMember.name}</strong>
            <input
              key={`${picked.teamIndex}-${picked.memberIndex}`}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              placeholder="0"
              autoFocus
              value={points}
              onChange={(e) => setPoints(e.target.value)}
            />
          </label>
          <button
            type="button"
            className="button sign"
            aria-label="Cambiar entre positivo y negativo"
            aria-pressed={points.trim().startsWith('-')}
            onClick={() => setPoints(toggleSign(points))}
          >
            +/−
          </button>
          <button className="button primary" disabled={busy}>
            Anotar
          </button>
          <button type="button" className="button" onClick={() => setPicked(null)}>
            Cancelar
          </button>
        </form>
      )}
      {error && <p className="error">{error}</p>}

      {isEditor && (
      <div className="actions">
        <button className="button" onClick={undo} disabled={busy || turns.length === 0}>
          Deshacer último
        </button>
        <a className="button" href="#/jugadores">
          📷 Fotos
        </a>
        <button className="button" disabled={busy} onClick={() => setRestarting((open) => !open)}>
          🔄 Reiniciar / jugadores
        </button>
        {finished ? (
          <button className="button" disabled={busy} onClick={() => void run(() => setGameFinished(gameId, false).then(() => {}))}>
            Reabrir partida
          </button>
        ) : (
          <button className="button" disabled={busy} onClick={() => void run(() => setGameFinished(gameId, true).then(() => {}))}>
            Terminar partida
          </button>
        )}
        {confirmDelete ? (
          <button
            className="button danger"
            disabled={busy}
            onClick={() =>
              void deleteGame(gameId)
                .then(() => {
                  window.location.hash = '#/'
                })
                .catch((e: Error) => setError(e.message))
            }
          >
            Confirmar borrado
          </button>
        ) : (
          <button className="button" onClick={() => setConfirmDelete(true)}>
            Borrar partida
          </button>
        )}
      </div>
      )}
      {isEditor && restarting && (
        <RestartPanel game={game} turnCount={turns.length} busy={busy} onRestart={restart} onClose={() => setRestarting(false)} />
      )}
      <section>
        <h2>Jugadores</h2>
        <Ranking stats={playerStats(turns)} />
      </section>

      <section>
        <h2>Lanzamientos</h2>
        <TurnLog
          game={game}
          turns={turns}
          busy={busy}
          onEdit={isEditor ? editTurn : undefined}
          onDelete={isEditor ? removeTurn : undefined}
        />
      </section>
    </>
  )
}
