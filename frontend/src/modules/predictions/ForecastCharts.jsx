import React, { useMemo, useState } from 'react'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts'
import { GlassCard } from '../../components/GlassCard'
import { EmptyState } from '../../components/StateBanner'

const LIGHT_TOOLTIP_STYLE = {
  backgroundColor: '#FFFFFF',
  border: '1px solid #E2EDE8',
  borderRadius: '14px',
  fontSize: '12px',
  color: '#172033',
  boxShadow: '0 10px 25px -8px rgba(23, 32, 51, 0.14)',
}

export function Forecast24hChart({ hourly24h = [] }) {
  const [chartType, setChartType] = useState('line')

  if (!hourly24h.length) {
    return (
      <EmptyState
        title="No 24-hour forecast available"
        description="Forecast data will appear once telemetry loads."
      />
    )
  }

  return (
    <GlassCard>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-base font-bold text-[#172033]">
            24-Hour AI AQI Prediction
          </h3>
          <p className="text-xs text-[#64748B]">
            Scikit-learn ensemble forecast with 95% confidence bounds (UTC)
          </p>
        </div>
        <div className="flex rounded-full border border-[#E2EDE8] bg-[#F5FAF8] p-0.5">
          {['line', 'bar'].map((t) => (
            <button
              key={t}
              onClick={() => setChartType(t)}
              className={`rounded-full px-3 py-1 text-xs font-medium capitalize transition cursor-pointer ${
                chartType === t
                  ? 'bg-[#078B68] text-white shadow-2xs'
                  : 'text-[#64748B] hover:text-[#172033]'
              }`}
            >
              {t} Chart
            </button>
          ))}
        </div>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {chartType === 'line' ? (
            <AreaChart data={hourly24h} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="aqiGradLight" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10A77B" stopOpacity={0.32} />
                  <stop offset="95%" stopColor="#10A77B" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2EDE8" />
              <XAxis dataKey="label" tick={{ fill: '#64748B', fontSize: 11 }} interval={2} />
              <YAxis tick={{ fill: '#64748B', fontSize: 11 }} />
              <Tooltip
                contentStyle={LIGHT_TOOLTIP_STYLE}
                formatter={(val, name, props) => {
                  if (name === 'predicted_aqi') {
                    return [
                      `${val} AQI (PM2.5 ~${props.payload.pm25_est} µg/m³, ${props.payload.confidence}% conf)`,
                      'Predicted AQI',
                    ]
                  }
                  if (name === 'upper_bound') return [`${val} AQI`, 'Upper 95% CI']
                  if (name === 'lower_bound') return [`${val} AQI`, 'Lower 95% CI']
                  return [val, name]
                }}
              />
              <Area
                type="monotone"
                dataKey="upper_bound"
                stroke="#94A3B8"
                strokeDasharray="4 4"
                fill="transparent"
              />
              <Area
                type="monotone"
                dataKey="lower_bound"
                stroke="#94A3B8"
                strokeDasharray="4 4"
                fill="transparent"
              />
              <Area
                type="monotone"
                dataKey="predicted_aqi"
                stroke="#078B68"
                strokeWidth={2.5}
                fill="url(#aqiGradLight)"
              />
            </AreaChart>
          ) : (
            <BarChart data={hourly24h} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2EDE8" />
              <XAxis dataKey="label" tick={{ fill: '#64748B', fontSize: 11 }} interval={2} />
              <YAxis tick={{ fill: '#64748B', fontSize: 11 }} />
              <Tooltip
                contentStyle={LIGHT_TOOLTIP_STYLE}
                formatter={(val, _n, props) => [
                  `${val} AQI (PM2.5 ~${props.payload.pm25_est} µg/m³)`,
                  'Predicted AQI',
                ]}
              />
              <Bar dataKey="predicted_aqi" radius={[6, 6, 0, 0]}>
                {hourly24h.map((entry, idx) => (
                  <Cell key={idx} fill={entry.color || '#078B68'} />
                ))}
              </Bar>
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </GlassCard>
  )
}

export function Forecast7DayChart({ daily7d = [] }) {
  if (!daily7d.length) return null

  return (
    <GlassCard>
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="font-display text-base font-bold text-[#172033]">
            7-Day Pollution Forecast
          </h3>
          <p className="text-xs text-[#64748B]">Daily average AQI with confidence decay</p>
        </div>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={daily7d} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2EDE8" />
            <XAxis dataKey="day_label" tick={{ fill: '#64748B', fontSize: 11 }} />
            <YAxis tick={{ fill: '#64748B', fontSize: 11 }} />
            <Tooltip
              contentStyle={LIGHT_TOOLTIP_STYLE}
              formatter={(val, _name, props) => [
                `${val} AQI (${props.payload.category}, Conf: ${props.payload.confidence}%)`,
                'Avg AQI',
              ]}
            />
            <Bar dataKey="avg_aqi" radius={[8, 8, 0, 0]}>
              {daily7d.map((d, idx) => (
                <Cell key={idx} fill={d.color || '#10A77B'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
        {daily7d.map((d) => (
          <div
            key={d.date}
            className="rounded-xl border border-[#E2EDE8] bg-[#F5FAF8] p-2.5 text-center"
          >
            <p className="text-[11px] font-semibold text-[#172033]">{d.day_label}</p>
            <p className="mt-1 font-display text-lg font-bold" style={{ color: d.color }}>
              {d.avg_aqi}
            </p>
            <p className="text-[10px] text-[#64748B]">
              {d.min_aqi}–{d.max_aqi} · {d.confidence}% conf
            </p>
          </div>
        ))}
      </div>
    </GlassCard>
  )
}

export function HistoricalTrendsChart({ historicalTrends = [] }) {
  const [range, setRange] = useState('7d')
  const [metric, setMetric] = useState('aqi')
  const [selectedDate, setSelectedDate] = useState('')

  const availableDates = useMemo(() => {
    const set = new Set(historicalTrends.map((h) => h.timestamp.slice(0, 10)))
    return Array.from(set)
  }, [historicalTrends])

  const filteredData = useMemo(() => {
    if (!historicalTrends.length) return []
    if (selectedDate) {
      return historicalTrends.filter((h) => h.timestamp.startsWith(selectedDate))
    }
    if (range === '24h') return historicalTrends.slice(-24)
    if (range === '7d') return historicalTrends.slice(-168).filter((_, idx) => idx % 3 === 0)
    return historicalTrends.filter((_, idx) => idx % 6 === 0)
  }, [historicalTrends, range, selectedDate])

  if (!historicalTrends.length) {
    return (
      <EmptyState
        title="No historical trend data"
        description="Historical telemetry is unavailable for this selection."
      />
    )
  }

  return (
    <GlassCard>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-base font-bold text-[#172033]">
            Historical Pollution Trends & Analytics
          </h3>
          <p className="text-xs text-[#64748B]">
            Filter by horizon, specific date, or pollutant metric (AQI, PM2.5, PM10, NO₂, O₃)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={metric}
            onChange={(e) => setMetric(e.target.value)}
            className="rounded-full border border-[#E2EDE8] bg-[#F5FAF8] px-3 py-1.5 text-xs font-medium text-[#172033] focus:border-[#078B68] focus:outline-none"
          >
            <option value="aqi">AQI Index</option>
            <option value="pm25">PM2.5 (µg/m³)</option>
            <option value="pm10">PM10 (µg/m³)</option>
            <option value="no2">NO₂ (µg/m³)</option>
            <option value="o3">O₃ (µg/m³)</option>
          </select>

          <div className="flex rounded-full border border-[#E2EDE8] bg-[#F5FAF8] p-0.5">
            {['24h', '7d', '14d'].map((r) => (
              <button
                key={r}
                onClick={() => {
                  setSelectedDate('')
                  setRange(r)
                }}
                className={`rounded-full px-3 py-1 text-xs font-medium uppercase cursor-pointer transition ${
                  range === r && !selectedDate
                    ? 'bg-[#078B68] text-white'
                    : 'text-[#64748B] hover:text-[#172033]'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <select
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="rounded-full border border-[#E2EDE8] bg-[#F5FAF8] px-3 py-1.5 text-xs font-medium text-[#172033] focus:border-[#078B68] focus:outline-none"
          >
            <option value="">All Dates</option>
            {availableDates.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={filteredData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2EDE8" />
            <XAxis
              dataKey="label"
              tick={{ fill: '#64748B', fontSize: 11 }}
              minTickGap={28}
            />
            <YAxis tick={{ fill: '#64748B', fontSize: 11 }} />
            <Tooltip contentStyle={LIGHT_TOOLTIP_STYLE} />
            <Line
              type="monotone"
              dataKey={metric}
              stroke="#078B68"
              strokeWidth={2.4}
              dot={false}
              activeDot={{ r: 5, fill: '#10A77B' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </GlassCard>
  )
}
