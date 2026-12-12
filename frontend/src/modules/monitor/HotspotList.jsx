import React from 'react'
import { Flame, MapPin } from 'lucide-react'
import { AqiBadge } from '../../components/AqiBadge'
import { EmptyState } from '../../components/StateBanner'

export function HotspotList({ hotspots = [], onSelectHotspot }) {
  if (!hotspots.length) {
    return (
      <EmptyState
        title="No hotspots identified"
        description="No sub-zone monitoring markers match the current location."
      />
    )
  }

  return (
    <div className="space-y-2.5">
      {hotspots.map((spot, idx) => (
        <button
          key={spot.id}
          onClick={() => onSelectHotspot && onSelectHotspot(spot)}
          className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[#E2EDE8] bg-[#F5FAF8] px-3.5 py-3 text-left hover:border-[#078B68]/40 hover:bg-[#E8F8F1]/60 transition cursor-pointer"
        >
          <div className="flex items-start gap-3 min-w-0">
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#E2EDE8] bg-white text-xs font-bold shadow-2xs"
              style={{ color: spot.color }}
            >
              #{idx + 1}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="truncate text-xs font-semibold text-[#172033]">{spot.name}</p>
                {idx === 0 && <Flame className="h-3.5 w-3.5 shrink-0 text-orange-500" />}
              </div>
              <p className="text-[11px] text-[#64748B] truncate">
                {spot.zone_type} · {spot.dominant_pollutant}
              </p>
              <p className="mt-0.5 inline-flex items-center gap-1 text-[10px] text-[#64748B]">
                <MapPin className="h-3 w-3 text-[#078B68]" /> {spot.distance_km} km from center ·{' '}
                {spot.is_simulated ? 'Estimated Grid' : 'Live Station'}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-end shrink-0 gap-1">
            <span className="font-display text-base font-bold text-[#172033]">{spot.aqi}</span>
            <AqiBadge category={spot.category} size="sm" />
          </div>
        </button>
      ))}
    </div>
  )
}
