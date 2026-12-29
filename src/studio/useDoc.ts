import { useCallback, useEffect, useRef, useState } from 'react'
import { Doc, storeDoc } from './model'

/** The design being edited, with undo, redo and saving in the browser. */
export function useDoc(initial: Doc) {
  const [doc, setDoc] = useState(initial)
  const [saved, setSaved] = useState(true)
  const [, refresh] = useState(0)
  const now = useRef(initial)
  const past = useRef<Doc[]>([])
  const future = useRef<Doc[]>([])
  const held = useRef<Doc | null>(null)
  const last = useRef({ key: '', at: 0 })

  const show = useCallback((next: Doc) => {
    now.current = next
    setDoc(next)
  }, [])
  const push = useCallback((before: Doc) => {
    past.current = [...past.current.slice(-79), before]
    future.current = []
    refresh((n) => n + 1)
  }, [])

  /** One undo step. Quick repeats with the same key (typing, a slider) join up. */
  const change = useCallback(
    (fn: (d: Doc) => Doc, key = '') => {
      const before = now.current
      const next = fn(before)
      if (next === before) return
      const t = Date.now()
      const joins = key !== '' && last.current.key === key && t - last.current.at < 900
      last.current = { key, at: t }
      if (!joins) push(before)
      show(next)
    },
    [push, show],
  )
  /** Update without an undo step: live dragging and measured sizes. */
  const quiet = useCallback((fn: (d: Doc) => Doc) => show(fn(now.current)), [show])
  const hold = useCallback(() => {
    held.current = now.current
  }, [])
  const release = useCallback(() => {
    if (held.current && held.current !== now.current) push(held.current)
    held.current = null
    last.current.key = ''
  }, [push])

  const step = useCallback(
    (from: typeof past, to: typeof past) => {
      const target = from.current[from.current.length - 1]
      if (!target) return
      from.current = from.current.slice(0, -1)
      to.current = [...to.current, now.current]
      last.current.key = ''
      show(target)
    },
    [show],
  )
  const undo = useCallback(() => step(past, future), [step])
  const redo = useCallback(() => step(future, past), [step])

  useEffect(() => {
    const timer = setTimeout(() => setSaved(storeDoc(doc)), 400)
    return () => clearTimeout(timer)
  }, [doc])
  useEffect(() => {
    const flush = () => storeDoc(now.current)
    window.addEventListener('pagehide', flush)
    return () => {
      window.removeEventListener('pagehide', flush)
      flush()
    }
  }, [])

  return {
    doc, now, saved, change, quiet, hold, release, undo, redo,
    canUndo: past.current.length > 0,
    canRedo: future.current.length > 0,
  }
}
