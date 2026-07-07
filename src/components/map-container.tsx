'use client';

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import type { MapPin } from '@/app/api/hydrants/map/route';

const FACILITY_TYPE_COLORS: Record<number, string> = {
  1: '#3b82f6', // 지하식 소화전 - 파란색
  2: '#10b981', // 지상식 소화전 - 초록색
  3: '#f97316', // 급수탑 - 주황색
  4: '#f97316', // 저수조 - 주황색
  5: '#6b7280', // 기타 - 회색
};

function createPinIcon(type: number) {
  const color = FACILITY_TYPE_COLORS[type] || '#6b7280';
  const svgString = encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="32" viewBox="0 0 24 32">
      <path fill="${color}" stroke="white" stroke-width="1.5" d="M12 0C6.48 0 2 4.48 2 10c0 8 10 22 10 22s10-14 10-22c0-5.52-4.48-10-10-10z"/>
      <circle cx="12" cy="10" r="3" fill="white"/>
    </svg>
  `);

  return L.icon({
    iconUrl: `data:image/svg+xml;charset=utf-8,${svgString}`,
    iconSize: [24, 32],
    iconAnchor: [12, 32],
    popupAnchor: [0, -32],
  });
}

// Fix leaflet default icons
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

interface MapContainerProps {
  center: [number, number];
  zoom: number;
  pins: MapPin[];
}

export default function MapView({ center, zoom, pins }: MapContainerProps) {
  return (
    <MapContainer center={center} zoom={zoom} style={{ height: '500px', width: '100%' }}>
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      {pins.map((pin) => (
        <Marker key={pin.id} position={[pin.lat, pin.lng]} icon={createPinIcon(pin.type)}>
          <Popup>
            <div className="w-48">
              <p className="font-bold text-sm">{pin.id}</p>
              <p className="text-xs text-gray-600 mt-1">{pin.label}</p>
              <p className="text-xs text-gray-500 mt-1">
                위도: {pin.lat.toFixed(4)}, 경도: {pin.lng.toFixed(4)}
              </p>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
