import React from 'react'
import {
  LayoutDashboard,
  Activity,
  BrainCircuit,
  ShieldCheck,
  Settings,
  ChevronLeft,
  ChevronRight,
  X,
  Home,
  BarChart3,
} from 'lucide-react'
import { AirAwareLogo } from '../assets/AirAwareLogo'

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, badge: null },
  { id: 'monitor', label: 'Live AQI & Map', icon: Activity, badge: 'Monitor' },
  { id: 'predictions', label: 'AI Predictions', icon: BrainCircuit, badge: 'Predict' },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, badge: null },
  { id: 'advisory', label: 'Alerts & Advisory', icon: ShieldCheck, badge: 'Protect' },
  { id: 'settings', label: 'Settings', icon: Settings, badge: null },
]

export function Sidebar({
  activeTab,
  onSelectTab,
  onBackHome,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) {
  const content = (
    <div className="flex h-full flex-col justify-between bg-white">
      <div>
        <div className="flex items-center justify-between px-3.5 py-4 border-b border-[#E2EDE8]">
          <button
            onClick={() => {
              if (onBackHome) onBackHome()
              onCloseMobile()
            }}
            className="text-left cursor-pointer focus:outline-none"
            title="Return to AirAware Home"
          >
            <AirAwareLogo collapsed={collapsed} />
          </button>
          <button
            onClick={onCloseMobile}
            className="lg:hidden rounded-lg p-1.5 text-[#64748B] hover:bg-[#F5FAF8] hover:text-[#172033]"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-3 pt-4 pb-2">
          {onBackHome && (
            <button
              onClick={() => {
                onBackHome()
                onCloseMobile()
              }}
              title={collapsed ? 'Public Home' : undefined}
              className="mb-3 flex w-full items-center gap-3 rounded-xl border border-[#E2EDE8] bg-[#F5FAF8] px-3 py-2 text-left text-xs font-semibold text-[#172033] hover:border-[#078B68]/40 hover:bg-[#E8F8F1] hover:text-[#078B68] transition cursor-pointer"
            >
              <Home className="h-4 w-4 shrink-0 text-[#078B68]" />
              {!collapsed && <span>Public Home</span>}
            </button>
          )}
          {!collapsed && (
            <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-widest text-[#64748B]">
              Platform Navigation
            </p>
          )}
          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon
              const isActive = activeTab === item.id
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onSelectTab(item.id)
                    onCloseMobile()
                  }}
                  title={collapsed ? item.label : undefined}
                  className={`group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#E8F8F1] text-[#078B68] font-semibold border border-[#B9E8D3] shadow-xs'
                      : 'text-[#64748B] hover:bg-[#F5FAF8] hover:text-[#172033] border border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`h-4.5 w-4.5 shrink-0 transition-colors ${
                        isActive ? 'text-[#078B68]' : 'text-[#64748B] group-hover:text-[#078B68]'
                      }`}
                    />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </span>
                  {!collapsed && item.badge && (
                    <span
                      className={`ml-2 rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                        isActive
                          ? 'bg-[#078B68] text-white'
                          : 'bg-[#F5FAF8] text-[#64748B] border border-[#E2EDE8]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              )
            })}
          </nav>
        </div>
      </div>

      <div className="border-t border-[#E2EDE8] p-3">
        {!collapsed && (
          <div className="mb-3 rounded-xl border border-[#CFE7DC] bg-[#E8F8F1]/70 p-3">
            <p className="text-[11px] font-semibold text-[#078B68]">Core Modules</p>
            <p className="mt-0.5 text-[11px] text-[#64748B]">Monitor · Predict · Protect</p>
          </div>
        )}
        <button
          onClick={onToggleCollapse}
          className="hidden lg:flex w-full items-center justify-center gap-2 rounded-xl border border-[#E2EDE8] bg-[#F5FAF8] py-2 text-xs font-medium text-[#64748B] hover:bg-[#E8F8F1] hover:text-[#078B68] transition cursor-pointer"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          {!collapsed && <span>Collapse Sidebar</span>}
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 border-r border-[#E2EDE8] bg-white transition-all duration-300 ${
          collapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        {content}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-900/35 backdrop-blur-xs" onClick={onCloseMobile} />
          <aside className="relative z-10 flex w-72 flex-col border-r border-[#E2EDE8] bg-white shadow-2xl">
            {content}
          </aside>
        </div>
      )}
    </>
  )
}
