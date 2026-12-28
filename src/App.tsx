import { useEffect, useState } from 'react'
import { ChapterView } from './components/ChapterView'
import { GrammarLessonView } from './components/GrammarLessonView'
import { GrammarQuizView } from './components/GrammarQuizView'
import { GrammarView } from './components/GrammarView'
import { HomeView } from './components/HomeView'
import { ResultsView } from './components/ResultsView'
import { type Settings, SettingsView } from './components/SettingsView'
import { type ExerciseResult, SessionView } from './components/SessionView'
import { VerbDrillView } from './components/VerbDrillView'
import { VerbsView } from './components/VerbsView'
import { getChapter, getGrammarSection, grammarSections, levels, verbs } from './data'
import type { GrammarQuestion, Theme } from './data/types'
import { buildSession, EXERCISE_KINDS, type Exercise, reshuffle } from './lib/exercises'
import {
  readExerciseKinds,
  readGenderHelp,
  readSoundEnabled,
  readStreakEmojis,
  saveExerciseKinds,
  saveGenderHelp,
  saveSoundEnabled,
  saveStreakEmojis,
} from './lib/exerciseSettings'
import { buildGrammarQuiz } from './lib/grammarQuiz'
import { preloadFeedbackSounds } from './lib/sounds'
import { type ColorTheme, readTheme, saveTheme } from './lib/theme'
import type { DrillMode } from './lib/verbDrill'

interface Origin {
  chapterKey: string
  themes: Theme[]
  title: string
}

type Screen =
  | { name: 'home' }
  | { name: 'settings' }
  | { name: 'verbs' }
  | { name: 'drill'; mode: DrillMode }
  | { name: 'chapter'; chapterKey: string }
  | { name: 'grammar'; sectionId: string }
  | { name: 'grammarLesson'; sectionId: string }
  | { name: 'grammarQuiz'; sectionId: string; questions: GrammarQuestion[]; run: number }
  | { name: 'session'; origin: Origin; title: string; exercises: Exercise[]; run: number }
  | { name: 'results'; origin: Origin; title: string; results: ExerciseResult[] }

let runCounter = 0

