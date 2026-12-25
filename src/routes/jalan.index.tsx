import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { Fragment, useRef } from 'react'
import { RiCloseLine, RiListUnordered } from 'react-icons/ri'
import { loadWorldMap } from '../lib/npc.functions'
import { cityOf, JalanMap } from '../components/JalanMap'
import { useUI } from '../components/ui'
import leafletCss from 'leaflet/dist/leaflet.css?url'
import petaCss from '../peta.css?url'
import { streets, streetName } from '../data/streets'
import { tokoh, tokohList } from '../data/tokoh'
import { seo } from '../lib/seo'

const open = streets.filter(s => s.tokoh)
const cities = [...new Set(open.map(cityOf))]

export const Route = createFileRoute('/jalan/')({
  validateSearch: (s): { city?: string; street?: string } => {
    const street = open.find(item => item.slug === s.street)
    if (street) return { street: street.slug }
    return typeof s.city === 'string' && cities.includes(s.city) ? { city: s.city } : {}
  },
  head: () => {
    const { meta, links } = seo({
      title: 'Peta Nama Jalan Bersejarah di Malaysia · streetgram',
      description: `Peta jalan yang dinamakan sempena tokoh seperti ${tokohList.slice(0, 3).map((t) => t.name).join(', ')} dan lain-lain. Ketahui siapa di sebalik setiap nama jalan.`,
      path: '/jalan',
    })
    return { meta, links: [{ rel: 'stylesheet', href: leafletCss }, { rel: 'stylesheet', href: petaCss }, ...links] }
  },
  loader: () => loadWorldMap(),
  component: JalanIndex,
})

function JalanIndex() {
  const { catalog } = Route.useLoaderData()
  const { street, city } = Route.useSearch()
  const selected = open.find(s => s.slug === street) ?? open.find(s => cityOf(s) === city) ?? open.find(s => s.tokoh === 'ramlee')!
  const navigate = useNavigate()
  const list = useRef<HTMLDialogElement>(null)
  const ms = useUI().lang === 'ms'
  const label = ms ? 'Senarai jalan' : 'Street list'
  return <>
    <section className="sg-atlas" aria-labelledby="peta-title">
      <h1 className="peta-sr-only" id="peta-title">{ms ? 'Peta Jalan' : 'Street Map'}</h1>
      <div className="sg-picker">
        <select aria-label={ms ? 'Bandar' : 'City'} value={cityOf(selected)}
          onChange={e => navigate({ to: '/jalan', search: { city: e.target.value } })}>
          {cities.map(name => <option key={name}>{name}</option>)}
        </select>
        <button aria-label={label} onClick={() => list.current?.showModal()}><RiListUnordered /></button>
      </div>
      <JalanMap selected={selected} choose={s => navigate({ to: '/jalan', replace: true, search: { street: s.slug } })} />
      <dialog className="sg-dialog" ref={list} aria-label={label}>
        <div className="sg-row"><b>{label}</b><button aria-label={ms ? 'Tutup' : 'Close'} onClick={() => list.current?.close()}><RiCloseLine /></button></div>
        {streets.map(s => <Link key={s.slug} to="/jalan/$slug" params={{ slug: s.slug }}>
          {streetName(s)} <small>· {cityOf(s)} {s.soon && (ms ? '· Menyusul' : '· Soon')}</small>
        </Link>)}
        <details className="world-catalog">
          <summary>Khazanah sejarah · {catalog.entries.length} tokoh</summary>
          {catalog.entries.map(entry => <div key={entry.id}>
            <Link to="/tokoh/$profile" params={{ profile: tokoh[entry.id].uuid }}>{entry.name}</Link>
            {entry.facts.map((fact, i) => <p key={i}>{fact.text} {fact.editorial && <small>· Sumber tambahan</small>} <a href={fact.source} target="_blank" rel="noopener noreferrer">Sumber</a></p>)}
          </div>)}
          <p className="note">{catalog.candidateCount} jalan dalam senarai penyelidikan.</p>
        </details>
      </dialog>
    </section>
    <section className="peta-names">
      <h2>{ms ? 'Nama jalan ini sempena siapa?' : 'Who are these streets named after?'}</h2>
      {cities.map(name => <Fragment key={name}>
        <h3>{name}</h3>
        <ul>
          {open.filter(s => cityOf(s) === name).map(s => <li key={s.slug}>
            <Link to="/jalan/$slug" params={{ slug: s.slug }}>{streetName(s)}</Link>
            <span><b>{tokoh[s.tokoh!].name}</b>{ms && `. ${s.line}`}</span>
          </li>)}
        </ul>
      </Fragment>)}
    </section>
  </>
}
