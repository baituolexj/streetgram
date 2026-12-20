import { Link, createFileRoute } from '@tanstack/react-router'
import { useUI } from '../components/ui'

export const Route = createFileRoute('/kopitiam')({
  head: () => ({
    meta: [
      { title: 'Surat ke Jalan Parry · Streetgram' },
      { name: 'description', content: 'Cerita pendek fiksyen dari kopitiam di Jalan P. Ramlee.' },
    ],
  }),
  component: Kopitiam,
})

const story = {
  ms: [
    'Hujan sudah memadam nombor rumah pada sampul itu. Yang tinggal cuma dua perkataan dalam tulisan ayah: Jalan Parry.',
    '“Dah tukar nama,” kata mak cik di belakang kaunter. Dia menunjuk ke luar, ke papan tanda biru. “Jalan P. Ramlee. Tapi surat tu untuk siapa?”',
    'Aina memusingkan sampul. Ruang nama penerima kosong. Dia baru menjumpainya pagi itu, terselit di dalam buku resipi ayah. Selama ini dia sangka ayah tak pernah menulis surat untuknya.',
    'Di dalamnya ada sekeping resit dan satu baris: Kalau sesat, tunggu di kedai kopi. Ayah datang.',
    'Aina ketawa kecil. Itu pesanan yang sama setiap kali mereka keluar ke bandar dulu. Dia melipat semula resit itu, kali ini dengan tulisan menghadap ke luar.',
    '“Kopi satu?” tanya mak cik.',
    'Aina menarik kerusi di tepi tingkap. “Satu. Cawan satu lagi biar di situ.”',
  ],
  en: [
    'The rain had washed the house number off the envelope. Only two words remained in her father’s handwriting: Jalan Parry.',
    '“It has a new name,” said the woman behind the counter. She pointed out at the blue street sign. “Jalan P. Ramlee. But who’s the letter for?”',
    'Aina turned the envelope over. There was no name. She’d found it that morning, tucked into her father’s recipe book. All this time, she’d thought he’d never written her a letter.',
    'Inside was a receipt and one line: If you get lost, wait at the coffee shop. Dad will come.',
    'Aina laughed quietly. He’d said the same thing every time they went into town. She folded the receipt again, this time with the words facing out.',
    '“One coffee?” the woman asked.',
    'Aina pulled out the chair by the window. “One. Leave the other cup there.”',
  ],
}

function Kopitiam() {
  const { lang } = useUI()
  const ms = lang === 'ms'
  return (
    <article className="kopitiam-story" lang={lang}>
      <header>
        <p className="kopitiam-kicker">{ms ? 'Cerita dari kopitiam · Fiksyen' : 'Kopitiam stories · Fiction'}</p>
        <h1>{ms ? 'Surat ke Jalan Parry' : 'A Letter to Jalan Parry'}</h1>
        <p className="kopitiam-place">Kuala Lumpur</p>
      </header>
      <div className="kopitiam-prose">
        {story[lang].map((paragraph, i) => <p key={i}>{paragraph}</p>)}
      </div>
      <footer>
        <p>{ms ? 'Aina dan pertemuan ini rekaan. Jalan Parry ialah nama lama Jalan P. Ramlee.' : 'Aina and this encounter are fictional. Jalan Parry was the former name of Jalan P. Ramlee.'}</p>
        <Link to="/jalan" search={{ street: 'jalan-p-ramlee' }}>
          {ms ? 'Lihat Jalan P. Ramlee pada peta' : 'Find Jalan P. Ramlee on the map'} <span aria-hidden>↗</span>
        </Link>
      </footer>
    </article>
  )
}
