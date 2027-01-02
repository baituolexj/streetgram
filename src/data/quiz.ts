// A short quiz on each profile. Every answer shows a fact taken from the episode's sourced text.
import { data, type Episode, type Text } from './episodes'
import { tokoh, type TokohId } from './tokoh'

export interface QuizQuestion {
  q: Text
  right: Text
  wrong: [Text, Text]
  fact: Text
}

export interface Quiz {
  questions: QuizQuestion[]
  // Said by the fictional profile at the end, whatever the score.
  reply: string
}

type Words = string | [ms: string, en: string]
const text = (w: Words): Text => (typeof w === 'string' ? { ms: w, en: w } : { ms: w[0], en: w[1] })

const ask = (q: [ms: string, en: string], right: Words, wrong: [Words, Words], fact: Text): QuizQuestion => ({
  q: text(q),
  right: text(right),
  wrong: [text(wrong[0]), text(wrong[1])],
  fact,
})

function quizOf(id: TokohId, reply: string, build: (e: Episode, year: (y: string) => Text) => QuizQuestion[]): Quiz {
  const episode = data.episodes.find((e) => e.id === id)!
  const year = (y: string) => {
    const entry = episode.timeline.find((t) => t.year === y)
    if (!entry) throw new Error(`No ${y} in the ${id} timeline`)
    return entry
  }
  return { reply, questions: build(episode, year) }
}

