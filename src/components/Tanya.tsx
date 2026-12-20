import { useRef, useState } from 'react'
import { RiCloseLine, RiQuestionAnswerLine } from 'react-icons/ri'
import type { Answer } from '../lib/tanya/ask'
import { examples } from '../lib/tanya/samples'

export function Tanya() {
  const mode = import.meta.env.VITE_TANYA_PREVIEW
  if (!import.meta.env.DEV || !['fixtures', 'managed'].includes(mode)) return null
  return <Reader demo={mode === 'fixtures'} />
}

function Reader({ demo }: { demo: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const pending = useRef<AbortController | null>(null)
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState<Answer>()
  const [busy, setBusy] = useState(false)
  function clear() {
    pending.current?.abort()
    pending.current = null
    setBusy(false)
    setAnswer(undefined)
    setQuestion('')
  }
  async function submit(text: string) {
    if (!text.trim() || pending.current) return
    setQuestion(text)
    setAnswer(undefined)
    setBusy(true)
    const controller = new AbortController()
    pending.current = controller
    try {
      const res = await fetch('/api/tanya', {
        method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: text }), signal: controller.signal,
      })
      if (!res.ok) throw new Error()
      const value: Answer = await res.json()
      if (!controller.signal.aborted) setAnswer(value)
    } catch {
      if (!controller.signal.aborted) setAnswer({ text: 'Carian tidak tersedia sekarang. Cuba lagi sebentar nanti.' })
    } finally {
      if (pending.current === controller) { pending.current = null; setBusy(false) }
    }
  }
  return (
    <div className="tanya" lang="ms">
      <button onClick={() => dialog.current?.showModal()}><RiQuestionAnswerLine /> Tanya P. Ramlee</button>
      <dialog ref={dialog} className="sg-dialog" aria-label="Tanya P. Ramlee" onClose={clear}>
        <div className="sg-row">
          <strong>Tanya P. Ramlee</strong>
          <button aria-label="Tutup" onClick={() => dialog.current?.close()}><RiCloseLine /></button>
        </div>
        <p>Soalan ini peribadi. Ia tidak disiarkan atau disimpan dalam ingatan watak.</p>
        {demo && <p className="tanya-demo">Pratonton tempatan · Pilih contoh untuk mencuba tanpa sambungan AI.</p>}
        <div className="tanya-options">
          {examples.map(q => <button key={q} disabled={busy} onClick={() => submit(q)}>{q}</button>)}
        </div>
        <form autoComplete="off" onSubmit={e => { e.preventDefault(); void submit(question) }}>
          <label htmlFor="tanya-soalan">Soalan anda</label>
          <textarea id="tanya-soalan" rows={2} value={question} maxLength={180} required disabled={busy}
            onChange={e => { setAnswer(undefined); setQuestion(e.target.value) }} />
          <button disabled={busy || !question.trim()}>Tanya</button>
        </form>
        <div role="status">
          {busy && <p>Menyemak sumber…</p>}
          {answer && <>
            {answer.citation && <b>{demo ? 'Contoh jawapan' : 'Petikan dipilih oleh AI'}</b>}
            <p>{answer.text}</p>
            {answer.citation && <a href={answer.citation.href} target="_blank" rel="noopener noreferrer">Sumber · {answer.citation.title} ↗</a>}
          </>}
        </div>
      </dialog>
    </div>
  )
}
