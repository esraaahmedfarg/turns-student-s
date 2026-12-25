import { type Card, type Stat, weakness } from '../lib/engine'

export default function Weak({ cards, stats }: { cards: Card[]; stats: Record<string, Stat> }) {
  const tried = cards.filter((c) => (stats[c.id]?.a ?? 0) > 0)
  const rows = tried.filter((c) => stats[c.id].m > 0).sort((a, b) => weakness(stats[b.id]) - weakness(stats[a.id]))
  const attempts = tried.reduce((n, c) => n + stats[c.id].a, 0)
  const misses = tried.reduce((n, c) => n + stats[c.id].m, 0)

  return (
    <div className="max-w-2xl">
      <h2 className="font-display text-3xl font-bold">What you keep missing</h2>
      {attempts === 0 ? (
        <p className="mt-2">Finish a quiz and the questions you get wrong will collect here.</p>
      ) : (
        <>
          <p className="mt-2">{attempts - misses} of {attempts} answers right so far, across {tried.length} questions.</p>
          {rows.length === 0 ? (
            <p className="mt-4 rounded-xl bg-mint p-4">Nothing missed yet.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {rows.map((c) => {
                const s = stats[c.id]
                return (
                  <li key={c.id} className="rounded-xl bg-white p-4 shadow-sm">
                    <p>{c.before}<mark className="rounded bg-mark px-1 font-semibold">{c.answer}</mark>{c.after}</p>
                    <p className="mt-1 text-sm text-ink/75">
                      <span className="font-semibold text-miss">Missed {s.m} of {s.a}</span> · {c.noteTitle}
                    </p>
                  </li>
                )
              })}
            </ul>
          )}
        </>
      )}
    </div>
  )
}