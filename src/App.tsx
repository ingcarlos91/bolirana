import { useEffect, useState } from 'react'
import { backendConfigured, listGames } from './api'
import { knownPlayers } from './domain/labels'
import { Logo } from './components/Logo'
import { useIsEditor, useMe } from './session'
import { PlayersScreen } from './screens/PlayersScreen'
import { EditorScreen } from './screens/EditorScreen'
import { WhoAreYou } from './screens/WhoAreYou'
import { GameView } from './screens/GameView'
import { Home } from './screens/Home'
import { NewGame } from './screens/NewGame'
import { RankingScreen } from './screens/RankingScreen'
import './App.css'

type Route = { screen: 'home' } | { screen: 'new' } | { screen: 'ranking' } | { screen: 'editor' } | { screen: 'players' } | { screen: 'game'; id: string }

function parseRoute(hash: string): Route {
  const game = hash.match(/^#\/partida\/([0-9a-f-]+)$/i)
  if (game) return { screen: 'game', id: game[1] }
  if (hash === '#/nueva') return { screen: 'new' }
  if (hash === '#/ranking') return { screen: 'ranking' }
  if (hash === '#/anotador') return { screen: 'editor' }
  if (hash === '#/jugadores') return { screen: 'players' }
  return { screen: 'home' }
}

export default function App() {
  const [route, setRoute] = useState<Route>(() => parseRoute(window.location.hash))

  useEffect(() => {
    const onChange = () => setRoute(parseRoute(window.location.hash))
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  const isEditor = useIsEditor()
  const me = useMe()
  const [players, setPlayers] = useState<string[]>([])

  // Names for the "who are you" question, asked once per device.
  useEffect(() => {
    if (!backendConfigured || me !== null) return
    listGames()
      .then((games) => setPlayers(knownPlayers(games)))
      .catch(() => setPlayers([]))
  }, [me, route])

  const askWho =
    me === null && !isEditor && players.length > 0 && (route.screen === 'home' || route.screen === 'game' || route.screen === 'ranking')

  return (
    <div className="app">
      <header className="topbar">
        <a href="#/" className="brand" aria-label="Bolirana Ibarra, inicio">
          <Logo />
        </a>
        <nav>
          <a href="#/ranking" className={`navlink ${route.screen === 'ranking' ? 'active' : ''}`}>
            Ranking
          </a>
          {isEditor && (
            <a href="#/anotador" className="navlink active">
              ✏️ Anotador
            </a>
          )}
        </nav>
      </header>
      <main>
        {!backendConfigured ? (
          <p className="error">
            La app no está conectada a la base de datos. Faltan las variables de Supabase; en local ejecuta <code>vercel env pull</code>.
          </p>
        ) : askWho ? (
          <WhoAreYou players={players} />
        ) : route.screen === 'players' ? (
          <PlayersScreen />
        ) : route.screen === 'editor' ? (
          <EditorScreen />
        ) : route.screen === 'new' ? (
          <NewGame />
        ) : route.screen === 'ranking' ? (
          <RankingScreen />
        ) : route.screen === 'game' ? (
          <GameView key={route.id} gameId={route.id} />
        ) : (
          <Home />
        )}
      </main>
      {/* Deliberately discreet: only the scorer needs to find this. */}
      {!isEditor && route.screen !== 'editor' && (
        <footer className="footer">
          <a href="#/anotador">Editar</a>
        </footer>
      )}
    </div>
  )
}
