import { useEffect, useRef, useState } from 'react'
import { ChevronDown, PlayCircle } from 'lucide-react'
import { guidedDemoStories } from '../../data/guidedDemoSteps'

export function GuidedDemoMenu() {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  function start(id: 1 | 2 | 3) {
    window.dispatchEvent(new CustomEvent('lk:start-guided-demo', { detail: { story: id } }))
    setOpen(false)
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 rounded-control border border-line bg-surface px-3 py-2 text-sm font-medium text-ink hover:border-forest-2"
      >
        <PlayCircle size={15} className="text-forest-2" />
        <span className="hidden sm:inline">Guided demo</span>
        <ChevronDown size={14} className="text-muted" />
      </button>
      {open && (
        <div className="absolute right-0 z-40 mt-2 w-72 rounded-card border border-line bg-surface p-1.5 shadow-soft">
          {guidedDemoStories.map((story) => (
            <button
              key={story.id}
              onClick={() => start(story.id)}
              className="flex w-full flex-col items-start gap-0.5 rounded-control px-3 py-2 text-left hover:bg-paper"
            >
              <span className="font-mono text-[11px] text-muted">Story 0{story.id}</span>
              <span className="text-sm font-medium text-ink">{story.title}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
