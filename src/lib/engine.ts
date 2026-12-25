import { useEffect, useState } from 'react'

export type Note = { id: string; title: string; text: string }
export type Card = { id: string; noteId: string; noteTitle: string; before: string; after: string; answer: string }
export type Stat = { a: number; m: number; last: string; streak: number }
export type Session = { date: string; ids: string[]; given: Record<string, { text: string; ok: boolean }> }

export function useStored<T>(key: string, init: T) {
  const [v, setV] = useState<T>(() => {
    try {
      const r = localStorage.getItem(key)
      return r ? (JSON.parse(r) as T) : init
    } catch {
      return init
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(v))
    } catch {
      /* storage full or blocked */
    }
  }, [key, v])
  return [v, setV] as const
}

export const today = () => new Date().toISOString().slice(0, 10)
export const uid = () => Math.random().toString(36).slice(2, 10)

function hash(s: string) {
  let h = 5381
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0
  return (h >>> 0).toString(36)
}

const STOP = new Set(['the', 'and', 'that', 'this', 'with', 'from', 'which', 'their', 'there', 'where', 'because', 'about', 'these', 'those', 'while', 'when', 'into', 'than', 'then', 'also', 'such', 'other', 'between', 'during', 'through', 'being', 'have', 'been', 'were', 'will', 'would', 'could', 'should', 'called', 'known', 'used'])

function pickAnswer(sentence: string): { start: number; word: string } | null {
  const num = /\b\d[\d,.]*\d\b|\b\d\b/.exec(sentence)
  if (num) return { start: num.index, word: num[0] }
  const re = /[A-Za-z][A-Za-z'-]*/g
  let m: RegExpExecArray | null
  let cap: { start: number; word: string } | null = null
  let longest: { start: number; word: string } | null = null
  while ((m = re.exec(sentence))) {
    const w = m[0]
    if (STOP.has(w.toLowerCase())) continue
    if (m.index > 0 && /[A-Z]/.test(w[0]) && !cap && w.length > 3) cap = { start: m.index, word: w }
    if (w.length >= 6 && (!longest || w.length > longest.word.length)) longest = { start: m.index, word: w }
  }
  return cap ?? longest
}

export function makeCards(note: Note): Card[] {
  const out: Card[] = []
  const push = (before: string, answer: string, after: string) => {
    out.push({ id: hash(note.id + before + answer + after), noteId: note.id, noteTitle: note.title, before, after, answer })
  }
  for (const raw of note.text.split(/\n+/)) {
    const line = raw.replace(/^[-*•\d.)\s]+/, '').trim()
    if (line.length < 8) continue
    const def = /^([^:–—]{2,50}?)\s*(?::|\s[-–—]\s)\s*(.{8,})$/.exec(line)
    if (def && def[1].split(/\s+/).length <= 5) {
      push('', def[1].trim(), ': ' + def[2].trim())
      continue
    }
    for (const s of line.split(/(?<=[.!?])\s+/)) {
      const sentence = s.trim()
      if (sentence.split(/\s+/).length < 5) continue
      const p = pickAnswer(sentence)
      if (!p) continue
      push(sentence.slice(0, p.start), p.word, sentence.slice(p.start + p.word.length))
    }
  }
  return out
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim()

function dist(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)] as number[])
  for (let j = 0; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return d[a.length][b.length]
}

export function isCorrect(given: string, answer: string) {
  const g = norm(given)
  const a = norm(answer)
  if (!g) return false
  if (g === a) return true
  return a.length > 5 && dist(g, a) <= 1
}

export function weakness(s: Stat | undefined) {
  if (!s || s.a === 0) return 0.5
  return (s.m + 0.5) / (s.a + 1)
}

export function pickDaily(cards: Card[], stats: Record<string, Stat>, n = 8): string[] {
  const t = Date.parse(today())
  const scored = cards.map((c) => {
    const s = stats[c.id]
    const days = s?.last ? (t - Date.parse(s.last)) / 864e5 : 3
    const score = weakness(s) * 3 + Math.min(days, 7) * 0.15 + (s && s.streak >= 3 ? -1 : 0) + Math.random() * 0.6
    return { id: c.id, score }
  })
  return scored.sort((a, b) => b.score - a.score).slice(0, n).map((x) => x.id)
}

export const SAMPLE: Note = {
  id: 'sample',
  title: 'Cell biology (sample)',
  text: `Mitochondria: the organelle where most ATP is produced through cellular respiration.
Ribosome: the structure that builds proteins by reading messenger RNA.
The nucleus stores the cell's DNA and is surrounded by a double membrane called the nuclear envelope.
Photosynthesis takes place in the chloroplasts of plant cells and converts light energy into glucose.
Cell theory says that all living things are made of cells, and that every cell comes from an existing cell.
The Golgi apparatus modifies, sorts and packages proteins for delivery elsewhere in the cell.
Osmosis is the movement of water across a semipermeable membrane toward the higher solute concentration.`,
}