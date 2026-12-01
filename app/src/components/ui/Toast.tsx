import { AnimatePresence, motion } from 'framer-motion'
import { useAppState } from '../../state/AppStateContext'

export function ToastHost() {
  const { toasts, dismissToast } = useAppState()
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-[100] flex flex-col items-center gap-2">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="pointer-events-auto flex items-center gap-3 rounded-control bg-ink px-4 py-2.5 text-sm text-cream shadow-soft"
          >
            <span>{t.message}</span>
            {t.undo && (
              <button
                className="font-semibold underline underline-offset-2"
                onClick={() => {
                  t.undo?.()
                  dismissToast(t.id)
                }}
              >
                Undo
              </button>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
