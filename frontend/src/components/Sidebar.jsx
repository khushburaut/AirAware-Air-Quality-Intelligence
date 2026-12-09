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
} from 'lucide-react'
import { AirAwareLogo } from '../assets/AirAwareLogo'

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, badge: null },
  { id: 'monitor', label: 'Air Quality Monitor', icon: Activity, badge: 'Monitor' },
  { id: 'predictions', label: 'AI Predictions', icon: BrainCircuit, badge: 'Predict' },
  { id: 'advisory', label: 'Health Advisory', icon: ShieldCheck, badge: 'Protect' },
  { id: 'settings', label: 'Settings', icon: Settings, badge: null },
]

export function Sidebar({
  activeTab,
  onSelectTab,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) {
  const content = (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex items-center justify-between px-3 py-4 border-b border-white/10">
          <AirAwareLogo collapsed={collapsed} />
          <button
            onClick={onCloseMobile}
            className="lg:hidden rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-2.5 pt-5 pb-2">
          {!collapsed && (
            <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
              Platform Navigation
            </p>
          )}
          <nav className="space-y-1.5">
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
                      ? 'bg-teal-500/15 text-emerald-300 border border-teal-400/30 shadow-[0_0_18px_rgba(20,184,166,0.14)]'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white border border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`h-4.5 w-4.5 shrink-0 ${
                        isActive ? 'text-emerald-400' : 'text-slate-400 group-hover:text-cyan-300'
                      }`}
                    />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </span>
                  {!collapsed && item.badge && (
                    <span
                      className={`ml-2 rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                        isActive
                          ? 'bg-emerald-400/20 text-emerald-200'
                          : 'bg-slate-800/80 text-slate-400'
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

      <div className="border-t border-white/10 p-3">
        {!collapsed && (
          <div className="mb-3 rounded-xl border border-cyan-500/20 bg-cyan-950/20 p-3">
            <p className="text-[11px] font-semibold text-cyan-300">Core Modules</p>
            <p className="mt-0.5 text-[11px] text-slate-400">Monitor · Predict · Protect</p>
          </div>
        )}
        <button
          onClick={onToggleCollapse}
          className="hidden lg:flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 py-2 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white transition cursor-pointer"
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
        className={`hidden lg:flex flex-col shrink-0 border-r border-white/10 bg-[#071122]/90 backdrop-blur-xl transition-all duration-300 ${
          collapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        {content}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onCloseMobile} />
          <aside className="relative z-10 flex w-72 flex-col border-r border-white/10 bg-[#071122]">
            {content}
          </aside>
        </div>
      )}
    </>
  )
}
