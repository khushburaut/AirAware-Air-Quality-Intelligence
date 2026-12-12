import React from 'react'
import { CheckCircle2, AlertCircle, X } from 'lucide-react'

export function Toast({ toast, onDismiss }) {
  if (!toast) return null
  const isError = toast.type === 'error'

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm animate-page-enter">
      <div
        className={`flex items-center gap-3 rounded-2xl border px-4 py-3 shadow-lg ${
          isError
            ? 'border-red-200 bg-white text-red-700'
            : 'border-[#CFE7DC] bg-white text-[#172033]'
        }`}
      >
        {isError ? (
          <AlertCircle className="h-4.5 w-4.5 shrink-0 text-red-500" />
        ) : (
          <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-[#078B68]" />
        )}
        <p className="text-xs font-medium">{toast.message}</p>
        <button
          onClick={onDismiss}
          className="ml-1 rounded-full p-1 text-[#64748B] hover:bg-[#F5FAF8] hover:text-[#172033] cursor-pointer"
          aria-label="Dismiss notification"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  )
}
