import { useMemo, useState } from 'react'
import { type Note, type Session, type Stat, makeCards, useStored } from './lib/engine'
import Notes from './components/Notes'
import Quiz from './components/Quiz'
import Weak from './components/Weak'

type Tab = 'quiz' | 'weak' | 'notes'
const TABS: { id: Tab; label: string }[] = [
  { id: 'quiz', label: 'Today’s quiz' },
  { id: 'weak', label: 'Weak spots' },
  { id: 'notes', label: 'Notes' },
]

export default function App() {
  const [notes, setNotes] = useStored<Note[]>('retake.notes', [])
  const [stats, setStats] = useStored<Record<string, Stat>>('retake.stats', {})
  const [session, setSession] = useStored<Session | null>('retake.session', null)
  const [tab, setTab] = useState<Tab>('quiz')
  const cards = useMemo(() => notes.flatMap(makeCards), [notes])

  return (
    <div className="mx-auto min-h-screen max-w-5xl px-5 pb-16">
      <header className="flex flex-wrap items-end justify-between gap-4 pt-8">
        <h1 className="font-display text-4xl font-extrabold tracking-tight">
          re<span className="rounded bg-mark px-1.5">take</span>
        </h1>
        <nav aria-label="Sections" className="flex gap-1 rounded-xl bg-ink/10 p-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              aria-current={tab === t.id ? 'page' : undefined}
              className={`min-h-[44px] rounded-lg px-4 font-display text-sm font-bold transition ${tab === t.id ? 'bg-ink text-chalk' : 'hover:bg-white/70'}`}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>
      <main className="mt-10">
        {tab === 'quiz' && <Quiz cards={cards} stats={stats} setStats={setStats} session={session} setSession={setSession} goNotes={() => setTab('notes')} />}
        {tab === 'weak' && <Weak cards={cards} stats={stats} />}
        {tab === 'notes' && <Notes notes={notes} setNotes={setNotes} />}
      </main>
    </div>
  )
}