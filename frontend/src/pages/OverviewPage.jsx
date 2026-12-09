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
} from 'lucide-react'
import { GlassCard } from '../components/GlassCard'
import { AqiBadge } from '../components/AqiBadge'
import { DataSourceBadge } from '../components/DataSourceBadge'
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

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-teal-400">
            Monitor · Predict · Protect
          </p>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl mt-1">
            Welcome back, {settings?.user_name || 'Alex'}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Hyperlocal air intelligence for{' '}
            <span className="text-slate-200 font-medium">{monitoring.location.name}</span> ·{' '}
            {monitoring.data_notice}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <DataSourceBadge isDemo={monitoring.is_demo} label={monitoring.data_source} />
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-slate-900/70 px-3 py-1 text-[11px] text-slate-300">
            <Clock className="h-3.5 w-3.5 text-cyan-400" />
            Updated {lastUpdatedStr}
          </span>
        </div>
      </div>

      {/* Current AQI Hero Card */}
      <GlassCard className="border-teal-400/25">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5 flex items-center gap-5">
            <div
              className="flex h-28 w-28 shrink-0 flex-col items-center justify-center rounded-2xl border-2 bg-slate-950/70 shadow-inner"
              style={{
                borderColor: monitoring.category_color,
                boxShadow: `0 0 30px ${monitoring.category_color}25`,
              }}
            >
              <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                AQI
              </span>
              <span
                className="font-display text-4xl font-extrabold"
                style={{ color: monitoring.category_color }}
              >
                {monitoring.aqi}
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <AqiBadge category={monitoring.category} />
                <span className="text-xs text-slate-400">
                  Primary: <strong className="text-white">{monitoring.dominant_pollutant}</strong>
                </span>
              </div>
              <h2 className="font-display text-xl font-bold text-white">
                {monitoring.location.name}
              </h2>
              <p className="text-xs text-slate-400 line-clamp-2">
                {advisory?.health_summary}
              </p>
            </div>
          </div>

          {/* Current Weather Metrics */}
          <div className="lg:col-span-7 grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-white/10 bg-slate-900/55 p-3.5">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Thermometer className="h-4 w-4 text-orange-400" />
                <span>Temperature</span>
              </div>
              <p className="mt-2 font-display text-xl font-bold text-white">
                {formatTemp(monitoring.weather.temperature, tempUnit)}
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-slate-900/55 p-3.5">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Droplets className="h-4 w-4 text-cyan-400" />
                <span>Humidity</span>
              </div>
              <p className="mt-2 font-display text-xl font-bold text-white">
                {monitoring.weather.humidity}%
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-slate-900/55 p-3.5">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Wind className="h-4 w-4 text-emerald-400" />
                <span>Wind Speed</span>
              </div>
              <p className="mt-2 font-display text-xl font-bold text-white">
                {monitoring.weather.wind_speed} <span className="text-xs font-normal text-slate-400">km/h</span>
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
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-300">
                <Activity className="h-4 w-4" /> Module 1 · Monitor
              </span>
              <span className="text-[11px] text-slate-400">
                {monitoring.hotspots?.length || 0} zones
              </span>
            </div>
            <h3 className="mt-2 font-display text-base font-bold text-white">
              Hyperlocal Telemetry
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              PM2.5 is {monitoring.pollutants.pm25} µg/m³. Top hotspot reaches{' '}
              {monitoring.hotspots?.[0]?.aqi ?? monitoring.aqi} AQI.
            </p>
          </div>
          <button
            onClick={() => onNavigate('monitor')}
            className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-emerald-300 hover:text-emerald-200 cursor-pointer"
          >
            Open Monitor <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </GlassCard>

        <GlassCard hover className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300">
                <BrainCircuit className="h-4 w-4" /> Module 2 · Predict
              </span>
              <span className="text-[11px] text-slate-400">
                R² {predictions?.model_metadata?.r2_score ?? '—'}
              </span>
            </div>
            <h3 className="mt-2 font-display text-base font-bold text-white">
              AI Pollution Intelligence
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              {nextPeak
                ? `24h peak forecast: ${nextPeak.predicted_aqi} AQI around ${nextPeak.label} UTC (${nextPeak.confidence}% conf).`
                : 'ML trajectory and 7-day forecast ready.'}
            </p>
          </div>
          <button
            onClick={() => onNavigate('predictions')}
            className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-cyan-300 hover:text-cyan-200 cursor-pointer"
          >
            Explore Predictions <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </GlassCard>

        <GlassCard hover className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                <ShieldCheck className="h-4 w-4" /> Module 3 · Protect
              </span>
              <span className="text-[11px] text-slate-400">
                {advisory?.alerts?.length || 0} alerts
              </span>
            </div>
            <h3 className="mt-2 font-display text-base font-bold text-white">
              Smart Health Advisory
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              {bestWindow
                ? `Safer outdoor slot: ${bestWindow.start_time}–${bestWindow.end_time} UTC (avg ${bestWindow.avg_aqi} AQI).`
                : 'Personalized health guidance and report export ready.'}
            </p>
          </div>
          <button
            onClick={() => onNavigate('advisory')}
            className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-emerald-300 hover:text-emerald-200 cursor-pointer"
          >
            View Advisory <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </GlassCard>
      </div>

      {/* Pollution Parameter Cards */}
      <div>
        <h3 className="font-display text-base font-bold text-white mb-3">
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
              <h3 className="font-display text-base font-bold text-white">
                Pollution Hotspot Map
              </h3>
              <p className="text-xs text-slate-400">
                Interactive location-based AQI markers
              </p>
            </div>
            <button
              onClick={() => onNavigate('monitor')}
              className="text-xs font-semibold text-teal-300 hover:underline cursor-pointer"
            >
              Full Map
            </button>
          </div>
          <PollutionMap monitoring={monitoring} height="295px" />
        </GlassCard>
      </div>

      {/* Health Advisory Preview */}
      {advisory && (
        <GlassCard className="border-emerald-400/20">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
              <h3 className="font-display text-base font-bold text-white">
                Health Advisory Preview
              </h3>
            </div>
            <button
              onClick={() => onNavigate('advisory')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-300 hover:text-emerald-200 cursor-pointer"
            >
              Full Recommendations & Report <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="text-xs text-slate-200 leading-relaxed">{advisory.daily_summary}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {advisory.precautions?.slice(0, 3).map((p, i) => (
              <span
                key={i}
                className="rounded-lg border border-white/10 bg-slate-900/60 px-3 py-1.5 text-[11px] text-slate-300"
              >
                {p}
              </span>
            ))}
          </div>
        </GlassCard>
      )}
    </div>
  )
}
