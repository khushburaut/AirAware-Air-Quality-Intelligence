import React from 'react'

export function AirAwareLogo({ collapsed = false }) {
  return (
    <div className="flex items-center gap-3 select-none">
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900/90 border border-teal-400/30 shadow-[0_0_20px_rgba(20,184,166,0.22)]">
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M4 15.5C4 13.567 5.567 12 7.5 12H16.5C18.433 12 20 13.567 20 15.5C20 17.433 18.433 19 16.5 19H7.5C5.567 19 4 17.433 4 15.5Z"
            stroke="#34d399"
            strokeWidth="1.8"
          />
          <path
            d="M6 9.5C6 7.567 7.567 6 9.5 6H14.5C16.433 6 18 7.567 18 9.5"
            stroke="#22d3ee"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="12" cy="15.5" r="1.7" fill="#2dd4bf" />
        </svg>
      </div>
      {!collapsed && (
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="font-display text-lg font-bold tracking-tight text-white">
              Air<span className="text-emerald-400">Aware</span>
            </span>
          </div>
          <p className="text-[11px] font-medium tracking-wide text-slate-400 truncate">
            Breathe Smarter. Live Healthier.
          </p>
        </div>
      )}
    </div>
  )
}
