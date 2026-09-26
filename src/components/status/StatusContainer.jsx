import { useStatus } from './StatusContext'
import StatusToast from './StatusToast'

export default function StatusContainer() {
  const { statuses, removeStatus } = useStatus()

  if (statuses.length === 0) return null

  return (
    <>
      {/* Keyframes for progress bar animation */}
      <style>{`
        @keyframes shrink-width {
          from {
            transform: scaleX(1);
          }
          to {
            transform: scaleX(0);
          }
        }
      `}</style>

      {/* Container - positioned top-right on desktop, bottom on mobile */}
      <div
        className="pointer-events-none fixed z-[100] flex flex-col gap-2 p-4 sm:p-6 
                   bottom-0 inset-x-0 sm:bottom-auto sm:top-0 sm:right-0 sm:left-auto sm:max-w-sm"
        aria-live="polite"
        aria-atomic="true"
      >
        {statuses.map((status) => (
          <StatusToast
            key={status.id}
            status={status}
            onDismiss={removeStatus}
          />
        ))}
      </div>
    </>
  )
}