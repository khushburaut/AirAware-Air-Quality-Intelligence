import React, { useState } from 'react'
import { Menu, X, LogIn, LayoutDashboard, LogOut, User } from 'lucide-react'
import { AirAwareLogo } from '../assets/AirAwareLogo'

const NAV_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'monitor', label: 'Live AQI Map' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'predictions', label: 'AI Prediction' },
  { id: 'advisory', label: 'Smart Alerts' },
  { id: 'about', label: 'About Us' },
  { id: 'contact', label: 'Contact' },
]

export function PublicNavbar({
  activeRoute,
  onNavigate,
  authUser,
  onOpenAuth,
  onLogout,
}) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleClick = (id) => {
    setMobileOpen(false)
    onNavigate(id)
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2EDE8] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        {/* Left: AirAware Logo */}
        <button
          onClick={() => handleClick('home')}
          className="text-left cursor-pointer shrink-0 focus:outline-none"
          aria-label="AirAware Home"
        >
          <AirAwareLogo showTagline={false} />
        </button>

        {/* Right: Horizontal Desktop Nav Links */}
        <nav className="hidden xl:flex items-center gap-1">
          {NAV_LINKS.map((item) => {
            const isActive = activeRoute === item.id
            return (
              <button
                key={item.id}
                onClick={() => handleClick(item.id)}
                className={`whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] font-medium transition cursor-pointer ${
                  isActive
                    ? 'bg-[#E8F8F1] text-[#078B68] font-semibold'
                    : 'text-[#64748B] hover:bg-[#E8F8F1]/70 hover:text-[#078B68]'
                }`}
              >
                {item.label}
              </button>
            )
          })}

          <div className="ml-2 pl-2 border-l border-[#E2EDE8] flex items-center gap-2">
            {authUser ? (
              <>
                <button
                  onClick={() => handleClick('dashboard')}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#078B68] px-3.5 py-1.5 text-[13px] font-semibold text-white shadow-xs hover:bg-[#067054] transition cursor-pointer"
                >
                  <User className="h-3.5 w-3.5" />
                  {authUser.full_name.split(' ')[0]}
                </button>
                <button
                  onClick={onLogout}
                  title="Log out"
                  className="inline-flex items-center gap-1 rounded-full border border-[#E2EDE8] bg-white px-2.5 py-1.5 text-xs font-medium text-[#64748B] hover:bg-red-50 hover:text-red-600 transition cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </>
            ) : (
              <button
                onClick={onOpenAuth}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#078B68] px-4 py-2 text-[13px] font-semibold text-white shadow-xs hover:bg-[#067054] hover:-translate-y-0.5 transition-all cursor-pointer"
              >
                <LogIn className="h-3.5 w-3.5" />
                Login / Signup
              </button>
            )}
          </div>
        </nav>

        {/* Mobile / Tablet Hamburger */}
        <div className="flex xl:hidden items-center gap-2">
          <button
            onClick={() => handleClick('dashboard')}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#E8F8F1] border border-[#CFE7DC] px-3 py-1.5 text-xs font-semibold text-[#078B68] cursor-pointer"
          >
            <LayoutDashboard className="h-3.5 w-3.5" />
            Dashboard
          </button>
          <button
            onClick={() => setMobileOpen((o) => !o)}
            className="rounded-xl border border-[#E2EDE8] bg-white p-2 text-[#172033] hover:bg-[#F5FAF8] cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Dropdown Menu */}
      {mobileOpen && (
        <div className="xl:hidden border-t border-[#E2EDE8] bg-white px-4 py-4 shadow-lg">
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            {NAV_LINKS.map((item) => (
              <button
                key={item.id}
                onClick={() => handleClick(item.id)}
                className={`rounded-xl px-3 py-2 text-left text-sm font-medium transition cursor-pointer ${
                  activeRoute === item.id
                    ? 'bg-[#E8F8F1] text-[#078B68] font-semibold'
                    : 'text-[#172033] hover:bg-[#F5FAF8]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="mt-3 pt-3 border-t border-[#E2EDE8] flex items-center justify-between">
            {authUser ? (
              <div className="flex w-full items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#172033]">
                  Signed in as {authUser.full_name}
                </span>
                <button
                  onClick={() => {
                    setMobileOpen(false)
                    onLogout()
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-[#E2EDE8] px-3 py-1.5 text-xs font-medium text-red-600 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" /> Logout
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setMobileOpen(false)
                  onOpenAuth()
                }}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#078B68] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#067054] cursor-pointer"
              >
                <LogIn className="h-4 w-4" />
                Login / Signup
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
