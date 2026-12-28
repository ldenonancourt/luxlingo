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
export const SOUND_KEY = 'luxlingo.sound'
export const STREAK_EMOJIS_KEY = 'luxlingo.streakEmojis'

function readFlag(storage: Pick<Storage, 'getItem'>, key: string): boolean {
  const saved = storage.getItem(key)
  if (saved === null) return true
  const value: unknown = JSON.parse(saved)
  if (typeof value !== 'boolean') throw new Error(`Invalid setting ${key}`)
  return value
}

/** Whether grammar exercises colour nouns by gender (enabled by default). */
export const readGenderHelp = (storage: Pick<Storage, 'getItem'>) => readFlag(storage, GENDER_HELP_KEY)

export function saveGenderHelp(storage: Pick<Storage, 'setItem'>, enabled: boolean): void {
  storage.setItem(GENDER_HELP_KEY, JSON.stringify(enabled))
}

/** Whether a sound is played after each answer (enabled by default). */
export const readSoundEnabled = (storage: Pick<Storage, 'getItem'>) => readFlag(storage, SOUND_KEY)

export function saveSoundEnabled(storage: Pick<Storage, 'setItem'>, enabled: boolean): void {
  storage.setItem(SOUND_KEY, JSON.stringify(enabled))
}

/** Whether emojis are thrown across the screen for a streak of right answers (enabled by default). */
export const readStreakEmojis = (storage: Pick<Storage, 'getItem'>) => readFlag(storage, STREAK_EMOJIS_KEY)

export function saveStreakEmojis(storage: Pick<Storage, 'setItem'>, enabled: boolean): void {
  storage.setItem(STREAK_EMOJIS_KEY, JSON.stringify(enabled))
}
