import { EXERCISE_KINDS, type ExerciseKind } from './exercises'

export const EXERCISE_SETTINGS_KEY = 'luxlingo.exerciseKinds'

export function readExerciseKinds(storage: Pick<Storage, 'getItem'>): ExerciseKind[] {
  const saved = storage.getItem(EXERCISE_SETTINGS_KEY)
  if (saved === null) return [...EXERCISE_KINDS]
  const value: unknown = JSON.parse(saved)
  if (!Array.isArray(value) || value.length === 0 || !value.every((kind) => EXERCISE_KINDS.includes(kind))) {
    throw new Error('Invalid exercise settings')
  }
  return EXERCISE_KINDS.filter((kind) => value.includes(kind))
}

export function saveExerciseKinds(storage: Pick<Storage, 'setItem'>, kinds: readonly ExerciseKind[]): void {
  storage.setItem(EXERCISE_SETTINGS_KEY, JSON.stringify(kinds))
}

export const GENDER_HELP_KEY = 'luxlingo.genderHelp'

/** Whether grammar exercises colour nouns by gender (enabled by default). */
export function readGenderHelp(storage: Pick<Storage, 'getItem'>): boolean {
  const saved = storage.getItem(GENDER_HELP_KEY)
  if (saved === null) return true
  const value: unknown = JSON.parse(saved)
  if (typeof value !== 'boolean') throw new Error('Invalid gender help setting')
  return value
}

export function saveGenderHelp(storage: Pick<Storage, 'setItem'>, enabled: boolean): void {
  storage.setItem(GENDER_HELP_KEY, JSON.stringify(enabled))
}
