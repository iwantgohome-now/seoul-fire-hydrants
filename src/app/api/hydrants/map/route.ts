import { NextRequest, NextResponse } from 'next/server';
import { getStore } from '@/lib/hydrant-store';
import { searchHydrants } from '@/lib/hydrant-search';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export interface MapPin {
  id: string;
  lat: number;
  lng: number;
  type: number;
  label: string;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;

    const store = await getStore();

    // Use searchHydrants with large limit to get all matching records
    const result = searchHydrants(store.records, {
      q: searchParams.get('q') ?? undefined,
      district: searchParams.get('district') ?? undefined,
      type: searchParams.get('type') ?? undefined,
      neighborhood: searchParams.get('neighborhood') ?? undefined,
      page: 1,
      limit: 10000, // No pagination for map pins
    });

    // Transform to pin format (coordinates only)
    const pins: MapPin[] = result.data
      .filter(item => item.hasCoords) // Only include items with coordinates
      .map(item => ({
        id: item.facilityId,
        lat: item.lat!,
        lng: item.lng!,
        type: item.facilityType,
        label: item.facilityTypeLabel,
      }));

    return NextResponse.json({
      pins,
      total: pins.length,
      bounds: pins.length > 0 ? {
        north: Math.max(...pins.map(p => p.lat)),
        south: Math.min(...pins.map(p => p.lat)),
        east: Math.max(...pins.map(p => p.lng)),
        west: Math.min(...pins.map(p => p.lng)),
      } : null,
    }, {
      headers: {
        'Cache-Control': 'public, max-age=30, stale-while-revalidate=60',
      },
    });
  } catch (error) {
    console.error('[GET /api/hydrants/map]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
