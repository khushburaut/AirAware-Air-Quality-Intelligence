import { useState, useCallback } from 'react'
import { api } from '../services/api'

export function useGeolocation() {
  const [detecting, setDetecting] = useState(false)
  const [geoError, setGeoError] = useState(null)

  const detectLocation = useCallback(() => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        const msg = 'Geolocation is not supported by this browser.'
        setGeoError(msg)
        reject(new Error(msg))
        return
      }
      setDetecting(true)
      setGeoError(null)
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          try {
            const { latitude, longitude } = pos.coords
            const info = await api.reverseGeocode(latitude, longitude)
            setDetecting(false)
            resolve(info)
          } catch (err) {
            const fallback = {
              name: `My Location (${pos.coords.latitude.toFixed(2)}, ${pos.coords.longitude.toFixed(2)})`,
              country: '',
              admin1: '',
              latitude: pos.coords.latitude,
              longitude: pos.coords.longitude,
            }
            setDetecting(false)
            resolve(fallback)
          }
        },
        (err) => {
          const msg =
            err.code === 1
              ? 'Location permission denied. Use city search instead.'
              : 'Unable to determine GPS location. Use city search instead.'
          setGeoError(msg)
          setDetecting(false)
          reject(new Error(msg))
        },
        { enableHighAccuracy: false, timeout: 8000, maximumAge: 120000 }
      )
    })
  }, [])

  return { detectLocation, detecting, geoError, clearGeoError: () => setGeoError(null) }
}
