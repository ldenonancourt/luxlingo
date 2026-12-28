export type ColorTheme = 'light' | 'dark'

/** Also read by the inline script in index.html, which applies the theme before the first paint. */
export const THEME_KEY = 'luxlingo.theme'

export function readTheme(storage: Pick<Storage, 'getItem'>): ColorTheme {
  return storage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light'
}

export function saveTheme(storage: Pick<Storage, 'setItem'>, theme: ColorTheme): void {
  storage.setItem(THEME_KEY, theme)
}
