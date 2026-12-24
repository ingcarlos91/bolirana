import { createClient } from '@supabase/supabase-js'
import type { Game, Team, Turn } from './domain/types'
import { getEditorCode } from './session'

declare const __BACKEND_URL__: string
declare const __BACKEND_KEY__: string

export const backendConfigured = __BACKEND_URL__ !== '' && __BACKEND_KEY__ !== ''

// No sign-in is used, so there is no session to keep or refresh.
const backend = backendConfigured
  ? createClient(__BACKEND_URL__, __BACKEND_KEY__, { auth: { persistSession: false, autoRefreshToken: false } })
  : null

function client() {
  if (!backend) throw new Error('La app no está conectada a la base de datos.')
  return backend
}

function unwrap<T>(result: { data: T | null; error: { message: string } | null }): T {
  if (result.error) throw new Error(result.error.message)
  if (result.data === null) throw new Error('La base de datos no devolvió datos.')
  return result.data
}

export async function listGames(): Promise<Game[]> {
  return unwrap<Game[]>(await client().from('games').select('*').order('created_at', { ascending: false }).limit(100))
}

export async function getGame(id: string): Promise<Game> {
  return unwrap<Game>(await client().from('games').select('*').eq('id', id).single())
}

// Writes go through database functions that check the editor code, so a
// visitor without the code cannot change anything even by calling the API.
const code = () => getEditorCode() ?? ''

export async function editorCodeIsSet(): Promise<boolean> {
  return unwrap<boolean>(await client().rpc('editor_code_is_set'))
}

export async function editorCodeMatches(candidate: string): Promise<boolean> {
  return unwrap<boolean>(await client().rpc('editor_code_matches', { p_code: candidate }))
}

export async function setEditorCodeRemote(newCode: string, currentCode: string | null): Promise<void> {
  unwrap<boolean>(await client().rpc('set_editor_code', { p_new_code: newCode, p_current_code: currentCode }))
}

export async function createGame(input: { name: string; target_score: number; teams: Team[] }): Promise<Game> {
  return unwrap<Game>(
    await client().rpc('create_game', {
      p_code: code(),
      p_name: input.name,
      p_target_score: input.target_score,
      p_teams: input.teams,
    }),
  )
}

export async function setGameFinished(id: string, finished: boolean): Promise<Game> {
  return unwrap<Game>(await client().rpc('set_game_finished', { p_code: code(), p_game_id: id, p_finished: finished }))
}

export async function deleteGame(id: string): Promise<void> {
  unwrap<boolean>(await client().rpc('delete_game', { p_code: code(), p_game_id: id }))
}

export async function listTurns(gameId: string): Promise<Turn[]> {
  return unwrap<Turn[]>(
    await client().from('turns').select('*').eq('game_id', gameId).order('created_at', { ascending: true }).limit(1000),
  )
}

/** Most recent turns across every game, for the all-time ranking. */
export async function listAllTurns(): Promise<Turn[]> {
  return unwrap<Turn[]>(await client().from('turns').select('*').order('created_at', { ascending: false }).limit(1000))
}

export async function addTurn(input: {
  game_id: string
  team_index: number
  player_name: string
  points: number
}): Promise<Turn> {
  return unwrap<Turn>(
    await client().rpc('add_turn', {
      p_code: code(),
      p_game_id: input.game_id,
      p_team_index: input.team_index,
      p_player_name: input.player_name,
      p_points: input.points,
    }),
  )
}

export async function deleteTurn(id: string): Promise<void> {
  unwrap<boolean>(await client().rpc('delete_turn', { p_code: code(), p_turn_id: id }))
}

export async function updateTurn(id: string, points: number): Promise<Turn> {
  return unwrap<Turn>(await client().rpc('update_turn', { p_code: code(), p_turn_id: id, p_points: points }))
}

export interface PlayerPhoto {
  player_key: string
  image: string
}

export async function listPhotos(): Promise<PlayerPhoto[]> {
  return unwrap<PlayerPhoto[]>(await client().from('player_photos').select('player_key, image').limit(500))
}

export async function setPlayerPhoto(name: string, image: string): Promise<void> {
  unwrap<boolean>(await client().rpc('set_player_photo', { p_code: code(), p_name: name, p_image: image }))
}

export async function deletePlayerPhoto(name: string): Promise<void> {
  unwrap<boolean>(await client().rpc('delete_player_photo', { p_code: code(), p_name: name }))
}

/** Clears the game's throws and reopens it; pass teams to replace the draw as well. */
export async function restartGame(id: string, teams?: Team[]): Promise<Game> {
  return unwrap<Game>(await client().rpc('restart_game', { p_code: code(), p_game_id: id, p_teams: teams ?? null }))
}
