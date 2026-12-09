import React from 'react'
import { GlassCard } from '../../components/GlassCard'

const POLLUTANT_META = [
  { key: 'pm25', label: 'PM2.5', full: 'Fine Particulate Matter', unit: 'µg/m³', safeMax: 60, accent: 'bg-teal-400' },
  { key: 'pm10', label: 'PM10', full: 'Coarse Particulates', unit: 'µg/m³', safeMax: 100, accent: 'bg-cyan-400' },
  { key: 'no2', label: 'NO₂', full: 'Nitrogen Dioxide', unit: 'µg/m³', safeMax: 80, accent: 'bg-amber-400' },
  { key: 'o3', label: 'O₃', full: 'Ground-Level Ozone', unit: 'µg/m³', safeMax: 100, accent: 'bg-emerald-400' },
  { key: 'so2', label: 'SO₂', full: 'Sulfur Dioxide', unit: 'µg/m³', safeMax: 80, accent: 'bg-sky-400' },
  { key: 'co', label: 'CO', full: 'Carbon Monoxide', unit: 'µg/m³', safeMax: 2000, accent: 'bg-orange-400' },
]

export function PollutantGrid({ pollutants, dominantPollutant }) {
  if (!pollutants) return null

  return (
    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
      {POLLUTANT_META.map((item) => {
        const val = pollutants[item.key] ?? 0
        const pct = Math.min(100, Math.round((val / (item.safeMax * 1.5)) * 100))
        const isDominant =
          dominantPollutant &&
          dominantPollutant.replace('₂', '2').replace('₃', '3') ===
            item.label.replace('₂', '2').replace('₃', '3')

        return (
          <GlassCard key={item.key} hover className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display text-sm font-bold text-white">{item.label}</span>
                  {isDominant && (
                    <span className="rounded-md bg-amber-500/20 border border-amber-400/30 px-1.5 py-0.5 text-[10px] font-semibold text-amber-200">
                      Primary Driver
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">{item.full}</p>
              </div>
              <div className="text-right">
                <span className="font-display text-xl font-bold text-white">{val}</span>
                <span className="ml-1 text-[11px] text-slate-400">{item.unit}</span>
              </div>
            </div>

            <div className="mt-3.5">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    val > item.safeMax ? 'bg-orange-400' : item.accent
                  }`}
                  style={{ width: `${Math.max(6, pct)}%` }}
                />
              </div>
              <div className="mt-1.5 flex justify-between text-[10px] text-slate-500">
                <span>0</span>
                <span>24h Ref: {item.safeMax} {item.unit}</span>
              </div>
            </div>
          </GlassCard>
        )
      })}
    </div>
  )
}
