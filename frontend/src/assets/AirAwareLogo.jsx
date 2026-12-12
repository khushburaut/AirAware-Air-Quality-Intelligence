import React from 'react'

export function AirAwareLogo({ collapsed = false, showTagline = true }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#CBE7DA] bg-[#E8F8F1] shadow-xs">
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M4 15.5C4 13.567 5.567 12 7.5 12H16.5C18.433 12 20 13.567 20 15.5C20 17.433 18.433 19 16.5 19H7.5C5.567 19 4 17.433 4 15.5Z"
            stroke="#078B68"
            strokeWidth="1.9"
          />
          <path
            d="M6 9.5C6 7.567 7.567 6 9.5 6H14.5C16.433 6 18 7.567 18 9.5"
            stroke="#10A77B"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <circle cx="12" cy="15.5" r="1.7" fill="#078B68" />
        </svg>
      </div>
      {!collapsed && (
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="font-display text-lg font-bold tracking-tight text-[#172033]">
              Air<span className="text-[#078B68]">Aware</span>
            </span>
          </div>
          {showTagline && (
            <p className="text-[10.5px] font-medium tracking-wide text-[#64748B] truncate">
              Breathe Better. Live Smarter.
            </p>
          )}
        </div>
      )}
    </div>
  )
}
