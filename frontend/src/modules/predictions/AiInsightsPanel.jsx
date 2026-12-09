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
  } = predictions

  return (
    <div className="space-y-5">
      {/* Model Transparency & Confidence Header */}
      <GlassCard
        className={
          meta?.is_demo
            ? 'border-amber-400/35 bg-amber-950/15'
            : 'border-teal-400/30 bg-teal-950/15'
        }
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <BrainCircuit className="h-5 w-5 text-emerald-400" />
              <h3 className="font-display text-base font-bold text-white">
                AI Model Telemetry & Transparency
              </h3>
              <DataSourceBadge isDemo={meta?.is_demo} label={meta?.prediction_mode} />
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">{meta?.transparency_note}</p>
            <p className="text-[11px] text-slate-400">
              Engine: <span className="text-slate-200 font-medium">{meta?.model_name}</span> · Mode:{' '}
              <span className="text-cyan-300 font-medium">{meta?.prediction_mode}</span>
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 shrink-0">
            <div className="rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-center">
              <p className="text-[10px] text-slate-400">Val MAE</p>
              <p className="font-display text-sm font-bold text-emerald-300">{meta?.mae}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-center">
              <p className="text-[10px] text-slate-400">Val RMSE</p>
              <p className="font-display text-sm font-bold text-cyan-300">{meta?.rmse}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-center">
              <p className="text-[10px] text-slate-400">R² Fit</p>
              <p className="font-display text-sm font-bold text-white">{meta?.r2_score}</p>
            </div>
          </div>
        </div>
      </GlassCard>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* AI Pattern Explanations */}
        <GlassCard>
          <div className="mb-3.5 flex items-center gap-2">
            <Sparkles className="h-4.5 w-4.5 text-cyan-400" />
            <h3 className="font-display text-base font-bold text-white">
              AI-Generated Pattern Explanations
            </h3>
          </div>
          <div className="space-y-3">
            {ai_explanations.map((exp, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-white/10 bg-slate-900/55 p-3 text-xs text-slate-200 leading-relaxed"
              >
                {exp}
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Possible Pollution Contributors */}
        <GlassCard>
          <div className="mb-3.5 flex items-center gap-2">
            <Factory className="h-4.5 w-4.5 text-emerald-400" />
            <h3 className="font-display text-base font-bold text-white">
              Possible Pollution Contributors
            </h3>
          </div>
          <div className="space-y-3.5">
            {contributors.map((item) => (
              <div key={item.name} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white">{item.name}</span>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                        item.impact_level === 'High'
                          ? 'bg-orange-500/20 text-orange-200'
                          : item.impact_level === 'Moderate'
                          ? 'bg-cyan-500/20 text-cyan-200'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {item.impact_level}
                    </span>
                    <span className="font-display font-bold text-teal-300">
                      {item.share_percent}%
                    </span>
                  </div>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-teal-400 to-cyan-400"
                    style={{ width: `${Math.min(100, item.share_percent)}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-400">{item.description}</p>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Pollution Spike Detection */}
      <GlassCard>
        <div className="mb-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="h-4.5 w-4.5 text-orange-400" />
            <h3 className="font-display text-base font-bold text-white">
              Pollution Spike Detection (Z-Score Anomaly Scan)
            </h3>
          </div>
          <span className="text-xs text-slate-400">{spikes.length} anomalies flagged</span>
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
                className="rounded-xl border border-orange-400/25 bg-orange-950/15 p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-white">{sp.label}</span>
                  <div className="flex items-center gap-1.5">
                    <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[10px] uppercase font-semibold text-cyan-300">
                      {sp.source_phase}
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                        sp.severity === 'Critical'
                          ? 'bg-red-500/25 text-red-200'
                          : 'bg-orange-500/25 text-orange-200'
                      }`}
                    >
                      {sp.severity}
                    </span>
                  </div>
                </div>
                <div className="mt-2 flex items-center gap-3 text-xs">
                  <span className="font-display text-base font-bold text-orange-300">
                    {sp.aqi} AQI
                  </span>
                  <span className="text-slate-400">
                    Baseline: {sp.baseline_aqi} (+{sp.delta}) · z = {sp.z_score}
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] text-slate-300">{sp.probable_cause}</p>
              </div>
            ))}
          </div>
        )}
      </GlassCard>
    </div>
  )
}
