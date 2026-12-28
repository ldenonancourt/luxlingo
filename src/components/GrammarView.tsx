import type { CSSProperties } from 'react'
import type { GrammarSection } from '../data/types'
import { chapterColor } from '../lib/colors'

interface Props {
  section: GrammarSection
  onBack: () => void
  onOpenLesson: () => void
  onStartQuiz: () => void
}

export function GrammarView({ section, onBack, onOpenLesson, onStartQuiz }: Props) {
  return (
    <div className="page" style={{ '--accent': chapterColor(section.order) } as CSSProperties}>
      <button type="button" className="back-link" onClick={onBack}>
        ← Accueil
      </button>

      <header className="chapter-banner">
        <span className="chapter-banner__badge">Grammatik · A2 · {section.pages}</span>
        <h1 className="chapter-banner__title" lang="lb">
          <span aria-hidden>{section.icon}</span> {section.title}
        </h1>
        <p className="chapter-banner__subtitle">{section.titleFr}</p>
        <p className="chapter-banner__description">{section.descriptionFr}</p>
      </header>

      <ol className="theme-list grammar-menu">
        <li>
          <button type="button" className="theme-card" onClick={onOpenLesson}>
            <span className="theme-card__number" aria-hidden>
              📘
            </span>
            <span className="theme-card__text">
              <span className="theme-card__title">Introduction et présentation</span>
              <span className="theme-card__subtitle">Les règles du livre expliquées, avec des exemples.</span>
            </span>
            <span className="theme-card__go" aria-hidden>
              ▶
            </span>
          </button>
        </li>
        <li>
          <button type="button" className="theme-card" onClick={onStartQuiz}>
            <span className="theme-card__number" aria-hidden>
              ✏️
            </span>
            <span className="theme-card__text">
              <span className="theme-card__title">Exercices</span>
              <span className="theme-card__subtitle">Complète les phrases pour tester tes connaissances.</span>
              <span className="theme-card__meta">{Math.min(10, section.questions.length)} questions au hasard parmi {section.questions.length}</span>
            </span>
            <span className="theme-card__go" aria-hidden>
              ▶
            </span>
          </button>
        </li>
      </ol>
    </div>
  )
}
