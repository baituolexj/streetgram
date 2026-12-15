import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { streetBySlug, titleCase } from '../data/streets'
import { tokohList } from '../data/tokoh'

interface Pending {
  key: string
  street: string
  year: string
  credit: string
  received: string
}

export const Route = createFileRoute('/admin')({
  head: () => ({ meta: [{ title: 'Admin · streetgram' }, { name: 'robots', content: 'noindex' }] }),
  component: Admin,
})

function Admin() {
  const [token, setToken] = useState('')
  const [items, setItems] = useState<Pending[] | null>(null)
  const [imgs, setImgs] = useState<Record<string, string>>({})
  const [err, setErr] = useState('')
  const [ready, setReady] = useState(false)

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
    setReady(true)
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
      <h1>Admin</h1>
      <p className="note">
        Sebelum lulus, semak: tiada wajah orang awam yang jelas, tiada nombor plat kenderaan, dan gambar memang jalan ini. Data lokasi dan kamera (EXIF)
        sudah dibuang secara automatik semasa muat naik.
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
      {ready && <Terbit auth={auth} />}
      {ready && <h2>Semakan gambar</h2>}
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

interface Links {
  youtube: Record<string, string>
  shop: { comic?: string; cards?: string }
  updated?: string
}
interface Sync {
  synced: string
  reels: Record<string, { url: string; title: string }>
}

// Publish without a deploy: YouTube link per tokoh, Gumroad links, and run the YouTube sync now.
function Terbit({ auth }: { auth: Record<string, string> }) {
  const [links, setLinks] = useState<Links | null>(null)
  const [sync, setSync] = useState<Sync | null>(null)
  const [form, setForm] = useState<Record<string, string>>({})
  const [msg, setMsg] = useState('')

  async function refresh() {
    const r = await fetch('/api/admin/links', { headers: auth })
    const j = (await r.json().catch(() => ({}))) as { links?: Links; sync?: Sync | null; error?: string }
    if (!r.ok || !j.links) return setMsg(j.error || `HTTP ${r.status}`)
    setLinks(j.links)
    setSync(j.sync ?? null)
    const f: Record<string, string> = { comic: j.links.shop.comic ?? '', cards: j.links.shop.cards ?? '' }
    for (const t of tokohList) f[t.handle] = j.links.youtube[t.handle] ?? ''
    setForm(f)
  }
  useEffect(() => {
    refresh()
  }, [])

  async function save() {
    setMsg('Menyimpan…')
    const youtube: Record<string, string | null> = {}
    for (const t of tokohList) youtube[t.handle] = form[t.handle] || null
    const r = await fetch('/api/admin/links', {
      method: 'POST',
      headers: { ...auth, 'content-type': 'application/json' },
      body: JSON.stringify({ youtube, shop: { comic: form.comic || null, cards: form.cards || null } }),
    })
    const j = (await r.json().catch(() => ({}))) as { error?: string }
    setMsg(r.ok ? 'Disimpan. Laman dikemas kini dalam 1 minit.' : `Gagal: ${j.error || r.status}`)
    if (r.ok) refresh()
  }

  async function runSync() {
    setMsg('Menyegerak dari YouTube…')
    const r = await fetch('/api/admin/sync-reels', { method: 'POST', headers: auth })
    const j = (await r.json().catch(() => ({}))) as { error?: string; reels?: Record<string, unknown> }
    setMsg(r.ok ? `Segerak siap: ${Object.keys(j.reels || {}).length} Shorts dipadankan.` : `Gagal: ${j.error || r.status}`)
    if (r.ok) refresh()
  }

  if (!links) return <p className="note">{msg || 'Memuat pautan…'}</p>
  const field = (key: string, label: string, hint?: string) => (
    <label key={key}>
      {label}
      <input value={form[key] ?? ''} placeholder={hint} onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))} />
    </label>
  )
  return (
    <div className="terbit">
      <h2>Terbit</h2>
      <p className="note">
        Pautan YouTube menentukan reel yang disematkan. Video dimainkan daripada R2. Kosongkan untuk guna segerak YouTube.
        {sync ? ` Segerak terakhir: ${new Date(sync.synced).toLocaleString('ms-MY')}.` : ' Belum pernah segerak.'}
      </p>
      <div className="f2" style={{ gridTemplateColumns: '1fr' }}>
        {tokohList.map((t) =>
          field(t.handle, `YouTube · ${t.name}`, sync?.reels[t.handle]?.url ? `Dari segerak: ${sync.reels[t.handle].url}` : 'https://www.youtube.com/shorts/…'),
        )}
        {field('comic', 'Gumroad · Ada Kerja Tak?', 'https://….gumroad.com/l/…')}
        {field('cards', 'Gumroad · Jalan Siapa? kad', 'https://….gumroad.com/l/…')}
      </div>
      <div className="buy" style={{ marginTop: 10 }}>
        <button onClick={save}>Simpan</button>
        <button className="alt" onClick={runSync}>
          Segerak YouTube sekarang
        </button>
      </div>
      {msg && <p className="note">{msg}</p>}
    </div>
  )
}
