import React from 'react'
import { AdvisoryPanel } from '../modules/advisory/AdvisoryPanel'
import { DataSourceBadge } from '../components/DataSourceBadge'

export function AdvisoryPage({ advisory, monitoring, predictions, settings, onSaveSettings, onToast }) {
  if (!advisory) return null

  const handleProfileSwitch = async (nextProfile) => {
    if (!onSaveSettings) return
    await onSaveSettings({
      ...settings,
      sensitivity_profile: nextProfile,
    })
    if (onToast) onToast(`Updated sensitivity profile to ${nextProfile}`)
  }

  const handleThresholdUpdate = async (nextThreshold) => {
    if (!onSaveSettings) return
    await onSaveSettings({
      ...settings,
      aqi_alert_threshold: nextThreshold,
    })
    if (onToast) onToast(`Alert threshold set to ${nextThreshold} AQI`)
  }

  return (
    <div className="space-y-6 animate-page-enter">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#078B68]">
            Module 3 · Protect
          </p>
          <h1 className="font-display text-2xl font-bold text-[#172033]">
            Smart Alerts & Health Advisory
          </h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Real-time pollution alerts, personalized exposure guidance, safer outdoor windows, and reports
          </p>
        </div>
        <DataSourceBadge isDemo={advisory.is_demo} label={advisory.data_source} />
      </div>

      <AdvisoryPanel
        advisory={advisory}
        monitoring={monitoring}
        predictions={predictions}
        settings={settings}
        onChangeProfile={handleProfileSwitch}
        onUpdateThreshold={handleThresholdUpdate}
        onToast={onToast}
      />
    </div>
  )
}
