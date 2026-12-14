import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { streetBySlug, titleCase } from '../data/streets'

interface Pending {
  key: string
  street: string
  year: string
  credit: string
  received: string
}

export const Route = createFileRoute('/admin')({
  head: () => ({ meta: [{ title: 'Semakan · Jalan Siapa?' }, { name: 'robots', content: 'noindex' }] }),
  component: Admin,
})

function Admin() {
  const [token, setToken] = useState('')
  const [items, setItems] = useState<Pending[] | null>(null)
  const [imgs, setImgs] = useState<Record<string, string>>({})
  const [err, setErr] = useState('')

  useEffect(() => {
    try {
      setToken(sessionStorage.getItem('sg-admin') || '')
    } catch {
      /* storage blocked */
    }
  }, [])

  const auth = { authorization: `Bearer ${token}` }

  async function load() {
    setErr('')
    try {
      sessionStorage.setItem('sg-admin', token)
    } catch {
      /* storage blocked */
    }
    const r = await fetch('/api/admin/uploads', { headers: auth })
    const j = (await r.json().catch(() => ({}))) as { pending?: Pending[]; error?: string }
    if (!r.ok) return setErr(j.error || `HTTP ${r.status}`)
    setItems(j.pending || [])
    for (const p of j.pending || []) {
      fetch(`/api/photos?key=${encodeURIComponent(p.key)}`, { headers: auth })
        .then((x) => (x.ok ? x.blob() : null))
        .then((b) => b && setImgs((m) => ({ ...m, [p.key]: URL.createObjectURL(b) })))
    }
  }

  async function act(key: string, action: 'approve' | 'reject') {
    const r = await fetch('/api/admin/uploads', {
      method: 'POST',
      headers: { ...auth, 'content-type': 'application/json' },
      body: JSON.stringify({ key, action }),
    })
    if (!r.ok) return setErr(`Gagal: HTTP ${r.status}`)
    setItems((xs) => (xs || []).filter((x) => x.key !== key))
  }

  return (
    <section className="sinfo">
      <h1>Semakan gambar</h1>
      <p className="note">
        Sebelum lulus, semak: tiada wajah orang awam yang jelas, tiada nombor plat kenderaan, dan gambar memang jalan ini. Data lokasi (EXIF) belum
        dibuang secara automatik.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          load()
        }}
        className="f2"
        style={{ gridTemplateColumns: '1fr auto', alignItems: 'end' }}
      >
        <label>
          Token admin
          <input type="password" value={token} onChange={(e) => setToken(e.target.value)} autoComplete="off" />
        </label>
        <button className="shopbtn">Muat</button>
      </form>
      {err && <p className="dropzone-err">{err}</p>}
      {items && items.length === 0 && <p>Tiada gambar menunggu.</p>}
      {items?.map((p) => {
        const s = streetBySlug(p.street)
        return (
          <div className="post" key={p.key}>
            <div className="ph">
              <div className="who">
                <b>{s ? titleCase(s.plate) : p.street}</b>
                <br />
                <a>
                  {p.credit || 'Tanpa nama'} · {p.year || 'tahun?'} · {new Date(p.received).toLocaleString('ms-MY')}
                </a>
              </div>
            </div>
            <div className="media">{imgs[p.key] ? <img src={imgs[p.key]} alt="" style={{ aspectRatio: 'auto' }} /> : <p className="note">Memuat…</p>}</div>
            <div className="buy" style={{ marginTop: 10 }}>
              <button onClick={() => act(p.key, 'approve')}>Lulus</button>
              <button className="alt" onClick={() => act(p.key, 'reject')}>
                Tolak
              </button>
            </div>
          </div>
        )
      })}
    </section>
  )
}
