import React from 'react'
import { AdvisoryPanel } from '../modules/advisory/AdvisoryPanel'
import { DataSourceBadge } from '../components/DataSourceBadge'

export function AdvisoryPage({ advisory, monitoring, settings, onSaveSettings }) {
  if (!advisory) return null

  const handleProfileSwitch = async (nextProfile) => {
    if (!onSaveSettings) return
    await onSaveSettings({
      ...settings,
      sensitivity_profile: nextProfile,
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
            Module 3 · Protect
          </p>
          <h1 className="font-display text-2xl font-bold text-white">
            Smart Health Advisory & Recommendations
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Personalized exposure guidance, safer outdoor windows, and downloadable reports
          </p>
        </div>
        <DataSourceBadge isDemo={advisory.is_demo} label={advisory.data_source} />
      </div>

      <AdvisoryPanel
        advisory={advisory}
        monitoring={monitoring}
        settings={settings}
        onChangeProfile={handleProfileSwitch}
      />
    </div>
  )
}
