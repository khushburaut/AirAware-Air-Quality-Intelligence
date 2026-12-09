import React from 'react'
import { Radio, FlaskConical } from 'lucide-react'

export function DataSourceBadge({ isDemo, label }) {
  if (isDemo) {
    return (
      <span
        title={label || 'Simulated Demo Data'}
        className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-200"
      >
        <FlaskConical className="h-3.5 w-3.5 text-amber-300" />
        SIMULATED DEMO DATA
      </span>
    )
  }
  return (
    <span
      title={label || 'Live API Telemetry'}
      className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-200"
    >
      <Radio className="h-3.5 w-3.5 text-emerald-300 animate-pulse" />
      LIVE TELEMETRY
    </span>
  )
}
