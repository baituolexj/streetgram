import { Link, createFileRoute } from '@tanstack/react-router'
import { Plate } from '../components/ui'
import { streets } from '../data/streets'
import { tokoh } from '../data/tokoh'

export const Route = createFileRoute('/jalan/')({
  head: () => ({ meta: [{ title: 'Jalan · Jalan Siapa?' }] }),
  component: JalanIndex,
})

function JalanIndex() {
  const open = streets.filter((s) => !s.soon).length
  return (
    <section className="sinfo">
      <h1>Jalan</h1>
      <p className="note">
        {open} daripada {streets.length} jalan dibuka. Ketik papan tanda untuk halaman jalan.
      </p>
      <div className="wall">
        {streets.map((s) => (
          <Link key={s.slug} to="/jalan/$slug" params={{ slug: s.slug }} className={'wcell' + (s.soon ? ' lock' : '')}>
            <Plate name={s.plate} />
            <small>
              {s.soon ? (s.oldName ? `Dulu ${s.oldName} · menyusul` : 'Menyusul') : `Dinamakan sempena ${s.tokoh ? tokoh[s.tokoh].name : ''}`}
            </small>
          </Link>
        ))}
      </div>
    </section>
  )
}
