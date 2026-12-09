import { useState, useEffect, useCallback } from 'react'
import { api } from '../services/api'

const DEFAULT_LOCATION = {
  name: 'New Delhi',
  country: 'India',
  admin1: 'Delhi',
  latitude: 28.6139,
  longitude: 77.209,
}

export function useAirAwareData() {
  const [location, setLocation] = useState(DEFAULT_LOCATION)
  const [settings, setSettings] = useState({
    user_name: 'Alex Rivera',
    sensitivity_profile: 'general',
    aqi_alert_threshold: 150,
    demo_mode: false,
    preferred_unit_temp: 'C',
    default_city: 'New Delhi',
    default_lat: 28.6139,
    default_lon: 77.209,
  })
  const [monitoring, setMonitoring] = useState(null)
  const [predictions, setPredictions] = useState(null)
  const [advisory, setAdvisory] = useState(null)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [initialized, setInitialized] = useState(false)

  // Load saved settings from SQLite on initial mount
  useEffect(() => {
    let active = true
    api
      .getSettings()
      .then((s) => {
        if (!active) return
        setSettings(s)
        setLocation({
          name: s.default_city || 'New Delhi',
          country: '',
          admin1: '',
          latitude: s.default_lat ?? 28.6139,
          longitude: s.default_lon ?? 77.209,
        })
      })
      .catch(() => {
        // Use defaults if backend starting up
      })
      .finally(() => {
        if (active) setInitialized(true)
      })
    return () => {
      active = false
    }
  }, [])

  const fetchAllModules = useCallback(
    async (loc = location, currentSettings = settings) => {
      setLoading(true)
      setError(null)
      try {
        const demo = Boolean(currentSettings.demo_mode)
        const [monRes, predRes, advRes] = await Promise.all([
          api.getCurrentAirQuality(loc, demo),
          api.getPredictions(loc, demo),
          api.getAdvisory(loc, {
            profile: currentSettings.sensitivity_profile,
            threshold: currentSettings.aqi_alert_threshold,
            demo,
          }),
        ])
        setMonitoring(monRes)
        setPredictions(predRes)
        setAdvisory(advRes)
      } catch (err) {
        setError(err.message || 'Failed to fetch AirAware intelligence data.')
      } finally {
        setLoading(false)
      }
    },
    [location, settings]
  )

  useEffect(() => {
    if (!initialized) return
    fetchAllModules(location, settings)
  }, [initialized, location, settings.demo_mode, settings.sensitivity_profile, settings.aqi_alert_threshold])

  const saveSettings = async (nextSettings) => {
    const updated = await api.updateSettings(nextSettings)
    setSettings(updated)
    return updated
  }

  return {
    location,
    setLocation,
    settings,
    saveSettings,
    monitoring,
    predictions,
    advisory,
    loading,
    error,
    refresh: () => fetchAllModules(location, settings),
  }
}
