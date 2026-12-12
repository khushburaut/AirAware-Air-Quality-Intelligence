import React from 'react'
import { AlertTriangle, RefreshCw, Inbox } from 'lucide-react'
import { GlassCard } from './GlassCard'

export function ErrorBanner({ message, onRetry }) {
  return (
    <GlassCard className="border-red-200 bg-red-50/70">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 shrink-0 text-red-600 mt-0.5" />
          <div>
            <h4 className="font-display text-sm font-semibold text-red-900">
              Unable to load environmental data
            </h4>
            <p className="text-xs text-red-700 mt-0.5">{message}</p>
          </div>
        </div>
        {onRetry && (
          <button
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 transition cursor-pointer shadow-xs"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        )}
      </div>
    </GlassCard>
  )
}

export function EmptyState({ title, description, icon: Icon = Inbox }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#CBE0D6] bg-[#F5FAF8] px-6 py-10 text-center">
      <Icon className="h-8 w-8 text-[#64748B] mb-2.5" />
      <p className="text-sm font-semibold text-[#172033]">{title}</p>
      <p className="mt-1 max-w-md text-xs text-[#64748B]">{description}</p>
    </div>
  )
}
