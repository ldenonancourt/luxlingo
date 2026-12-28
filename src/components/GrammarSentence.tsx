import { useEffect, useRef, useState } from 'react'
import { GENDER_LABELS, type Gender, parseSentence } from '../lib/grammarQuiz'

function Noun({ text, gender }: { text: string; gender: Gender }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLButtonElement>(null)
  const label = GENDER_LABELS[gender]

  useEffect(() => {
    if (!open) return
    const close = (event: Event) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <button
      ref={ref}
      type="button"
      className={`noun noun--${gender.toLowerCase()}${open ? ' is-open' : ''}`}
      aria-label={`${text} (${label.toLowerCase()})`}
      aria-expanded={open}
      onClick={() => setOpen((o) => !o)}
    >
      {text}
      <span className="noun__tip" role="tooltip" aria-hidden>
        {label}
      </span>
    </button>
  )
}

interface Props {
  sentence: string
  /** Value shown in the gap (the selected option), or null when nothing is selected yet */
  value: string | null
  /** Extra class for the gap: " gap--correct" or " gap--wrong" once checked */
  gapState?: string
  /** When false, nouns are shown as plain text (gender help disabled in the settings) */
  showGenders?: boolean
}

/** A grammar sentence with its gap and its nouns highlighted by gender. */
export function GrammarSentence({ sentence, value, gapState = '', showGenders = true }: Props) {
  const segments = parseSentence(sentence)
  return (
    <p className="prompt-card__text" lang="lb">
      {segments.map((segment, i) => {
        if (segment.type === 'gap') {
          return (
            <span key={i} className={`gap${value ? ' gap--filled' : ''}${gapState}`}>
              {value ?? '\u00a0'.repeat(6)}
            </span>
          )
        }
        if (segment.type === 'noun') {
          return showGenders ? <Noun key={i} text={segment.text} gender={segment.gender} /> : <span key={i}>{segment.text}</span>
        }
        const afterElision = value?.endsWith("'") && segments[i - 1]?.type === 'gap'
        return <span key={i}>{afterElision ? segment.text.replace(/^ /, '') : segment.text}</span>
      })}
    </p>
  )
}
