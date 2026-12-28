import { describe, expect, it } from 'vitest'
import { grammarSections } from '../data'
import { buildGrammarQuiz, fillGap, GAP, parseSentence, plainText } from './grammarQuiz'

describe('fillGap', () => {
  it('fills the gap and glues elided articles to the noun', () => {
    expect(fillGap('Ech ginn ___ Kino.', 'an de')).toBe('Ech ginn an de Kino.')
    expect(fillGap('Mir fueren ___ Stad.', "an d'")).toBe("Mir fueren an d'Stad.")
    expect(fillGap('Mäi Mantel ass ___.', 'blo')).toBe('Mäi Mantel ass blo.')
  })
})

describe('noun markup', () => {
  it('parses nouns with their gender, the gap and the text around', () => {
    expect(parseSentence("Ech stellen d'{Schong|PL} ___ {Bett|N}.")).toEqual([
      { type: 'text', text: "Ech stellen d'" },
      { type: 'noun', text: 'Schong', gender: 'PL' },
      { type: 'text', text: ' ' },
      { type: 'gap' },
      { type: 'text', text: ' ' },
      { type: 'noun', text: 'Bett', gender: 'N' },
      { type: 'text', text: '.' },
    ])
  })

  it('strips the markup for plain text and filled sentences', () => {
    expect(plainText('Den {Hond|M} läit ___ {Bett|N}.')).toBe('Den Hond läit ___ Bett.')
    expect(fillGap('Mir fueren ___ {Stad|F}.', "an d'")).toBe("Mir fueren an d'Stad.")
  })
})

describe('buildGrammarQuiz', () => {
  const questions = grammarSections[0].questions

  it('returns at most the requested number of distinct questions', () => {
    const quiz = buildGrammarQuiz(questions, 10)
    expect(quiz).toHaveLength(Math.min(10, questions.length))
    expect(new Set(quiz.map((q) => q.id)).size).toBe(quiz.length)
    expect(buildGrammarQuiz(questions.slice(0, 3), 10)).toHaveLength(3)
  })

  it('keeps the same options, shuffled', () => {
    for (const q of buildGrammarQuiz(questions, 10)) {
      const original = questions.find((o) => o.id === q.id)!
      expect([...q.options].sort()).toEqual([...original.options].sort())
    }
  })
})

describe('grammar content', () => {
  it('has unique section ids and display orders', () => {
    expect(new Set(grammarSections.map((s) => s.id)).size).toBe(grammarSections.length)
    expect(new Set(grammarSections.map((s) => s.order)).size).toBe(grammarSections.length)
  })

  const ids = grammarSections.flatMap((s) => s.questions.map((q) => q.id))
  it('has unique question ids', () => {
    expect(new Set(ids).size).toBe(ids.length)
  })

  for (const section of grammarSections) {
    describe(section.id, () => {
      it('has a lesson and enough questions for a full quiz', () => {
        expect(section.lesson.length).toBeGreaterThan(0)
        expect(section.questions.length).toBeGreaterThanOrEqual(10)
      })

      it('has well-formed tables', () => {
        for (const part of section.lesson) {
          for (const block of part.blocks) {
            if (block.type === 'table') {
              for (const row of block.rows) expect(row, part.heading).toHaveLength(block.head.length)
            }
          }
        }
      })

      for (const q of section.questions) {
        it(`${q.id}: one gap, 4 distinct options including the answer`, () => {
          expect(plainText(q.lb).split(GAP)).toHaveLength(2)
          expect(plainText(q.lb), 'malformed noun markup').not.toMatch(/[{}|]/)
          expect(q.options).toHaveLength(4)
          expect(new Set(q.options).size).toBe(4)
          expect(q.options).toContain(q.answer)
          expect(q.fr.trim()).not.toBe('')
          expect(q.explanation.trim()).not.toBe('')
        })
      }
    })
  }
})
