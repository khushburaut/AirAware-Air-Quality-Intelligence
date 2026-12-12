import React from 'react'
import { BrainCircuit, Zap, Factory, Sparkles, ShieldAlert } from 'lucide-react'
import { GlassCard } from '../../components/GlassCard'
import { DataSourceBadge } from '../../components/DataSourceBadge'
import { EmptyState } from '../../components/StateBanner'

export function AiInsightsPanel({ predictions }) {
  if (!predictions) return null
  const {
    model_metadata: meta,
    ai_explanations = [],
    contributors = [],
    spikes = [],
    hourly_24h = [],
  } = predictions

  const avgPredPm25 = hourly_24h.length
    ? (hourly_24h.reduce((acc, p) => acc + (p.pm25_est || 0), 0) / hourly_24h.length).toFixed(1)
    : '—'
  const peakPredPm25 = hourly_24h.length
    ? Math.max(...hourly_24h.map((p) => p.pm25_est || 0)).toFixed(1)
    : '—'
  const avgConfidence = hourly_24h.length
    ? Math.round(hourly_24h.reduce((acc, p) => acc + (p.confidence || 0), 0) / hourly_24h.length)
    : '—'

  return (
    <div className="space-y-5">
      {/* Model Transparency & Confidence Header */}
      <GlassCard
        className={
          meta?.is_demo
            ? 'border-amber-200 bg-amber-50/40'
            : 'border-[#CFE7DC] bg-gradient-to-r from-white to-[#E8F8F1]/60'
        }
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#E8F8F1] text-[#078B68]">
                <BrainCircuit className="h-4.5 w-4.5" />
              </div>
              <h3 className="font-display text-base font-bold text-[#172033]">
                AI Model Telemetry & Transparency
              </h3>
              <DataSourceBadge isDemo={meta?.is_demo} label={meta?.prediction_mode} />
            </div>
            <p className="text-xs text-[#172033] leading-relaxed">{meta?.transparency_note}</p>
            <p className="text-[11px] text-[#64748B]">
              Engine: <span className="text-[#172033] font-semibold">{meta?.model_name}</span> · Mode:{' '}
              <span className="text-[#078B68] font-semibold">{meta?.prediction_mode}</span>
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 shrink-0">
            <div className="rounded-xl border border-[#E2EDE8] bg-white px-3 py-2 text-center">
              <p className="text-[10px] text-[#64748B]">Val MAE</p>
              <p className="font-display text-sm font-bold text-[#078B68]">{meta?.mae}</p>
            </div>
            <div className="rounded-xl border border-[#E2EDE8] bg-white px-3 py-2 text-center">
              <p className="text-[10px] text-[#64748B]">Val RMSE</p>
              <p className="font-display text-sm font-bold text-[#10A77B]">{meta?.rmse}</p>
            </div>
            <div className="rounded-xl border border-[#E2EDE8] bg-white px-3 py-2 text-center">
              <p className="text-[10px] text-[#64748B]">R² Fit</p>
              <p className="font-display text-sm font-bold text-[#172033]">{meta?.r2_score}</p>
            </div>
            <div className="rounded-xl border border-[#E2EDE8] bg-white px-3 py-2 text-center">
              <p className="text-[10px] text-[#64748B]">Avg Conf</p>
              <p className="font-display text-sm font-bold text-[#078B68]">{avgConfidence}%</p>
            </div>
            <div className="rounded-xl border border-[#E2EDE8] bg-white px-3 py-2 text-center col-span-2 sm:col-span-1">
              <p className="text-[10px] text-[#64748B]">24h PM2.5 Est</p>
              <p className="font-display text-sm font-bold text-[#172033]">
                {avgPredPm25} <span className="text-[10px] font-normal text-[#64748B]">(pk {peakPredPm25})</span>
              </p>
            </div>
          </div>
        </div>
      </GlassCard>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* AI Pattern Explanations */}
        <GlassCard>
          <div className="mb-3.5 flex items-center gap-2">
            <Sparkles className="h-4.5 w-4.5 text-[#078B68]" />
            <h3 className="font-display text-base font-bold text-[#172033]">
              AI-Generated Pattern Explanations
            </h3>
          </div>
          <div className="space-y-3">
            {ai_explanations.map((exp, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-[#E2EDE8] bg-[#F5FAF8] p-3.5 text-xs text-[#172033] leading-relaxed"
              >
                {exp}
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Possible Pollution Contributors */}
        <GlassCard>
          <div className="mb-3.5 flex items-center gap-2">
            <Factory className="h-4.5 w-4.5 text-[#078B68]" />
            <h3 className="font-display text-base font-bold text-[#172033]">
              Possible Pollution Contributors
            </h3>
          </div>
          <div className="space-y-3.5">
            {contributors.map((item) => (
              <div key={item.name} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#172033]">{item.name}</span>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        item.impact_level === 'High'
                          ? 'bg-orange-50 border border-orange-200 text-orange-700'
                          : item.impact_level === 'Moderate'
                          ? 'bg-amber-50 border border-amber-200 text-amber-700'
                          : 'bg-[#E8F8F1] border border-[#B9E8D3] text-[#078B68]'
                      }`}
                    >
                      {item.impact_level}
                    </span>
                    <span className="font-display font-bold text-[#078B68]">
                      {item.share_percent}%
                    </span>
                  </div>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#EDF5F1]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#078B68] to-[#10A77B]"
                    style={{ width: `${Math.min(100, item.share_percent)}%` }}
                  />
                </div>
                <p className="text-[11px] text-[#64748B]">{item.description}</p>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Pollution Spike Detection & Predicted High-Risk Periods */}
      <GlassCard>
        <div className="mb-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="h-4.5 w-4.5 text-orange-500" />
            <h3 className="font-display text-base font-bold text-[#172033]">
              Pollution Spike Detection & High-Risk Periods
            </h3>
          </div>
          <span className="text-xs font-medium text-[#64748B]">{spikes.length} anomalies flagged</span>
        </div>

        {spikes.length === 0 ? (
          <EmptyState
            icon={ShieldAlert}
            title="No significant pollution spikes detected"
            description="AQI levels remain within normal rolling variance across recent telemetry and the 24h forecast."
          />
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {spikes.map((sp, idx) => (
              <div
                key={`${sp.timestamp}-${idx}`}
                className="rounded-2xl border border-orange-200 bg-orange-50/55 p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#172033]">{sp.label}</span>
                  <div className="flex items-center gap-1.5">
                    <span className="rounded-full border border-[#E2EDE8] bg-white px-2 py-0.5 text-[10px] uppercase font-semibold text-[#078B68]">
                      {sp.source_phase}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        sp.severity === 'Critical'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-orange-100 text-orange-800'
                      }`}
                    >
                      {sp.severity}
                    </span>
                  </div>
                </div>
                <div className="mt-2 flex items-center gap-3 text-xs">
                  <span className="font-display text-base font-bold text-orange-700">
                    {sp.aqi} AQI
                  </span>
                  <span className="text-[#64748B]">
                    Baseline: {sp.baseline_aqi} (+{sp.delta}) · z = {sp.z_score}
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] text-[#172033]/85">{sp.probable_cause}</p>
              </div>
            ))}
          </div>
        )}
      </GlassCard>
    </div>
  )
}
