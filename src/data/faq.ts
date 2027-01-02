// Questions people type into search about each tokoh. An answer can only point at sourced episode text.
// Clues hide who they are about, so an answer puts the name back at the first word that stands for them.
import { data, type Text } from './episodes'
import { streetName, streets } from './streets'
import { tokoh, type TokohId } from './tokoh'

export interface Question {
  q: Text
  a: Text
}

type Rule = [find: RegExp, put: string]

function firstMatch(text: string, rules: Rule[]) {
  const [rule] = rules.filter(([find]) => find.test(text)).sort(([a], [b]) => text.search(a) - text.search(b))
  return rule ? text.replace(...rule) : text
}

function named(text: Text, name: string, street: string): Text {
  const put = (s: string, rules: Rule[]) => (s.includes(name) ? s : firstMatch(s, rules))
  return {
    ms: put(text.ms, [
      [/^Lahir\b/, `${name} lahir`],
      [/\bjalan ini\b/i, street],
      [/\b(jalan) namanya\b/i, `$1 sempena nama ${name}`],
      [/\b(nama sebenar|nama pentas|nama Cina|nama|suara|arahan|memoir)nya\b/i, `$1 ${name}`],
      [/\b(dia|beliau)\b/i, name],
    ]),
    en: put(text.en, [
      [/^Born\b/, `${name} was born`],
      [/\bthis street\b/i, street],
      [/\b(his|her)\b/i, `${name}’s`],
      [/\b(he|she)\b/i, name],
    ]),
  }
}

function answers(id: TokohId) {
  const episode = data.episodes.find((e) => e.id === id)!
  const { name } = tokoh[id]
  const street = streetName(streets.find((s) => s.tokoh === id)!)
  const clue = (i: 0 | 1 | 2, ms: string, en: string): Question => ({ q: { ms, en }, a: named(episode.clues[i], name, street) })
  const contribution = (ms: string, en: string): Question => ({ q: { ms, en }, a: named(episode.contribution.body, name, street) })
  const year = (y: string, ms: string, en: string): Question => {
    const entry = episode.timeline.find((t) => t.year === y)
    if (!entry) throw new Error(`No ${y} in the ${id} timeline`)
    return { q: { ms, en }, a: named(entry, name, street) }
  }
  return { clue, contribution, year }
}

function questions(id: TokohId, build: (from: ReturnType<typeof answers>) => Question[]) {
  return build(answers(id))
}

