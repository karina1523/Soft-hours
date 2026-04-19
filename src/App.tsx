import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import {
  BookOpen,
  CalendarDays,
  Check,
  LayoutGrid,
  ListTodo,
  Plus,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { useOrganizerData } from './hooks/useOrganizerData'
import { addDays, formatHumanDate, parseDateKey, toDateKey } from './lib/dateUtils'
import type { PlanningHorizon } from './lib/storage'

type MainTab = 'day' | 'planning'

const planningCards: {
  key: PlanningHorizon
  title: string
  subtitle: string
  accent: string
}[] = [
  {
    key: 'day',
    title: 'Next 24 hours',
    subtitle: 'Snack-sized wins & sprint energy',
    accent: 'from-rose-400/20 to-fuchsia-500/10',
  },
  {
    key: 'month',
    title: '30-day groove',
    subtitle: 'Rhythm, routines & tiny plot twists',
    accent: 'from-violet-400/20 to-indigo-500/10',
  },
  {
    key: 'quarter',
    title: '90-day arc',
    subtitle: 'Seasons of focus, not stress',
    accent: 'from-cyan-400/15 to-teal-500/10',
  },
  {
    key: 'year',
    title: 'The glow-up era',
    subtitle: 'Big plot, soft heart, pinch-me moments',
    accent: 'from-amber-400/15 to-orange-500/10',
  },
]

const WELCOME_SESSION_KEY = 'soft-hours-welcome'
const MUSIC_PREF_KEY = 'soft-hours-music'

const MOTIVATION_TRACK_SRC = '/motivation.mp3'

function readWelcomeDismissed(): boolean {
  try {
    return sessionStorage.getItem(WELCOME_SESSION_KEY) === '1'
  } catch {
    return false
  }
}

function WelcomeIntro({ onContinue }: { onContinue: () => void }) {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/90 p-6 backdrop-blur-xl"
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-greeting"
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-1/4 h-64 w-64 -translate-x-1/2 rounded-full bg-violet-500/15 blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 h-48 w-48 rounded-full bg-fuchsia-500/10 blur-3xl" />
      </div>

      <div className="relative w-full max-w-xl rounded-3xl border border-white/10 bg-white/[0.06] p-8 shadow-2xl shadow-black/40 backdrop-blur-md sm:p-12">
        <div className="welcome-line space-y-5 text-left text-[15px] leading-relaxed text-slate-300 sm:text-base">
          <h2
            id="welcome-greeting"
            className="welcome-line text-xl font-semibold tracking-tight text-white sm:text-2xl"
          >
            Welcome back, Karina.{' '}
            <span className="text-violet-200">Your Majesty awaits.</span>
          </h2>

          <div className="welcome-line welcome-line-delay-1 space-y-1">
            <p className="font-medium text-white">You want more.</p>
            <p className="text-slate-200">More money.</p>
            <p className="text-slate-200">More freedom.</p>
            <p className="text-slate-200">More life.</p>
          </div>

          <p className="welcome-line welcome-line-delay-2 font-medium text-white">
            And guess what?
          </p>
          <p className="welcome-line welcome-line-delay-2 -mt-3 text-slate-300">
            It&apos;s all built in moments like this.
          </p>

          <div className="welcome-line welcome-line-delay-3 space-y-1">
            <p className="text-lg font-semibold text-fuchsia-200/95">Right now.</p>
            <p className="text-lg font-semibold text-fuchsia-200/95">Right here.</p>
          </div>

          <div className="welcome-line welcome-line-delay-4 space-y-2 border-l-2 border-violet-500/50 pl-4">
            <p className="font-medium text-slate-100">Discipline over mood.</p>
            <p className="font-medium text-slate-100">Action over excuses.</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onContinue}
          className="welcome-line welcome-line-delay-4 mt-10 w-full rounded-2xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-6 py-4 text-base font-semibold text-white shadow-lg shadow-violet-500/30 transition hover:brightness-110 active:scale-[0.99]"
        >
          Start
        </button>
      </div>
    </div>
  )
}

function readMusicPref(): boolean {
  try {
    return localStorage.getItem(MUSIC_PREF_KEY) !== '0'
  } catch {
    return true
  }
}