export const quizzes: Record<TokohId, Quiz | null> = {
  yap: quizOf('yap', 'Siap! Esok datang tapak binaan, ada bata nak disusun.', ({ clues }) => [
    ask(['Berapa umur Yap Ah Loy bila tiba di Melaka?', 'How old was Yap Ah Loy when he reached Melaka?'], ['17 tahun', '17'], [['12 tahun', '12'], ['25 tahun', '25']], clues[1]),
    ask(['Apa jawatan Yap Ah Loy di Kuala Lumpur mulai 1868?', 'What did Yap Ah Loy become in Kuala Lumpur in 1868?'], ['Kapitan Cina ketiga', 'Third Kapitan Cina'], [['Kapitan Cina pertama', 'First Kapitan Cina'], ['Residen British', 'British Resident']], clues[2]),
    ask(['Kilang apa milik Yap Ah Loy membantu membina semula pekan selepas 1881?', 'Which of Yap Ah Loy’s factories helped rebuild the town after 1881?'], ['Kilang bata', 'Brickworks'], [['Kilang kaca', 'Glassworks'], ['Kilang kertas', 'Paper mill']], clues[0]),
  ]),
  ramlee: quizOf('ramlee', 'Cut! Cantik. Sekali take saja.', ({ clues }, year) => [
    ask(['Di mana P. Ramlee dilahirkan?', 'Where was P. Ramlee born?'], ['Pulau Pinang', 'Penang'], [['Singapura', 'Singapore'], 'Kuala Lumpur'], clues[2]),
    ask(['Apakah nama lama Jalan P. Ramlee?', 'What was Jalan P. Ramlee called before?'], 'Jalan Parry', ['Jalan Weld', 'Jalan Bandar'], clues[1]),
    ask(['Apakah filem pertama arahan P. Ramlee?', 'What was the first film P. Ramlee directed?'], 'Penarek Becha', ['Chinta', 'Anakku Sazali'], year('1955')),
  ]),
  razak: quizOf('razak', 'Bagus. Catat dalam buku nota, nanti kita sambung.', ({ clues }) => [
    ask(['Tun Razak digelar bapa apa?', 'What was Tun Razak known as the father of?'], ['Bapa Pembangunan', 'Father of Development'], [['Bapa Kemerdekaan', 'Father of Independence'], ['Bapa Pemodenan', 'Father of Modernisation']], clues[0]),
    ask(['Tun Razak Perdana Menteri Malaysia ke berapa?', 'Which prime minister of Malaysia was Tun Razak?'], ['Kedua', 'Second'], [['Pertama', 'First'], ['Keempat', 'Fourth']], clues[1]),
    ask(['Penyata Razak 1956 membawa cadangan tentang apa?', 'What was the 1956 Razak Report about?'], ['Pendidikan', 'Education'], [['Perlombongan', 'Mining'], ['Perkapalan', 'Shipping']], clues[2]),
  ]),
  chan: quizOf('chan', 'Dah pandai? Sekarang ajar orang lain pula.', ({ clues }) => [
    ask(['Di jalan mana Chan Sow Lin membuka kilang besi Chop Mee Lee?', 'On which street did Chan Sow Lin open the Chop Mee Lee iron foundry?'], 'Jalan Ampang', ['Jalan Petaling', 'Jalan Raja Chulan'], clues[0]),
    ask(['Di mana Chan Sow Lin dilahirkan?', 'Where was Chan Sow Lin born?'], 'Panyu, Guangdong', [['George Town, Pulau Pinang', 'George Town, Penang'], ['Bandar Melaka', 'Melaka town']], clues[1]),
    ask(['Selain jalan, apa lagi di Kuala Lumpur yang membawa nama Chan Sow Lin?', 'Besides a street, what else in Kuala Lumpur carries Chan Sow Lin’s name?'], ['Stesen LRT dan MRT', 'An LRT and MRT station'], [['Lapangan terbang', 'An airport'], ['Stadium', 'A stadium']], clues[2]),
  ]),
  sambanthan: quizOf('sambanthan', 'Terima kasih sudi jawab. Jom minum teh dulu.', ({ clues }) => [
    ask(['Koperasi Tun Sambanthan membantu pekerja ladang membeli apa?', 'What did Tun Sambanthan’s cooperative help estate workers buy?'], ['Ladang getah', 'A rubber estate'], [['Lombong bijih timah', 'A tin mine'], ['Bot nelayan', 'Fishing boats']], clues[0]),
    ask(['Di mana Tun Sambanthan dilahirkan?', 'Where was Tun Sambanthan born?'], 'Sungai Siput, Perak', ['Klang, Selangor', 'Kluang, Johor'], clues[1]),
    ask(['Di negeri mana ladang pertama koperasi Tun Sambanthan?', 'In which state was the first estate of Tun Sambanthan’s cooperative?'], 'Kedah', ['Johor', 'Pahang'], clues[2]),
  ]),
  wu: quizOf('wu', 'Bagus. Sekarang rehat, dan jangan lupa minum air.', ({ clues }) => [
    ask(['Di Harbin, apa yang Wu Lien Teh suruh semua orang pakai?', 'In Harbin, what did Wu Lien Teh have everyone wear?'], ['Pelitup kain kasa dan kapas', 'Gauze-and-cotton masks'], [['Topi jerami', 'Straw hats'], ['Kasut getah', 'Rubber boots']], clues[0]),
    ask(['Di mana Wu Lien Teh dilahirkan?', 'Where was Wu Lien Teh born?'], ['Pulau Pinang', 'Penang'], ['Ipoh', 'Harbin'], clues[1]),
    ask(['Pada 2015, bagaimana papan tanda jalan Wu Lien Teh di Ipoh dilaporkan dieja?', 'In 2015, how was Wu Lien Teh’s street sign in Ipoh reportedly spelled?'], 'Wu Lean Teh', ['Woo Lian Tay', 'Wu Lin Tek'], clues[2]),
  ]),
  adnan: quizOf('adnan', 'Syabas! Esok kita sambung latihan.', ({ clues }) => [
    ask(['Bila Leftenan Adnan menyertai Rejimen Melayu?', 'When did Lieutenant Adnan join the Malay Regiment?'], '1933', ['1925', '1939'], clues[0]),
    ask(['Di mana Leftenan Adnan dilahirkan?', 'Where was Lieutenant Adnan born?'], 'Kajang, Selangor', ['Muar, Johor', 'Kuantan, Pahang'], clues[1]),
    ask(['Apakah nama lama Jalan Leftenan Adnan di Seremban?', 'What was Jalan Leftenan Adnan in Seremban called before?'], 'Locke Road', ['Weld Road', 'Parry Road'], clues[2]),
  ]),
  munshi: quizOf('munshi', 'Tulis apa yang awak baru belajar. Esok tak lupa.', ({ clues }) => [
    ask(['Apakah karya Munsyi Abdullah yang dicetak pada 1849?', 'Which work by Munsyi Abdullah was printed in 1849?'], 'Hikayat Abdullah', ['Hikayat Hang Tuah', 'Tuhfat al-Nafis'], clues[0]),
    ask(['Di mana Munsyi Abdullah dilahirkan?', 'Where was Munsyi Abdullah born?'], 'Melaka', [['Singapura', 'Singapore'], ['Pulau Pinang', 'Penang']], clues[1]),
    ask(['Apa yang Munsyi Abdullah lihat dimusnahkan di Melaka pada 1807?', 'What did Munsyi Abdullah see demolished in Melaka in 1807?'], ['Kubu', 'The fortress'], [['Jambatan', 'The bridge'], ['Pasar', 'The market']], clues[2]),
  ]),
  lim: quizOf('lim', 'Bagus. Jom jalan pagi, kita sambung borak.', ({ clues }) => [
    ask(['Di mana zon perdagangan bebas pertama Malaysia dibuka pada 1972?', 'Where did Malaysia’s first free trade zone open in 1972?'], 'Bayan Lepas', ['Shah Alam', 'Pasir Gudang'], clues[0]),
    ask(['Lim Chong Eu dilatih sebagai apa?', 'What did Lim Chong Eu train as?'], ['Doktor perubatan', 'A medical doctor'], [['Peguam', 'A lawyer'], ['Arkitek', 'An architect']], clues[1]),
    ask(['Apa di Pulau Pinang yang kini membawa nama Lim Chong Eu?', 'What in Penang now carries Lim Chong Eu’s name?'], ['Lebuh raya pesisir', 'The coastal expressway'], [['Lapangan terbang', 'The airport'], ['Jambatan pertama', 'The first bridge']], clues[2]),
  ]),
  sybil: quizOf('sybil', 'Pandai! Duduk dulu, saya bancuh teh.', ({ clues }, year) => [
    ask(['Apa pekerjaan Sybil Kathigasu?', 'What was Sybil Kathigasu’s job?'], ['Jururawat dan bidan', 'Nurse and midwife'], [['Guru sekolah', 'School teacher'], ['Peguam', 'Lawyer']], clues[0]),
    ask(['Di mana Sybil Kathigasu merawat orang miskin secara percuma?', 'Where did Sybil Kathigasu treat the poor for free?'], 'Papan, Perak', ['Melaka', 'Kuching, Sarawak'], clues[1]),
    ask(['Apakah pingat yang diterima Sybil Kathigasu di London?', 'Which medal did Sybil Kathigasu receive in London?'], ['Pingat George', 'George Medal'], [['Salib Victoria', 'Victoria Cross'], ['Hadiah Nobel', 'Nobel Prize']], year('1947')),
  ]),
  loke: quizOf('loke', 'Bagus! Singgah kedai, saya simpankan topi yang elok.', ({ clues, contribution }) => [
    ask(['Jalan Chow Kit dinamakan sempena siapa?', 'Who is Jalan Chow Kit named after?'], 'Loke Chow Kit', ['Yap Ah Loy', 'Chan Sow Lin'], clues[2]),
    ask(['Berapa orang pekerja Chow Kit & Co. semasa ia bermula?', 'How many staff did Chow Kit & Co. start with?'], ['Enam', 'Six'], [['Lima puluh', 'Fifty'], ['Dua ratus', 'Two hundred']], contribution.also),
    ask(['Siapa yang dijaga di Wad Tai Wah?', 'Who was cared for at the Tai Wah Ward?'], ['Pesakit yang uzur dan miskin', 'Frail and poor patients'], [['Pelancong', 'Tourists'], ['Pelumba kuda', 'Jockeys']], clues[1]),
  ]),
  ajibah: quizOf('ajibah', 'Pandai! Esok datang awal, tolong saya susun kerusi.', ({ clues, contribution }) => [
    ask(['Di mana Ajibah Abol membuka tadikanya?', 'Where did Ajibah Abol open her kindergarten?'], ['Di bawah rumahnya', 'Under her house'], [['Di stesen bas', 'At a bus station'], ['Di pejabat pos', 'At a post office']], clues[0]),
    ask(['Apakah gelaran Ajibah Abol di kampungnya?', 'What was Ajibah Abol known as in her village?'], 'Cikgu Patung', ['Cikgu Buku', 'Cikgu Loceng'], contribution.body),
    ask(['Di bandar mana jalan yang membawa nama Ajibah Abol?', 'Which city has a road named after Ajibah Abol?'], 'Kuching', ['Miri', 'Sibu'], clues[2]),
  ]),
  mokhtar: quizOf('mokhtar', 'Gol! Petang esok datang padang, saya simpan satu tempat.', ({ clues, contribution }) => [
    ask(['Di mana Mokhtar Dahari menjaringkan dua gol menentang Arsenal pada 1975?', 'Where did Mokhtar Dahari score twice against Arsenal in 1975?'], 'Stadium Merdeka', [['Stadium Wembley', 'Wembley Stadium'], ['Stadium Nasional, Tokyo', 'National Stadium, Tokyo']], clues[0]),
    ask(['Berapa gol Mokhtar Dahari dalam 142 perlawanan antarabangsa untuk Malaysia?', 'How many goals did Mokhtar Dahari score in 142 internationals for Malaysia?'], '89', ['12', '40'], clues[1]),
    ask(['Apakah kerja Mokhtar Dahari pada waktu siang?', 'What was Mokhtar Dahari’s day job?'], ['Kerani bank', 'Bank clerk'], [['Juruterbang', 'Pilot'], ['Tukang gunting', 'Barber']], contribution.body),
  ]),
  tcl: quizOf('tcl', 'Bagus, saya suka murid yang mencuba. Esok kita buka buku lain.', ({ clues }) => [
    ask(['Apakah nama lama Jalan Tun Tan Cheng Lock di Melaka?', 'What was Jalan Tun Tan Cheng Lock in Melaka called before?'], 'Heeren Street', ['Foch Avenue', 'Jonker Street'], clues[2]),
    ask(['Di mana Tun Tan Cheng Lock mengajar pada 1902?', 'Where did Tun Tan Cheng Lock teach in 1902?'], 'Raffles Institution', ['Victoria Institution', 'Penang Free School'], clues[1]),
    ask(['Ke bidang apakah Tun Tan Cheng Lock beralih pada 1908?', 'What did Tun Tan Cheng Lock move into in 1908?'], ['Getah', 'Rubber'], [['Percetakan', 'Printing'], ['Perikanan', 'Fishing']], clues[1]),
  ]),
  zaba: quizOf('zaba', 'Elok jawapannya. Sekarang tulis dalam satu ayat penuh, dengan noktah.', ({ clues, contribution }) => [
    ask(['Apakah maksud nahu?', 'What does nahu mean?'], ['Tatabahasa', 'Grammar'], [['Peta', 'Map'], ['Lagu', 'Song']], clues[0]),
    ask(['Apa yang diajar dalam jilid kedua dan ketiga Pelita Bahasa Melayu?', 'What do the second and third volumes of Pelita Bahasa Melayu teach?'], ['Mengarang', 'Writing compositions'], [['Memasak', 'Cooking'], ['Mengira', 'Arithmetic']], contribution.body),
    ask(['Di pekan mana Pejabat Karang Mengarang tempat Za’ba bekerja?', 'In which town was the book office where Za’ba worked?'], 'Tanjung Malim', ['Kuantan', 'Kota Bharu'], clues[1]),
  ]),
  hslee: quizOf('hslee', 'Bagus. Jawapan ini saya simpan, dalam fail yang betul.', ({ clues }, year) => [
    ask(['Apakah nama Jalan Tun H.S. Lee dahulu?', 'What was Jalan Tun H.S. Lee called before?'], 'High Street', ['Jalan Parry', 'Jalan Pekeliling'], clues[2]),
    ask(['Di mana Tun H.S. Lee dilahirkan?', 'Where was Tun H.S. Lee born?'], 'Hong Kong', ['London', 'Tokyo'], year('1923')),
    ask(['Di universiti mana Tun H.S. Lee belajar?', 'At which university did Tun H.S. Lee study?'], 'Cambridge', ['Harvard', 'Sorbonne'], year('1923')),
  ]),
  foss: quizOf('foss', 'Bagus. Sekarang ambil raket, kita ke gelanggang.', ({ clues, contribution }, year) => [
    ask(['Di bandar mana Josephine Foss mengajar sebelum ke Tanah Melayu?', 'In which city did Josephine Foss teach before she came to Malaya?'], 'Peking', ['Cairo', 'Paris'], year('1914')),
    ask(['Berapa bilik darjah ada dalam bangunan 1928?', 'How many classrooms did the 1928 building have?'], ['Empat', 'Four'], [['Empat belas', 'Fourteen'], ['Empat puluh', 'Forty']], clues[1]),
    ask(['Sukan mana yang dimainkan di Pudu English School?', 'Which sport was played at Pudu English School?'], ['Bola jaring', 'Netball'], [['Ski', 'Skiing'], ['Hoki ais', 'Ice hockey']], contribution.body),
  ]),
  // Pages only: her heirs object to more. See docs/npc-agents/research/saloma.md.
  saloma: null,
  // Pages only: his family objects to more. See docs/npc-agents/research/sudirman.md.
  sudirman: null,
  // Pages only: he belonged to the Perak royal house. See docs/npc-agents/research/chulan.md.
  chulan: null,
  // Pages only: he scores 5 on the NPC rule. See docs/npc-agents/research/karpal.md.
  karpal: null,
  // Pages only: he scores 5 on the NPC rule. See docs/npc-agents/research/fuad.md.
  fuad: null,
}

export const quizIds = (Object.keys(tokoh) as TokohId[]).filter((id) => quizzes[id])

// The same order on the server and in the browser, without always putting the right answer first.
export function optionsOf({ q, right, wrong }: QuizQuestion): Text[] {
  const at = [...q.ms].reduce((sum, c) => sum + c.codePointAt(0)!, 0) % 3
  return [...wrong.slice(0, at), right, ...wrong.slice(at)]
}

const DAY = 86_400_000
const KL_OFFSET = 8 * 3_600_000

// One question a day, KL time, moving to another tokoh each day.
export function quizOfTheDay(now: number): { id: TokohId; question: QuizQuestion } {
  const day = Math.floor((now + KL_OFFSET) / DAY)
  const id = quizIds[day % quizIds.length]!
  const { questions } = quizzes[id]!
  return { id, question: questions[Math.floor(day / quizIds.length) % questions.length]! }
}
