import { createContext, useContext, useState, useCallback } from 'react'

const StatusContext = createContext(null)

export function StatusProvider({ children }) {
  const [statuses, setStatuses] = useState([])

  const addStatus = useCallback((status) => {
    const id = `status-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
    const newStatus = {
      id,
      type: status.type || 'info',
      message: status.message || '',
      title: status.title,
      duration: status.duration ?? 4000,
      dismissible: status.dismissible ?? true,
    }

    setStatuses((prev) => [...prev, newStatus])

    if (newStatus.duration > 0) {
      setTimeout(() => {
        removeStatus(id)
      }, newStatus.duration)
    }

    return id
  }, [])

  const removeStatus = useCallback((id) => {
    setStatuses((prev) => prev.filter((s) => s.id !== id))
  }, [])

  const clearAll = useCallback(() => {
    setStatuses([])
  }, [])

  // Helper methods for common status types
  const showSuccess = useCallback((message, options = {}) => {
    return addStatus({ type: 'success', message, ...options })
  }, [addStatus])

  const showError = useCallback((message, options = {}) => {
    return addStatus({ type: 'error', message, duration: options.duration ?? 6000, ...options })
  }, [addStatus])

  const showWarning = useCallback((message, options = {}) => {
    return addStatus({ type: 'warning', message, ...options })
  }, [addStatus])

  const showInfo = useCallback((message, options = {}) => {
    return addStatus({ type: 'info', message, ...options })
  }, [addStatus])

  const value = {
    statuses,
    addStatus,
    removeStatus,
    clearAll,
    showSuccess,
    showError,
    showWarning,
    showInfo,
  }

  return (
    <StatusContext.Provider value={value}>
      {children}
    </StatusContext.Provider>
  )
}

export function useStatus() {
  const context = useContext(StatusContext)
  if (!context) {
    throw new Error('useStatus must be used within a StatusProvider')
  }
  return context
}