function MusicToggleButton({
  enabled,
  onToggle,
}: {
  enabled: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="flex items-center gap-2 rounded-full border border-white/15 bg-slate-950/80 px-4 py-2.5 text-sm font-medium text-slate-200 shadow-lg shadow-black/30 backdrop-blur-md transition hover:border-violet-400/40 hover:bg-white/10"
      aria-pressed={enabled}
      aria-label={enabled ? 'Turn music off' : 'Turn music on'}
    >
      {enabled ? (
        <Volume2 className="h-5 w-5 text-violet-300" aria-hidden />
      ) : (
        <VolumeX className="h-5 w-5 text-slate-500" aria-hidden />
      )}
      <span>{enabled ? 'On' : 'Off'}</span>
    </button>
  )
}

export function App() {
  const {
    state,
    selectedDate,
    setSelectedDate,
    tasks,
    addTask,
    toggleTask,
    deleteTask,
    diaryText,
    setDiaryText,
    setPlanningField,
  } = useOrganizerData()

  const audioRef = useRef<HTMLAudioElement>(null)
  const musicEnabledRef = useRef(true)

  const [showWelcome, setShowWelcome] = useState(
    () => !readWelcomeDismissed(),
  )

  const [musicEnabled, setMusicEnabled] = useState(() => readMusicPref())
  musicEnabledRef.current = musicEnabled

  useEffect(() => {
    try {
      localStorage.setItem(MUSIC_PREF_KEY, musicEnabled ? '1' : '0')
    } catch {
      /* ignore */
    }
  }, [musicEnabled])

  const tryPlayMusic = useCallback(() => {
    const el = audioRef.current
    if (!el || !musicEnabledRef.current) return
    el.volume = 0.35
    void el.play().catch(() => {})
  }, [])

  useEffect(() => {
    const el = audioRef.current
    if (!el) return
    if (musicEnabled) {
      void el.play().catch(() => {})
    } else {
      el.pause()
    }
  }, [musicEnabled])

  useEffect(() => {
    if (!showWelcome || !musicEnabled) return
    tryPlayMusic()
  }, [showWelcome, musicEnabled, tryPlayMusic])

  const dismissWelcome = useCallback(() => {
    try {
      sessionStorage.setItem(WELCOME_SESSION_KEY, '1')
    } catch {
      /* ignore */
    }
    setShowWelcome(false)
    requestAnimationFrame(() => tryPlayMusic())
  }, [tryPlayMusic])

  const toggleMusic = useCallback(() => {
    setMusicEnabled((v) => !v)
  }, [])

  const [mainTab, setMainTab] = useState<MainTab>('day')
  const [newTitle, setNewTitle] = useState('')
  const [newTime, setNewTime] = useState('09:00')

  const selectedAsDate = useMemo(
    () => parseDateKey(selectedDate),
    [selectedDate],
  )

  const humanSelected = useMemo(
    () => formatHumanDate(selectedDate),
    [selectedDate],
  )

  const handleAddTask = (e: FormEvent) => {
    e.preventDefault()
    const t = newTitle.trim()
    if (!t) return
    addTask(t, newTime)
    setNewTitle('')
  }

  const sortedTasks = useMemo(() => {
    return [...tasks].sort((a, b) => {
      if (a.time !== b.time) return a.time.localeCompare(b.time)
      return a.text.localeCompare(b.text)
    })
  }, [tasks])

  return (
    <div className="min-h-dvh bg-gradient-to-br from-slate-950 via-[#14101f] to-slate-950 text-slate-100">
      <audio
        ref={audioRef}
        src={MOTIVATION_TRACK_SRC}
        loop
        preload="auto"
        className="hidden"
        onLoadedData={() => {
          if (musicEnabledRef.current) tryPlayMusic()
        }}
      />

      <div className="fixed bottom-5 right-5 z-[110] sm:bottom-6 sm:right-6">
        <MusicToggleButton enabled={musicEnabled} onToggle={toggleMusic} />
      </div>

      {showWelcome && <WelcomeIntro onContinue={dismissWelcome} />}

      <div
        className="pointer-events-none fixed inset-0 overflow-hidden"
        aria-hidden={showWelcome}
      >
        <div className="absolute -left-32 top-20 h-72 w-72 rounded-full bg-violet-600/15 blur-3xl" />
        <div className="absolute -right-20 bottom-0 h-96 w-96 rounded-full bg-fuchsia-600/10 blur-3xl" />
      </div>

      <div
        className={`relative mx-auto flex min-h-dvh max-w-3xl flex-col px-4 pb-10 pt-8 sm:px-6 ${
          showWelcome ? 'invisible' : ''
        }`}
        inert={showWelcome ? true : undefined}
        aria-hidden={showWelcome}
      >
        <header className="mb-8 flex flex-col gap-6 sm:mb-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-1 flex items-center gap-2 text-sm font-medium text-violet-300/90">
                <Sparkles className="h-4 w-4" aria-hidden />
                Aesthetic productivity, zero chaos
              </p>
              <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                Soft Hours
              </h1>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-400">
                Tasks with timestamps, a whisper of a journal, and long-game
                dreams — all tucked in this tab. No cloud drama, just you and
                your browser.
              </p>
            </div>

            <nav
              className="flex shrink-0 rounded-2xl border border-white/10 bg-white/5 p-1 shadow-lg shadow-black/20 backdrop-blur-md"
              aria-label="Main sections"
            >
              <button
                type="button"
                onClick={() => setMainTab('day')}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-300 sm:flex-initial ${
                  mainTab === 'day'
                    ? 'bg-white/10 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <ListTodo className="h-4 w-4" />
                Daily flow
              </button>
              <button
                type="button"
                onClick={() => setMainTab('planning')}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-300 sm:flex-initial ${
                  mainTab === 'planning'
                    ? 'bg-white/10 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <LayoutGrid className="h-4 w-4" />
                Horizons
              </button>
            </nav>
          </div>
        </header>

        {mainTab === 'day' && (
          <>
            <section
              className="mb-6 rounded-2xl border border-white/10 bg-white/[0.04] p-4 shadow-xl shadow-black/25 backdrop-blur-md sm:p-5"
              aria-label="Pick a date"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
                    Time jump
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedDate(toDateKey(addDays(new Date(), -1)))
                      }
                      className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-200 transition hover:border-violet-400/40 hover:bg-violet-500/10"
                    >
                      Yesterday
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedDate(toDateKey(new Date()))}
                      className="rounded-xl border border-violet-400/40 bg-violet-500/15 px-3 py-2 text-sm font-medium text-violet-100 transition hover:bg-violet-500/25"
                    >
                      Today
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedDate(toDateKey(addDays(new Date(), 1)))
                      }
                      className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-200 transition hover:border-violet-400/40 hover:bg-violet-500/10"
                    >
                      Tomorrow
                    </button>
                  </div>
                </div>

                <label className="flex min-w-0 items-center gap-2 rounded-xl border border-white/10 bg-slate-950/40 px-3 py-2">
                  <CalendarDays
                    className="h-4 w-4 shrink-0 text-violet-300/80"
                    aria-hidden
                  />
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => {
                      const v = e.target.value
                      if (v) setSelectedDate(v)
                    }}
                    className="min-w-0 flex-1 cursor-pointer bg-transparent text-sm text-slate-100 outline-none"
                  />
                </label>
              </div>
              <p className="mt-3 text-sm capitalize text-slate-400">
                {humanSelected}
              </p>
            </section>

            <section
              className="mb-6 rounded-2xl border border-white/10 bg-white/[0.04] p-4 shadow-xl shadow-black/25 backdrop-blur-md sm:p-6"
              aria-labelledby="tasks-heading"
            >
              <div className="mb-4 flex items-center gap-2">
                <ListTodo className="h-5 w-5 text-violet-300" aria-hidden />
                <h2 id="tasks-heading" className="text-lg font-semibold text-white">
                  Today&apos;s tiny triumphs
                </h2>
              </div>

              <form
                onSubmit={handleAddTask}
                className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end"
              >
                <div className="min-w-0 flex-1">
                  <label htmlFor="task-text" className="sr-only">
                    New task
                  </label>
                  <input
                    id="task-text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="What deserves your sparkle?"
                    className="w-full rounded-xl border border-white/10 bg-slate-950/50 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-violet-400/50 focus:ring-2 focus:ring-violet-500/20 focus:outline-none"
                  />
                </div>
                <div className="flex gap-2 sm:w-auto">
                  <label className="flex shrink-0 flex-col gap-1 text-xs text-slate-500">
                    <span>When</span>
                    <input
                      type="time"
                      value={newTime}
                      onChange={(e) => setNewTime(e.target.value)}
                      className="rounded-xl border border-white/10 bg-slate-950/50 px-3 py-2.5 text-sm text-slate-100 focus:border-violet-400/50 focus:ring-2 focus:ring-violet-500/20 focus:outline-none"
                    />
                  </label>
                  <button
                    type="submit"
                    className="flex items-center justify-center gap-2 self-end rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-5 py-3 text-sm font-medium text-white shadow-lg shadow-violet-500/25 transition hover:brightness-110 active:scale-[0.98]"
                  >
                    <Plus className="h-4 w-4" />
                    Add to list
                  </button>
                </div>
              </form>

              <ul className="space-y-2">
                {sortedTasks.length === 0 && (
                  <li className="rounded-xl border border-dashed border-white/10 bg-slate-950/30 px-4 py-8 text-center text-sm text-slate-500">
                    Blissfully blank — drop your first sparkle above.
                  </li>
                )}
                {sortedTasks.map((task) => (
                  <li
                    key={task.id}
                    className={`task-enter flex items-stretch gap-2 rounded-2xl border border-white/10 bg-slate-950/40 p-3 transition hover:border-white/15 ${
                      task.done ? 'opacity-70' : ''
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm font-medium text-slate-100 ${
                          task.done ? 'text-slate-500 line-through' : ''
                        }`}
                      >
                        {task.text}
                      </p>
                      <p className="mt-1 text-xs text-violet-300/80">{task.time}</p>
                    </div>
                    <div className="flex shrink-0 flex-col gap-1 sm:flex-row sm:items-center">
                      <button
                        type="button"
                        onClick={() => toggleTask(task.id)}
                        aria-label={
                          task.done ? 'Mark as not done' : 'Mark as done'
                        }
                        className={`flex h-10 w-10 items-center justify-center rounded-xl border transition ${
                          task.done
                            ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                            : 'border-white/10 bg-white/5 text-slate-400 hover:border-emerald-400/40 hover:text-emerald-300'
                        }`}
                      >
                        <Check className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteTask(task.id)}
                        aria-label="Delete task"
                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-400 transition hover:border-rose-400/50 hover:bg-rose-500/15 hover:text-rose-200"
                      >
                        <X className="h-5 w-5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            <section
              className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 shadow-xl shadow-black/25 backdrop-blur-md sm:p-6"
              aria-labelledby="diary-heading"
            >
              <div className="mb-3 flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-fuchsia-300/90" aria-hidden />
                <h2 id="diary-heading" className="text-lg font-semibold text-white">
                  Dear diary 2.0
                </h2>
              </div>
              <p className="mb-3 text-sm text-slate-500">
                Brain dump for{' '}
                {selectedAsDate.toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'short',
                  day: 'numeric',
                })}
              </p>
              <label htmlFor="diary" className="sr-only">
                Diary entry
              </label>
              <textarea
                id="diary"
                value={diaryText}
                onChange={(e) => setDiaryText(e.target.value)}
                rows={8}
                placeholder="Pour thoughts, gratitude, or midnight epiphanies…"
                className="w-full resize-y rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 text-sm leading-relaxed text-slate-100 placeholder:text-slate-600 focus:border-fuchsia-400/40 focus:ring-2 focus:ring-fuchsia-500/20 focus:outline-none"
              />
            </section>
          </>
        )}

        {mainTab === 'planning' && (
          <section aria-labelledby="planning-heading">
            <div className="mb-6">
              <h2
                id="planning-heading"
                className="text-2xl font-semibold tracking-tight text-white"
              >
                Horizon studio
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                Long-game vibes that don&apos;t need a calendar slot — just
                intention, tea, and a little main-character energy.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {planningCards.map((card) => (
                <article
                  key={card.key}
                  className={`flex flex-col rounded-2xl border border-white/10 bg-gradient-to-br ${card.accent} p-5 shadow-xl shadow-black/20 backdrop-blur-md transition hover:border-white/20`}
                >
                  <h3 className="text-lg font-semibold text-white">{card.title}</h3>
                  <p className="mt-1 text-xs text-slate-400">{card.subtitle}</p>
                  <textarea
                    value={state.planning[card.key]}
                    onChange={(e) =>
                      setPlanningField(card.key, e.target.value)
                    }
                    rows={6}
                    className="mt-4 flex-1 resize-y rounded-xl border border-white/10 bg-slate-950/60 px-3 py-3 text-sm text-slate-100 placeholder:text-slate-600 focus:border-violet-400/40 focus:ring-2 focus:ring-violet-500/15 focus:outline-none"
                    placeholder="Dream it, scheme it, make it cute…"
                  />
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
