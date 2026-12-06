import { CheckCircle2, Copy, Info, X } from 'lucide-react'
import { useToast } from '@/context/ToastContext'

export function ToastContainer() {
  const { toasts, dismissToast } = useToast()

  if (toasts.length === 0) return null

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-20 z-[90] flex flex-col items-center gap-2 px-4 sm:bottom-6 sm:items-end sm:px-6"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.tone === 'info' ? Info : toast.tone === 'accent' ? Copy : CheckCircle2
        const accent =
          toast.tone === 'accent'
            ? 'border-precision/50 text-precision'
            : toast.tone === 'info'
              ? 'border-silver/40 text-silver'
              : 'border-brand/50 text-brand'

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border bg-obsidian px-4 py-3 shadow-xl ${accent}`}
            role="status"
          >
            <Icon className="mt-0.5 size-5 shrink-0" strokeWidth={2} />
            <p className="flex-1 text-sm font-semibold leading-snug text-canvas">
              {toast.message}
            </p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-silver hover:bg-white/10 hover:text-canvas"
              aria-label="Dismiss"
            >
              <X className="size-4" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
