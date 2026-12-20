import { Link } from '@tanstack/react-router'
import { useUI } from './ui'

export function KopitiamLink() {
  const ms = useUI().lang === 'ms'
  return (
    <Link to="/kopitiam" className="kopitiam-entry">
      <span>
        <small>{ms ? 'Cerita dari kopitiam · Fiksyen' : 'Kopitiam stories · Fiction'}</small>
        <strong>{ms ? 'Surat ke Jalan Parry' : 'A Letter to Jalan Parry'}</strong>
      </span>
      <span>{ms ? 'Baca' : 'Read'} <span aria-hidden>→</span></span>
    </Link>
  )
}
