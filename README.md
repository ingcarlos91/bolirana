# Bolirana Ibarra

Team draw and scorekeeping for bolirana nights: enter the players, let the app
draw the teams, record each throw, and see the winning team plus the best and
worst players (per game and all-time).

Stack: Vite + React + TypeScript on Vercel, with a Supabase Postgres database
(provisioned through the Vercel Marketplace) accessed from the browser. Anyone with the app URL can watch. Creating games and
recording scores requires the editor code, which is checked in the database.

## Requirements

- Node.js 24 (`nvm use`)
- Vercel CLI, signed in and linked to the project (`vercel link`)

## Commands

| Command | What it does |
| --- | --- |
| `vercel env pull` | Writes the Supabase variables to `.env.local` for local work |
| `npm run dev` | Starts the dev server on http://localhost:5173, using the cloud database |
| `npm run db:migrate` | Applies pending files from `migrations/` to the database |
| `npm test` | Runs the unit tests |
| `npm run build` | Type-checks and builds for production |
| `vercel deploy --prod` | Deploys to production |

Local development uses the same database as production, so test games are
visible to everyone until they are deleted.

## Access

- **Viewers** need no account. On first visit the app asks "who are you?" and
  then shows that player's team, slot and points. The answer is kept on the
  device only.
- **Scorers** open the small "Editar" link at the bottom of any page and enter
  the editor code. The first person to open it on a new deployment creates the
  code (minimum 6 characters); changing it later requires the current one.
- The code is stored as a salted hash in `editor_secret`, which the Data API
  cannot read. All writes go through database functions that check the code;
  direct table writes are revoked. There is no rate limit on code attempts, so
  use a long code.
- A forgotten code cannot be recovered. Reset it with
  `delete from public.editor_secret` in the Supabase SQL editor, then create a
  new one from the app.

## Scorer tools

- **Fix a throw**: in a game's throw list, "Editar" changes the points of any
  throw and "Borrar" removes it. Totals, the winner and the ranking follow.
- **Restart a game**: "Reiniciar / jugadores" clears the game's throws and
  reopens it, either keeping the teams or with a new draw after editing the
  player list (someone arrived or left).
- **Hosts**: players named exactly "Carlos" or "Isa" (`src/domain/hosts.ts`) keep
  their scores but hold no place; places, medals and "best player" go to the
  next player. Team results are not affected.
- **Player photos**: the scorer takes each player's photo with the phone camera
  (after the draw, or later under "Fotos"). The app shrinks it to a 256 px
  thumbnail stored in `player_photos`; it shows in the ranking and in games.

## Rules implemented

- **Slots**: each throw slot is labelled like the machine does, team number
  plus player letter (1A, 1B, 2A...). A player who repeats holds two slots.

- **Draw**: players are shuffled and dealt into the requested number of teams.
  When they do not divide evenly, each short team gets one of its own players a
  second time (marked "repite") so every team throws the same number of times
  per round.
- **Turn order**: the app does not decide whose turn it is (the bolirana
  machine does). The scorer taps the player who just threw and enters the points.
- **Winner**: the first team whose total reaches the target score.
- **In-game table**: players are ranked by average points per turn, so a player
  who throws twice per round is not favoured.
- **Ranking screen** (`#/ranking`): all-time table across games that refreshes
  every 5 seconds, sortable by total points, average per turn, or games won.

## Layout

- `src/domain/` — draw and statistics logic, with tests
- `src/api.ts` — Data API access
- `src/screens/` — home, new game, game view, ranking
- `migrations/` — database schema and access policies
