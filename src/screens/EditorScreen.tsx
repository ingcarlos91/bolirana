import { useEffect, useState } from 'react'
import { editorCodeIsSet, editorCodeMatches, setEditorCodeRemote } from '../api'
import { getEditorCode, setEditorCode, useIsEditor } from '../session'

/** Where the scorer enters the secret code (or creates it the first time). */
export function EditorScreen() {
  const isEditor = useIsEditor()
  const [codeExists, setCodeExists] = useState<boolean | null>(null)
  const [code, setCode] = useState('')
  const [newCode, setNewCode] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [visible, setVisible] = useState(false)

  // Shared by every code field: no autocorrect or auto-capitalisation, which
  // silently change what is typed on phones.
  const codeInput = {
    type: visible ? 'text' : 'password',
    autoCapitalize: 'off',
    autoCorrect: 'off',
    spellCheck: false,
  } as const
  const toggle = (
    <label className="check">
      <input type="checkbox" checked={visible} onChange={(e) => setVisible(e.target.checked)} /> Ver el código
    </label>
  )

  useEffect(() => {
    editorCodeIsSet()
      .then(setCodeExists)
      .catch((e: Error) => setError(e.message))
  }, [])

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await action()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  function enter(event: React.FormEvent) {
    event.preventDefault()
    void run(async () => {
      const typed = code.trim()
      if (!(await editorCodeMatches(typed))) {
        throw new Error('Código incorrecto. Revisa mayúsculas y minúsculas.')
      }
      setEditorCode(typed)
      setCode('')
    })
  }

  function create(event: React.FormEvent) {
    event.preventDefault()
    void run(async () => {
      await setEditorCodeRemote(newCode, null)
      setEditorCode(newCode)
      setCodeExists(true)
      setNewCode('')
    })
  }

  function change(event: React.FormEvent) {
    event.preventDefault()
    void run(async () => {
      await setEditorCodeRemote(newCode, getEditorCode())
      setEditorCode(newCode)
      setNewCode('')
      setNotice('Código cambiado. Los otros anotadores tendrán que escribir el nuevo.')
    })
  }

  if (codeExists === null) return <p className={error ? 'error' : 'muted'}>{error || 'Cargando…'}</p>

  return (
    <>
      <h2>Modo anotador</h2>
      {isEditor ? (
        <>
          <p>Este dispositivo puede crear partidas y anotar puntos.</p>
          <div className="actions">
            <a className="button primary" href="#/">
              Ir a las partidas
            </a>
            <a className="button" href="#/jugadores">
              📷 Fotos de jugadores
            </a>
            <button className="button" onClick={() => setEditorCode(null)}>
              Salir del modo anotador
            </button>
          </div>
          <form onSubmit={change}>
            <label>
              Cambiar el código (mínimo 6 caracteres)
              <input {...codeInput} autoComplete="new-password" value={newCode} onChange={(e) => setNewCode(e.target.value)} />
            </label>
            {toggle}
            <button className="button" disabled={busy || newCode.length < 6}>
              Cambiar código
            </button>
          </form>
        </>
      ) : codeExists ? (
        <form onSubmit={enter}>
          <p className="muted">Solo quien tenga el código puede crear partidas y anotar. Los demás pueden mirar.</p>
          <label>
            Código
            <input {...codeInput} autoComplete="off" autoFocus value={code} onChange={(e) => setCode(e.target.value)} />
          </label>
          {toggle}
          <button className="button primary" disabled={busy || code.trim() === ''}>
            Entrar
          </button>
        </form>
      ) : (
        <form onSubmit={create}>
          <p className="muted">
            Todavía no hay código. Créalo ahora: quien lo tenga podrá crear partidas y anotar. Guárdalo, porque no se
            puede recuperar.
          </p>
          <label>
            Código nuevo (mínimo 6 caracteres)
            <input {...codeInput} autoComplete="new-password" autoFocus value={newCode} onChange={(e) => setNewCode(e.target.value)} />
          </label>
          {toggle}
          <button className="button primary" disabled={busy || newCode.length < 6}>
            Crear código
          </button>
        </form>
      )}
      {error && <p className="error">{error}</p>}
      {notice && <p className="muted">{notice}</p>}
    </>
  )
}
