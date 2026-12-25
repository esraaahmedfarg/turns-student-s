import { useState } from 'react'
import { type Note, makeCards, uid, SAMPLE } from '../lib/engine'

type Props = { notes: Note[]; setNotes: (n: Note[]) => void }

export default function Notes({ notes, setNotes }: Props) {
  const [title, setTitle] = useState('')
  const [text, setText] = useState('')
  const [editing, setEditing] = useState<string | null>(null)
  const preview = makeCards({ id: 'p', title, text }).length

  const save = () => {
    if (!text.trim()) return
    const t = title.trim() || 'Untitled notes'
    if (editing) setNotes(notes.map((n) => (n.id === editing ? { ...n, title: t, text } : n)))
    else setNotes([{ id: uid(), title: t, text }, ...notes])
    setTitle('')
    setText('')
    setEditing(null)
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
      <section aria-labelledby="add">
        <h2 id="add" className="font-display text-2xl font-bold">{editing ? 'Edit notes' : 'Paste your notes'}</h2>
        <p className="mt-1 max-w-prose text-ink/75">
          One idea per line works best. Lines like <span className="rounded bg-mark/70 px-1">Term: definition</span> become “what’s the term?” questions; plain sentences get a key word blanked out.
        </p>
        <label className="mt-5 block font-display text-sm font-semibold" htmlFor="t">Title</label>
        <input id="t" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Chapter 4, the French Revolution" className="mt-1 w-full rounded-lg border-2 border-ink/20 bg-white px-3 py-2.5 focus:border-ink" />
        <label className="mt-4 block font-display text-sm font-semibold" htmlFor="b">Notes</label>
        <textarea id="b" rows={10} value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste or type what you studied…" className="mt-1 w-full rounded-lg border-2 border-ink/20 bg-white px-3 py-2.5 focus:border-ink" />
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button onClick={save} disabled={!preview} className="min-h-[44px] rounded-lg bg-ink px-5 font-display font-bold text-chalk transition hover:-translate-y-0.5 disabled:opacity-40 disabled:hover:translate-y-0">
            {editing ? 'Save changes' : 'Add notes'}
          </button>
          {editing && (
            <button onClick={() => { setEditing(null); setTitle(''); setText('') }} className="min-h-[44px] px-3 font-display font-semibold underline">Cancel</button>
          )}
          <span className="text-sm text-ink/70" aria-live="polite">{text.trim() ? `${preview} question${preview === 1 ? '' : 's'} found` : 'Questions appear as you type'}</span>
        </div>
      </section>

      <section aria-labelledby="lib">
        <h2 id="lib" className="font-display text-2xl font-bold">Your notes</h2>
        {notes.length === 0 ? (
          <div className="mt-3 rounded-xl border-2 border-dashed border-ink/25 p-5">
            <p>Nothing here yet. Add notes on the left, or look around with some sample biology notes.</p>
            <button onClick={() => setNotes([SAMPLE])} className="mt-3 min-h-[44px] rounded-lg bg-mark px-4 font-display font-bold">Load sample notes</button>
          </div>
        ) : (
          <ul className="mt-3 space-y-3">
            {notes.map((n) => (
              <li key={n.id} className="rounded-xl bg-white p-4 shadow-sm">
                <p className="font-display font-bold">{n.title}</p>
                <p className="text-sm text-ink/70">{makeCards(n).length} questions</p>
                <div className="mt-2 flex gap-1">
                  <button onClick={() => { setEditing(n.id); setTitle(n.title); setText(n.text) }} className="min-h-[44px] rounded px-3 font-display text-sm font-semibold underline">Edit</button>
                  <button onClick={() => { if (confirm(`Delete “${n.title}”?`)) setNotes(notes.filter((x) => x.id !== n.id)) }} className="min-h-[44px] rounded px-3 font-display text-sm font-semibold text-miss underline">Delete</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}