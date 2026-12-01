import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { ChevronLeft, ChevronRight, X, PlayCircle } from 'lucide-react'
import { Card } from './ui/Card'
import { getStoryById, type GuidedDemoStory } from '../data/guidedDemoSteps'

interface StartDemoDetail {
  story: 1 | 2 | 3
}

/**
 * Global, narrated step-through overlay for the guided demo.
 *
 * This is a deliberate simplification of a fully tooltip-anchored
 * walkthrough: it does not try to point at specific elements inside the
 * manager app or tenant portal (those are owned by other agents and their
 * DOM structure isn't ours to predict). Instead it's a small fixed panel
 * with narration and Next/Back/Skip controls; advancing a step navigates to
 * that step's real route so the presenter can click the actual UI being
 * described while this panel stays out of the way in a corner.
 */
export function GuidedDemo() {
  const [story, setStory] = useState<GuidedDemoStory | null>(null)
  const [stepIndex, setStepIndex] = useState(0)
  const navigate = useNavigate()
  const prefersReducedMotion = useReducedMotion()

  useEffect(() => {
    function handleStart(e: Event) {
      const detail = (e as CustomEvent<StartDemoDetail>).detail
      const nextStory = getStoryById(detail?.story ?? 1)
      if (!nextStory) return
      setStory(nextStory)
      setStepIndex(0)
      const firstRoute = nextStory.steps[0]?.route
      if (firstRoute) navigate(firstRoute)
    }
    window.addEventListener('lk:start-guided-demo', handleStart)
    return () => window.removeEventListener('lk:start-guided-demo', handleStart)
  }, [navigate])

  const goTo = useCallback(
    (index: number) => {
      if (!story) return
      const clamped = Math.max(0, Math.min(story.steps.length - 1, index))
      setStepIndex(clamped)
      const route = story.steps[clamped]?.route
      if (route) navigate(route)
    },
    [story, navigate],
  )

  const close = useCallback(() => setStory(null), [])

  if (!story) return null

  const step = story.steps[stepIndex]
  const isFirst = stepIndex === 0
  const isLast = stepIndex === story.steps.length - 1

  return (
    <div className="fixed bottom-4 right-4 z-[200] w-[min(360px,calc(100vw-2rem))] pointer-events-none">
      <AnimatePresence mode="wait">
        <motion.div
          key={stepIndex}
          initial={prefersReducedMotion ? undefined : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, y: 12 }}
          transition={{ duration: 0.2 }}
          className="pointer-events-auto"
        >
          <Card className="p-4 shadow-soft">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <PlayCircle size={16} className="text-forest-2" />
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wide text-muted">
                  Guided demo · Step {stepIndex + 1} of {story.steps.length}
                </span>
              </div>
              <button
                onClick={close}
                aria-label="End guided demo"
                className="text-muted hover:text-ink"
              >
                <X size={16} />
              </button>
            </div>

            <h3 className="mt-2 font-display text-base font-semibold text-ink">{story.title}</h3>
            <p className="mt-1.5 text-sm text-ink" aria-live="polite">
              {step?.instruction}
            </p>

            <div className="mt-3 flex items-center justify-between">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                {story.steps.map((_, i) => (
                  <span
                    key={i}
                    className={`h-1.5 w-1.5 rounded-full ${i === stepIndex ? 'bg-forest' : 'bg-line'}`}
                  />
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={close}
                  className="text-xs font-medium text-muted hover:text-ink"
                >
                  Skip
                </button>
                <button
                  onClick={() => goTo(stepIndex - 1)}
                  disabled={isFirst}
                  aria-label="Previous step"
                  className="flex h-8 w-8 items-center justify-center rounded-control border border-line text-ink disabled:opacity-40"
                >
                  <ChevronLeft size={15} />
                </button>
                {isLast ? (
                  <button
                    onClick={close}
                    className="flex h-8 items-center justify-center rounded-control bg-forest px-3 text-xs font-medium text-cream hover:bg-forest-2"
                  >
                    Done
                  </button>
                ) : (
                  <button
                    onClick={() => goTo(stepIndex + 1)}
                    aria-label="Next step"
                    className="flex h-8 items-center gap-1 rounded-control bg-forest px-3 text-xs font-medium text-cream hover:bg-forest-2"
                  >
                    Next
                    <ChevronRight size={14} />
                  </button>
                )}
              </div>
            </div>
          </Card>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