export default function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'home' })
  const [settings, setSettings] = useState(() => {
    let error = ''
    const read = <T,>(reader: () => T, fallback: T): T => {
      try {
        return reader()
      } catch (cause) {
        console.error('Impossible de lire les paramètres des exercices', cause)
        error = 'Impossible de lire les paramètres enregistrés sur cet appareil.'
        return fallback
      }
    }
    const kinds = read(() => readExerciseKinds(window.localStorage), [...EXERCISE_KINDS])
    const genderHelp = read(() => readGenderHelp(window.localStorage), true)
    const sound = read(() => readSoundEnabled(window.localStorage), true)
    const streakEmojis = read(() => readStreakEmojis(window.localStorage), true)
    return { kinds, genderHelp, sound, streakEmojis, error }
  })
  const [sessionError, setSessionError] = useState('')
  const [theme, setTheme] = useState<ColorTheme>(() => {
    try {
      return readTheme(window.localStorage)
    } catch {
      return 'light'
    }
  })

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    if (settings.sound) preloadFeedbackSounds()
  }, [settings.sound])

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    try {
      saveTheme(window.localStorage, next)
    } catch (error) {
      console.error('Impossible d’enregistrer le thème', error)
    }
  }

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [screen])

  const openChapter = (chapterKey: string) => {
    setSessionError('')
    setScreen({ name: 'chapter', chapterKey })
  }
  const updateSettings = ({ kinds, genderHelp, sound, streakEmojis }: Settings) => {
    try {
      saveExerciseKinds(window.localStorage, kinds)
      saveGenderHelp(window.localStorage, genderHelp)
      saveSoundEnabled(window.localStorage, sound)
      saveStreakEmojis(window.localStorage, streakEmojis)
      setSettings({ kinds, genderHelp, sound, streakEmojis, error: '' })
      setScreen({ name: 'home' })
    } catch (error) {
      console.error('Impossible d’enregistrer les paramètres des exercices', error)
      setSettings((current) => ({ ...current, error: 'Impossible d’enregistrer les paramètres sur cet appareil.' }))
    }
  }
  const home = (
    <HomeView
      levels={levels}
      onOpen={openChapter}
      onOpenVerbs={() => setScreen({ name: 'verbs' })}
      onStartDrill={(mode) => setScreen({ name: 'drill', mode })}
      onOpenSettings={() => setScreen({ name: 'settings' })}
      theme={theme}
      onToggleTheme={toggleTheme}
      grammarSections={grammarSections}
      onOpenGrammar={(sectionId) => setScreen({ name: 'grammar', sectionId })}
    />
  )

  const startGrammarQuiz = (sectionId: string) => {
    const section = getGrammarSection(sectionId)
    if (!section) return
    setScreen({ name: 'grammarQuiz', sectionId, questions: buildGrammarQuiz(section.questions), run: ++runCounter })
  }

  const startSession = (origin: Origin) => {
    const context = getChapter(origin.chapterKey)?.themes ?? origin.themes
    const exercises = buildSession(origin.themes, context, undefined, undefined, settings.kinds)
    if (exercises.length === 0) {
      setSessionError('Aucun exercice disponible pour cette sélection. Choisis un autre thème ou modifie les paramètres à l’accueil.')
      return
    }
    setSessionError('')
    setScreen({ name: 'session', origin, title: origin.title, exercises, run: ++runCounter })
  }

  switch (screen.name) {
    case 'home':
      return home

    case 'settings':
      return (
        <SettingsView
          settings={settings}
          onSave={updateSettings}
          settingsError={settings.error}
          onBack={() => setScreen({ name: 'home' })}
        />
      )

    case 'verbs':
      return <VerbsView verbs={verbs} onBack={() => setScreen({ name: 'home' })} />

    case 'drill':
      return (
        <VerbDrillView
          key={screen.mode}
          verbs={verbs}
          mode={screen.mode}
          soundEnabled={settings.sound}
          streakEmojis={settings.streakEmojis}
          onBack={() => setScreen({ name: 'home' })}
        />
      )

    case 'grammar': {
      const section = getGrammarSection(screen.sectionId)
      if (!section) return home
      return (
        <GrammarView
          section={section}
          onBack={() => setScreen({ name: 'home' })}
          onOpenLesson={() => setScreen({ name: 'grammarLesson', sectionId: section.id })}
          onStartQuiz={() => startGrammarQuiz(section.id)}
        />
      )
    }

    case 'grammarLesson': {
      const section = getGrammarSection(screen.sectionId)
      if (!section) return home
      return (
        <GrammarLessonView
          section={section}
          onBack={() => setScreen({ name: 'grammar', sectionId: section.id })}
          onStartQuiz={() => startGrammarQuiz(section.id)}
        />
      )
    }

    case 'grammarQuiz': {
      const section = getGrammarSection(screen.sectionId)
      if (!section) return home
      return (
        <GrammarQuizView
          key={screen.run}
          section={section}
          questions={screen.questions}
          showGenders={settings.genderHelp}
          soundEnabled={settings.sound}
          streakEmojis={settings.streakEmojis}
          onQuit={() => setScreen({ name: 'grammar', sectionId: section.id })}
          onRestart={() => startGrammarQuiz(section.id)}
          onOpenLesson={() => setScreen({ name: 'grammarLesson', sectionId: section.id })}
        />
      )
    }

    case 'chapter': {
      const chapter = getChapter(screen.chapterKey)
      if (!chapter) return home
      return (
        <ChapterView
          chapter={chapter}
          sessionError={sessionError}
          onBack={() => setScreen({ name: 'home' })}
          onStart={(themes) =>
            startSession({
              chapterKey: chapter.key,
              themes,
              title: themes.length === 1 ? themes[0].title : `${chapter.level} · Kapitel ${chapter.id} – ${chapter.title}`,
            })
          }
        />
      )
    }

    case 'session':
      return (
        <SessionView
          key={screen.run}
          title={screen.title}
          exercises={screen.exercises}
          soundEnabled={settings.sound}
          streakEmojis={settings.streakEmojis}
          onQuit={() => openChapter(screen.origin.chapterKey)}
          onFinish={(results) => setScreen({ name: 'results', origin: screen.origin, title: screen.title, results })}
        />
      )

    case 'results':
      return (
        <ResultsView
          title={screen.title}
          results={screen.results}
          onRetryMistakes={() =>
            setScreen({
              name: 'session',
              origin: screen.origin,
              title: `${screen.origin.title} · Révision des erreurs`,
              exercises: screen.results.filter((r) => !r.correct).map((r) => reshuffle(r.exercise)),
              run: ++runCounter,
            })
          }
          onNewSession={() => startSession(screen.origin)}
          onBack={() => openChapter(screen.origin.chapterKey)}
        />
      )
  }
}
