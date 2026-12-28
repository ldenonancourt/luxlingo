import { useCallback, useEffect, useRef, useState } from 'react'
import type { GrammarQuestion, GrammarSection } from '../data/types'
import { fillGap, hasNouns, isSentenceChoice } from '../lib/grammarQuiz'
import { playFeedbackSound } from '../lib/sounds'
import { celebrateStreak, currentStreak } from '../lib/streakBurst'
import { GrammarSentence } from './GrammarSentence'

interface Props {
  section: GrammarSection
  questions: GrammarQuestion[]
  /** Colour nouns by gender, with a tooltip (setting "Aide sur le genre des noms") */
  showGenders: boolean
  /** Play a sound after each answer (setting "Son") */
  soundEnabled: boolean
  /** Throw emojis for a streak of right answers (setting "Animations") */
  streakEmojis: boolean
  onQuit: () => void
  onRestart: () => void
  onOpenLesson: () => void
}

interface Result {
  question: GrammarQuestion
  given: string
  correct: boolean
}

const PRAISES = ['Super !', 'Bravo !', 'Richteg ! (Correct !)', 'Excellent !', 'Genau ! (Exactement !)', 'Très bien !']

function verdictOf(score: number, total: number) {
  const ratio = total ? score / total : 0
  if (ratio === 1) return { emoji: '🏆', text: 'Perfekt ! Aucune erreur.' }
  if (ratio >= 0.8) return { emoji: '🎉', text: 'Super gemaach ! (Bien joué !)' }
  if (ratio >= 0.5) return { emoji: '💪', text: 'Net schlecht ! (Pas mal !)' }
  return { emoji: '📚', text: 'Relis la leçon et réessaie, tu vas y arriver !' }
}

