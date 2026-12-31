import { Link } from '@tanstack/react-router'
import { useRef, useState } from 'react'
import { RiMapPinLine, RiSearchLine } from 'react-icons/ri'
import { searchCollection } from '../data/collection'
import { coverPhoto, streetBySlug, streetName, streetStories } from '../data/streets'
import { StreetLink, useUI } from './ui'

export function StreetCollection() {
  const { lang } = useUI()
  const ms = lang === 'ms'
  const [query, setQuery] = useState('')
  const search = useRef<HTMLInputElement>(null)
  const results = searchCollection(query)
  const map = ms ? '/jalan' : '/en/jalan'
  return <article className="street-collection">
    <header>
      <Link to={map}><RiMapPinLine aria-hidden /> {ms ? 'Peta jalan' : 'Street map'}</Link>
      <h1>KL Dulu &amp; Kini</h1>
      <p>{ms ? 'Dari Jalan Pekeliling ke Jalan Parry, jejak nama lama Kuala Lumpur melalui foto bertarikh.' : 'Trace Kuala Lumpur’s former road names through dated photographs, from Circular Road to Jalan Parry.'}</p>
      <label htmlFor="collection-search">{ms ? 'Cari nama jalan, nama lama atau bandar' : 'Search by street, former name or city'}</label>
      <div className="collection-search"><RiSearchLine aria-hidden /><input ref={search} type="search" id="collection-search" value={query} onChange={e => setQuery(e.target.value)} placeholder={ms ? 'Contoh: Jalan Pekeliling' : 'Try Circular Road'} /></div>
      <small role="status">{results.length} {ms ? 'jalan' : results.length === 1 ? 'street' : 'streets'}</small>
    </header>
    {results.length === 0 && <p>{ms ? 'Tiada padanan.' : 'No matching streets.'} <button onClick={() => { setQuery(''); search.current?.focus() }}>{ms ? 'Tunjukkan semua jalan' : 'Show all streets'}</button></p>}
    {results.map(entry => {
      const street = streetBySlug(entry.slug)!
      const story = streetStories[street.tokoh!]
      const old = street.old!
      const recent = entry.recentCredit
      return <section key={entry.slug}>
        <small>{street.city ? (ms ? 'Di luar KL · ' : 'Beyond KL · ') + street.city : 'Kuala Lumpur'}</small>
        <h2><StreetLink slug={street.slug}>{streetName(street)}</StreetLink></h2>
        {street.oldName && <p className="collection-former">{ms ? 'Dahulu' : 'Formerly'} {story.title}</p>}
        <div className="collection-photos">
          <figure><img src={old.src} alt={old.caption[lang]} loading="lazy" /><figcaption>
            <b>{ms ? old.year.replace('c. ', 'Sekitar ') : old.year}</b> · {old.caption[lang]}
            <small><a href={old.href}>{old.credit}</a> · <a href={old.licenceUrl}>{old.licence}</a></small>
          </figcaption></figure>
          <figure><img src={coverPhoto(story)} alt={story.caption[lang]} loading="lazy" /><figcaption>
            {story.caption[lang]}
            <small><a href={recent.href}>{recent.name}</a> · <a href={recent.licenceUrl}>{recent.licence === 'Public domain' && ms ? 'Domain awam' : recent.licence}</a></small>
          </figcaption></figure>
        </div>
        <p>{story.note[lang]} <a href={story.source.href}>{story.source.site}</a></p>
        <div className="collection-links"><StreetLink slug={street.slug}>{ms ? 'Buka cerita' : 'Open street story'}</StreetLink>
          <Link to={map} search={{ street: street.slug }}><RiMapPinLine aria-hidden />{street.pin.lat}° N, {street.pin.lng}° E</Link></div>
      </section>
    })}
    <a href="/img/CREDITS.txt">{ms ? 'Kredit foto penuh' : 'Full photo credits'}</a>
  </article>
}
