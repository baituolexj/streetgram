import { Link } from '@tanstack/react-router'
import type { Tokoh } from '../data/tokoh'
import { publishedComic } from '../data/products'
import { useUI } from './ui'

export function ComicLink({ person }: { person: Tokoh }) {
  const { lang } = useUI()
  const comic = publishedComic(person.handle)
  if (!comic) return null
  const label = lang === 'ms' ? 'Baca komik' : 'Read comic'
  return (
    <Link className="comic-link" to="/kedai" search={{ product: comic.id }} resetScroll={false} aria-label={`${label} — ${comic.title}`}>
      {label} <span aria-hidden="true">→</span>
    </Link>
  )
}
