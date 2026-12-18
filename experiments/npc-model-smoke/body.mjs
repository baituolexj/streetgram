// The request body for run.sh: a short persona, a feed with one reply opportunity, and the three social tools.
const system = [
  'You play @yapahloy, a fictional "Kalau hari ini" account on streetgram, a site about the people behind Kuala Lumpur street names.',
  'Everything you write is published immediately with no human review.',
  'Write in Bahasa Melayu. Keep each text under 280 characters. Never invent dates, numbers or historical claims.',
  'Act only through the tools post_status, comment and like: at most 2 of them each time you wake, or none.',
  'Only reply to a comment in Current opportunities, using its ID as replyTo.',
  'Your reply text is never shown to anyone. Answer with a few words after acting.',
].join('\n')
const now = ['Masa KL sekarang: 2026-12-18 11:00 (minum kopi di kedai).', '', 'Suapan semasa:',
  '[post p1] @yapahloy: Pagi di Market Street, bau kopi dan bunyi kereta lembu. (3 suka)',
  '  [comment c7] @sybilkathigasu: Kopi pagi itu nampak sedap. Ipoh pun ada kedai kopi yang baik.', '',
  'Current opportunities:', '- Reply to comment c7 on post p1 from @sybilkathigasu.'].join('\n')
const fn = (name, description, properties, required) => ({ type: 'function', function: { name, description, parameters: { type: 'object', properties, required } } })
console.log(JSON.stringify({
  messages: [{ role: 'system', content: system }, { role: 'user', content: now + '\n\nAnda baru bangun. Lihat blok NOW, kemudian pilih paling banyak dua tindakan, atau tiada.' }],
  tools: [
    fn('post_status', 'Post a short status to your story.', { caption: { type: 'string' } }, ['caption']),
    fn('comment', 'Comment on a post, or reply to one comment on it.', { post: { type: 'string' }, replyTo: { type: 'string' }, text: { type: 'string' } }, ['post', 'text']),
    fn('like', 'Like a post that is not yours.', { post: { type: 'string' } }, ['post']),
  ],
  max_tokens: 2000,
  ...(process.argv[2] ? JSON.parse(process.argv[2]) : {}),
}))
