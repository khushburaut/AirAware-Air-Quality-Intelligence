import React from 'react'
import {
  ShieldCheck,
  Download,
  Clock,
  CheckCircle2,
  AlertCircle,
  Ban,
  FileText,
  Printer,
  HeartPulse,
  Info,
} from 'lucide-react'
import { GlassCard } from '../../components/GlassCard'
import { AqiBadge } from '../../components/AqiBadge'
import { api } from '../../services/api'

const PROFILES = [
  { id: 'general', label: 'General Adult' },
  { id: 'respiratory', label: 'Respiratory Sensitive' },
  { id: 'elderly', label: 'Older Adults (65+)' },
  { id: 'children', label: 'Children' },
  { id: 'athlete', label: 'Outdoor Athlete' },
]

function statusStyle(status) {
  if (status === 'Recommended') {
    return {
      icon: CheckCircle2,
      pill: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/35',
    }
  }
  if (status === 'Caution') {
    return {
      icon: AlertCircle,
      pill: 'bg-amber-500/20 text-amber-200 border-amber-400/35',
    }
  }
  return {
    icon: Ban,
    pill: 'bg-red-500/20 text-red-200 border-red-400/35',
  }
}

export function AdvisoryPanel({ advisory, monitoring, settings, onChangeProfile }) {
  if (!advisory) return null

  const downloadMdUrl = api.getReportDownloadUrl(advisory.location, {
    profile: advisory.sensitivity_profile,
    demo: advisory.is_demo,
  })

  const handleDownloadJson = () => {
    const payload = {
      generated_at: new Date().toISOString(),
      location: advisory.location,
      current_aqi: advisory.current_aqi,
      category: advisory.category,
      pollutants: monitoring?.pollutants || {},
      weather: monitoring?.weather || {},
      advisory,
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `AirAware_Summary_${advisory.location.name.replace(/\s+/g, '_')}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-5">
      {/* Top Advisory Hero & Profile Switcher */}
      <GlassCard className="border-teal-400/25">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <HeartPulse className="h-5 w-5 text-emerald-400" />
              <h3 className="font-display text-lg font-bold text-white">
                Smart Health Advisory — {advisory.location.name}
              </h3>
              <AqiBadge category={advisory.category} />
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">{advisory.health_summary}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={downloadMdUrl}
              download
              className="inline-flex items-center gap-1.5 rounded-xl border border-teal-400/35 bg-teal-500/20 px-3.5 py-2 text-xs font-semibold text-emerald-200 hover:bg-teal-500/30 transition"
            >
              <Download className="h-3.5 w-3.5" />
              Download Report (.md)
            </a>
            <button
              onClick={handleDownloadJson}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10 transition cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5" />
              Export JSON
            </button>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10 transition cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              Print
            </button>
          </div>
        </div>

        {/* Profile quick-selector */}
        <div className="mt-4 pt-4 border-t border-white/10 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-400 mr-1">Sensitivity Profile:</span>
          {PROFILES.map((p) => {
            const active = (settings?.sensitivity_profile || advisory.sensitivity_profile) === p.id
            return (
              <button
                key={p.id}
                onClick={() => onChangeProfile && onChangeProfile(p.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                  active
                    ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40'
                    : 'bg-slate-900/60 text-slate-400 border border-white/10 hover:text-white'
                }`}
              >
                {p.label}
              </button>
            )
          })}
        </div>
      </GlassCard>

      {/* Personalized Alerts */}
      {advisory.alerts?.length > 0 && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {advisory.alerts.map((al) => (
            <div
              key={al.id}
              className={`rounded-2xl border p-4 ${
                al.severity === 'critical'
                  ? 'border-red-500/40 bg-red-950/30'
                  : al.severity === 'warning'
                  ? 'border-amber-400/35 bg-amber-950/25'
                  : 'border-cyan-400/30 bg-cyan-950/20'
              }`}
            >
              <p className="text-xs font-bold text-white">{al.title}</p>
              <p className="mt-1 text-xs text-slate-200 leading-relaxed">{al.message}</p>
            </div>
          ))}
        </div>
      )}

      {/* Daily Summary & Safer Outdoor Times */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <GlassCard>
          <div className="mb-3 flex items-center gap-2">
            <Clock className="h-4.5 w-4.5 text-cyan-400" />
            <h4 className="font-display text-base font-bold text-white">
              Safer Outdoor Activity Windows (Next 24h)
            </h4>
          </div>
          <div className="space-y-2.5">
            {advisory.safer_windows?.map((win, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-900/55 p-3"
              >
                <div>
                  <p className="text-xs font-bold text-emerald-300">
                    {win.start_time} – {win.end_time} UTC
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-300">{win.reason}</p>
                </div>
                <div className="text-right shrink-0">
                  <span className="font-display text-base font-bold text-white">
                    {win.avg_aqi}
                  </span>
                  <div className="mt-0.5">
                    <AqiBadge category={win.category} size="sm" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard>
          <div className="mb-3 flex items-center gap-2">
            <ShieldCheck className="h-4.5 w-4.5 text-emerald-400" />
            <h4 className="font-display text-base font-bold text-white">
              Daily Air Quality Summary & Guidance
            </h4>
          </div>
          <p className="rounded-xl border border-white/10 bg-slate-900/60 p-3.5 text-xs text-slate-200 leading-relaxed">
            {advisory.daily_summary}
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold text-cyan-300 mb-2">Health Guidance</p>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {advisory.general_advice?.map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs font-semibold text-emerald-300 mb-2">Precaution Checklist</p>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {advisory.precautions?.map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Outdoor Activity Recommendations */}
      <GlassCard>
        <h4 className="font-display text-base font-bold text-white mb-3.5">
          Outdoor Activity Recommendations
        </h4>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {advisory.activities?.map((act) => {
            const st = statusStyle(act.status)
            const Icon = st.icon
            return (
              <div
                key={act.activity}
                className="rounded-xl border border-white/10 bg-slate-900/55 p-3.5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-white">{act.activity}</span>
                  </div>
                  <span
                    className={`mt-2 inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${st.pill}`}
                  >
                    <Icon className="h-3 w-3" />
                    {act.status}
                  </span>
                  <p className="mt-2.5 text-[11px] text-slate-300 leading-relaxed">
                    {act.guidance}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </GlassCard>

      {/* Informational Disclaimer */}
      <div className="flex items-start gap-2.5 rounded-xl border border-slate-700/70 bg-slate-900/50 px-4 py-3 text-[11px] text-slate-400">
        <Info className="h-4 w-4 shrink-0 text-cyan-400 mt-0.5" />
        <p>{advisory.disclaimer}</p>
      </div>
    </div>
  )
}
