import { useEffect, useState } from 'react'

/** Reveals `text` a few characters at a time, for a short "thinking" typing effect. */
export function useTypewriter(text: string, speed = 10): { displayed: string; done: boolean } {
  const [count, setCount] = useState(0)

  useEffect(() => {
    setCount(0)
    if (!text) return
    const id = window.setInterval(() => {
      setCount((c) => {
        if (c >= text.length) {
          window.clearInterval(id)
          return c
        }
        return Math.min(text.length, c + 3)
      })
    }, speed)
    return () => window.clearInterval(id)
  }, [text, speed])

  return { displayed: text.slice(0, count), done: count >= text.length }
}
