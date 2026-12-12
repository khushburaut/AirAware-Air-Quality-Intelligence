import React, { useEffect, useRef } from 'react'
import {
  Forecast24hChart,
  Forecast7DayChart,
  HistoricalTrendsChart,
} from '../modules/predictions/ForecastCharts'
import { AiInsightsPanel } from '../modules/predictions/AiInsightsPanel'
import { DataSourceBadge } from '../components/DataSourceBadge'

export function PredictionsPage({ predictions, focusAnalytics = false }) {
  const analyticsRef = useRef(null)

  useEffect(() => {
    if (focusAnalytics && analyticsRef.current) {
      analyticsRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [focusAnalytics])

  if (!predictions) return null

  return (
    <div className="space-y-6 animate-page-enter">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#078B68]">
            Module 2 · Predict {focusAnalytics ? '· Analytics' : ''}
          </p>
          <h1 className="font-display text-2xl font-bold text-[#172033]">
            {focusAnalytics ? 'Pollution Analytics & Historical Trends' : 'AI Pollution Prediction & Intelligence'}
          </h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            {predictions.pattern_summary}
          </p>
        </div>
        <DataSourceBadge
          isDemo={predictions.model_metadata?.is_demo}
          label={predictions.model_metadata?.prediction_mode}
        />
      </div>

      {/* Model Transparency, Explanations, Contributors & Spikes */}
      <AiInsightsPanel predictions={predictions} />

      {/* Interactive 24h & 7d Forecasts */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Forecast24hChart hourly24h={predictions.hourly_24h} />
        <Forecast7DayChart daily7d={predictions.daily_7d} />
      </div>

      {/* Historical Trends with Date & Metric Filters */}
      <div ref={analyticsRef}>
        <HistoricalTrendsChart historicalTrends={predictions.historical_trends} />
      </div>
    </div>
  )
}
