import { setMe } from '../session'

/** First-visit question, so the app can show each person their own numbers. */
export function WhoAreYou({ players }: { players: string[] }) {
  return (
    <section className="who-are-you">
      <h2>¿Quién eres?</h2>
      <p className="muted">Elige tu nombre para ver tu equipo, tu letra y cómo vas.</p>
      <div className="names">
        {players.map((name) => (
          <button key={name} className="button" onClick={() => setMe(name)}>
            {name}
          </button>
        ))}
      </div>
      <button className="button" onClick={() => setMe('')}>
        Solo estoy mirando
      </button>
    </section>
  )
}
