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
  LogOut,
  LogIn,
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
  authUser,
  onOpenAuth,
  onLogout,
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
      onSelectLocation(detected, 'Location updated via GPS')
      setDropdownOpen(false)
    } catch {
      // Error surfaced via geoError banner
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-[#E2EDE8] bg-white/95 backdrop-blur-md px-4 py-3 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Left: Mobile menu + Current location pill */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onOpenMobileMenu}
            className="lg:hidden rounded-xl border border-[#E2EDE8] bg-[#F5FAF8] p-2 text-[#172033] hover:bg-[#E8F8F1] cursor-pointer"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2 rounded-full border border-[#CFE7DC] bg-[#E8F8F1] px-3 py-1.5">
            <MapPin className="h-4 w-4 text-[#078B68] shrink-0" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#172033] truncate max-w-[150px] sm:max-w-[220px]">
                {location.name}
                {location.country ? `, ${location.country}` : ''}
              </p>
            </div>
            <button
              onClick={handleDetect}
              disabled={detecting}
              title="Auto-detect my location"
              className="ml-1 inline-flex items-center gap-1 rounded-full bg-white border border-[#CFE7DC] px-2.5 py-0.5 text-[11px] font-semibold text-[#078B68] hover:bg-[#078B68] hover:text-white transition cursor-pointer disabled:opacity-60"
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
            <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#64748B]" />
            <input
              type="text"
              value={query}
              onFocus={() => setDropdownOpen(true)}
              onChange={(e) => {
                setQuery(e.target.value)
                setDropdownOpen(true)
              }}
              placeholder="Search city (e.g., Delhi, Tokyo, London)..."
              className="w-full rounded-full border border-[#E2EDE8] bg-[#F5FAF8] py-2 pl-9 pr-9 text-xs text-[#172033] placeholder:text-[#64748B] focus:border-[#078B68] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#078B68]/15"
            />
            {searching && (
              <Loader2 className="absolute right-3.5 h-3.5 w-3.5 animate-spin text-[#078B68]" />
            )}
          </div>

          {dropdownOpen && (
            <div className="absolute left-0 right-0 mt-2 max-h-72 overflow-y-auto rounded-2xl border border-[#E2EDE8] bg-white p-1.5 shadow-xl z-50">
              {results.length === 0 && !searching ? (
                <p className="px-3 py-3 text-xs text-[#64748B]">
                  No matching cities found. Try another search term.
                </p>
              ) : (
                results.map((item, idx) => (
                  <button
                    key={`${item.name}-${item.latitude}-${idx}`}
                    onClick={() => {
                      onSelectLocation(item, `Switched to ${item.name}`)
                      setQuery('')
                      setDropdownOpen(false)
                    }}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs hover:bg-[#E8F8F1] transition cursor-pointer"
                  >
                    <div>
                      <span className="font-semibold text-[#172033]">{item.name}</span>
                      <span className="text-[#64748B]">
                        {item.admin1 ? `, ${item.admin1}` : ''}
                        {item.country ? `, ${item.country}` : ''}
                      </span>
                    </div>
                    <span className="text-[10px] text-[#64748B]">
                      {item.latitude.toFixed(2)}, {item.longitude.toFixed(2)}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* Right: Refresh, Notifications, Profile, Auth */}
        <div className="flex items-center gap-2">
          <button
            onClick={onRefresh}
            disabled={loading}
            title="Refresh telemetry"
            className="rounded-xl border border-[#E2EDE8] bg-[#F5FAF8] p-2 text-[#64748B] hover:bg-[#E8F8F1] hover:text-[#078B68] transition cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin text-[#078B68]' : ''}`} />
          </button>

          <button
            onClick={onOpenNotifications}
            title="Pollution alerts & notifications"
            className="relative rounded-xl border border-[#E2EDE8] bg-[#F5FAF8] p-2 text-[#64748B] hover:bg-[#E8F8F1] hover:text-[#078B68] transition cursor-pointer"
          >
            <Bell className="h-4 w-4" />
            {alertsCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white shadow-xs">
                {alertsCount}
              </span>
            )}
          </button>

          <button
            onClick={onOpenSettings}
            className="flex items-center gap-2 rounded-xl border border-[#E2EDE8] bg-[#F5FAF8] px-2.5 py-1.5 hover:bg-[#E8F8F1] hover:border-[#CFE7DC] transition cursor-pointer"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#E8F8F1] border border-[#B9E8D3] text-[#078B68]">
              <User className="h-4 w-4" />
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-semibold text-[#172033] leading-tight">
                {authUser?.full_name || settings?.user_name || 'Alex Rivera'}
              </p>
              <p className="text-[10px] text-[#64748B] leading-tight">
                {PROFILE_NAMES[settings?.sensitivity_profile] || 'General Adult'}
              </p>
            </div>
          </button>

          {authUser ? (
            <button
              onClick={onLogout}
              title="Log out"
              className="rounded-xl border border-[#E2EDE8] bg-white p-2 text-[#64748B] hover:bg-red-50 hover:border-red-200 hover:text-red-600 transition cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
            </button>
          ) : (
            onOpenAuth && (
              <button
                onClick={onOpenAuth}
                title="Login / Signup"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#078B68] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#067054] transition cursor-pointer"
              >
                <LogIn className="h-3.5 w-3.5" />
                Sign In
              </button>
            )
          )}
        </div>
      </div>

      {geoError && (
        <div className="mt-2 flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs text-amber-800">
          <span>{geoError}</span>
          <button onClick={clearGeoError} className="text-amber-700 font-semibold underline ml-3 cursor-pointer">
            Dismiss
          </button>
        </div>
      )}
    </header>
  )
}
