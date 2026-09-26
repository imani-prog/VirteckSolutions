import { useEffect, useState } from 'react'
import { X, CheckCircle2, AlertCircle, AlertTriangle, Info } from 'lucide-react'

const TYPE_CONFIG = {
  success: {
    icon: CheckCircle2,
    bg: '#ECFDF5',
    border: '#10B981',
    iconColor: '#059669',
    textColor: '#065F46',
  },
  error: {
    icon: AlertCircle,
    bg: '#FEF2F2',
    border: '#EF4444',
    iconColor: '#DC2626',
    textColor: '#991B1B',
  },
  warning: {
    icon: AlertTriangle,
    bg: '#FFFBEB',
    border: '#F59E0B',
    iconColor: '#D97706',
    textColor: '#92400E',
  },
  info: {
    icon: Info,
    bg: '#EFF6FF',
    border: '#3B82F6',
    iconColor: '#2563EB',
    textColor: '#1E40AF',
  },
}

export default function StatusToast({ status, onDismiss }) {
  const [isVisible, setIsVisible] = useState(false)
  const [isExiting, setIsExiting] = useState(false)
  const config = TYPE_CONFIG[status.type] || TYPE_CONFIG.info
  const Icon = config.icon

  useEffect(() => {
    // Trigger enter animation
    const enterTimer = setTimeout(() => setIsVisible(true), 10)
    return () => clearTimeout(enterTimer)
  }, [])

  const handleDismiss = () => {
    setIsExiting(true)
    setTimeout(() => {
      onDismiss(status.id)
    }, 200)
  }

  return (
    <div
      role="alert"
      className={`pointer-events-auto w-full max-w-sm overflow-hidden rounded-lg border shadow-lg transition-all duration-300 ${
        isVisible && !isExiting
          ? 'translate-x-0 opacity-100'
          : 'translate-x-full opacity-0'
      }`}
      style={{
        backgroundColor: config.bg,
        borderColor: config.border,
      }}
    >
      <div className="flex items-start gap-3 p-3">
        <Icon
          className="h-5 w-5 shrink-0 mt-0.5"
          style={{ color: config.iconColor }}
          aria-hidden="true"
        />

        <div className="min-w-0 flex-1">
          {status.title && (
            <p
              className="text-sm font-semibold"
              style={{ color: config.textColor }}
            >
              {status.title}
            </p>
          )}
          <p
            className={`text-sm ${status.title ? 'mt-0.5' : ''}`}
            style={{ color: config.textColor }}
          >
            {status.message}
          </p>
        </div>

        {status.dismissible && (
          <button
            type="button"
            onClick={handleDismiss}
            className="shrink-0 rounded-md p-1 transition-colors hover:opacity-70"
            aria-label="Dismiss notification"
          >
            <X className="h-4 w-4" style={{ color: config.iconColor }} />
          </button>
        )}
      </div>

      {/* Progress bar for auto-dismiss */}
      {status.duration > 0 && !isExiting && (
        <div
          className="h-0.5 origin-left"
          style={{
            backgroundColor: config.border,
            animation: `shrink-width ${status.duration}ms linear forwards`,
          }}
        />
      )}
    </div>
  )
}