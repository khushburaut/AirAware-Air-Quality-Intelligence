import React, { useState, useRef } from 'react'
import {
  ArrowRight,
  Search,
  MapPin,
  Wind,
  Droplets,
  Thermometer,
  Activity,
  BrainCircuit,
  Radar,
  BellRing,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  Mail,
  Phone,
  Globe,
  Github,
  Linkedin,
  Twitter,
  Send,
  Crosshair,
  Loader2,
} from 'lucide-react'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import heroCityPark from '../assets/hero-city-park.jpg'
import { AirAwareLogo } from '../assets/AirAwareLogo'
import { AqiBadge } from '../components/AqiBadge'
import { DataSourceBadge } from '../components/DataSourceBadge'
import { AnimatedNumber } from '../components/AnimatedNumber'
import { PollutionMap } from '../modules/monitor/PollutionMap'
import { api } from '../services/api'
import { useGeolocation } from '../hooks/useGeolocation'

const QUICK_CITIES = [
  { name: 'New Delhi', country: 'India', admin1: 'Delhi', latitude: 28.6139, longitude: 77.209 },
  { name: 'London', country: 'United Kingdom', admin1: 'England', latitude: 51.5072, longitude: -0.1276 },
  { name: 'Tokyo', country: 'Japan', admin1: 'Tokyo', latitude: 35.6762, longitude: 139.6503 },
  { name: 'New York', country: 'United States', admin1: 'New York', latitude: 40.7128, longitude: -74.006 },
]

const POLLUTANT_CARDS = [
  { key: 'pm25', label: 'PM2.5', unit: 'µg/m³', refMax: 60 },
  { key: 'pm10', label: 'PM10', unit: 'µg/m³', refMax: 100 },
  { key: 'no2', label: 'NO₂', unit: 'µg/m³', refMax: 80 },
  { key: 'o3', label: 'O₃', unit: 'µg/m³', refMax: 100 },
  { key: 'so2', label: 'SO₂', unit: 'µg/m³', refMax: 80 },
  { key: 'co', label: 'CO', unit: 'µg/m³', refMax: 2000 },
]

