import { describe, expect, it } from 'vitest'
import { activeTokoh } from '../src/data/personas'
import { optionsOf, quizIds, quizOfTheDay, quizzes } from '../src/data/quiz'
import { episodeText } from '../src/data/tokoh'

const at = (iso: string) => new Date(iso).getTime()

describe('tokoh quizzes', () => {
  it('gives every NPC a quiz of three, and nobody else', () => {
    expect([...quizIds].sort()).toEqual([...activeTokoh].sort())
    for (const id of quizIds) expect(quizzes[id]!.questions.length, id).toBe(3)
    expect(quizzes.saloma).toBeNull()
    expect(quizzes.sudirman).toBeNull()
    expect(quizzes.chulan).toBeNull()
    expect(quizzes.karpal).toBeNull()
    expect(quizzes.fuad).toBeNull()
  })
  it('backs every answer with text from the same episode', () => {
    for (const id of quizIds)
      for (const { fact } of quizzes[id]!.questions) expect(episodeText(id).split('\n'), id).toContain(fact.ms)
  })
  it('offers three different answers in both languages, with the right one in varying places', () => {
    const places = new Set<number>()
    for (const id of quizIds)
      for (const question of quizzes[id]!.questions) {
        const options = optionsOf(question)
        expect(new Set(options.map((o) => o.ms)).size, question.q.ms).toBe(3)
        expect(new Set(options.map((o) => o.en)).size, question.q.en).toBe(3)
        places.add(options.indexOf(question.right))
      }
    expect([...places].sort()).toEqual([0, 1, 2])
  })
  it('changes the daily question at midnight in Kuala Lumpur and uses all of them in turn', () => {
    const evening = quizOfTheDay(at('2026-12-23T23:59:00+08:00'))
    expect(quizOfTheDay(at('2026-12-23T00:00:00+08:00'))).toEqual(evening)
    expect(quizOfTheDay(at('2026-12-24T00:00:00+08:00')).id).not.toBe(evening.id)
    const month = Array.from({ length: 30 }, (_, d) => quizOfTheDay(at('2026-12-23T12:00:00+08:00') + d * 86_400_000).question.q.ms)
    expect(new Set(month).size).toBe(30)
  })
})
