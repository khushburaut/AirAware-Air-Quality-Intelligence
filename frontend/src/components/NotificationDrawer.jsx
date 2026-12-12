import React from 'react'
import { X, BellRing, AlertTriangle, Info, ArrowRight } from 'lucide-react'

export function NotificationDrawer({ open, onClose, alerts = [], spikes = [], onOpenAlertsPage }) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-xs" onClick={onClose} />
      <div className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#E2EDE8] bg-white p-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E2EDE8] pb-3.5">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#E8F8F1] text-[#078B68]">
              <BellRing className="h-4.5 w-4.5" />
            </div>
            <h3 className="font-display text-base font-bold text-[#172033]">
              Alerts & Spike Notifications
            </h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F5FAF8] hover:text-[#172033] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 flex-1 space-y-3 overflow-y-auto pr-1">
          {alerts.length === 0 && spikes.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#CBE0D6] bg-[#F5FAF8] p-6 text-center text-xs text-[#64748B]">
              No active AQI threshold alerts or pollution spikes for your current settings.
            </div>
          ) : (
            <>
              {alerts.map((a) => (
                <div
                  key={a.id}
                  className={`rounded-2xl border p-3.5 ${
                    a.severity === 'critical'
                      ? 'border-red-200 bg-red-50/70'
                      : a.severity === 'warning'
                      ? 'border-amber-200 bg-amber-50/70'
                      : 'border-[#CFE7DC] bg-[#E8F8F1]/60'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {a.severity === 'info' ? (
                      <Info className="h-4 w-4 text-[#078B68] mt-0.5 shrink-0" />
                    ) : (
                      <AlertTriangle
                        className={`h-4 w-4 mt-0.5 shrink-0 ${
                          a.severity === 'critical' ? 'text-red-600' : 'text-amber-600'
                        }`}
                      />
                    )}
                    <div>
                      <p className="text-xs font-semibold text-[#172033]">{a.title}</p>
                      <p className="mt-1 text-xs text-[#64748B] leading-relaxed">{a.message}</p>
                    </div>
                  </div>
                </div>
              ))}

              {spikes.slice(0, 4).map((sp, idx) => (
                <div
                  key={`${sp.timestamp}-${idx}`}
                  className="rounded-2xl border border-orange-200 bg-orange-50/60 p-3.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-orange-800">
                      Spike Detected · {sp.label}
                    </span>
                    <span className="rounded-full bg-orange-100 border border-orange-200 px-2 py-0.5 text-[10px] font-bold text-orange-800">
                      AQI {sp.aqi} ({sp.delta >= 0 ? `+${sp.delta}` : sp.delta})
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#64748B]">{sp.probable_cause}</p>
                </div>
              ))}
            </>
          )}
        </div>

        {onOpenAlertsPage && (
          <div className="mt-4 pt-3 border-t border-[#E2EDE8]">
            <button
              onClick={() => {
                onClose()
                onOpenAlertsPage()
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-[#078B68] py-2.5 text-xs font-semibold text-white hover:bg-[#067054] transition cursor-pointer"
            >
              Open Smart Alerts & Advisory <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
