'use client';

import { useMemo } from 'react';
import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';
import type { MapPin } from '@/app/api/hydrants/map/route';

// Map components must be dynamically imported with ssr: false
const DynamicMap = dynamic(() => import('./map-container'), { ssr: false });

interface MapViewProps {
  pins: MapPin[];
  loading: boolean;
}

export function MapView({ pins, loading }: MapViewProps) {
  const centerAndZoom = useMemo(() => {
    if (pins.length === 0) return { center: [37.5665, 126.978] as [number, number], zoom: 12 };

    const lats = pins.map(p => p.lat);
    const lngs = pins.map(p => p.lng);
    const north = Math.max(...lats);
    const south = Math.min(...lats);
    const east = Math.max(...lngs);
    const west = Math.min(...lngs);

    return {
      center: [(north + south) / 2, (west + east) / 2] as [number, number],
      zoom: 13,
    };
  }, [pins]);

  if (loading) {
    return (
      <div className="w-full h-96 rounded-lg overflow-hidden border border-gray-200">
        <Skeleton className="w-full h-full" />
      </div>
    );
  }

  if (pins.length === 0) {
    return (
      <div className="w-full h-96 rounded-lg border border-gray-200 bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500">지도에 표시할 시설이 없습니다.</p>
      </div>
    );
  }

  return (
    <div className="w-full rounded-lg overflow-hidden border border-gray-200">
      <DynamicMap center={centerAndZoom.center} zoom={centerAndZoom.zoom} pins={pins} />
      <div className="bg-gray-50 px-4 py-2 border-t border-gray-200 text-sm text-gray-600">
        총 <strong>{pins.length.toLocaleString()}</strong>개 시설이 지도에 표시됩니다.
      </div>
    </div>
  );
}
