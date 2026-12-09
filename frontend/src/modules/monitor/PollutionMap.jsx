import React, { useEffect, useState } from 'react'
import { MapContainer, TileLayer, CircleMarker, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import { Layers, Info } from 'lucide-react'
import { AqiBadge } from '../../components/AqiBadge'

// Fix default Leaflet icon URLs in Vite
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

function RecenterMap({ lat, lon }) {
  const map = useMap()
  useEffect(() => {
    map.setView([lat, lon], 12, { animate: true })
  }, [lat, lon, map])
  return null
}

export function PollutionMap({ monitoring, height = '360px', focusPoint = null }) {
  const [filterCat, setFilterCat] = useState('All')

  if (!monitoring) return null
  const { location, aqi, category, category_color, hotspots = [] } = monitoring

  const filteredHotspots =
    filterCat === 'All'
      ? hotspots
      : hotspots.filter((h) => h.category === filterCat)

  const targetLat = focusPoint ? focusPoint.latitude : location.latitude
  const targetLon = focusPoint ? focusPoint.longitude : location.longitude
  const hasSimulatedMarkers = hotspots.some((h) => h.is_simulated)

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 text-xs text-slate-400 mr-1">
            <Layers className="h-3.5 w-3.5 text-cyan-400" />
            Filter:
          </span>
          {['All', 'Good', 'Moderate', 'Poor', 'Very Poor', 'Severe'].map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCat(cat)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition cursor-pointer ${
                filterCat === cat
                  ? 'bg-teal-500/25 text-emerald-200 border border-teal-400/40'
                  : 'bg-slate-900/70 text-slate-400 border border-white/10 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {hasSimulatedMarkers && (
          <span className="inline-flex items-center gap-1 text-[11px] text-amber-300/90">
            <Info className="h-3.5 w-3.5" />
            Sub-city hotspot pins are simulated estimates around city baseline
          </span>
        )}
      </div>

      <div
        className="relative overflow-hidden rounded-2xl border border-white/10"
        style={{ height }}
      >
        <MapContainer
          center={[targetLat, targetLon]}
          zoom={12}
          scrollWheelZoom={true}
          style={{ height: '100%', width: '100%' }}
        >
          <RecenterMap lat={targetLat} lon={targetLon} />
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          />

          {/* City Center Marker */}
          <CircleMarker
            center={[location.latitude, location.longitude]}
            radius={16}
            pathOptions={{
              color: '#ffffff',
              weight: 2,
              fillColor: category_color,
              fillOpacity: 0.78,
            }}
          >
            <Popup>
              <div className="space-y-1.5 min-w-[180px]">
                <p className="font-bold text-sm text-white">{location.name} (City Center)</p>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-extrabold" style={{ color: category_color }}>
                    {aqi} AQI
                  </span>
                  <AqiBadge category={category} size="sm" />
                </div>
                <p className="text-[11px] text-slate-300">
                  Source: {monitoring.data_source}
                </p>
              </div>
            </Popup>
          </CircleMarker>

          {/* Hyperlocal Hotspot Markers */}
          {filteredHotspots.map((spot) => (
            <CircleMarker
              key={spot.id}
              center={[spot.latitude, spot.longitude]}
              radius={11}
              pathOptions={{
                color: spot.color,
                weight: 2,
                fillColor: spot.color,
                fillOpacity: 0.52,
              }}
            >
              <Popup>
                <div className="space-y-1.5 min-w-[200px]">
                  <p className="font-semibold text-xs text-white">{spot.name}</p>
                  <p className="text-[11px] text-slate-400">{spot.zone_type}</p>
                  <div className="flex items-center gap-2">
                    <span className="text-base font-bold" style={{ color: spot.color }}>
                      {spot.aqi} AQI
                    </span>
                    <AqiBadge category={spot.category} size="sm" />
                  </div>
                  <p className="text-[11px] text-slate-300">
                    Primary: <span className="font-semibold">{spot.dominant_pollutant}</span> ·{' '}
                    {spot.distance_km} km
                  </p>
                  <p className="text-[10px] text-amber-300/90 border-t border-white/10 pt-1">
                    {spot.source_label}
                  </p>
                </div>
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>
    </div>
  )
}
