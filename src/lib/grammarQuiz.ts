import type { GrammarQuestion } from '../data/types'
import { type Rng, sample, shuffle } from './random'

export const GRAMMAR_QUIZ_LENGTH = 10
export const GAP = '___'

export type Gender = 'M' | 'F' | 'N' | 'PL'

export const GENDER_LABELS: Record<Gender, string> = {
  M: 'Masculin',
  F: 'Féminin',
  N: 'Neutre',
  PL: 'Pluriel',
}

export type Segment =
  | { type: 'text'; text: string }
  | { type: 'gap' }
  | { type: 'noun'; text: string; gender: Gender }

/** Nouns are written {Hond|M}, {Stad|F}, {Haus|N} or {Kanner|PL}. */
const NOUN = /\{([^{}|]+)\|(M|F|N|PL)\}/g

export function parseSentence(sentence: string): Segment[] {
  const segments: Segment[] = []
  const pushText = (text: string) => {
    text.split(GAP).forEach((part, i) => {
      if (i > 0) segments.push({ type: 'gap' })
      if (part) segments.push({ type: 'text', text: part })
    })
  }
  let last = 0
  for (const match of sentence.matchAll(NOUN)) {
    pushText(sentence.slice(last, match.index))
    segments.push({ type: 'noun', text: match[1], gender: match[2] as Gender })
    last = match.index + match[0].length
  }
  pushText(sentence.slice(last))
  return segments
}

export const hasNouns = (sentence: string) => parseSentence(sentence).some((s) => s.type === 'noun')

/** The sentence without noun markup. */
export function plainText(sentence: string): string {
  return sentence.replace(NOUN, '$1')
}

/** Puts `value` in the gap; no space after an elided article such as "d'" (an d'Stad). */
export function fillGap(sentence: string, value: string): string {
  return plainText(sentence).replace(/___( ?)/, (_, space: string) => value + (value.endsWith("'") ? '' : space))
}

/** True when the whole sentence is the gap: the learner picks the correct sentence among the options. */
export const isSentenceChoice = (question: GrammarQuestion) => question.lb.trim() === GAP

/** Picks up to `count` random questions, with their options shuffled. */
export function buildGrammarQuiz(
  questions: readonly GrammarQuestion[],
  count: number = GRAMMAR_QUIZ_LENGTH,
  rng: Rng = Math.random,
): GrammarQuestion[] {
  return sample(questions, count, rng).map((q) => ({ ...q, options: shuffle(q.options, rng) }))
}
