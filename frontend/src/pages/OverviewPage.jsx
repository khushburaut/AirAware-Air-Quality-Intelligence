import React from 'react'
import {
  Thermometer,
  Droplets,
  Wind,
  Clock,
  ArrowRight,
  Activity,
  BrainCircuit,
  ShieldCheck,
  Flame,
  BellRing,
} from 'lucide-react'
import { GlassCard } from '../components/GlassCard'
import { AqiBadge } from '../components/AqiBadge'
import { DataSourceBadge } from '../components/DataSourceBadge'
import { AnimatedNumber } from '../components/AnimatedNumber'
import { PollutantGrid } from '../modules/monitor/PollutantGrid'
import { PollutionMap } from '../modules/monitor/PollutionMap'
import { Forecast24hChart } from '../modules/predictions/ForecastCharts'

function formatTemp(c, unit) {
  if (unit === 'F') return `${Math.round((c * 9) / 5 + 32)}°F`
  return `${c}°C`
}

export function OverviewPage({
  monitoring,
  predictions,
  advisory,
  settings,
  authUser,
  onNavigate,
}) {
  if (!monitoring) return null

  const tempUnit = settings?.preferred_unit_temp || 'C'
  const lastUpdatedStr = monitoring.last_updated
    ? new Date(monitoring.last_updated).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Just now'

  const nextPeak = predictions?.hourly_24h?.length
    ? predictions.hourly_24h.reduce((a, b) => (b.predicted_aqi > a.predicted_aqi ? b : a))
    : null

  const bestWindow = advisory?.safer_windows?.[0] || null
  const displayName = authUser?.full_name || settings?.user_name || 'Alex'

  return (
    <div className="space-y-6 animate-page-enter">
      {/* Welcome Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#078B68]">
            Monitor · Predict · Protect
          </p>
          <h1 className="font-display text-2xl font-bold text-[#172033] sm:text-3xl mt-1">
            Welcome back, {displayName}
          </h1>
          <p className="text-xs text-[#64748B] mt-1">
            Hyperlocal air intelligence for{' '}
            <span className="text-[#172033] font-semibold">{monitoring.location.name}</span> ·{' '}
            {monitoring.data_notice}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <DataSourceBadge isDemo={monitoring.is_demo} label={monitoring.data_source} />
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2EDE8] bg-white px-3 py-1 text-[11px] font-medium text-[#64748B] shadow-xs">
            <Clock className="h-3.5 w-3.5 text-[#078B68]" />
            Updated {lastUpdatedStr}
          </span>
        </div>
      </div>

      {/* Current AQI Hero Card */}
      <GlassCard className="border-[#CFE7DC] bg-gradient-to-br from-white via-white to-[#E8F8F1]/60">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5 flex items-center gap-5">
            <div
              className="flex h-28 w-28 shrink-0 flex-col items-center justify-center rounded-2xl border-2 bg-white shadow-sm"
              style={{ borderColor: monitoring.category_color }}
            >
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#64748B]">
                AQI
              </span>
              <span
                className="font-display text-4xl font-extrabold"
                style={{ color: monitoring.category_color }}
              >
                <AnimatedNumber value={monitoring.aqi} />
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <AqiBadge category={monitoring.category} />
                <span className="text-xs text-[#64748B]">
                  Primary: <strong className="text-[#172033]">{monitoring.dominant_pollutant}</strong>
                </span>
              </div>
              <h2 className="font-display text-xl font-bold text-[#172033]">
                {monitoring.location.name}
              </h2>
              <p className="text-xs text-[#64748B] line-clamp-2 leading-relaxed">
                {advisory?.health_summary}
              </p>
            </div>
          </div>

          {/* Current Weather Metrics */}
          <div className="lg:col-span-7 grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-[#E2EDE8] bg-[#F5FAF8] p-3.5">
              <div className="flex items-center gap-2 text-xs font-medium text-[#64748B]">
                <Thermometer className="h-4 w-4 text-orange-500" />
                <span>Temperature</span>
              </div>
              <p className="mt-2 font-display text-xl font-bold text-[#172033]">
                {formatTemp(monitoring.weather.temperature, tempUnit)}
              </p>
            </div>
            <div className="rounded-2xl border border-[#E2EDE8] bg-[#F5FAF8] p-3.5">
              <div className="flex items-center gap-2 text-xs font-medium text-[#64748B]">
                <Droplets className="h-4 w-4 text-sky-600" />
                <span>Humidity</span>
              </div>
              <p className="mt-2 font-display text-xl font-bold text-[#172033]">
                {monitoring.weather.humidity}%
              </p>
            </div>
            <div className="rounded-2xl border border-[#E2EDE8] bg-[#F5FAF8] p-3.5">
              <div className="flex items-center gap-2 text-xs font-medium text-[#64748B]">
                <Wind className="h-4 w-4 text-[#078B68]" />
                <span>Wind Speed</span>
              </div>
              <p className="mt-2 font-display text-xl font-bold text-[#172033]">
                {monitoring.weather.wind_speed}{' '}
                <span className="text-xs font-normal text-[#64748B]">km/h</span>
              </p>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Three Core Module Summary Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <GlassCard hover className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#078B68]">
                <Activity className="h-4 w-4" /> Module 1 · Monitor
              </span>
              <span className="rounded-full bg-[#E8F8F1] px-2 py-0.5 text-[11px] font-semibold text-[#078B68]">
                {monitoring.hotspots?.length || 0} zones
              </span>
            </div>
            <h3 className="mt-2.5 font-display text-base font-bold text-[#172033]">
              Hyperlocal Telemetry
            </h3>
            <p className="mt-1 text-xs text-[#64748B] leading-relaxed">
              PM2.5 is {monitoring.pollutants.pm25} µg/m³. Top hotspot reaches{' '}
              {monitoring.hotspots?.[0]?.aqi ?? monitoring.aqi} AQI.
            </p>
          </div>
          <button
            onClick={() => onNavigate('monitor')}
            className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#078B68] hover:text-[#067054] cursor-pointer"
          >
            Open Monitor <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </GlassCard>

        <GlassCard hover className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#078B68]">
                <BrainCircuit className="h-4 w-4" /> Module 2 · Predict
              </span>
              <span className="rounded-full bg-[#E8F8F1] px-2 py-0.5 text-[11px] font-semibold text-[#078B68]">
                R² {predictions?.model_metadata?.r2_score ?? '—'}
              </span>
            </div>
            <h3 className="mt-2.5 font-display text-base font-bold text-[#172033]">
              AI Pollution Intelligence
            </h3>
            <p className="mt-1 text-xs text-[#64748B] leading-relaxed">
              {nextPeak
                ? `24h peak forecast: ${nextPeak.predicted_aqi} AQI around ${nextPeak.label} UTC (${nextPeak.confidence}% conf).`
                : 'ML trajectory and 7-day forecast ready.'}
            </p>
          </div>
          <button
            onClick={() => onNavigate('predictions')}
            className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#078B68] hover:text-[#067054] cursor-pointer"
          >
            Explore Predictions <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </GlassCard>

        <GlassCard hover className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#078B68]">
                <ShieldCheck className="h-4 w-4" /> Module 3 · Protect
              </span>
              <span className="rounded-full bg-[#E8F8F1] px-2 py-0.5 text-[11px] font-semibold text-[#078B68]">
                {advisory?.alerts?.length || 0} alerts
              </span>
            </div>
            <h3 className="mt-2.5 font-display text-base font-bold text-[#172033]">
              Smart Health Advisory
            </h3>
            <p className="mt-1 text-xs text-[#64748B] leading-relaxed">
              {bestWindow
                ? `Safer outdoor slot: ${bestWindow.start_time}–${bestWindow.end_time} UTC (avg ${bestWindow.avg_aqi} AQI).`
                : 'Personalized health guidance and report export ready.'}
            </p>
          </div>
          <button
            onClick={() => onNavigate('advisory')}
            className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#078B68] hover:text-[#067054] cursor-pointer"
          >
            View Advisory <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </GlassCard>
      </div>

      {/* Pollution Parameter Cards */}
      <div>
        <h3 className="font-display text-base font-bold text-[#172033] mb-3">
          Live Pollutant Concentrations
        </h3>
        <PollutantGrid
          pollutants={monitoring.pollutants}
          dominantPollutant={monitoring.dominant_pollutant}
        />
      </div>

      {/* Trend Chart + Hotspot Map */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Forecast24hChart hourly24h={predictions?.hourly_24h || []} />
        <GlassCard>
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-[#172033]">
                Pollution Hotspot Map
              </h3>
              <p className="text-xs text-[#64748B]">
                Interactive location-based AQI markers
              </p>
            </div>
            <button
              onClick={() => onNavigate('monitor')}
              className="text-xs font-semibold text-[#078B68] hover:underline cursor-pointer"
            >
              Full Map
            </button>
          </div>
          <PollutionMap monitoring={monitoring} height="295px" theme="light" />
        </GlassCard>
      </div>

      {/* Hotspots Summary & Latest Alerts Preview */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <GlassCard className="lg:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Flame className="h-4.5 w-4.5 text-orange-500" />
              <h3 className="font-display text-base font-bold text-[#172033]">
                Hyperlocal Hotspots
              </h3>
            </div>
            <button
              onClick={() => onNavigate('monitor')}
              className="text-xs font-semibold text-[#078B68] hover:underline cursor-pointer"
            >
              View all
            </button>
          </div>
          <div className="space-y-2.5">
            {(monitoring.hotspots || []).slice(0, 3).map((spot) => (
              <div
                key={spot.id}
                className="flex items-center justify-between rounded-xl border border-[#E2EDE8] bg-[#F5FAF8] px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[#172033]">{spot.name}</p>
                  <p className="text-[11px] text-[#64748B]">
                    {spot.dominant_pollutant} · {spot.distance_km} km
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-display text-sm font-bold text-[#172033]">{spot.aqi}</span>
                  <AqiBadge category={spot.category} size="sm" />
                </div>
              </div>
            ))}
          </div>
        </GlassCard>

        {advisory && (
          <GlassCard className="lg:col-span-7 border-[#CFE7DC]">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div className="flex items-center gap-2">
                <BellRing className="h-5 w-5 text-[#078B68]" />
                <h3 className="font-display text-base font-bold text-[#172033]">
                  Latest Alerts & Health Advisory Preview
                </h3>
              </div>
              <button
                onClick={() => onNavigate('advisory')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#078B68] hover:text-[#067054] cursor-pointer"
              >
                Full Alerts & Report <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="text-xs text-[#172033] leading-relaxed">{advisory.daily_summary}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {advisory.alerts?.slice(0, 2).map((a) => (
                <span
                  key={a.id}
                  className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-[11px] font-medium text-amber-800"
                >
                  {a.title}
                </span>
              ))}
              {advisory.precautions?.slice(0, 2).map((p, i) => (
                <span
                  key={i}
                  className="rounded-lg border border-[#E2EDE8] bg-[#F5FAF8] px-3 py-1.5 text-[11px] text-[#64748B]"
                >
                  {p}
                </span>
              ))}
            </div>
          </GlassCard>
        )}
      </div>
    </div>
  )
}
