'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { AlertCircle, CheckCircle, AlertTriangle, X } from 'lucide-react'
import { createContext, useContext, useState, ReactNode } from 'react'

interface Toast {
  id: string
  title: string
  message: string
  type: 'success' | 'warning' | 'error'
}

interface ToastContextType {
  toasts: Toast[]
  addToast: (toast: Omit<Toast, 'id'>) => void
  removeToast: (id: string) => void
}

const ToastContext = createContext<ToastContextType | undefined>(undefined)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const addToast = (toast: Omit<Toast, 'id'>) => {
    const id = Math.random().toString(36)
    setToasts((prev) => [...prev, { ...toast, id }])
    
    setTimeout(() => {
      removeToast(id)
    }, 5000)
  }

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast }}>
      {children}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast must be used within ToastProvider')
  }
  return context
}

function ToastContainer({
  toasts,
  onRemove,
}: {
  toasts: Toast[]
  onRemove: (id: string) => void
}) {
  return (
    <div className="fixed top-20 right-6 z-[100] flex flex-col gap-2 max-w-sm">
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 100 }}
            className={`
              glass-morphism rounded-lg p-4 flex items-start gap-3
              border-l-4 ${
                toast.type === 'success'
                  ? 'border-l-green-500 bg-green-500/10'
                  : toast.type === 'warning'
                  ? 'border-l-amber-500 bg-amber-500/10'
                  : 'border-l-red-500 bg-red-500/10'
              }
            `}
          >
            <div className="flex-shrink-0">
              {toast.type === 'success' && (
                <CheckCircle className="w-5 h-5 text-green-500" />
              )}
              {toast.type === 'warning' && (
                <AlertTriangle className="w-5 h-5 text-amber-500" />
              )}
              {toast.type === 'error' && (
                <AlertCircle className="w-5 h-5 text-red-500" />
              )}
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-foreground text-sm">
                {toast.title}
              </h3>
              <p className="text-foreground/70 text-xs mt-1">
                {toast.message}
              </p>
            </div>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onRemove(toast.id)}
              className="flex-shrink-0 text-foreground/50 hover:text-foreground"
            >
              <X className="w-4 h-4" />
            </motion.button>

            {/* Progress bar */}
            <motion.div
              initial={{ width: '100%' }}
              animate={{ width: '0%' }}
              transition={{ duration: 5 }}
              className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-accent-cyan to-accent-violet rounded-b-lg"
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
