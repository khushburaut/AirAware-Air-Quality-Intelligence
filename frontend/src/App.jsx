import React, { useState } from 'react'
import { Sidebar } from './components/Sidebar'
import { TopNav } from './components/TopNav'
import { NotificationDrawer } from './components/NotificationDrawer'
import { LoadingSkeleton } from './components/LoadingSkeleton'
import { ErrorBanner } from './components/StateBanner'
import { useAirAwareData } from './hooks/useAirAwareData'

import { OverviewPage } from './pages/OverviewPage'
import { MonitorPage } from './pages/MonitorPage'
import { PredictionsPage } from './pages/PredictionsPage'
import { AdvisoryPage } from './pages/AdvisoryPage'
import { SettingsPage } from './pages/SettingsPage'

export default function App() {
  const [activeTab, setActiveTab] = useState('overview')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)

  const {
    location,
    setLocation,
    settings,
    saveSettings,
    monitoring,
    predictions,
    advisory,
    loading,
    error,
    refresh,
  } = useAirAwareData()

  const alertsCount = (advisory?.alerts?.length || 0) + (predictions?.spikes?.length ? 1 : 0)

  const renderPage = () => {
    if (error && !monitoring) {
      return <ErrorBanner message={error} onRetry={refresh} />
    }
    if (loading && !monitoring) {
      return <LoadingSkeleton rows={3} />
    }

    switch (activeTab) {
      case 'overview':
        return (
          <OverviewPage
            monitoring={monitoring}
            predictions={predictions}
            advisory={advisory}
            settings={settings}
            onNavigate={setActiveTab}
          />
        )
      case 'monitor':
        return <MonitorPage monitoring={monitoring} settings={settings} />
      case 'predictions':
        return <PredictionsPage predictions={predictions} />
      case 'advisory':
        return (
          <AdvisoryPage
            advisory={advisory}
            monitoring={monitoring}
            settings={settings}
            onSaveSettings={saveSettings}
          />
        )
      case 'settings':
        return (
          <SettingsPage
            settings={settings}
            location={location}
            onSaveSettings={saveSettings}
          />
        )
      default:
        return null
    }
  }

  return (
    <div className="flex min-h-screen w-full text-slate-100">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopNav
          location={location}
          onSelectLocation={(loc) => setLocation(loc)}
          settings={settings}
          isDemo={monitoring?.is_demo ?? settings?.demo_mode}
          dataSource={monitoring?.data_source}
          alertsCount={alertsCount}
          onOpenNotifications={() => setNotifOpen(true)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onRefresh={refresh}
          loading={loading}
          onOpenSettings={() => setActiveTab('settings')}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {error && monitoring && (
            <div className="mb-4">
              <ErrorBanner message={error} onRetry={refresh} />
            </div>
          )}
          {renderPage()}
        </main>
      </div>

      <NotificationDrawer
        open={notifOpen}
        onClose={() => setNotifOpen(false)}
        alerts={advisory?.alerts || []}
        spikes={predictions?.spikes || []}
      />
    </div>
  )
}
