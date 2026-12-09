const API_BASE = '/api'

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(text || `Request failed with status ${res.status}`)
  }
  return res.json()
}

function buildLocationQuery(loc, extra = {}) {
  const params = new URLSearchParams({
    lat: String(loc.latitude),
    lon: String(loc.longitude),
    city: loc.name || 'New Delhi',
    country: loc.country || '',
    admin1: loc.admin1 || '',
  })
  Object.entries(extra).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') {
      params.set(k, String(v))
    }
  })
  return params.toString()
}

export const api = {
  health: () => request('/health'),

  searchLocations: (query) =>
    request(`/locations/search?q=${encodeURIComponent(query || '')}&limit=8`),

  reverseGeocode: (lat, lon) =>
    request(`/locations/reverse?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`),

  getCurrentAirQuality: (loc, demo = false) =>
    request(`/air-quality/current?${buildLocationQuery(loc, { demo })}`),

  getPredictions: (loc, demo = false) =>
    request(`/predictions?${buildLocationQuery(loc, { demo })}`),

  getAdvisory: (loc, { profile, threshold, demo = false } = {}) =>
    request(`/advisory?${buildLocationQuery(loc, { profile, threshold, demo })}`),

  getReportDownloadUrl: (loc, { profile, demo = false } = {}) =>
    `${API_BASE}/advisory/report?${buildLocationQuery(loc, { profile, demo })}`,

  getSettings: () => request('/settings'),

  updateSettings: (payload) =>
    request('/settings', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  getHistorySnapshots: () => request('/settings/history-snapshots?limit=12'),
}
