type FeedbackSound = 'correct' | 'wrong'

// Files in public/, resolved against Vite's base ('./') so they also load on GitHub Pages
const FILES: Record<FeedbackSound, string> = {
  correct: 'luxlingo-correct.mp3',
  wrong: 'luxlingo-wrong.mp3',
}

const players = new Map<FeedbackSound, HTMLAudioElement>()

function player(sound: FeedbackSound): HTMLAudioElement {
  let audio = players.get(sound)
  if (!audio) {
    audio = new Audio(`${import.meta.env.BASE_URL}${FILES[sound]}`)
    audio.preload = 'auto'
    players.set(sound, audio)
  }
  return audio
}

/** Loads both sounds ahead of time so the first answer isn't played late. */
export function preloadFeedbackSounds(): void {
  player('correct')
  player('wrong')
}

/** Plays the sound for a right or wrong answer, cutting the other one if it is still playing. */
export function playFeedbackSound(correct: boolean): void {
  const sound: FeedbackSound = correct ? 'correct' : 'wrong'
  for (const [name, audio] of players) {
    if (name !== sound) audio.pause()
  }
  const audio = player(sound)
  audio.currentTime = 0
  // The browser may refuse to play (autoplay policy, unsupported file): the sound is optional, so just log it
  audio.play().catch((error: unknown) => console.warn('Son de réponse non joué', error))
}
