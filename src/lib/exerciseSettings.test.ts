import { describe, expect, it, vi } from 'vitest'
import { EXERCISE_KINDS } from './exercises'
import {
  EXERCISE_SETTINGS_KEY,
  GENDER_HELP_KEY,
  readExerciseKinds,
  readGenderHelp,
  readSoundEnabled,
  readStreakEmojis,
  saveExerciseKinds,
  saveGenderHelp,
  saveSoundEnabled,
  saveStreakEmojis,
  SOUND_KEY,
  STREAK_EMOJIS_KEY,
} from './exerciseSettings'

const FLAGS = [
  { name: 'gender help', key: GENDER_HELP_KEY, read: readGenderHelp, save: saveGenderHelp },
  { name: 'sound', key: SOUND_KEY, read: readSoundEnabled, save: saveSoundEnabled },
  { name: 'streak emojis', key: STREAK_EMOJIS_KEY, read: readStreakEmojis, save: saveStreakEmojis },
]

describe('exercise settings', () => {
  it('defaults to all types and persists selections in local storage', () => {
    let value: string | null = null
    const storage = {
      getItem: vi.fn(() => value),
      setItem: vi.fn((_key: string, next: string) => { value = next }),
    }
    expect(readExerciseKinds(storage)).toEqual(EXERCISE_KINDS)
    saveExerciseKinds(storage, ['reading'])
    expect(storage.setItem).toHaveBeenCalledWith(EXERCISE_SETTINGS_KEY, '["reading"]')
    expect(readExerciseKinds(storage)).toEqual(['reading'])
  })

  it.each(['[]', '["unknown"]', '{}', 'invalid'])('rejects invalid stored settings: %s', (value) => {
    const storage = { getItem: () => value }
    expect(() => readExerciseKinds(storage)).toThrow()
  })

  it.each(FLAGS)('enables the $name by default and persists turning it off', ({ key, read, save }) => {
    let value: string | null = null
    const storage = {
      getItem: () => value,
      setItem: vi.fn((_key: string, next: string) => { value = next }),
    }
    expect(read(storage)).toBe(true)
    save(storage, false)
    expect(storage.setItem).toHaveBeenCalledWith(key, 'false')
    expect(read(storage)).toBe(false)
  })

  it.each(FLAGS.flatMap((flag) => ['"yes"', '1', 'invalid'].map((value) => ({ ...flag, value }))))(
    'rejects an invalid stored $name setting: $value',
    ({ read, value }) => {
      expect(() => read({ getItem: () => value })).toThrow()
    },
  )
})
