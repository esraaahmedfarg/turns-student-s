import { useState } from 'react'
import { type Card, type Session, type Stat, isCorrect, pickDaily, today } from '../lib/engine'

type Props = {
  cards: Card[]
  stats: Record<string, Stat>
  setStats: (s: Record<string, Stat>) => void
  session: Session | null
  setSession: (s: Session | null) => void
  goNotes: () => void
}

export default function Quiz({ cards, stats, setStats, session, setSession, goNotes }: Props) {
  const [text, setText] = useState('')
  const [checked, setChecked] = useState<boolean | null>(null)
  const byId = new Map(cards.map((c) => [c.id, c]))

  if (cards.length === 0)
    return (
      <div className="max-w-prose rounded-xl border-2 border-dashed border-ink/25 p-6">
        <h2 className="font-display text-2xl font-bold">No questions yet</h2>
        <p className="mt-2">Add some notes first. Retake turns them into today’s quiz.</p>
        <button onClick={goNotes} className="mt-4 min-h-[44px] rounded-lg bg-ink px-5 font-display font-bold text-chalk">Add notes</button>
      </div>
    )

  const active = session && session.date === today() ? session : null
  const start = () => {
    const ids = pickDaily(cards, stats)
    setSession({ date: today(), ids, given: {} })
  }

  if (!active)
    return (
      <div className="max-w-prose">
        <h2 className="font-display text-3xl font-bold">Today’s quiz</h2>
        <p className="mt-2">Eight questions from your notes, weighted toward the ones you’ve missed before.</p>
        <button onClick={start} className="mt-5 min-h-[48px] rounded-lg bg-ink px-6 font-display text-lg font-bold text-chalk transition hover:-translate-y-0.5">Start quiz</button>
      </div>
    )

  const ids = active.ids.filter((i) => byId.has(i))
  const idx = ids.findIndex((i) => !active.given[i])

  if (idx === -1) {
    const right = ids.filter((i) => active.given[i]?.ok).length
    const missed = ids.filter((i) => !active.given[i]?.ok)
    return (
      <div className="pop max-w-2xl">
        <h2 className="font-display text-3xl font-bold">{right} of {ids.length} right</h2>
        <p className="mt-2">{missed.length ? 'These will come back sooner in future quizzes:' : 'Clean sweep. Come back tomorrow for a fresh set.'}</p>
        <ul className="mt-4 space-y-3">
          {missed.map((i) => {
            const c = byId.get(i)!
            return (
              <li key={i} className="rounded-xl bg-white p-4 shadow-sm">
                <p>{c.before}<mark className="rounded bg-mint px-1 font-semibold">{c.answer}</mark>{c.after}</p>
                <p className="mt-1 text-sm text-miss">You wrote: {active.given[i].text || '(blank)'}</p>
              </li>
            )
          })}
        </ul>
        <button onClick={start} className="mt-5 min-h-[44px] rounded-lg bg-mark px-5 font-display font-bold">Practice another round</button>
      </div>
    )
  }

  const card = byId.get(ids[idx])!
  const submit = () => {
    const ok = isCorrect(text, card.answer)
    const s = stats[card.id] ?? { a: 0, m: 0, last: '', streak: 0 }
    setStats({ ...stats, [card.id]: { a: s.a + 1, m: s.m + (ok ? 0 : 1), last: today(), streak: ok ? s.streak + 1 : 0 } })
    setChecked(ok)
  }
  const next = () => {
    setSession({ ...active, given: { ...active.given, [card.id]: { text, ok: checked === true } } })
    setText('')
    setChecked(null)
  }
  const blank = Math.max(6, Math.min(card.answer.length, 18))

  return (
    <div className="max-w-2xl">
      <div className="flex items-center gap-3" role="progressbar" aria-valuemin={0} aria-valuemax={ids.length} aria-valuenow={idx}>
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-ink/10">
          <div className="h-full bg-ink transition-all" style={{ width: `${(idx / ids.length) * 100}%` }} />
        </div>
        <span className="font-display text-sm font-semibold">{idx + 1} / {ids.length}</span>
      </div>
      <p className="mt-6 font-display text-sm font-semibold text-ink/70">From {card.noteTitle}</p>
      <form onSubmit={(e) => { e.preventDefault(); checked === null ? submit() : next() }} className="pop mt-2">
        <p className="text-2xl leading-snug">
          {card.before}
          <span className="inline-block rounded bg-mark px-1 align-baseline" style={{ minWidth: `${blank * 0.55}em` }}>
            {checked === null ? <span aria-label="blank">{'\u00a0'.repeat(blank)}</span> : <b>{card.answer}</b>}
          </span>
          {card.after}
        </p>
        <label htmlFor="ans" className="mt-6 block font-display text-sm font-semibold">Fill in the blank</label>
        <input id="ans" autoFocus autoComplete="off" readOnly={checked !== null} value={text} onChange={(e) => setText(e.target.value)} className="mt-1 w-full rounded-lg border-2 border-ink/25 bg-white px-3 py-3 text-lg focus:border-ink" />
        {checked !== null && (
          <p role="status" className={`mt-3 font-display font-bold ${checked ? 'text-green-800' : 'text-miss'}`}>
            {checked ? 'Correct.' : `Not quite. The answer is “${card.answer}”.`}
          </p>
        )}
        <button type="submit" className="mt-4 min-h-[48px] rounded-lg bg-ink px-6 font-display font-bold text-chalk">
          {checked === null ? 'Check answer' : idx === ids.length - 1 ? 'See results' : 'Next question'}
        </button>
      </form>
    </div>
  )
}