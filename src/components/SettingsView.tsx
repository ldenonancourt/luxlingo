import { useState } from 'react'
import { EXERCISE_KINDS, type ExerciseKind } from '../lib/exercises'

export interface Settings {
  kinds: ExerciseKind[]
  genderHelp: boolean
}

interface Props {
  settings: Settings
  onSave: (settings: Settings) => void
  settingsError: string
  onBack: () => void
}

const KIND_LABELS: Record<ExerciseKind, string> = {
  order: 'Remettre les mots dans l’ordre',
  translate: 'Choisir la traduction',
  write: 'Écrire en luxembourgeois',
  reading: 'Comprendre un texte',
}

export function SettingsView({ settings, onSave, settingsError, onBack }: Props) {
  const [draftKinds, setDraftKinds] = useState(settings.kinds)
  const [draftGenderHelp, setDraftGenderHelp] = useState(settings.genderHelp)

  return (
    <div className="page">
      <button type="button" className="back-link" onClick={onBack}>
        ← Accueil
      </button>
      <section className="settings" aria-labelledby="settings-title">
        <h1 id="settings-title">Paramètres des exercices</h1>
        <fieldset className="settings__options">
          <legend>Types d’exercices</legend>
          <p>Choisis les types d’exercices pour les séances des chapitres. Au moins un type doit rester actif.</p>
          {EXERCISE_KINDS.map((kind) => {
            const checked = draftKinds.includes(kind)
            return (
              <label key={kind} className="settings__option">
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={checked && draftKinds.length === 1}
                  onChange={() => setDraftKinds(
                    checked ? draftKinds.filter((item) => item !== kind) : [...draftKinds, kind],
                  )}
                />
                {KIND_LABELS[kind]}
              </label>
            )
          })}
        </fieldset>
        <fieldset className="settings__options">
          <legend>Grammatik</legend>
          <label className="settings__option">
            <input
              type="checkbox"
              checked={draftGenderHelp}
              onChange={(event) => setDraftGenderHelp(event.target.checked)}
            />
            Aide sur le genre des noms (couleurs et infobulle)
          </label>
        </fieldset>
        <p className="settings__hint">Tes choix sont enregistrés uniquement sur cet appareil.</p>
        {settingsError && <p className="settings__error" role="alert">{settingsError}</p>}
        <div className="settings__actions">
          <button type="button" className="btn btn--secondary" onClick={onBack}>Annuler</button>
          <button type="button" className="btn btn--primary" onClick={() => onSave({ kinds: draftKinds, genderHelp: draftGenderHelp })}>OK</button>
        </div>
      </section>
    </div>
  )
}
