import { type CSSProperties, Fragment } from 'react'
import type { GrammarSection, LessonBlock } from '../data/types'
import { chapterColor } from '../lib/colors'

interface Props {
  section: GrammarSection
  onBack: () => void
  onStartQuiz: () => void
}

const GENDER_ROWS: Record<string, string> = { M: 'm', F: 'f', N: 'n', PL: 'pl' }

/** Renders text where **x** is highlighted. */
export function RichText({ text }: { text: string }) {
  return (
    <>
      {text.split('**').map((part, i) =>
        i % 2 === 1 ? <strong key={i}>{part}</strong> : <Fragment key={i}>{part}</Fragment>,
      )}
    </>
  )
}

function Block({ block }: { block: LessonBlock }) {
  switch (block.type) {
    case 'text':
      return (
        <p className="lesson__text">
          {block.text.split('\n').map((line, i) => (
            <Fragment key={i}>
              {i > 0 && <br />}
              <RichText text={line} />
            </Fragment>
          ))}
        </p>
      )
    case 'tip':
      return (
        <p className="lesson__tip">
          <span aria-hidden>💡</span> <RichText text={block.text} />
        </p>
      )
    case 'examples':
      return (
        <ul className="lesson__examples">
          {block.items.map((item) => (
            <li key={item.lb}>
              <span className="lesson__lb" lang="lb">
                <RichText text={item.lb} />
              </span>
              {item.fr && <span className="lesson__fr">{item.fr}</span>}
            </li>
          ))}
        </ul>
      )
    case 'table':
      return (
        <div className="lesson__scroll">
          <table className="lesson__table">
            <thead>
              <tr>
                {block.head.map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row) => (
                <tr key={row.join('|')} className={GENDER_ROWS[row[0]] ? `gender-${GENDER_ROWS[row[0]]}` : undefined}>
                  {row.map((cell, i) => (
                    <td key={i}>
                      <RichText text={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
  }
}

export function GrammarLessonView({ section, onBack, onStartQuiz }: Props) {
  return (
    <div className="page lesson" style={{ '--accent': chapterColor(section.order) } as CSSProperties}>
      <button type="button" className="back-link" onClick={onBack}>
        ← {section.title}
      </button>

      <header className="lesson__header">
        <p className="lesson__badge">Introduction et présentation · {section.pages}</p>
        <h1 className="lesson__title" lang="lb">
          <span aria-hidden>{section.icon}</span> {section.title}
        </h1>
        <p className="lesson__subtitle">{section.titleFr}</p>
      </header>

      {section.lesson.map((part) => (
        <section key={part.heading} className="lesson__part">
          <h2 className="lesson__heading">{part.heading}</h2>
          {part.blocks.map((block, i) => (
            <Block key={i} block={block} />
          ))}
        </section>
      ))}

      <div className="lesson__actions">
        <button type="button" className="btn btn--primary" onClick={onStartQuiz}>
          <span aria-hidden>✏️</span> Passer aux exercices
        </button>
      </div>
    </div>
  )
}