export const faq: Record<TokohId, Question[]> = {
  yap: questions('yap', ({ clue, contribution, year }) => [
    contribution('Apa sumbangan Yap Ah Loy kepada Kuala Lumpur?', 'What did Yap Ah Loy do for Kuala Lumpur?'),
    clue(2, 'Bila Yap Ah Loy menjadi Kapitan Cina Kuala Lumpur?', 'When did Yap Ah Loy become Kapitan Cina of Kuala Lumpur?'),
    clue(1, 'Bila Yap Ah Loy tiba di Melaka?', 'When did Yap Ah Loy reach Melaka?'),
    clue(0, 'Apa jadi di Kuala Lumpur pada 1881?', 'What happened in Kuala Lumpur in 1881?'),
    year('2024', 'Adakah nama Jalan Yap Ah Loy ditukar?', 'Has Jalan Yap Ah Loy been renamed?'),
  ]),
  ramlee: questions('ramlee', ({ clue, year }) => [
    clue(2, 'Di mana P. Ramlee dilahirkan?', 'Where was P. Ramlee born?'),
    year('1929', 'Apa maksud huruf P dalam nama P. Ramlee?', 'What does the P in P. Ramlee stand for?'),
    clue(1, 'Apakah nama lama Jalan P. Ramlee?', 'What was Jalan P. Ramlee called before?'),
    year('1955', 'Apakah filem pertama arahan P. Ramlee?', 'What was the first film P. Ramlee directed?'),
    year('1957', 'Apakah anugerah yang dimenangi P. Ramlee di Tokyo?', 'Which award did P. Ramlee win in Tokyo?'),
  ]),
  razak: questions('razak', ({ clue, contribution, year }) => [
    clue(1, 'Tun Razak Perdana Menteri ke berapa?', 'Which prime minister was Tun Razak?'),
    clue(0, 'Tun Razak digelar bapa apa?', 'What was Tun Razak known as the father of?'),
    contribution('Apa yang diutamakan Tun Razak dalam pembangunan?', 'What did Tun Razak put first in development?'),
    clue(2, 'Apa itu Penyata Razak?', 'What was the Razak Report?'),
    year('1983', 'Apakah nama lama Jalan Tun Razak?', 'What was Jalan Tun Razak called before?'),
  ]),
  chan: questions('chan', ({ clue, contribution }) => [
    contribution('Apa sumbangan Chan Sow Lin?', 'What is Chan Sow Lin remembered for?'),
    clue(0, 'Apakah kilang besi milik Chan Sow Lin?', 'Which iron foundry did Chan Sow Lin own?'),
    clue(1, 'Di mana Chan Sow Lin dilahirkan?', 'Where was Chan Sow Lin born?'),
    clue(2, 'Apa kaitan Chan Sow Lin dengan stesen LRT?', 'How is Chan Sow Lin linked to the LRT station?'),
  ]),
  sambanthan: questions('sambanthan', ({ clue, year }) => [
    clue(0, 'Apakah koperasi yang ditubuhkan Tun Sambanthan?', 'What cooperative did Tun Sambanthan set up?'),
    clue(1, 'Di mana Tun Sambanthan dilahirkan?', 'Where was Tun Sambanthan born?'),
    year('1960', 'Bila koperasi NLFCS ditubuhkan?', 'When was the NLFCS cooperative founded?'),
    clue(2, 'Apakah ladang pertama koperasi itu?', 'What was the cooperative\'s first estate?'),
    year('1982', 'Apakah nama lama Jalan Tun Sambanthan?', 'What was Jalan Tun Sambanthan called before?'),
  ]),
  wu: questions('wu', ({ clue, contribution, year }) => [
    contribution('Kenapa Wu Lien Teh terkenal?', 'Why is Wu Lien Teh famous?'),
    clue(0, 'Apa kaitan Wu Lien Teh dengan pelitup muka?', 'How is Wu Lien Teh linked to face masks?'),
    year('1879', 'Apakah nama Cina Wu Lien Teh?', 'What is Wu Lien Teh’s Chinese name?'),
    year('1935', 'Apa kaitan Wu Lien Teh dengan Hadiah Nobel?', 'How is Wu Lien Teh linked to the Nobel Prize?'),
    clue(2, 'Bagaimana papan tanda jalannya di Ipoh dieja?', 'How was his street sign in Ipoh spelled?'),
  ]),
  adnan: questions('adnan', ({ clue, year }) => [
    clue(0, 'Bila Leftenan Adnan menyertai Rejimen Melayu?', 'When did Lieutenant Adnan join the Malay Regiment?'),
    year('1933', 'Bila Rejimen Melayu bermula?', 'When did the Malay Regiment start?'),
    clue(1, 'Di mana Leftenan Adnan dilahirkan?', 'Where was Lieutenant Adnan born?'),
    year('1942', 'Bila Leftenan Adnan gugur?', 'When did Lieutenant Adnan fall?'),
    clue(2, 'Apakah nama lama Jalan Leftenan Adnan?', 'What was Jalan Leftenan Adnan called before?'),
  ]),
  munshi: questions('munshi', ({ clue, contribution }) => [
    contribution('Kenapa Munsyi Abdullah digelar munsyi?', 'Why was Abdullah called Munsyi?'),
    clue(0, 'Apa yang ditulis Munsyi Abdullah?', 'What did Munsyi Abdullah write?'),
    clue(1, 'Di mana Munsyi Abdullah dilahirkan?', 'Where was Munsyi Abdullah born?'),
    clue(2, 'Apa yang Munsyi Abdullah saksikan semasa kecil?', 'What did Munsyi Abdullah witness as a boy?'),
  ]),
  lim: questions('lim', ({ clue, year }) => [
    year('1969', 'Bila Lim Chong Eu menjadi Ketua Menteri Pulau Pinang?', 'When did Lim Chong Eu become Chief Minister of Penang?'),
    clue(0, 'Bila Zon Perdagangan Bebas Bayan Lepas dibuka?', 'When did the Bayan Lepas Free Trade Zone open?'),
    clue(1, 'Di mana Lim Chong Eu dilahirkan?', 'Where was Lim Chong Eu born?'),
    year('2010', 'Apakah nama lama Lebuhraya Tun Dr Lim Chong Eu?', 'What was the Tun Dr Lim Chong Eu Expressway called before?'),
  ]),
  sybil: questions('sybil', ({ clue, contribution, year }) => [
    contribution('Apa sumbangan Sybil Kathigasu?', 'What did Sybil Kathigasu do in the war?'),
    clue(0, 'Apa pekerjaan Sybil Kathigasu?', 'What was Sybil Kathigasu’s job?'),
    clue(1, 'Di mana klinik Sybil Kathigasu?', 'Where was Sybil Kathigasu’s clinic?'),
    year('1947', 'Apakah pingat yang diterima Sybil Kathigasu?', 'Which medal did Sybil Kathigasu receive?'),
    year('1954', 'Apakah buku yang ditulis Sybil Kathigasu?', 'Which book did Sybil Kathigasu write?'),
    clue(2, 'Di mana Jalan Sybil Kathigasu?', 'Where is Jalan Sybil Kathigasu?'),
  ]),
  saloma: questions('saloma', ({ clue, year }) => [
    clue(0, 'Siapa nama sebenar Saloma?', 'What was Saloma’s real name?'),
    clue(1, 'Macam mana Saloma mula menyanyi di radio?', 'How did Saloma start singing on the radio?'),
    year('1961', 'Bila Saloma berkahwin dengan P. Ramlee?', 'When did Saloma marry P. Ramlee?'),
    clue(2, 'Di mana Pintasan Saloma?', 'Where is the Saloma Link?'),
    year('2020', 'Bila Pintasan Saloma dibuka?', 'When did the Saloma Link open?'),
  ]),
  loke: questions('loke', ({ clue, year }) => [
    clue(2, 'Jalan Chow Kit dinamakan sempena siapa?', 'Who is Jalan Chow Kit named after?'),
    clue(0, 'Siapa pemilik Chow Kit & Co.?', 'Who owned Chow Kit & Co.?'),
    year('1892', 'Bila Chow Kit & Co. bermula?', 'When did Chow Kit & Co. start?'),
    year('1905', 'Di mana bangunan Chow Kit & Co.?', 'Where was the Chow Kit & Co. building?'),
    clue(1, 'Apa kaitan Loke Chow Kit dengan Wad Tai Wah?', 'How is Loke Chow Kit linked to the Tai Wah Ward?'),
    year('1986', 'Bila konsert Sudirman di Jalan Chow Kit?', 'When was Sudirman’s concert on Jalan Chow Kit?'),
  ]),
  sudirman: questions('sudirman', ({ clue, year }) => [
    clue(2, 'Jalan Sudirman di Temerloh dinamakan sempena siapa?', 'Who is Jalan Sudirman in Temerloh named after?'),
    year('1954', 'Bila Sudirman Arshad dilahirkan?', 'When was Sudirman Arshad born?'),
    year('1976', 'Bila Sudirman menjadi Juara Bintang RTM?', 'When did Sudirman win Bintang RTM?'),
    year('1986', 'Bila konsert Sudirman di Chow Kit?', 'When was Sudirman’s Chow Kit concert?'),
    clue(0, 'Sudirman menyanyi dalam bahasa apa?', 'Which languages did Sudirman sing in?'),
    year('1989', 'Apakah anugerah yang dimenangi Sudirman di London?', 'Which award did Sudirman win in London?'),
  ]),
  ajibah: questions('ajibah', ({ clue, year }) => [
    clue(2, 'Di mana Jalan Datuk Ajibah Abol?', 'Where is Jalan Datuk Ajibah Abol?'),
    clue(0, 'Bila Ajibah Abol membuka tadika?', 'When did Ajibah Abol open her kindergarten?'),
    clue(1, 'Untuk siapa kelas Ajibah Abol?', 'Who were Ajibah Abol’s classes for?'),
    year('1947', 'Kenapa Ajibah Abol meletak jawatan sebagai guru?', 'Why did Ajibah Abol resign as a teacher?'),
    year('1969', 'Siapa menteri wanita pertama Sarawak?', 'Who was Sarawak’s first woman minister?'),
  ]),
  mokhtar: questions('mokhtar', ({ clue, contribution, year }) => [
    clue(2, 'Kenapa jalan ini dinamakan Persiaran Mokhtar Dahari?', 'Why is the road called Persiaran Mokhtar Dahari?'),
    year('2014', 'Di mana Persiaran Mokhtar Dahari, dan apakah nama lamanya?', 'Where is Persiaran Mokhtar Dahari, and what was it called before?'),
    clue(1, 'Berapa gol Mokhtar Dahari untuk Malaysia?', 'How many goals did Mokhtar Dahari score for Malaysia?'),
    clue(0, 'Siapa menjaringkan gol Malaysia menentang Arsenal pada 1975?', 'Who scored for Malaysia against Arsenal in 1975?'),
    year('1975', 'Siapa penjaga gol Malaysia menentang Arsenal pada 1975?', 'Who kept goal for Malaysia against Arsenal in 1975?'),
    contribution('Mokhtar Dahari bermain untuk pasukan mana?', 'Which team did Mokhtar Dahari play for?'),
  ]),
  tcl: questions('tcl', ({ clue, contribution, year }) => [
    year('1949', 'Siapa Tun Tan Cheng Lock?', 'Who was Tun Tan Cheng Lock?'),
    clue(2, 'Di mana Jalan Tun Tan Cheng Lock, dan apakah nama lamanya?', 'Where is Jalan Tun Tan Cheng Lock, and what was it called before?'),
    contribution('Apa sumbangan Tun Tan Cheng Lock dan MCA kepada Kampung Baru?', 'What did Tun Tan Cheng Lock and the MCA do for the New Villages?'),
    year('1950', 'Apakah Kampung Baru pada zaman 1950-an?', 'What were the New Villages of the 1950s?'),
    clue(1, 'Apa kerja Tun Tan Cheng Lock sebelum berpolitik?', 'What did Tun Tan Cheng Lock do before politics?'),
    year('1883', 'Bila dan di mana Tun Tan Cheng Lock lahir?', 'When and where was Tun Tan Cheng Lock born?'),
  ]),
  chulan: questions('chulan', ({ clue, contribution, year }) => [
    year('1924', 'Siapa Raja Chulan?', 'Who was Raja Chulan?'),
    clue(2, 'Apakah nama lama Jalan Raja Chulan?', 'What was Jalan Raja Chulan called before?'),
    clue(0, 'Kenapa Raja Chulan membantah duti minyak tanah dan petrol?', 'Why did Raja Chulan oppose the duty on kerosene and petrol?'),
    year('1920', 'Apa itu Raja di Hilir Perak?', 'What is the Raja di Hilir of Perak?'),
    contribution('Apa yang Raja Chulan minta untuk orang Melayu?', 'What did Raja Chulan ask for on behalf of Malays?'),
    clue(1, 'Bagaimana Raja Chulan bersedia untuk mesyuarat Majlis Persekutuan?', 'How did Raja Chulan prepare for Federal Council meetings?'),
  ]),
  karpal: questions('karpal', ({ clue, contribution, year }) => [
    year('1978', 'Siapa Karpal Singh?', 'Who was Karpal Singh?'),
    clue(2, 'Di mana Karpal Singh Drive, dan apakah nama lamanya?', 'Where is Karpal Singh Drive, and what was it called before?'),
    clue(1, 'Kenapa Karpal Singh digelar Harimau Jelutong?', 'Why was Karpal Singh called the Tiger of Jelutong?'),
    clue(0, 'Apakah peranan Karpal Singh dalam kes Lebuhraya Utara–Selatan?', 'What was Karpal Singh’s part in the North–South Expressway case?'),
    year('2023', 'Adakah keputusan kes Lebuhraya Utara–Selatan masih terpakai?', 'Is the North–South Expressway ruling still the law?'),
    contribution('Adakah Karpal Singh memberi khidmat guaman percuma?', 'Did Karpal Singh work for free?'),
  ]),
  fuad: questions('fuad', ({ clue, contribution, year }) => [
    year('1963', 'Siapa Tun Fuad Stephens?', 'Who was Tun Fuad Stephens?'),
    year('1973', 'Adakah Donald Stephens dan Tun Fuad Stephens orang yang sama?', 'Are Donald Stephens and Tun Fuad Stephens the same person?'),
    clue(0, 'Bila Sabah Times diasaskan, dan oleh siapa?', 'Who founded the Sabah Times, and when?'),
    clue(1, 'Apakah bahasa yang digunakan dalam Sabah Times?', 'What languages did the Sabah Times use?'),
    contribution('Apakah sumbangan Tun Fuad Stephens dalam kewartawanan?', 'What did Tun Fuad Stephens do for journalism?'),
    year('1961', 'Apakah peranan Donald Stephens dalam pembentukan Malaysia?', 'What part did Donald Stephens play in forming Malaysia?'),
    year('1959', 'Siapa yang mencadangkan nama Sabah?', 'Who proposed the name Sabah?'),
    clue(2, 'Di mana Jalan Tun Fuad Stephens?', 'Where is Jalan Tun Fuad Stephens?'),
  ]),
  zaba: questions('zaba', ({ clue, contribution, year }) => [
    year('1956', 'Siapa Pendeta Za’ba?', 'Who was Pendeta Za’ba?'),
    clue(2, 'Persiaran Zaaba di TTDI dinamakan sempena siapa?', 'Who is Persiaran Zaaba in TTDI named after?'),
    contribution('Apakah isi tiga jilid Pelita Bahasa Melayu?', 'What is in the three volumes of Pelita Bahasa Melayu?'),
    clue(0, 'Bila Za’ba mula mahu menulis buku nahu Melayu?', 'When did Za’ba first want to write a Malay grammar?'),
    year('1930', 'Apakah buku ejaan yang ditulis Za’ba?', 'What spelling books did Za’ba write?'),
    clue(1, 'Apa kerja Za’ba di Tanjung Malim?', 'What did Za’ba do in Tanjung Malim?'),
    year('1924', 'Di mana Rumah Za’ba?', 'Where is Za’ba’s house?'),
    year('1895', 'Bila dan di mana Za’ba lahir?', 'When and where was Za’ba born?'),
  ]),
  hslee: questions('hslee', ({ clue, contribution, year }) => [
    contribution('Siapa Tun H.S. Lee?', 'Who was Tun H.S. Lee?'),
    clue(2, 'Apakah nama lama Jalan Tun H.S. Lee?', 'What was Jalan Tun H.S. Lee called before?'),
    clue(0, 'Apa peranan H.S. Lee dalam pilihan raya Kuala Lumpur 1952?', 'What did H.S. Lee do in the 1952 Kuala Lumpur election?'),
    clue(1, 'Apa peranan H.S. Lee dalam rundingan kemerdekaan di London?', 'What was H.S. Lee’s part in the London independence talks?'),
    year('1923', 'Di mana Tun H.S. Lee lahir dan belajar?', 'Where was Tun H.S. Lee born and where did he study?'),
    year('1924', 'Bila H.S. Lee datang ke Tanah Melayu?', 'When did H.S. Lee come to Malaya?'),
  ]),
  foss: questions('foss', ({ clue, contribution, year }) => [
    contribution('Siapa Josephine Foss?', 'Who was Josephine Foss?'),
    clue(2, 'Kenapa Jalan Foss di Pudu dinamakan begitu?', 'Why is Jalan Foss in Pudu called that?'),
    year('1914', 'Siapa mengasaskan Pudu English School?', 'Who founded Pudu English School?'),
    year('1981', 'Apakah nama lama SMK (P) Pudu?', 'What was SMK (P) Pudu called before?'),
    clue(0, 'Siapa membayar yuran sekolah Constance Choong?', 'Who paid Constance Choong’s school fees?'),
    clue(1, 'Bagaimana sekolah di Jalan Foss dibina?', 'How was the school on Jalan Foss built?'),
  ]),
}
