import React from 'react'
import { Radio, FlaskConical } from 'lucide-react'

export function DataSourceBadge({ isDemo, label }) {
  if (isDemo) {
    return (
      <span
        title={label || 'Simulated Demo Data'}
        className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800"
      >
        <FlaskConical className="h-3.5 w-3.5 text-amber-600" />
        SIMULATED DEMO DATA
      </span>
    )
  }
  return (
    <span
      title={label || 'Live API Telemetry'}
      className="inline-flex items-center gap-1.5 rounded-full border border-[#B9E8D3] bg-[#E8F8F1] px-2.5 py-1 text-[11px] font-semibold text-[#078B68]"
    >
      <Radio className="h-3.5 w-3.5 text-[#10A77B] animate-pulse" />
      LIVE TELEMETRY
    </span>
  )
}
