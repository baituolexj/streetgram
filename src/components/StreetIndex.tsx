import { Link, useNavigate } from '@tanstack/react-router'
import { Fragment, useRef } from 'react'
import { RiCloseLine, RiListUnordered } from 'react-icons/ri'
import { cityOf, JalanMap } from './JalanMap'
import { StreetLink, useUI } from './ui'
import { streets, streetName } from '../data/streets'
import { tokoh } from '../data/tokoh'
import type { publicCatalog } from '../lib/catalog'

const open = streets.filter(s => s.tokoh)
const cities = [...new Set(open.map(cityOf))]

export interface StreetSearch { city?: string; street?: string }

export function streetSearch(s: Record<string, unknown>): StreetSearch {
  const street = open.find(item => item.slug === s.street)
  if (street) return { street: street.slug }
  return typeof s.city === 'string' && cities.includes(s.city) ? { city: s.city } : {}
}

/** The catalogue is written in Malay only, so the English page passes none. */
export function StreetIndex({ base, search: { street, city }, catalog }: {
  base: '/jalan' | '/en/jalan'
  search: StreetSearch
  catalog?: ReturnType<typeof publicCatalog>
}) {
  const selected = open.find(s => s.slug === street) ?? open.find(s => cityOf(s) === city) ?? open.find(s => s.tokoh === 'ramlee')!
  const navigate = useNavigate()
  const list = useRef<HTMLDialogElement>(null)
  const { lang } = useUI()
  const ms = lang === 'ms'
  const label = ms ? 'Senarai jalan' : 'Street list'
  return <>
    <section className="sg-atlas" aria-labelledby="peta-title">
      <h1 className="peta-sr-only" id="peta-title">{ms ? 'Peta Jalan' : 'Street Map'}</h1>
      <div className="sg-picker">
        <select aria-label={ms ? 'Bandar' : 'City'} value={cityOf(selected)}
          onChange={e => navigate({ to: base, search: { city: e.target.value } })}>
          {cities.map(name => <option key={name}>{name}</option>)}
        </select>
        <button aria-label={label} onClick={() => list.current?.showModal()}><RiListUnordered /></button>
      </div>
      <Link className="collection-map-link" to={ms ? '/dulu-kini' : '/en/dulu-kini'}>KL Dulu &amp; Kini</Link>
      <JalanMap selected={selected} choose={s => navigate({ to: base, replace: true, search: { street: s.slug } })} />
      <dialog className="sg-dialog" ref={list} aria-label={label}>
        <div className="sg-row"><b>{label}</b><button aria-label={ms ? 'Tutup' : 'Close'} onClick={() => list.current?.close()}><RiCloseLine /></button></div>
        {streets.map(s => <StreetLink key={s.slug} slug={s.slug}>
          {streetName(s)} <small>· {cityOf(s)} {s.soon && (ms ? '· Menyusul' : '· Soon')}</small>
        </StreetLink>)}
        {catalog && <details className="world-catalog">
          <summary>Khazanah sejarah · {catalog.entries.length} tokoh</summary>
          {catalog.entries.map(entry => <div key={entry.id}>
            <Link to="/tokoh/$profile" params={{ profile: tokoh[entry.id].uuid }}>{entry.name}</Link>
            {entry.facts.map((fact, i) => <p key={i}>{fact.text} {fact.editorial && <small>· Sumber tambahan</small>} <a href={fact.source} target="_blank" rel="noopener noreferrer">Sumber</a></p>)}
          </div>)}
          <p className="note">{catalog.candidateCount} jalan dalam senarai penyelidikan.</p>
        </details>}
      </dialog>
    </section>
    <section className="peta-names">
      <h2>{ms ? 'Nama jalan ini sempena siapa?' : 'Who are these streets named after?'}</h2>
      {cities.map(name => <Fragment key={name}>
        <h3>{name}</h3>
        <ul>
          {open.filter(s => cityOf(s) === name).map(s => <li key={s.slug}>
            <StreetLink slug={s.slug}>{streetName(s)}</StreetLink>
            <span><b>{tokoh[s.tokoh!].name}</b>{`. ${s.line![lang]}`}</span>
          </li>)}
        </ul>
      </Fragment>)}
    </section>
  </>
}
