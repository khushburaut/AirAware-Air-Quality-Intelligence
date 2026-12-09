import React, { useState } from 'react'
import { Thermometer, Droplets, Wind, Clock, MapPin } from 'lucide-react'
import { GlassCard } from '../components/GlassCard'
import { AqiBadge } from '../components/AqiBadge'
import { DataSourceBadge } from '../components/DataSourceBadge'
import { PollutantGrid } from '../modules/monitor/PollutantGrid'
import { PollutionMap } from '../modules/monitor/PollutionMap'
import { HotspotList } from '../modules/monitor/HotspotList'

export function MonitorPage({ monitoring, settings }) {
  const [focusSpot, setFocusSpot] = useState(null)

  if (!monitoring) return null

  const tempUnit = settings?.preferred_unit_temp || 'C'
  const tempDisplay =
    tempUnit === 'F'
      ? `${Math.round((monitoring.weather.temperature * 9) / 5 + 32)}°F`
      : `${monitoring.weather.temperature}°C`

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-teal-400">
            Module 1 · Monitor
          </p>
          <h1 className="font-display text-2xl font-bold text-white">
            Hyperlocal Air Quality Monitoring
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">{monitoring.data_notice}</p>
        </div>
        <div className="flex items-center gap-2">
          <DataSourceBadge isDemo={monitoring.is_demo} label={monitoring.data_source} />
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-slate-900/70 px-3 py-1 text-[11px] text-slate-300">
            <Clock className="h-3.5 w-3.5 text-cyan-400" />
            {new Date(monitoring.last_updated).toLocaleString()}
          </span>
        </div>
      </div>

      {/* Summary Banner */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <GlassCard className="md:col-span-2 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-emerald-400" />
              {monitoring.location.name} ({monitoring.location.latitude.toFixed(2)},{' '}
              {monitoring.location.longitude.toFixed(2)})
            </p>
            <div className="mt-2 flex items-baseline gap-3">
              <span
                className="font-display text-5xl font-extrabold"
                style={{ color: monitoring.category_color }}
              >
                {monitoring.aqi}
              </span>
              <AqiBadge category={monitoring.category} />
            </div>
            <p className="mt-2 text-xs text-slate-300">
              Dominant Pollutant:{' '}
              <span className="font-semibold text-white">{monitoring.dominant_pollutant}</span>
            </p>
          </div>
          <div className="hidden sm:block text-right text-[11px] text-slate-400 space-y-1">
            <p className="text-emerald-300">0–50 Good</p>
            <p className="text-cyan-300">51–100 Moderate</p>
            <p className="text-amber-300">101–200 Poor</p>
            <p className="text-orange-300">201–300 Very Poor</p>
            <p className="text-red-300">301+ Severe</p>
          </div>
        </GlassCard>

        <GlassCard className="flex flex-col justify-center">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Thermometer className="h-4 w-4 text-orange-400" />
            Temperature & Humidity
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-white">{tempDisplay}</p>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-cyan-300">
            <Droplets className="h-3.5 w-3.5" /> {monitoring.weather.humidity}% Relative Humidity
          </p>
        </GlassCard>

        <GlassCard className="flex flex-col justify-center">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Wind className="h-4 w-4 text-emerald-400" />
            Wind Dispersion
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-white">
            {monitoring.weather.wind_speed}{' '}
            <span className="text-sm font-normal text-slate-400">km/h</span>
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Bearing: {monitoring.weather.wind_direction ?? 180}°
          </p>
        </GlassCard>
      </div>

      {/* Pollutant Parameter Cards */}
      <div>
        <h2 className="font-display text-base font-bold text-white mb-3">
          Pollutant Breakdown (PM2.5, PM10, CO, NO₂, SO₂, O₃)
        </h2>
        <PollutantGrid
          pollutants={monitoring.pollutants}
          dominantPollutant={monitoring.dominant_pollutant}
        />
      </div>

      {/* Map + Hotspot Identification */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <GlassCard className="xl:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-white">
                Interactive Pollution Map
              </h2>
              <p className="text-xs text-slate-400">
                Click any marker to inspect local AQI, pollutant source, and data origin
              </p>
            </div>
            {focusSpot && (
              <button
                onClick={() => setFocusSpot(null)}
                className="text-xs text-cyan-300 hover:underline cursor-pointer"
              >
                Reset Center
              </button>
            )}
          </div>
          <PollutionMap monitoring={monitoring} height="410px" focusPoint={focusSpot} />
        </GlassCard>

        <GlassCard className="xl:col-span-5">
          <div className="mb-3">
            <h2 className="font-display text-base font-bold text-white">
              Pollution Hotspot Identification
            </h2>
            <p className="text-xs text-slate-400">
              Ranked sub-city zones around {monitoring.location.name}. Select one to focus map.
            </p>
          </div>
          <HotspotList hotspots={monitoring.hotspots} onSelectHotspot={setFocusSpot} />
        </GlassCard>
      </div>
    </div>
  )
}