export function LandingPage({
  location,
  onSelectLocation,
  monitoring,
  predictions,
  advisory,
  loading,
  onOpenDashboard,
}) {
  const [cityQuery, setCityQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [searching, setSearching] = useState(false)
  const [contactSent, setContactSent] = useState(false)
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' })
  const liveSectionRef = useRef(null)
  const { detectLocation, detecting } = useGeolocation()

  const handleCheckAirQuality = () => {
    liveSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleCitySearch = async (val) => {
    setCityQuery(val)
    if (!val.trim()) {
      setSearchResults([])
      return
    }
    setSearching(true)
    try {
      const res = await api.searchLocations(val)
      setSearchResults(res.results || [])
    } catch {
      setSearchResults([])
    } finally {
      setSearching(false)
    }
  }

  const handleDetect = async () => {
    try {
      const loc = await detectLocation()
      onSelectLocation(loc)
    } catch {
      // User can use city search fallback
    }
  }

  const handleContactSubmit = (e) => {
    e.preventDefault()
    setContactSent(true)
    setContactForm({ name: '', email: '', message: '' })
  }

  const pollutants = monitoring?.pollutants || {}
  const weather = monitoring?.weather || {}
  const hourlyPreview = predictions?.hourly_24h || []
  const topHotspots = monitoring?.hotspots?.slice(0, 4) || []

  return (
    <div className="landing-theme min-h-screen text-slate-900">
      {/* 1. HERO SECTION WITH SHARP CITY & GREENERY BACKGROUND */}
      <section id="home" className="relative overflow-hidden bg-[#F5FAF8]">
        <div className="relative mx-auto max-w-[1440px]">
          <div className="relative min-h-[560px] sm:min-h-[620px] lg:min-h-[660px] flex flex-col justify-between">
            <img
              src={heroCityPark}
              alt="Modern green city skyline with lush urban park, lake, and clear blue sky"
              className="absolute inset-0 h-full w-full object-cover object-center brightness-[1.03] contrast-[1.04]"
            />
            {/* Subtle top sky gradient + localized soft glow behind text so city, lake, and trees stay vivid */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(255,255,255,0.58) 0%, rgba(255,255,255,0.28) 38%, rgba(255,255,255,0.04) 68%, rgba(245,250,248,0.25) 100%)',
              }}
            />

            {/* Hero Centered Copy */}
            <div className="relative z-10 mx-auto max-w-4xl px-4 pt-12 pb-8 text-center sm:px-6 lg:pt-16">
              <div className="mx-auto max-w-3xl rounded-3xl px-4 py-6 sm:px-8 sm:py-7 bg-white/55 backdrop-blur-[6px] border border-white/70 shadow-[0_12px_40px_-15px_rgba(23,32,51,0.14)]">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#B9E8D3] bg-[#E8F8F1]/95 px-4 py-1.5 text-xs font-semibold text-[#078B68] shadow-xs">
                  <Sparkles className="h-3.5 w-3.5 text-[#10A77B]" />
                  AI-Powered Hyperlocal Air Quality Intelligence
                </div>

                <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight text-[#172033] sm:text-5xl lg:text-[54px] leading-[1.12]">
                  Breathe Better.{' '}
                  <span className="text-[#078B68]">Live Smarter.</span>
                </h1>

                <p className="mx-auto mt-3.5 max-w-2xl text-sm text-[#172033]/85 sm:text-base font-medium leading-relaxed">
                  Discover the air around you with AI-powered hyperlocal air quality monitoring,
                  real-time insights and intelligent pollution predictions.
                </p>

                {/* Hero Action Buttons */}
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3.5">
                  <button
                    onClick={() => onOpenDashboard('overview')}
                    className="inline-flex items-center gap-2 rounded-full bg-[#078B68] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-[#078B68]/25 hover:bg-[#067054] hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
                  >
                    Explore Dashboard
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  <button
                    onClick={handleCheckAirQuality}
                    className="inline-flex items-center gap-2 rounded-full border border-[#B9E8D3] bg-white px-6 py-3 text-sm font-semibold text-[#172033] shadow-sm hover:border-[#078B68] hover:bg-[#E8F8F1] hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
                  >
                    <Activity className="h-4 w-4 text-[#078B68]" />
                    Check Air Quality
                  </button>
                </div>
              </div>
            </div>

            {/* Overlapping Clean Preview Strip at bottom of hero */}
            <div className="relative z-10 mx-auto w-full max-w-5xl px-4 pb-6 sm:px-6">
              <div className="rounded-3xl border border-[#E2EDE8] bg-white/95 backdrop-blur-md p-4 sm:p-5 shadow-[0_20px_50px_-15px_rgba(23,32,51,0.18)]">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-4 md:items-center">
                  <div className="flex items-center gap-3.5">
                    <div
                      className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl border-2 bg-[#E8F8F1]/60"
                      style={{ borderColor: monitoring?.category_color || '#078B68' }}
                    >
                      <span className="text-[9px] font-bold uppercase text-[#64748B]">AQI</span>
                      <span
                        className="font-display text-xl font-extrabold"
                        style={{ color: monitoring?.category_color || '#078B68' }}
                      >
                        <AnimatedNumber value={monitoring?.aqi} />
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#64748B] flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-[#078B68] shrink-0" />
                        <span className="truncate text-[#172033] font-semibold">{location.name}</span>
                      </p>
                      <div className="mt-1">
                        {monitoring?.category ? (
                          <AqiBadge category={monitoring.category} size="sm" />
                        ) : (
                          <span className="text-xs text-[#64748B]">Loading telemetry...</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#E8F8F1]/80 border border-[#CFE7DC] px-3.5 py-2.5">
                    <p className="text-[11px] font-medium text-[#64748B]">Fine Particulates (PM2.5)</p>
                    <p className="font-display text-lg font-bold text-[#172033] mt-0.5">
                      {pollutants.pm25 ?? '—'}{' '}
                      <span className="text-xs font-normal text-[#64748B]">µg/m³</span>
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#F5FAF8] border border-[#E2EDE8] px-3.5 py-2.5">
                    <p className="text-[11px] font-medium text-[#64748B]">Weather Conditions</p>
                    <p className="font-display text-sm font-bold text-[#172033] mt-1">
                      {weather.temperature ?? '—'}°C · {weather.humidity ?? '—'}% RH ·{' '}
                      {weather.wind_speed ?? '—'} km/h
                    </p>
                  </div>

                  <div className="flex flex-col items-start md:items-end justify-center gap-1.5">
                    <DataSourceBadge
                      isDemo={monitoring?.is_demo}
                      label={monitoring?.data_source}
                    />
                    <button
                      onClick={() => onOpenDashboard('monitor')}
                      className="text-xs font-semibold text-[#078B68] hover:underline cursor-pointer"
                    >
                      Inspect full live station →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. LIVE AIR QUALITY PREVIEW WITH AQI CARDS */}
      <section ref={liveSectionRef} id="live-aqi" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">
              Live Environmental Telemetry
            </span>
            <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              Live Air Quality Preview
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Real-time pollutant readings and meteorological context for{' '}
              <span className="font-semibold text-slate-900">{location.name}</span>.
            </p>
          </div>

          {/* Interactive City Search & Quick Selector */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto">
            <div className="relative min-w-[240px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={cityQuery}
                onChange={(e) => handleCitySearch(e.target.value)}
                placeholder="Check any city (e.g. Mumbai, Paris)..."
                className="w-full rounded-full border border-slate-200 bg-white py-2 pl-9 pr-8 text-xs text-slate-800 shadow-sm focus:border-emerald-500 focus:outline-none"
              />
              {searching && (
                <Loader2 className="absolute right-3 top-2.5 h-3.5 w-3.5 animate-spin text-emerald-600" />
              )}

              {searchResults.length > 0 && (
                <div className="absolute left-0 right-0 mt-1.5 max-h-56 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl z-30">
                  {searchResults.map((c, idx) => (
                    <button
                      key={`${c.name}-${idx}`}
                      onClick={() => {
                        onSelectLocation(c)
                        setCityQuery('')
                        setSearchResults([])
                      }}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs hover:bg-emerald-50 cursor-pointer"
                    >
                      <span className="font-semibold text-slate-800">
                        {c.name}
                        {c.country ? `, ${c.country}` : ''}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {c.latitude.toFixed(2)}, {c.longitude.toFixed(2)}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={handleDetect}
              disabled={detecting}
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 transition cursor-pointer disabled:opacity-60"
            >
              {detecting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Crosshair className="h-3.5 w-3.5" />}
              Detect GPS
            </button>
          </div>
        </div>

        {/* Preset city pills */}
        <div className="mb-6 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500">Quick Locations:</span>
          {QUICK_CITIES.map((c) => (
            <button
              key={c.name}
              onClick={() => onSelectLocation(c)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
                location.name === c.name
                  ? 'bg-emerald-700 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Primary AQI Hero Card */}
          <div className="landing-card landing-card-hover rounded-3xl p-6 lg:col-span-5 flex flex-col justify-between bg-gradient-to-br from-white to-emerald-50/50">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-500">
                  Current Hyperlocal Index
                </span>
                <DataSourceBadge
                  isDemo={monitoring?.is_demo}
                  label={monitoring?.data_source}
                  theme="light"
                />
              </div>

              <div className="mt-5 flex items-center gap-5">
                <div
                  className="flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-3xl border-2 bg-white shadow-sm"
                  style={{ borderColor: monitoring?.category_color || '#10b981' }}
                >
                  <span className="text-[10px] font-bold uppercase text-slate-400">AQI</span>
                  <span
                    className="font-display text-3xl font-extrabold"
                    style={{ color: monitoring?.category_color || '#059669' }}
                  >
                    {loading && !monitoring ? '…' : monitoring?.aqi ?? '—'}
                  </span>
                </div>

                <div>
                  <h3 className="font-display text-xl font-bold text-slate-900">
                    {monitoring?.location?.name || location.name}
                  </h3>
                  <div className="mt-1.5 flex items-center gap-2">
                    {monitoring?.category && (
                      <AqiBadge category={monitoring.category} theme="light" />
                    )}
                    <span className="text-xs text-slate-600">
                      Primary: <strong>{monitoring?.dominant_pollutant || '—'}</strong>
                    </span>
                  </div>
                </div>
              </div>

              <p className="mt-4 text-xs text-slate-600 leading-relaxed">
                {advisory?.health_summary || monitoring?.data_notice}
              </p>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2.5 pt-4 border-t border-slate-100">
              <div className="rounded-2xl bg-white border border-slate-100 p-2.5">
                <p className="flex items-center gap-1 text-[11px] text-slate-500">
                  <Thermometer className="h-3.5 w-3.5 text-orange-500" /> Temp
                </p>
                <p className="mt-1 font-display text-sm font-bold text-slate-900">
                  {weather.temperature ?? '—'}°C
                </p>
              </div>
              <div className="rounded-2xl bg-white border border-slate-100 p-2.5">
                <p className="flex items-center gap-1 text-[11px] text-slate-500">
                  <Droplets className="h-3.5 w-3.5 text-sky-500" /> Humidity
                </p>
                <p className="mt-1 font-display text-sm font-bold text-slate-900">
                  {weather.humidity ?? '—'}%
                </p>
              </div>
              <div className="rounded-2xl bg-white border border-slate-100 p-2.5">
                <p className="flex items-center gap-1 text-[11px] text-slate-500">
                  <Wind className="h-3.5 w-3.5 text-emerald-600" /> Wind
                </p>
                <p className="mt-1 font-display text-sm font-bold text-slate-900">
                  {weather.wind_speed ?? '—'} km/h
                </p>
              </div>
            </div>
          </div>

          {/* 6 Live Pollutant Cards */}
          <div className="lg:col-span-7 grid grid-cols-2 gap-3.5 sm:grid-cols-3">
            {POLLUTANT_CARDS.map((item) => {
              const val = pollutants[item.key]
              const pct = val != null ? Math.min(100, Math.round((val / (item.refMax * 1.4)) * 100)) : 10
              const elevated = val != null && val > item.refMax
              return (
                <div
                  key={item.key}
                  className="landing-card landing-card-hover rounded-2xl p-4 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-display text-sm font-bold text-slate-900">
                        {item.label}
                      </span>
                      <span
                        className={`h-2 w-2 rounded-full ${
                          elevated ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                      />
                    </div>
                    <p className="mt-2 font-display text-2xl font-extrabold text-slate-900">
                      {val ?? '—'}
                      <span className="ml-1 text-xs font-normal text-slate-500">{item.unit}</span>
                    </p>
                  </div>
                  <div className="mt-3">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${
                          elevated ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${Math.max(8, pct)}%` }}
                      />
                    </div>
                    <p className="mt-1 text-[10px] text-slate-400">
                      24h Ref: {item.refMax} {item.unit}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* 3. FEATURES SECTION */}
      <section id="features" className="bg-emerald-50/55 border-y border-emerald-100/80 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">
              Platform Capabilities
            </span>
            <h2 className="mt-1.5 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              Everything you need to understand & act on air quality
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Activity,
                title: 'Real-Time Monitoring',
                desc: 'Track live AQI, PM2.5, PM10, CO, NO₂, SO₂, O₃, and local weather telemetry.',
                target: 'monitor',
                tint: 'bg-emerald-100 text-emerald-700',
              },
              {
                icon: BrainCircuit,
                title: 'AI Predictions',
                desc: 'Scikit-learn ensemble forecasts for 24-hour and 7-day pollution trends with confidence bounds.',
                target: 'predictions',
                tint: 'bg-sky-100 text-sky-700',
              },
              {
                icon: Radar,
                title: 'Hyperlocal Insights',
                desc: 'Interactive OpenStreetMap hotspot identification and source contributor breakdowns.',
                target: 'monitor',
                tint: 'bg-teal-100 text-teal-700',
              },
              {
                icon: BellRing,
                title: 'Smart Alerts',
                desc: 'Personalized sensitivity alerts, safer outdoor windows, and downloadable reports.',
                target: 'advisory',
                tint: 'bg-green-100 text-green-700',
              },
            ].map((feat) => {
              const Icon = feat.icon
              return (
                <button
                  key={feat.title}
                  onClick={() => onOpenDashboard(feat.target)}
                  className="landing-card landing-card-hover rounded-3xl p-6 text-left flex flex-col justify-between cursor-pointer"
                >
                  <div>
                    <div className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl ${feat.tint}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 font-display text-base font-bold text-slate-900">
                      {feat.title}
                    </h3>
                    <p className="mt-2 text-xs text-slate-600 leading-relaxed">{feat.desc}</p>
                  </div>
                  <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                    Open module <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* 4. INTERACTIVE AQI MAP PREVIEW */}
      <section id="map-preview" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">
              Hyperlocal Spatial View
            </span>
            <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              Interactive AQI Map Preview
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Explore live city-center readings and hyperlocal hotspot markers around{' '}
              <strong>{location.name}</strong>.
            </p>
          </div>
          <button
            onClick={() => onOpenDashboard('monitor')}
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800 transition cursor-pointer"
          >
            Open Live AQI Map <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="landing-card rounded-3xl p-4 sm:p-5 lg:col-span-8">
            <PollutionMap monitoring={monitoring} height="370px" theme="light" />
          </div>

          <div className="landing-card rounded-3xl p-5 lg:col-span-4 flex flex-col justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Top Local Hotspots
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Ranked zones near {location.name}
              </p>

              <div className="mt-4 space-y-2.5">
                {topHotspots.map((spot) => (
                  <div
                    key={spot.id}
                    className="flex items-center justify-between gap-2 rounded-2xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-800">{spot.name}</p>
                      <p className="text-[11px] text-slate-500">
                        {spot.dominant_pollutant} · {spot.distance_km} km
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-display text-sm font-bold text-slate-900">
                        {spot.aqi}
                      </span>
                      <div className="mt-0.5">
                        <AqiBadge category={spot.category} size="sm" theme="light" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={() => onOpenDashboard('monitor')}
              className="mt-4 w-full rounded-full border border-emerald-200 bg-emerald-50 py-2.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 transition cursor-pointer"
            >
              Inspect All {monitoring?.hotspots?.length || 0} Monitoring Zones
            </button>
          </div>
        </div>
      </section>

      {/* 5. AI AIR QUALITY PREDICTION PREVIEW */}
      <section id="ai-prediction" className="bg-sky-50/55 border-y border-sky-100/80 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">
                Machine Learning Intelligence
              </span>
              <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
                AI Air Quality Prediction Preview
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {predictions?.pattern_summary ||
                  '24-hour trajectory trained on hourly pollutant and meteorological patterns.'}
              </p>
            </div>
            <button
              onClick={() => onOpenDashboard('predictions')}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800 transition cursor-pointer"
            >
              Explore AI Predictions <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="landing-card rounded-3xl p-5 lg:col-span-8">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-sm font-bold text-slate-900">
                    Next 24-Hour AQI Forecast (UTC)
                  </h3>
                  <p className="text-xs text-slate-500">
                    {predictions?.model_metadata?.prediction_mode || 'Scikit-learn RandomForest'}
                  </p>
                </div>
                <DataSourceBadge
                  isDemo={predictions?.model_metadata?.is_demo}
                  label={predictions?.model_metadata?.prediction_mode}
                  theme="light"
                />
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={hourlyPreview} margin={{ top: 10, right: 12, left: -14, bottom: 0 }}>
                    <defs>
                      <linearGradient id="landingAqiGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.32} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="label" tick={{ fill: '#64748b', fontSize: 11 }} interval={3} />
                    <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#ffffff',
                        border: '1px solid #e2e8f0',
                        borderRadius: '12px',
                        fontSize: '12px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="predicted_aqi"
                      stroke="#059669"
                      strokeWidth={2.5}
                      fill="url(#landingAqiGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="landing-card rounded-3xl p-5 lg:col-span-4 flex flex-col justify-between">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  Model Confidence & Drivers
                </h3>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  <div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-2.5 text-center">
                    <p className="text-[10px] text-slate-500">Val MAE</p>
                    <p className="font-display text-sm font-bold text-emerald-700">
                      {predictions?.model_metadata?.mae ?? '—'}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-sky-50 border border-sky-100 p-2.5 text-center">
                    <p className="text-[10px] text-slate-500">Val RMSE</p>
                    <p className="font-display text-sm font-bold text-sky-700">
                      {predictions?.model_metadata?.rmse ?? '—'}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 border border-slate-200 p-2.5 text-center">
                    <p className="text-[10px] text-slate-500">R² Fit</p>
                    <p className="font-display text-sm font-bold text-slate-900">
                      {predictions?.model_metadata?.r2_score ?? '—'}
                    </p>
                  </div>
                </div>

                <div className="mt-4 space-y-2.5">
                  <p className="text-xs font-semibold text-slate-700">Top Pollution Contributors</p>
                  {(predictions?.contributors || []).slice(0, 3).map((c) => (
                    <div key={c.name} className="space-y-1">
                      <div className="flex justify-between text-[11px]">
                        <span className="font-medium text-slate-700 truncate pr-2">{c.name}</span>
                        <span className="font-bold text-emerald-700">{c.share_percent}%</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-emerald-500"
                          style={{ width: `${Math.min(100, c.share_percent)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <p className="mt-4 text-[11px] text-slate-500 leading-relaxed">
                {predictions?.model_metadata?.transparency_note}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. HOW AIRAWARE WORKS */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">
            Three-Stage Intelligence
          </span>
          <h2 className="mt-1.5 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            How AirAware Works
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Monitor · Predict · Protect — turning raw atmospheric streams into clear daily decisions.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            {
              step: '01',
              title: 'Monitor Hyperlocal Telemetry',
              desc: 'Ingests live pollutant concentrations (PM2.5, PM10, CO, NO₂, SO₂, O₃) and local weather from Open-Meteo & optional ground stations.',
            },
            {
              step: '02',
              title: 'Predict with Machine Learning',
              desc: 'Trains a Scikit-learn RandomForest model on cyclical time, lag history, and meteorology to project 24h & 7d AQI and detect spikes.',
            },
            {
              step: '03',
              title: 'Protect with Smart Advisories',
              desc: 'Computes safer outdoor time windows, personal alerts, activity recommendations, and downloadable air quality reports.',
            },
          ].map((item) => (
            <div key={item.step} className="landing-card landing-card-hover rounded-3xl p-6">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-700 font-display text-sm font-bold text-white">
                {item.step}
              </span>
              <h3 className="mt-4 font-display text-lg font-bold text-slate-900">{item.title}</h3>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 7. ABOUT AIRAWARE */}
      <section id="about" className="bg-gradient-to-b from-emerald-50/60 to-white border-t border-emerald-100 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-4">
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">
                About AirAware
              </span>
              <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
                Transparent environmental intelligence built for healthier cities.
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                AirAware bridges environmental science, real-time atmospheric telemetry, and applied
                machine learning so residents, commuters, families, and athletes can make informed
                daily decisions about the air they breathe.
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 pt-2">
                {[
                  'Live API vs. simulated demo mode always clearly labeled',
                  'Privacy-respecting SQLite preference & snapshot storage',
                  'Informational health guidance (non-medical advisory)',
                  'Full-stack React + FastAPI + Scikit-learn architecture',
                ].map((point) => (
                  <div key={point} className="flex items-start gap-2 text-xs text-slate-700">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                    <span>{point}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-4">
              <div className="landing-card rounded-3xl p-5">
                <ShieldCheck className="h-6 w-6 text-emerald-600" />
                <p className="mt-3 font-display text-2xl font-extrabold text-slate-900">6</p>
                <p className="text-xs text-slate-600">Tracked Criteria Pollutants</p>
              </div>
              <div className="landing-card rounded-3xl p-5">
                <BrainCircuit className="h-6 w-6 text-sky-600" />
                <p className="mt-3 font-display text-2xl font-extrabold text-slate-900">24h + 7d</p>
                <p className="text-xs text-slate-600">AI Horizon Forecasting</p>
              </div>
              <div className="landing-card rounded-3xl p-5">
                <Globe className="h-6 w-6 text-emerald-600" />
                <p className="mt-3 font-display text-2xl font-extrabold text-slate-900">Global</p>
                <p className="text-xs text-slate-600">Live Geocoding & GPS</p>
              </div>
              <div className="landing-card rounded-3xl p-5">
                <BellRing className="h-6 w-6 text-teal-600" />
                <p className="mt-3 font-display text-2xl font-extrabold text-slate-900">5</p>
                <p className="text-xs text-slate-600">Health Sensitivity Profiles</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. FOOTER WITH CONTACT INFORMATION & SOCIAL LINKS */}
      <footer id="contact" className="border-t border-emerald-100 bg-slate-50 pt-14 pb-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Brand + Contact Info */}
            <div className="lg:col-span-4 space-y-4">
              <AirAwareLogo theme="light" />
              <p className="text-xs text-slate-600 leading-relaxed max-w-sm">
                AI-powered hyperlocal air quality intelligence platform. Monitor live pollutants,
                predict upcoming surges, and protect your daily routine.
              </p>
              <div className="space-y-2 text-xs text-slate-600">
                <p className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-emerald-600" />
                  contact@airaware.ai
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-emerald-600" />
                  +1 (800) 555-0194
                </p>
                <p className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-emerald-600" />
                  Bengaluru · San Francisco
                </p>
              </div>
              <div className="flex items-center gap-2.5 pt-1">
                {[
                  { Icon: Github, label: 'GitHub', href: 'https://github.com' },
                  { Icon: Linkedin, label: 'LinkedIn', href: 'https://linkedin.com' },
                  { Icon: Twitter, label: 'X / Twitter', href: 'https://x.com' },
                  { Icon: Mail, label: 'Email', href: 'mailto:contact@airaware.ai' },
                ].map(({ Icon, label, href }) => (
                  <a
                    key={label}
                    href={href}
                    target={href.startsWith('http') ? '_blank' : undefined}
                    rel={href.startsWith('http') ? 'noreferrer' : undefined}
                    aria-label={label}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:text-emerald-700 transition"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                ))}
              </div>
            </div>

            {/* Platform Navigation */}
            <div className="lg:col-span-3 space-y-3">
              <h4 className="font-display text-sm font-bold text-slate-900">Platform Modules</h4>
              <ul className="space-y-2 text-xs text-slate-600">
                {[
                  { label: 'Dashboard Overview', route: 'dashboard' },
                  { label: 'Live AQI Map', route: 'monitor' },
                  { label: 'Analytics & Trends', route: 'analytics' },
                  { label: 'AI Prediction Engine', route: 'predictions' },
                  { label: 'Smart Health Alerts', route: 'advisory' },
                ].map((link) => (
                  <li key={link.label}>
                    <button
                      onClick={() => onOpenDashboard(link.route)}
                      className="hover:text-emerald-700 transition cursor-pointer"
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Quick Contact Form */}
            <div className="lg:col-span-5">
              <div className="landing-card rounded-3xl p-5">
                <h4 className="font-display text-sm font-bold text-slate-900">Contact Us</h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Questions about sensor integrations, research partnerships, or feedback?
                </p>

                {contactSent ? (
                  <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-800">
                    <p className="font-semibold">Message received — thank you!</p>
                    <p className="mt-1">Our environmental intelligence team will reply shortly.</p>
                    <button
                      onClick={() => setContactSent(false)}
                      className="mt-2 font-semibold underline cursor-pointer"
                    >
                      Send another message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="mt-3.5 space-y-2.5">
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <input
                        type="text"
                        required
                        value={contactForm.name}
                        onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                        placeholder="Your name"
                        className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                      />
                      <input
                        type="email"
                        required
                        value={contactForm.email}
                        onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                        placeholder="Email address"
                        className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                      />
                    </div>
                    <textarea
                      rows={2}
                      required
                      value={contactForm.message}
                      onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                      placeholder="How can we help?"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 transition cursor-pointer"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Send Message
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>

          <div className="mt-10 border-t border-slate-200 pt-6 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-500">
            <p>© {new Date().getFullYear()} AirAware — Breathe Better. Live Smarter.</p>
            <p>Health advisories provide general informational guidance only, not medical diagnoses.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
