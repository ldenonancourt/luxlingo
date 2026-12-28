import type { CSSProperties } from 'react'
import type { LevelInfo } from '../data'
import type { GrammarSection } from '../data/types'
import { chapterColor } from '../lib/colors'
import type { ColorTheme } from '../lib/theme'
import type { DrillMode } from '../lib/verbDrill'

interface Props {
  levels: LevelInfo[]
  onOpen: (chapterKey: string) => void
  onOpenVerbs: () => void
  onStartDrill: (mode: DrillMode) => void
  onOpenSettings: () => void
  theme: ColorTheme
  onToggleTheme: () => void
  grammarSections: GrammarSection[]
  onOpenGrammar: (sectionId: string) => void
}

export function HomeView({
  levels,
  onOpen,
  onOpenVerbs,
  onStartDrill,
  onOpenSettings,
  theme,
  onToggleTheme,
  grammarSections,
  onOpenGrammar,
}: Props) {
  const dark = theme === 'dark'
  return (
    <div className="page">
      <header className="hero">
        <div className="hero__actions">
          <button
            type="button"
            className="btn btn--ghost btn--icon"
            aria-label="Mode sombre"
            aria-pressed={dark}
            title={dark ? 'Passer en mode clair' : 'Passer en mode sombre'}
            onClick={onToggleTheme}
          >
            <span aria-hidden>{dark ? '☀️' : '🌙'}</span>
          </button>
          <button
            type="button"
            className="btn btn--ghost btn--icon"
            aria-label="Paramètres"
            title="Paramètres"
            onClick={onOpenSettings}
          >
            <span aria-hidden>⚙️</span>
          </button>
        </div>
        <div className="hero__flag" aria-hidden>
          <span />
          <span />
          <span />
        </div>
        <h1 className="hero__title">
          Lux<span>Lingo</span>
        </h1>
        <p className="hero__subtitle">
          Apprends le luxembourgeois chapitre par chapitre, avec les livres <em>Schwätzt Dir Lëtzebuergesch?</em> A1 et
          A2.
        </p>
      </header>

      {levels.length === 0 && <p className="empty">Aucun chapitre trouvé dans src/data.</p>}

      {levels.map((level) => (
        <section key={level.id} className="level" aria-labelledby={`level-${level.id}`}>
          <header className="level__header">
            <span className="level__badge">{level.id}</span>
            <div>
              <h2 className="level__title" id={`level-${level.id}`}>
                Niveau {level.id} · {level.titleFr}
              </h2>
              <p className="level__book">{level.book}</p>
            </div>
          </header>
          <ul className="chapter-grid">
            {level.chapters.map((chapter) => (
              <li key={chapter.key}>
                <button
                  type="button"
                  className="chapter-card"
                  style={{ '--accent': chapterColor(chapter.id) } as CSSProperties}
                  onClick={() => onOpen(chapter.key)}
                >
                  <span className="chapter-card__badge">Kapitel {chapter.id}</span>
                  <span className="chapter-card__title" lang="lb">
                    {chapter.title}
                  </span>
                  <span className="chapter-card__subtitle">{chapter.titleFr}</span>
                  <span className="chapter-card__meta">{chapter.themes.length} thèmes</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <footer className="home-footer">
        <h2 className="home-footer__title">Les verbes</h2>
        <div className="home-footer__row">
          <button type="button" className="btn btn--ghost home-footer__btn" onClick={onOpenVerbs}>
            <span aria-hidden>📖</span> Tableau des verbes
          </button>
          <button type="button" className="btn btn--ghost home-footer__btn" onClick={() => onStartDrill('qcm')}>
            <span aria-hidden>🎯</span> Entraînement QCM
          </button>
          <button type="button" className="btn btn--ghost home-footer__btn" onClick={() => onStartDrill('write')}>
            <span aria-hidden>⌨️</span> Entraînement écrit
          </button>
        </div>
        <p className="home-footer__hint">
          Toutes les conjugaisons des listes de verbes A1 et A2, avec recherche. Les deux entraînements sont sans fin :
          arrête quand tu veux pour voir ton score.
        </p>
      </footer>

      {grammarSections.length > 0 && (
        <section className="home-footer" aria-labelledby="grammar-title">
          <h2 className="home-footer__title" id="grammar-title">
            Grammatik
          </h2>
          <div className="home-footer__row">
            {grammarSections.map((section) => (
              <button
                key={section.id}
                type="button"
                className="btn btn--ghost home-footer__btn"
                onClick={() => onOpenGrammar(section.id)}
              >
                <span aria-hidden>{section.icon}</span> <span lang="lb">{section.title}</span>
              </button>
            ))}
          </div>
          <p className="home-footer__hint">
            Les règles de grammaire du livre A2 : une leçon pour comprendre, puis des exercices pour s'entraîner.
          </p>
        </section>
      )}
    </div>
  )
}
