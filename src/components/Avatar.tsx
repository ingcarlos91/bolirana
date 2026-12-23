import { photoKey, usePhotos } from '../photos'

const HUES = [142, 24, 200, 280, 330, 48, 172, 256]

function hue(name: string): number {
  let sum = 0
  for (const char of name) sum += char.codePointAt(0) ?? 0
  return HUES[sum % HUES.length]
}

/** Player photo, or coloured initials when there is none yet. */
export function Avatar({ name, size = 40 }: { name: string; size?: number }) {
  const photo = usePhotos().get(photoKey(name))
  const style = { width: size, height: size, fontSize: size * 0.4 }
  if (photo) return <img className="avatar" src={photo} alt={`Foto de ${name}`} style={style} />
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('')
  return (
    <span className="avatar initials" style={{ ...style, background: `hsl(${hue(name)} 45% 38%)` }} aria-hidden="true">
      {initials}
    </span>
  )
}
