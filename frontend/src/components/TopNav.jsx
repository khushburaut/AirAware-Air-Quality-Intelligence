import React, { useState, useEffect, useRef } from 'react'
import {
  Search,
  MapPin,
  Crosshair,
  Bell,
  Menu,
  RefreshCw,
  User,
  Loader2,
} from 'lucide-react'
import { api } from '../services/api'
import { DataSourceBadge } from './DataSourceBadge'
import { useGeolocation } from '../hooks/useGeolocation'

const PROFILE_NAMES = {
  general: 'General Adult',
  respiratory: 'Respiratory Sensitive',
  elderly: 'Older Adult (65+)',
  children: 'Children & Family',
  athlete: 'Outdoor Athlete',
}

export function TopNav({
  location,
  onSelectLocation,
  settings,
  isDemo,
  dataSource,
  alertsCount,
  onOpenNotifications,
  onOpenMobileMenu,
  onRefresh,
  loading,
  onOpenSettings,
}) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [searching, setSearching] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const searchRef = useRef(null)
  const { detectLocation, detecting, geoError, clearGeoError } = useGeolocation()

  useEffect(() => {
    const handleOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  useEffect(() => {
    if (!dropdownOpen) return
    const timer = setTimeout(async () => {
      setSearching(true)
      try {
        const res = await api.searchLocations(query)
        setResults(res.results || [])
      } catch {
        setResults([])
      } finally {
        setSearching(false)
      }
    }, 280)
    return () => clearTimeout(timer)
  }, [query, dropdownOpen])

  const handleDetect = async () => {
    try {
      const detected = await detectLocation()
      onSelectLocation(detected)
      setDropdownOpen(false)
    } catch {
      // Error surfaced via geoError banner
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#061021]/85 backdrop-blur-xl px-4 py-3 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Left: Mobile menu + Current location pill */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onOpenMobileMenu}
            className="lg:hidden rounded-xl border border-white/10 bg-white/5 p-2 text-slate-300 hover:bg-white/10 hover:text-white"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2 rounded-xl border border-teal-400/25 bg-teal-500/10 px-3 py-1.5">
            <MapPin className="h-4 w-4 text-emerald-400 shrink-0" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate max-w-[150px] sm:max-w-[220px]">
                {location.name}
                {location.country ? `, ${location.country}` : ''}
              </p>
            </div>
            <button
              onClick={handleDetect}
              disabled={detecting}
              title="Auto-detect my location"
              className="ml-1 inline-flex items-center gap-1 rounded-lg bg-white/10 px-2 py-0.5 text-[11px] font-medium text-cyan-200 hover:bg-white/20 transition cursor-pointer disabled:opacity-60"
            >
              {detecting ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <Crosshair className="h-3 w-3" />
              )}
              <span className="hidden sm:inline">Detect</span>
            </button>
          </div>

          <div className="hidden xl:block">
            <DataSourceBadge isDemo={isDemo} label={dataSource} />
          </div>
        </div>

        {/* Center: Search bar */}
        <div ref={searchRef} className="relative flex-1 max-w-md min-w-[210px]">
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onFocus={() => setDropdownOpen(true)}
              onChange={(e) => {
                setQuery(e.target.value)
                setDropdownOpen(true)
              }}
              placeholder="Search city (e.g., Delhi, Tokyo, London)..."
              className="w-full rounded-xl border border-white/10 bg-slate-900/80 py-2 pl-9 pr-9 text-xs text-slate-100 placeholder:text-slate-500 focus:border-teal-400/50 focus:outline-none focus:ring-1 focus:ring-teal-400/40"
            />
            {searching && (
              <Loader2 className="absolute right-3 h-3.5 w-3.5 animate-spin text-teal-400" />
            )}
          </div>

          {dropdownOpen && (
            <div className="absolute left-0 right-0 mt-2 max-h-72 overflow-y-auto rounded-xl border border-white/15 bg-[#0a172d] p-1.5 shadow-2xl z-50">
              {results.length === 0 && !searching ? (
                <p className="px-3 py-3 text-xs text-slate-400">
                  No matching cities found. Try another search term.
                </p>
              ) : (
                results.map((item, idx) => (
                  <button
                    key={`${item.name}-${item.latitude}-${idx}`}
                    onClick={() => {
                      onSelectLocation(item)
                      setQuery('')
                      setDropdownOpen(false)
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs hover:bg-teal-500/15 transition cursor-pointer"
                  >
                    <div>
                      <span className="font-semibold text-white">{item.name}</span>
                      <span className="text-slate-400">
                        {item.admin1 ? `, ${item.admin1}` : ''}
                        {item.country ? `, ${item.country}` : ''}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-500">
                      {item.latitude.toFixed(2)}, {item.longitude.toFixed(2)}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* Right: Refresh, Notifications, Profile */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={onRefresh}
            disabled={loading}
            title="Refresh telemetry"
            className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-300 hover:bg-white/10 hover:text-white transition cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin text-teal-400' : ''}`} />
          </button>

          <button
            onClick={onOpenNotifications}
            title="Pollution alerts & notifications"
            className="relative rounded-xl border border-white/10 bg-white/5 p-2 text-slate-300 hover:bg-white/10 hover:text-white transition cursor-pointer"
          >
            <Bell className="h-4 w-4" />
            {alertsCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                {alertsCount}
              </span>
            )}
          </button>

          <button
            onClick={onOpenSettings}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-2.5 py-1.5 hover:bg-white/10 transition cursor-pointer"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-teal-400/30 to-cyan-500/30 border border-teal-400/30 text-teal-200">
              <User className="h-4 w-4" />
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-semibold text-white leading-tight">
                {settings?.user_name || 'Alex Rivera'}
              </p>
              <p className="text-[10px] text-slate-400 leading-tight">
                {PROFILE_NAMES[settings?.sensitivity_profile] || 'General Adult'}
              </p>
            </div>
          </button>
        </div>
      </div>

      {geoError && (
        <div className="mt-2 flex items-center justify-between rounded-lg border border-amber-400/30 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-200">
          <span>{geoError}</span>
          <button onClick={clearGeoError} className="text-amber-300 underline ml-3 cursor-pointer">
            Dismiss
          </button>
        </div>
      )}
    </header>
  )
}
