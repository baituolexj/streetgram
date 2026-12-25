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
      [/\b(nama sebenar|nama|suara|arahan)nya\b/i, `$1 ${name}`],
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
  const year = (y: string, ms: string, en: string): Question => {
    const entry = episode.timeline.find((t) => t.year === y)
    if (!entry) throw new Error(`No ${y} in the ${id} timeline`)
    return { q: { ms, en }, a: named(entry, name, street) }
  }
  return { clue, year }
}

function questions(id: TokohId, build: (from: ReturnType<typeof answers>) => Question[]) {
  return build(answers(id))
}

export const faq: Record<TokohId, Question[]> = {
  yap: questions('yap', ({ clue }) => [
    clue(2, 'Bila Yap Ah Loy menjadi Kapitan Cina Kuala Lumpur?', 'When did Yap Ah Loy become Kapitan Cina of Kuala Lumpur?'),
    clue(1, 'Bila Yap Ah Loy tiba di Melaka?', 'When did Yap Ah Loy reach Melaka?'),
    clue(0, 'Apa jadi di Kuala Lumpur pada 1881?', 'What happened in Kuala Lumpur in 1881?'),
  ]),
  ramlee: questions('ramlee', ({ clue, year }) => [
    clue(2, 'Di mana P. Ramlee dilahirkan?', 'Where was P. Ramlee born?'),
    clue(1, 'Apakah nama lama Jalan P. Ramlee?', 'What was Jalan P. Ramlee called before?'),
    year('1955', 'Apakah filem pertama arahan P. Ramlee?', 'What was the first film P. Ramlee directed?'),
  ]),
  razak: questions('razak', ({ clue }) => [
    clue(1, 'Tun Razak Perdana Menteri ke berapa?', 'Which prime minister was Tun Razak?'),
    clue(0, 'Tun Razak digelar bapa apa?', 'What was Tun Razak known as the father of?'),
    clue(2, 'Apa itu Penyata Razak?', 'What was the Razak Report?'),
  ]),
  chan: questions('chan', ({ clue }) => [
    clue(0, 'Apakah kilang besi milik Chan Sow Lin?', 'Which iron foundry did Chan Sow Lin own?'),
    clue(1, 'Di mana Chan Sow Lin dilahirkan?', 'Where was Chan Sow Lin born?'),
    clue(2, 'Apa kaitan Chan Sow Lin dengan stesen LRT?', 'How is Chan Sow Lin linked to the LRT station?'),
  ]),
  sambanthan: questions('sambanthan', ({ clue }) => [
    clue(0, 'Apakah koperasi yang ditubuhkan Tun Sambanthan?', 'What cooperative did Tun Sambanthan set up?'),
    clue(1, 'Di mana Tun Sambanthan dilahirkan?', 'Where was Tun Sambanthan born?'),
    clue(2, 'Apakah ladang pertama koperasi itu?', 'What was the cooperative\'s first estate?'),
  ]),
  wu: questions('wu', ({ clue, year }) => [
    clue(0, 'Apa kaitan Wu Lien Teh dengan pelitup muka?', 'How is Wu Lien Teh linked to face masks?'),
    clue(1, 'Di mana Wu Lien Teh dilahirkan?', 'Where was Wu Lien Teh born?'),
    year('1935', 'Apa kaitan Wu Lien Teh dengan Hadiah Nobel?', 'How is Wu Lien Teh linked to the Nobel Prize?'),
    clue(2, 'Bagaimana papan tanda jalannya di Ipoh dieja?', 'How was his street sign in Ipoh spelled?'),
  ]),
  adnan: questions('adnan', ({ clue, year }) => [
    clue(0, 'Bila Leftenan Adnan menyertai Rejimen Melayu?', 'When did Lieutenant Adnan join the Malay Regiment?'),
    clue(1, 'Di mana Leftenan Adnan dilahirkan?', 'Where was Lieutenant Adnan born?'),
    year('1942', 'Bila Leftenan Adnan gugur?', 'When did Lieutenant Adnan fall?'),
    clue(2, 'Apakah nama lama Jalan Leftenan Adnan?', 'What was Jalan Leftenan Adnan called before?'),
  ]),
  munshi: questions('munshi', ({ clue }) => [
    clue(0, 'Apa yang ditulis Munsyi Abdullah?', 'What did Munsyi Abdullah write?'),
    clue(1, 'Di mana Munsyi Abdullah dilahirkan?', 'Where was Munsyi Abdullah born?'),
    clue(2, 'Apa yang Munsyi Abdullah saksikan semasa kecil?', 'What did Munsyi Abdullah witness as a boy?'),
  ]),
  lim: questions('lim', ({ clue }) => [
    clue(0, 'Bila Zon Perdagangan Bebas Bayan Lepas dibuka?', 'When did the Bayan Lepas Free Trade Zone open?'),
    clue(1, 'Di mana Lim Chong Eu dilahirkan?', 'Where was Lim Chong Eu born?'),
    clue(2, 'Apakah jalan yang dinamakan sempena Lim Chong Eu?', 'Which road is named after Lim Chong Eu?'),
  ]),
  sybil: questions('sybil', ({ clue, year }) => [
    clue(0, 'Apa pekerjaan Sybil Kathigasu?', 'What was Sybil Kathigasu’s job?'),
    clue(1, 'Di mana klinik Sybil Kathigasu?', 'Where was Sybil Kathigasu’s clinic?'),
    year('1947', 'Apakah pingat yang diterima Sybil Kathigasu?', 'Which medal did Sybil Kathigasu receive?'),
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
    clue(1, 'Apa kaitan Loke Chow Kit dengan Wad Tai Wah?', 'How is Loke Chow Kit linked to the Tai Wah Ward?'),
    year('1986', 'Bila konsert Sudirman di Jalan Chow Kit?', 'When was Sudirman’s concert on Jalan Chow Kit?'),
  ]),
  sudirman: questions('sudirman', ({ clue, year }) => [
    clue(2, 'Di mana Jalan Sudirman?', 'Where is Jalan Sudirman?'),
    year('1954', 'Bila Sudirman Arshad dilahirkan?', 'When was Sudirman Arshad born?'),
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
}
