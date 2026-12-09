import React from 'react'

export function LoadingSkeleton({ rows = 3 }) {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="glass-card h-32 rounded-2xl bg-slate-800/40" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="glass-card h-56 rounded-2xl bg-slate-800/35" />
      ))}
    </div>
  )
}
