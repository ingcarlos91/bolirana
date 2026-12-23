export interface Member {
  name: string
  /** True when this slot is a second throw for a player already on the team. */
  repeat: boolean
}

export interface Team {
  name: string
  members: Member[]
}

export interface Game {
  id: string
  name: string
  target_score: number
  teams: Team[]
  finished_at: string | null
  created_at: string
}

export interface Turn {
  id: string
  game_id: string
  team_index: number
  player_name: string
  points: number
  created_at: string
}
