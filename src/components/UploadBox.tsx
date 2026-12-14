import { useEffect, useRef, useState, type FormEvent } from 'react'

// Cloudflare Turnstile site key. When unset, no widget is shown (the server only checks when TURNSTILE_SECRET is set).
const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined
declare global {
  interface Window {
    turnstile?: { render: (el: HTMLElement, o: { sitekey: string }) => string; reset: (id?: string) => void }
  }
}

function Turnstile() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!TURNSTILE_SITE_KEY || !ref.current) return
    const el = ref.current
    const draw = () => window.turnstile && el.childElementCount === 0 && window.turnstile.render(el, { sitekey: TURNSTILE_SITE_KEY })
    if (window.turnstile) return void draw()
    const s = document.createElement('script')
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js'
    s.async = true
    s.onload = draw
    document.head.appendChild(s)
  }, [])
  return TURNSTILE_SITE_KEY ? <div ref={ref} style={{ margin: '10px 0' }} /> : null
}

const MAX_MB = 8

export function UploadBox({ street }: { street: string }) {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [consent, setConsent] = useState(false)
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')
  const [msg, setMsg] = useState('')

  function pick(f: File | undefined) {
    if (!f) return
    if (f.size > MAX_MB * 1024 * 1024) {
      setMsg(`Gambar terlalu besar. Had ${MAX_MB} MB.`)
      return
    }
    setFile(f)
    setPreview(URL.createObjectURL(f))
    setMsg('')
    setState('idle')
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!file || !consent) return
    const fd = new FormData(e.currentTarget)
    fd.set('file', file)
    fd.set('street', street)
    setState('sending')
    try {
      const r = await fetch('/api/uploads', { method: 'POST', body: fd })
      const j = (await r.json().catch(() => ({}))) as { error?: string }
      if (!r.ok) throw new Error(j.error || `HTTP ${r.status}`)
      setState('done')
      setFile(null)
      setPreview(null)
      setConsent(false)
      setMsg('Terima kasih! Gambar anda menunggu semakan sebelum disiarkan.')
      window.turnstile?.reset()
    } catch (err) {
      setState('error')
      setMsg(`Gagal dihantar: ${(err as Error).message}`)
    }
  }

  return (
    <form className="up" onSubmit={submit}>
      <b>Ada gambar jalan ini?</b>
      <p className="note">
        Gambar lama keluarga atau foto anda hari ini. Kami semak dulu sebelum disiarkan, dengan nama anda sebagai kredit.
      </p>
      <label className="drop">
        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => pick(e.target.files?.[0])} />
        <span>{file ? '📷 Tukar gambar' : state === 'done' ? '📷 Hantar gambar lain' : '📷 Pilih gambar'}</span>
      </label>
      {file && preview && (
        <div style={{ marginTop: 12 }}>
          <img src={preview} alt="Pratonton" style={{ maxHeight: 200, border: '3px solid var(--ink)', marginBottom: 10 }} />
          <div className="f2">
            <label>
              Tahun (anggaran)
              <input name="year" inputMode="numeric" placeholder="cth. 1960-an" maxLength={20} />
            </label>
            <label>
              Nama untuk kredit
              <input name="credit" placeholder="cth. Keluarga Lim" maxLength={60} />
            </label>
          </div>
          <label className="chk">
            <input type="checkbox" name="consent" value="yes" checked={consent} onChange={(e) => setConsent(e.target.checked)} /> Saya ambil gambar
            ini sendiri atau keluarga saya pemiliknya. Saya benarkan Jalan Malaysia menyiarkannya (CC BY-SA 4.0).
          </label>
          <Turnstile />
          <button className="shopbtn" disabled={!consent || state === 'sending'}>
            {state === 'sending' ? 'Menghantar…' : 'Hantar untuk semakan'}
          </button>
        </div>
      )}
      <p className={'note' + (state === 'error' ? ' dropzone-err' : '')} role="status">
        {msg}
      </p>
    </form>
  )
}
