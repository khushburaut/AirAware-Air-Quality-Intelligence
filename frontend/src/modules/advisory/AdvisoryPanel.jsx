import React, { useState } from 'react'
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
  BellRing,
  SlidersHorizontal,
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
      pill: 'bg-[#E8F8F1] text-[#078B68] border-[#B9E8D3]',
    }
  }
  if (status === 'Caution') {
    return {
      icon: AlertCircle,
      pill: 'bg-amber-50 text-amber-800 border-amber-200',
    }
  }
  return {
    icon: Ban,
    pill: 'bg-red-50 text-red-700 border-red-200',
  }
}

export function AdvisoryPanel({
  advisory,
  monitoring,
  predictions,
  settings,
  onChangeProfile,
  onUpdateThreshold,
  onToast,
}) {
  const [thresholdDraft, setThresholdDraft] = useState(settings?.aqi_alert_threshold ?? 150)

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
    if (onToast) onToast('Exported JSON air quality report')
  }

  const spikes = predictions?.spikes || []

  return (
    <div className="space-y-5">
      {/* Top Advisory Hero & Profile Switcher */}
      <GlassCard className="border-[#CFE7DC] bg-gradient-to-br from-white to-[#E8F8F1]/55">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#E8F8F1] text-[#078B68]">
                <HeartPulse className="h-4.5 w-4.5" />
              </div>
              <h3 className="font-display text-lg font-bold text-[#172033]">
                Smart Health Advisory — {advisory.location.name}
              </h3>
              <AqiBadge category={advisory.category} />
            </div>
            <p className="text-sm text-[#172033]/90 leading-relaxed">{advisory.health_summary}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={downloadMdUrl}
              download
              onClick={() => onToast && onToast('Downloading Markdown health report...')}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#078B68] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#067054] transition"
            >
              <Download className="h-3.5 w-3.5" />
              Download Report (.md)
            </a>
            <button
              onClick={handleDownloadJson}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E2EDE8] bg-white px-3.5 py-2 text-xs font-semibold text-[#172033] hover:bg-[#E8F8F1] hover:border-[#B9E8D3] transition cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5 text-[#078B68]" />
              Export JSON
            </button>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E2EDE8] bg-white px-3.5 py-2 text-xs font-semibold text-[#172033] hover:bg-[#E8F8F1] transition cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5 text-[#64748B]" />
              Print
            </button>
          </div>
        </div>

        {/* Profile quick-selector */}
        <div className="mt-4 pt-4 border-t border-[#E2EDE8] flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[#64748B] mr-1">Sensitivity Profile:</span>
          {PROFILES.map((p) => {
            const active = (settings?.sensitivity_profile || advisory.sensitivity_profile) === p.id
            return (
              <button
                key={p.id}
                onClick={() => onChangeProfile && onChangeProfile(p.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                  active
                    ? 'bg-[#078B68] text-white shadow-2xs'
                    : 'bg-white text-[#64748B] border border-[#E2EDE8] hover:border-[#078B68]/40 hover:text-[#078B68]'
                }`}
              >
                {p.label}
              </button>
            )
          })}
        </div>
      </GlassCard>

      {/* Smart Alerts & Notification Preferences */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <GlassCard className="lg:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BellRing className="h-4.5 w-4.5 text-[#078B68]" />
              <h4 className="font-display text-base font-bold text-[#172033]">
                Real-Time Pollution Alerts & History
              </h4>
            </div>
            <span className="rounded-full bg-[#E8F8F1] px-2.5 py-0.5 text-[11px] font-semibold text-[#078B68]">
              {advisory.alerts?.length || 0} active
            </span>
          </div>

          <div className="space-y-2.5">
            {advisory.alerts?.length ? (
              advisory.alerts.map((al) => (
                <div
                  key={al.id}
                  className={`rounded-2xl border p-3.5 ${
                    al.severity === 'critical'
                      ? 'border-red-200 bg-red-50/70'
                      : al.severity === 'warning'
                      ? 'border-amber-200 bg-amber-50/70'
                      : 'border-[#CFE7DC] bg-[#E8F8F1]/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-[#172033]">{al.title}</p>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        al.severity === 'critical'
                          ? 'bg-red-100 text-red-700'
                          : al.severity === 'warning'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-[#E8F8F1] text-[#078B68]'
                      }`}
                    >
                      {al.severity}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#64748B] leading-relaxed">{al.message}</p>
                </div>
              ))
            ) : (
              <div className="rounded-2xl border border-[#CFE7DC] bg-[#E8F8F1]/50 p-4 text-xs text-[#078B68]">
                Air quality is currently below your alert threshold of{' '}
                <strong>{settings?.aqi_alert_threshold ?? 150} AQI</strong>.
              </div>
            )}

            {spikes.slice(0, 2).map((sp, i) => (
              <div
                key={`${sp.timestamp}-${i}`}
                className="flex items-center justify-between rounded-xl border border-[#E2EDE8] bg-[#F5FAF8] px-3.5 py-2.5 text-xs"
              >
                <div>
                  <p className="font-semibold text-[#172033]">Spike Log · {sp.label}</p>
                  <p className="text-[11px] text-[#64748B]">{sp.probable_cause}</p>
                </div>
                <span className="font-display font-bold text-orange-700">{sp.aqi} AQI</span>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard className="lg:col-span-5 flex flex-col justify-between">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <SlidersHorizontal className="h-4.5 w-4.5 text-[#078B68]" />
              <h4 className="font-display text-base font-bold text-[#172033]">
                Alert Threshold Preferences
              </h4>
            </div>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Trigger personalized warnings whenever ambient or forecasted AQI exceeds your threshold.
            </p>
            <div className="mt-4 rounded-2xl border border-[#E2EDE8] bg-[#F5FAF8] p-4">
              <div className="flex items-center justify-between text-xs font-semibold text-[#172033] mb-2">
                <span>AQI Trigger Threshold</span>
                <span className="rounded-full bg-[#E8F8F1] px-2.5 py-0.5 text-[#078B68]">
                  {thresholdDraft} AQI
                </span>
              </div>
              <input
                type="range"
                min={50}
                max={350}
                step={10}
                value={thresholdDraft}
                onChange={(e) => setThresholdDraft(Number(e.target.value))}
                className="w-full accent-[#078B68]"
              />
              <div className="flex justify-between text-[10px] text-[#64748B] mt-1">
                <span>50 (Strict)</span>
                <span>150 (Moderate)</span>
                <span>350 (Severe)</span>
              </div>
            </div>
          </div>

          {onUpdateThreshold && (
            <button
              onClick={() => onUpdateThreshold(thresholdDraft)}
              className="mt-4 w-full rounded-full bg-[#078B68] py-2.5 text-xs font-semibold text-white hover:bg-[#067054] transition cursor-pointer"
            >
              Apply Threshold Alert
            </button>
          )}
        </GlassCard>
      </div>

      {/* Daily Summary & Safer Outdoor Times */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <GlassCard>
          <div className="mb-3 flex items-center gap-2">
            <Clock className="h-4.5 w-4.5 text-[#078B68]" />
            <h4 className="font-display text-base font-bold text-[#172033]">
              Safer Outdoor Activity Windows (Next 24h)
            </h4>
          </div>
          <div className="space-y-2.5">
            {advisory.safer_windows?.map((win, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#E2EDE8] bg-[#F5FAF8] p-3.5"
              >
                <div>
                  <p className="text-xs font-bold text-[#078B68]">
                    {win.start_time} – {win.end_time} UTC
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#64748B]">{win.reason}</p>
                </div>
                <div className="text-right shrink-0">
                  <span className="font-display text-base font-bold text-[#172033]">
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
            <ShieldCheck className="h-4.5 w-4.5 text-[#078B68]" />
            <h4 className="font-display text-base font-bold text-[#172033]">
              Daily Air Quality Summary & Mask Guidance
            </h4>
          </div>
          <p className="rounded-2xl border border-[#E2EDE8] bg-[#F5FAF8] p-3.5 text-xs text-[#172033] leading-relaxed">
            {advisory.daily_summary}
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold text-[#078B68] mb-2">Health Guidance</p>
              <ul className="space-y-1.5 text-xs text-[#64748B]">
                {advisory.general_advice?.map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#10A77B]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs font-semibold text-[#078B68] mb-2">Precaution Checklist</p>
              <ul className="space-y-1.5 text-xs text-[#64748B]">
                {advisory.precautions?.map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#078B68]" />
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
        <h4 className="font-display text-base font-bold text-[#172033] mb-3.5">
          Outdoor Activity Recommendations
        </h4>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {advisory.activities?.map((act) => {
            const st = statusStyle(act.status)
            const Icon = st.icon
            return (
              <div
                key={act.activity}
                className="rounded-2xl border border-[#E2EDE8] bg-[#F5FAF8] p-3.5 flex flex-col justify-between"
              >
                <div>
                  <span className="text-xs font-bold text-[#172033]">{act.activity}</span>
                  <div>
                    <span
                      className={`mt-2 inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${st.pill}`}
                    >
                      <Icon className="h-3 w-3" />
                      {act.status}
                    </span>
                  </div>
                  <p className="mt-2.5 text-[11px] text-[#64748B] leading-relaxed">
                    {act.guidance}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </GlassCard>

      {/* Informational Disclaimer */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-[#E2EDE8] bg-white px-4 py-3 text-[11px] text-[#64748B]">
        <Info className="h-4 w-4 shrink-0 text-[#078B68] mt-0.5" />
        <p>{advisory.disclaimer}</p>
      </div>
    </div>
  )
}
