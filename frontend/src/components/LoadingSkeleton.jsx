import React from 'react'

export function LoadingSkeleton({ rows = 3 }) {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-32 rounded-2xl border border-[#E2EDE8] bg-white p-5 shadow-sm"
          >
            <div className="h-3 w-24 rounded bg-[#E8F8F1]" />
            <div className="mt-4 h-6 w-36 rounded bg-slate-100" />
            <div className="mt-3 h-3 w-48 rounded bg-slate-100" />
          </div>
        ))}
      </div>
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className="h-56 rounded-2xl border border-[#E2EDE8] bg-white p-5 shadow-sm"
        >
          <div className="h-4 w-44 rounded bg-[#E8F8F1]" />
          <div className="mt-4 h-36 w-full rounded-xl bg-[#F5FAF8]" />
        </div>
      ))}
    </div>
  )
}
