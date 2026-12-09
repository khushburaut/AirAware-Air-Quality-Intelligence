import React, { useState, useEffect } from 'react'
import { Save, Database, CheckCircle2, FlaskConical, MapPin } from 'lucide-react'
import { GlassCard } from '../components/GlassCard'
import { api } from '../services/api'

export function SettingsPage({ settings, location, onSaveSettings }) {
  const [form, setForm] = useState(settings)
  const [saving, setSaving] = useState(false)
  const [savedMsg, setSavedMsg] = useState('')
  const [snapshots, setSnapshots] = useState([])

  useEffect(() => {
    setForm(settings)
  }, [settings])

  useEffect(() => {
    api
      .getHistorySnapshots()
      .then((res) => setSnapshots(res.snapshots || []))
      .catch(() => setSnapshots([]))
  }, [location])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setSavedMsg('')
    try {
      await onSaveSettings(form)
      setSavedMsg('Preferences saved to SQLite database.')
    } finally {
      setSaving(false)
    }
  }

  const useCurrentCityAsDefault = () => {
    setForm((prev) => ({
      ...prev,
      default_city: location.name,
      default_lat: location.latitude,
      default_lon: location.longitude,
    }))
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-teal-400">
          Preferences & System
        </p>
        <h1 className="font-display text-2xl font-bold text-white">Settings & Data Mode</h1>
        <p className="text-xs text-slate-400 mt-0.5">
          Configure health sensitivity profile, alert thresholds, and live vs simulated demo mode
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <GlassCard className="lg:col-span-7">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Display Name
                </label>
                <input
                  type="text"
                  value={form.user_name || ''}
                  onChange={(e) => setForm({ ...form, user_name: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-white focus:border-teal-400/50 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Health Sensitivity Profile
                </label>
                <select
                  value={form.sensitivity_profile || 'general'}
                  onChange={(e) => setForm({ ...form, sensitivity_profile: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-white focus:border-teal-400/50 focus:outline-none"
                >
                  <option value="general">General Healthy Adult</option>
                  <option value="respiratory">Asthma / Respiratory Sensitive</option>
                  <option value="elderly">Older Adults (65+)</option>
                  <option value="children">Children & Infants</option>
                  <option value="athlete">Outdoor Endurance Athlete</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  AQI Alert Threshold ({form.aqi_alert_threshold})
                </label>
                <input
                  type="range"
                  min={50}
                  max={350}
                  step={10}
                  value={form.aqi_alert_threshold || 150}
                  onChange={(e) =>
                    setForm({ ...form, aqi_alert_threshold: Number(e.target.value) })
                  }
                  className="w-full accent-teal-400"
                />
                <div className="flex justify-between text-[10px] text-slate-500">
                  <span>50 (Strict)</span>
                  <span>150 (Moderate Alert)</span>
                  <span>350 (Severe)</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Temperature Unit
                </label>
                <div className="flex rounded-xl border border-white/10 bg-slate-900/80 p-1">
                  {['C', 'F'].map((u) => (
                    <button
                      type="button"
                      key={u}
                      onClick={() => setForm({ ...form, preferred_unit_temp: u })}
                      className={`flex-1 rounded-lg py-1.5 text-xs font-semibold cursor-pointer ${
                        form.preferred_unit_temp === u
                          ? 'bg-teal-500/25 text-emerald-200'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      °{u}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Default City */}
            <div className="rounded-xl border border-white/10 bg-slate-900/50 p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-white flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-cyan-400" />
                  Default Startup Location: {form.default_city}
                </p>
                <p className="text-[11px] text-slate-400">
                  ({Number(form.default_lat).toFixed(3)}, {Number(form.default_lon).toFixed(3)})
                </p>
              </div>
              <button
                type="button"
                onClick={useCurrentCityAsDefault}
                className="rounded-lg border border-cyan-400/30 bg-cyan-500/15 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/25 cursor-pointer"
              >
                Set "{location.name}" as Default
              </button>
            </div>

            {/* Demo Mode Toggle */}
            <div className="rounded-xl border border-amber-400/25 bg-amber-950/15 p-3.5 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-amber-200 flex items-center gap-1.5">
                  <FlaskConical className="h-4 w-4" />
                  Simulated Demo Mode
                </p>
                <p className="text-[11px] text-slate-300 mt-0.5">
                  Toggle to test offline/simulated telemetry. All UI badges explicitly label simulated data.
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(form.demo_mode)}
                  onChange={(e) => setForm({ ...form, demo_mode: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500" />
              </label>
            </div>

            <div className="flex items-center justify-between pt-2">
              {savedMsg ? (
                <span className="inline-flex items-center gap-1.5 text-xs text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" /> {savedMsg}
                </span>
              ) : (
                <span />
              )}
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:opacity-95 transition cursor-pointer disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                {saving ? 'Saving...' : 'Save Preferences'}
              </button>
            </div>
          </form>
        </GlassCard>

        {/* SQLite Audit Log */}
        <GlassCard className="lg:col-span-5">
          <div className="mb-3 flex items-center gap-2">
            <Database className="h-4.5 w-4.5 text-cyan-400" />
            <h3 className="font-display text-base font-bold text-white">
              Recent SQLite Telemetry Snapshots
            </h3>
          </div>
          <p className="text-xs text-slate-400 mb-3">
            Persisted locally in <code className="text-teal-300">airaware.db</code> as you monitor cities.
          </p>
          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {snapshots.length === 0 ? (
              <p className="text-xs text-slate-500">No snapshots logged yet.</p>
            ) : (
              snapshots.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-slate-900/55 px-3 py-2 text-xs"
                >
                  <div>
                    <p className="font-semibold text-white">{s.city_name}</p>
                    <p className="text-[10px] text-slate-400">
                      {s.is_demo ? 'Simulated' : 'Live'} · PM2.5: {s.pm25} µg/m³
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="font-display font-bold text-teal-300">{s.aqi} AQI</span>
                    <p className="text-[10px] text-slate-500">{s.category}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </GlassCard>
      </div>
    </div>
  )
}
