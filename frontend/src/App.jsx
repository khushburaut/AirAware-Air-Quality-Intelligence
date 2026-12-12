import React, { useState, useEffect, useCallback, useRef } from 'react'
import { Sidebar } from './components/Sidebar'
import { TopNav } from './components/TopNav'
import { PublicNavbar } from './components/PublicNavbar'
import { AuthModal } from './components/AuthModal'
import { NotificationDrawer } from './components/NotificationDrawer'
import { LoadingSkeleton } from './components/LoadingSkeleton'
import { ErrorBanner } from './components/StateBanner'
import { Toast } from './components/Toast'
import { useAirAwareData } from './hooks/useAirAwareData'
import { api } from './services/api'

import { LandingPage } from './pages/LandingPage'
import { OverviewPage } from './pages/OverviewPage'
import { MonitorPage } from './pages/MonitorPage'
import { PredictionsPage } from './pages/PredictionsPage'
import { AdvisoryPage } from './pages/AdvisoryPage'
import { SettingsPage } from './pages/SettingsPage'

const DASHBOARD_ROUTES = new Set([
  'overview',
  'dashboard',
  'monitor',
  'analytics',
  'predictions',
  'advisory',
  'settings',
])

function getInitialRoute() {
  const hash = window.location.hash.replace('#', '').trim().toLowerCase()
  if (DASHBOARD_ROUTES.has(hash)) return hash
  return 'home'
}

export default function App() {
  const [route, setRoute] = useState(getInitialRoute)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [authUser, setAuthUser] = useState(null)
  const [toast, setToast] = useState(null)
  const toastTimerRef = useRef(null)

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type })
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    toastTimerRef.current = setTimeout(() => setToast(null), 3200)
  }, [])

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

  // Restore saved auth session if present
  useEffect(() => {
    const token = localStorage.getItem('airaware_token')
    if (!token) return
    api
      .getMe(token)
      .then((user) => setAuthUser(user))
      .catch(() => localStorage.removeItem('airaware_token'))
  }, [])

  // Sync browser hash changes (Back/Forward buttons)
  useEffect(() => {
    const onHashChange = () => {
      const next = getInitialRoute()
      setRoute(next)
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const handleSelectLocation = useCallback(
    (loc, toastMsg) => {
      setLocation(loc)
      showToast(toastMsg || `Loaded air quality for ${loc.name}`)
    },
    [setLocation, showToast]
  )

  const handleRefresh = useCallback(async () => {
    await refresh()
    showToast('Live telemetry & AI predictions refreshed')
  }, [refresh, showToast])

  const navigate = useCallback((target) => {
    const clean = target === 'dashboard' ? 'overview' : target

    if (clean === 'about' || clean === 'contact' || clean === 'home') {
      setRoute('home')
      window.location.hash = clean
      setTimeout(() => {
        if (clean === 'home') {
          window.scrollTo({ top: 0, behavior: 'smooth' })
        } else {
          document.getElementById(clean)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      }, 60)
      return
    }

    setRoute(clean)
    window.location.hash = clean
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const handleAuthSuccess = async (res) => {
    if (res?.token) {
      localStorage.setItem('airaware_token', res.token)
    }
    if (res?.user) {
      setAuthUser(res.user)
      showToast(`Welcome back, ${res.user.full_name}!`)
      try {
        await saveSettings({
          ...settings,
          user_name: res.user.full_name,
          sensitivity_profile: res.user.sensitivity_profile || settings.sensitivity_profile,
        })
      } catch {
        // Non-blocking sync
      }
    }
    navigate('overview')
  }

  const handleLogout = async () => {
    const token = localStorage.getItem('airaware_token')
    localStorage.removeItem('airaware_token')
    setAuthUser(null)
    try {
      await api.logout(token)
    } catch {
      // Ignore network errors on logout
    }
    showToast('Signed out successfully')
    navigate('home')
  }

  const isPublicLanding = route === 'home' || route === 'about' || route === 'contact'
  const activeDashboardTab = route === 'dashboard' ? 'overview' : route
  const alertsCount = (advisory?.alerts?.length || 0) + (predictions?.spikes?.length ? 1 : 0)

  const renderDashboardPage = () => {
    if (error && !monitoring) {
      return <ErrorBanner message={error} onRetry={handleRefresh} />
    }
    if (loading && !monitoring) {
      return <LoadingSkeleton rows={3} />
    }

    switch (activeDashboardTab) {
      case 'overview':
        return (
          <OverviewPage
            monitoring={monitoring}
            predictions={predictions}
            advisory={advisory}
            settings={settings}
            authUser={authUser}
            onNavigate={navigate}
          />
        )
      case 'monitor':
        return <MonitorPage monitoring={monitoring} settings={settings} />
      case 'predictions':
      case 'analytics':
        return (
          <PredictionsPage
            predictions={predictions}
            focusAnalytics={activeDashboardTab === 'analytics'}
          />
        )
      case 'advisory':
        return (
          <AdvisoryPage
            advisory={advisory}
            monitoring={monitoring}
            predictions={predictions}
            settings={settings}
            onSaveSettings={saveSettings}
            onToast={showToast}
          />
        )
      case 'settings':
        return (
          <SettingsPage
            settings={settings}
            location={location}
            onSaveSettings={saveSettings}
            onToast={showToast}
          />
        )
      default:
        return null
    }
  }

  if (isPublicLanding) {
    return (
      <div className="landing-theme min-h-screen flex flex-col">
        <PublicNavbar
          activeRoute={route}
          onNavigate={navigate}
          authUser={authUser}
          onOpenAuth={() => setAuthModalOpen(true)}
          onLogout={handleLogout}
        />

        {error && !monitoring && (
          <div className="mx-auto max-w-7xl w-full px-4 pt-4 sm:px-6 lg:px-8">
            <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 flex items-center justify-between">
              <span>Live telemetry temporarily unavailable ({error}).</span>
              <button onClick={handleRefresh} className="font-semibold underline cursor-pointer">
                Retry
              </button>
            </div>
          </div>
        )}

        <LandingPage
          location={location}
          onSelectLocation={handleSelectLocation}
          monitoring={monitoring}
          predictions={predictions}
          advisory={advisory}
          loading={loading}
          onOpenDashboard={navigate}
        />

        <AuthModal
          open={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
          onAuthSuccess={handleAuthSuccess}
        />

        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </div>
    )
  }

  return (
    <div className="dashboard-theme flex min-h-screen w-full text-[#172033]">
      <Sidebar
        activeTab={activeDashboardTab}
        onSelectTab={navigate}
        onBackHome={() => navigate('home')}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopNav
          location={location}
          onSelectLocation={handleSelectLocation}
          settings={settings}
          isDemo={monitoring?.is_demo ?? settings?.demo_mode}
          dataSource={monitoring?.data_source}
          alertsCount={alertsCount}
          onOpenNotifications={() => setNotifOpen(true)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onRefresh={handleRefresh}
          loading={loading}
          onOpenSettings={() => navigate('settings')}
          authUser={authUser}
          onOpenAuth={() => setAuthModalOpen(true)}
          onLogout={handleLogout}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {error && monitoring && (
            <div className="mb-4">
              <ErrorBanner message={error} onRetry={handleRefresh} />
            </div>
          )}
          {renderDashboardPage()}
        </main>
      </div>

      <NotificationDrawer
        open={notifOpen}
        onClose={() => setNotifOpen(false)}
        alerts={advisory?.alerts || []}
        spikes={predictions?.spikes || []}
        onOpenAlertsPage={() => navigate('advisory')}
      />

      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  )
}
