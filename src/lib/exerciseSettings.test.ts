import { describe, expect, it, vi } from 'vitest'
import { EXERCISE_KINDS } from './exercises'
import {
  EXERCISE_SETTINGS_KEY,
  GENDER_HELP_KEY,
  readExerciseKinds,
  readGenderHelp,
  saveExerciseKinds,
  saveGenderHelp,
} from './exerciseSettings'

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

  it('enables the gender help by default and persists turning it off', () => {
    let value: string | null = null
    const storage = {
      getItem: () => value,
      setItem: vi.fn((_key: string, next: string) => { value = next }),
    }
    expect(readGenderHelp(storage)).toBe(true)
    saveGenderHelp(storage, false)
    expect(storage.setItem).toHaveBeenCalledWith(GENDER_HELP_KEY, 'false')
    expect(readGenderHelp(storage)).toBe(false)
  })

  it.each(['"yes"', '1', 'invalid'])('rejects an invalid stored gender help setting: %s', (value) => {
    expect(() => readGenderHelp({ getItem: () => value })).toThrow()
  })
})
