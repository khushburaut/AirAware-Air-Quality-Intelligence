import React from 'react'
import { X, BellRing, AlertTriangle, Info } from 'lucide-react'

export function NotificationDrawer({ open, onClose, alerts = [], spikes = [] }) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-black/55 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#081326] p-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
          <div className="flex items-center gap-2">
            <BellRing className="h-5 w-5 text-teal-400" />
            <h3 className="font-display text-base font-bold text-white">
              Alerts & Spike Notifications
            </h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 flex-1 space-y-3 overflow-y-auto pr-1">
          {alerts.length === 0 && spikes.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-700 p-6 text-center text-xs text-slate-400">
              No active AQI threshold alerts or pollution spikes for your current settings.
            </div>
          ) : (
            <>
              {alerts.map((a) => (
                <div
                  key={a.id}
                  className={`rounded-xl border p-3.5 ${
                    a.severity === 'critical'
                      ? 'border-red-500/35 bg-red-950/30'
                      : a.severity === 'warning'
                      ? 'border-amber-400/35 bg-amber-950/25'
                      : 'border-cyan-400/30 bg-cyan-950/25'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {a.severity === 'info' ? (
                      <Info className="h-4 w-4 text-cyan-300 mt-0.5 shrink-0" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 text-amber-300 mt-0.5 shrink-0" />
                    )}
                    <div>
                      <p className="text-xs font-semibold text-white">{a.title}</p>
                      <p className="mt-1 text-xs text-slate-300 leading-relaxed">{a.message}</p>
                    </div>
                  </div>
                </div>
              ))}

              {spikes.slice(0, 4).map((sp, idx) => (
                <div
                  key={`${sp.timestamp}-${idx}`}
                  className="rounded-xl border border-white/10 bg-slate-900/70 p-3.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-orange-300">
                      Spike Detected · {sp.label}
                    </span>
                    <span className="rounded-md bg-orange-500/20 px-2 py-0.5 text-[10px] font-bold text-orange-200">
                      AQI {sp.aqi} ({sp.delta >= 0 ? `+${sp.delta}` : sp.delta})
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">{sp.probable_cause}</p>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
