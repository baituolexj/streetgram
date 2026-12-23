import { Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { optionsOf, quizIds, quizzes } from '../data/quiz'
import { streetBySlug } from '../data/streets'
import { tokoh, type TokohId } from '../data/tokoh'
import { Plate, useUI } from './ui'

const STORE = 'sg-kuiz'

function savedPlates(): TokohId[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORE) || '[]')
    return Array.isArray(saved) ? quizIds.filter((id) => saved.includes(tokoh[id].uuid)) : []
  } catch {
    return []
  }
}

function savePlates(ids: TokohId[]) {
  try {
    localStorage.setItem(STORE, JSON.stringify(ids.map((id) => tokoh[id].uuid)))
  } catch {
    /* storage blocked */
  }
}

const START = { at: 0, tried: [] as string[], firstTry: 0 }

export function TokohQuiz({ id }: { id: TokohId }) {
  const { lang, t: words } = useUI()
  const ms = lang === 'ms'
  const [{ at, tried, firstTry }, setTurn] = useState(START)
  const [plates, setPlates] = useState<TokohId[]>([])
  useEffect(() => setPlates(savedPlates()), [])
  const quiz = quizzes[id]
  if (!quiz) return null
  const t = tokoh[id]
  const { questions, reply } = quiz
  const question = questions[at]
  const solved = question && tried.includes(question.right.ms)

  function answer(option: string) {
    if (!question || solved || tried.includes(option)) return
    const right = option === question.right.ms
    setTurn({ at, tried: [...tried, option], firstTry: firstTry + Number(right && !tried.length) })
    if (!right || at < questions.length - 1) return
    const saved = savedPlates()
    const next = quizIds.filter((q) => q === id || saved.includes(q))
    savePlates(next)
    setPlates(next)
  }

  const here = quizIds.indexOf(id)
  const upNext = [...quizIds.slice(here + 1), ...quizIds.slice(0, here)].find((q) => !plates.includes(q))
  return (
    <section className="kuiz" id="kuiz" aria-labelledby="kuiz-tajuk">
      <div className="kuiz-top">
        <h2 id="kuiz-tajuk">{ms ? `Kenal ${t.name}?` : `Know ${t.name}?`}</h2>
        <span>{question ? `${at + 1}/${questions.length}` : `${firstTry}/${questions.length}`}</span>
      </div>
      {question ? (
        <>
          <p className="kuiz-q">{question.q[lang]}</p>
          <div className="poll">
            {optionsOf(question).map((o) => (
              <button
                key={o.ms}
                className={!tried.includes(o.ms) ? '' : o.ms === question.right.ms ? 'ok' : 'no'}
                aria-disabled={solved || tried.includes(o.ms)}
                onClick={() => answer(o.ms)}
              >
                {o[lang]}
              </button>
            ))}
          </div>
          <div role="status">
            {solved ? (
              <p className="fact">
                <b>{ms ? 'BETUL · SEBENARNYA' : 'CORRECT · THE FACT'}</b>
                {question.fact[lang]}
              </p>
            ) : (
              tried.length > 0 && <p className="note">{ms ? 'Bukan yang itu. Cuba lagi.' : 'Not that one. Try again.'}</p>
            )}
          </div>
          {solved && (
            <button className="shopbtn" onClick={() => setTurn({ at: at + 1, tried: [], firstTry })}>
              {at < questions.length - 1 ? (ms ? 'Soalan seterusnya' : 'Next question') : ms ? 'Lihat keputusan' : 'See result'}
            </button>
          )}
        </>
      ) : (
        <div role="status">
          <p>
            {ms
              ? `${firstTry} daripada ${questions.length} betul pada cubaan pertama.`
              : `${firstTry} of ${questions.length} right on the first try.`}
          </p>
          <p className="kuiz-reply">
            <b>{t.handle}</b> {reply} <span className="fic">{words.fictionBadge}</span>
          </p>
          <h3>{ms ? `Papan tanda dikumpul: ${plates.length}/${quizIds.length}` : `Street plates collected: ${plates.length}/${quizIds.length}`}</h3>
          <div className="chips">
            {plates.map((p) => {
              const s = streetBySlug(tokoh[p].street)!
              return <Plate key={p} name={s.plate} kind={s.kind} to={s.slug} />
            })}
          </div>
          <div className="btns">
            {upNext ? (
              <Link className="shopbtn" to="/tokoh/$profile" params={{ profile: tokoh[upNext].uuid }} hash="kuiz">
                {ms ? `Seterusnya: ${tokoh[upNext].name}` : `Next: ${tokoh[upNext].name}`}
              </Link>
            ) : (
              <p>{ms ? 'Semua papan tanda sudah dikumpul!' : 'You have collected every street plate!'}</p>
            )}
            <button className="mini" onClick={() => setTurn(START)}>
              {ms ? 'Main semula' : 'Play again'}
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
