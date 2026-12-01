import { Check } from 'lucide-react'

export function Stepper({
  steps,
  currentIndex,
  compact = false,
}: {
  steps: string[]
  currentIndex: number
  compact?: boolean
}) {
  if (compact) {
    return (
      <div className="flex items-center gap-1">
        {steps.map((step, i) => (
          <div
            key={step}
            title={step}
            className={`h-1.5 flex-1 rounded-full ${i <= currentIndex ? 'bg-forest' : 'bg-line'}`}
          />
        ))}
      </div>
    )
  }
  return (
    <div className="flex items-center">
      {steps.map((step, i) => (
        <div key={step} className="flex flex-1 items-center last:flex-none">
          <div className="flex flex-col items-center gap-1.5">
            <div
              className={`flex h-7 w-7 items-center justify-center rounded-full border-2 text-xs font-semibold ${
                i < currentIndex
                  ? 'border-forest bg-forest text-cream'
                  : i === currentIndex
                  ? 'border-forest text-forest'
                  : 'border-line text-muted'
              }`}
            >
              {i < currentIndex ? <Check size={14} /> : i + 1}
            </div>
            <span className={`max-w-[6.5rem] text-center text-xs ${i <= currentIndex ? 'text-ink' : 'text-muted'}`}>
              {step}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div className={`mx-1 h-0.5 flex-1 ${i < currentIndex ? 'bg-forest' : 'bg-line'}`} />
          )}
        </div>
      ))}
    </div>
  )
}