export function GrammarQuizView({ section, questions, showGenders, soundEnabled, streakEmojis, onQuit, onRestart, onOpenLesson }: Props) {
  const [index, setIndex] = useState(0)
  const [choice, setChoice] = useState<string | null>(null)
  const [checked, setChecked] = useState<Result | null>(null)
  const [results, setResults] = useState<Result[]>([])
  const [finished, setFinished] = useState(false)
  const primaryRef = useRef<HTMLButtonElement>(null)

  const question = questions[index]

  const check = useCallback(() => {
    if (choice === null) return
    const result = { question, given: choice, correct: choice === question.answer }
    if (soundEnabled) playFeedbackSound(result.correct)
    if (result.correct && streakEmojis) celebrateStreak(currentStreak(results) + 1)
    setChecked(result)
    setResults((prev) => [...prev, result])
  }, [choice, question, soundEnabled, streakEmojis, results])

  const next = useCallback(() => {
    if (index + 1 >= questions.length) {
      setFinished(true)
      return
    }
    setIndex(index + 1)
    setChoice(null)
    setChecked(null)
  }, [index, questions.length])

  const primary = useCallback(() => {
    if (checked) next()
    else check()
  }, [checked, next, check])

  useEffect(() => {
    if (finished) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Enter' && !event.repeat) {
        const target = event.target as HTMLElement
        if (target === primaryRef.current || target.closest('.noun')) return
        if (target.closest('button') && !target.closest('[data-exercise]')) return
        event.preventDefault()
        primary()
        return
      }
      if (checked) return
      const n = Number(event.key)
      if (Number.isInteger(n) && n >= 1 && n <= question.options.length) setChoice(question.options[n - 1])
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [primary, checked, question, finished])

  useEffect(() => {
    if (checked) primaryRef.current?.focus({ preventScroll: true })
  }, [checked])

  const quit = () => {
    if (results.length === 0 || window.confirm('Quitter les exercices ? Ta progression sera perdue.')) onQuit()
  }

  if (finished) {
    const score = results.filter((r) => r.correct).length
    const mistakes = results.filter((r) => !r.correct)
    const { emoji, text } = verdictOf(score, results.length)
    return (
      <div className="page results">
        <header className="results__header">
          <div className="results__emoji" aria-hidden>
            {emoji}
          </div>
          <p className="results__title">Grammatik · {section.title}</p>
          <p className="results__score">
            <strong>{score}</strong>/{results.length}
          </p>
          <p className="results__verdict">{text}</p>
        </header>

        <div className="results__actions">
          <button type="button" className="btn btn--primary" onClick={onRestart}>
            Nouvelle série
          </button>
          <button type="button" className="btn btn--secondary" onClick={onOpenLesson}>
            Revoir la leçon
          </button>
          <button type="button" className="btn btn--ghost" onClick={onQuit}>
            Retour à la section
          </button>
        </div>

        {mistakes.length > 0 && (
          <section className="mistakes">
            <h2 className="section-title">Tes erreurs ({mistakes.length})</h2>
            <ul className="mistakes__list">
              {mistakes.map(({ question: q, given }) => (
                <li key={q.id} className="mistake">
                  {isSentenceChoice(q) ? (
                    <p className="mistake__prompt" lang="fr">
                      {q.fr}
                    </p>
                  ) : (
                    <p className="mistake__prompt" lang="lb">
                      {fillGap(q.lb, q.answer)}
                    </p>
                  )}
                  <p className="mistake__given">
                    <span className="mistake__label">Ta réponse</span>
                    <span lang="lb">{given}</span>
                  </p>
                  <p className="mistake__answer">
                    <span className="mistake__label">Bonne réponse</span>
                    <span lang="lb">{q.answer}</span>
                  </p>
                  <p className="mistake__explanation">{q.explanation}</p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    )
  }

  const done = index + (checked ? 1 : 0)
  const gapState = checked ? (checked.correct ? ' gap--correct' : ' gap--wrong') : ''

  return (
    <div className="session">
      <header className="session__header">
        <button type="button" className="icon-btn" onClick={quit} aria-label="Quitter les exercices">
          ✕
        </button>
        <div
          className="progress"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={questions.length}
          aria-valuenow={done}
          aria-label={section.title}
        >
          <div className="progress__bar" style={{ width: `${(done / questions.length) * 100}%` }} />
        </div>
        <span className="session__count">
          {index + 1}/{questions.length}
        </span>
      </header>

      <main className="session__body" data-exercise key={question.id}>
        {isSentenceChoice(question) ? (
          <>
            <h2 className="exercise__title">Choisis la phrase correcte</h2>
            <div className="prompt-card prompt-card--sentence">
              <span className="prompt-card__flag" aria-hidden>
                🇫🇷
              </span>
              <p className="prompt-card__text" lang="fr">
                {question.fr}
              </p>
            </div>
          </>
        ) : (
          <>
            <h2 className="exercise__title">Complète la phrase</h2>
            <div className="prompt-card prompt-card--sentence">
              <span className="prompt-card__flag" aria-hidden>
                🇱🇺
              </span>
              <div>
                <GrammarSentence sentence={question.lb} value={choice} gapState={gapState} showGenders={showGenders} />
                <p className="prompt-card__hint" lang="fr">
                  {question.fr}
                </p>
              </div>
            </div>
            {showGenders && hasNouns(question.lb) && (
              <p className="grammar-hint">
                💡 Les noms sont colorés selon leur genre : survole-les ou touche-les pour le voir.
              </p>
            )}
          </>
        )}
        <div
          className={`options${isSentenceChoice(question) ? ' options--sentences' : ''}`}
          role="radiogroup"
          aria-label="Réponses possibles"
        >
          {question.options.map((option, i) => {
            let state = ''
            if (checked && option === question.answer) state = ' option--correct'
            else if (checked && option === choice) state = ' option--wrong'
            else if (option === choice) state = ' option--selected'
            return (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={option === choice}
                className={`option${state}`}
                aria-disabled={!!checked}
                onClick={() => !checked && setChoice(option)}
                lang="lb"
              >
                <span className="option__key">{i + 1}</span>
                <span className="option__text">{option}</span>
              </button>
            )
          })}
        </div>
      </main>

      <footer className={`footer${checked ? (checked.correct ? ' footer--correct' : ' footer--wrong') : ''}`}>
        <div className="footer__inner">
          <div className="feedback" aria-live="polite">
            {checked && (
              <>
                <span className="feedback__icon" aria-hidden>
                  {checked.correct ? '✓' : '✕'}
                </span>
                <div>
                  <p className="feedback__title">
                    {checked.correct ? PRAISES[index % PRAISES.length] : 'Réponse correcte :'}
                  </p>
                  {!checked.correct && (
                    <p className="feedback__answer" lang="lb">
                      {fillGap(question.lb, question.answer)}
                    </p>
                  )}
                  <p className="feedback__note">{question.explanation}</p>
                </div>
              </>
            )}
          </div>
          <button
            ref={primaryRef}
            type="button"
            className={`btn ${checked && !checked.correct ? 'btn--danger' : 'btn--primary'}`}
            disabled={!checked && choice === null}
            onClick={primary}
          >
            {checked ? 'Continuer' : 'Vérifier'}
          </button>
        </div>
      </footer>
    </div>
  )
}
