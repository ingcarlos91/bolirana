import { Avatar } from '../components/Avatar'
import { setMe } from '../session'

/** First-visit question, so the app can show each person their own numbers. */
export function WhoAreYou({ players }: { players: string[] }) {
  return (
    <section className="who-are-you">
      <h2>¿Quién eres?</h2>
      <p className="muted">Elige tu nombre para ver tu equipo, tu letra y cómo vas.</p>
      <div className="names">
        {players.map((name) => (
          <button key={name} className="button who-option" onClick={() => setMe(name)}>
            <Avatar name={name} size={32} />
            <span className="member-name">{name}</span>
          </button>
        ))}
      </div>
      <button className="button block" onClick={() => setMe('')}>
        Solo estoy mirando
      </button>
    </section>
  )
}
