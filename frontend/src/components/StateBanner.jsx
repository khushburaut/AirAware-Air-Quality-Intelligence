import React from 'react'
import { AlertTriangle, RefreshCw, Inbox } from 'lucide-react'
import { GlassCard } from './GlassCard'

export function ErrorBanner({ message, onRetry }) {
  return (
    <GlassCard className="border-red-500/35 bg-red-950/25">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 shrink-0 text-red-400 mt-0.5" />
          <div>
            <h4 className="font-display text-sm font-semibold text-red-200">
              Unable to load environmental data
            </h4>
            <p className="text-xs text-red-300/80 mt-0.5">{message}</p>
          </div>
        </div>
        {onRetry && (
          <button
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-400/30 bg-red-500/20 px-3.5 py-2 text-xs font-semibold text-red-100 hover:bg-red-500/30 transition cursor-pointer"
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
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-700/70 bg-slate-900/30 px-6 py-10 text-center">
      <Icon className="h-8 w-8 text-slate-500 mb-2.5" />
      <p className="text-sm font-semibold text-slate-200">{title}</p>
      <p className="mt-1 max-w-md text-xs text-slate-400">{description}</p>
    </div>
  )
}
