import { NextRequest, NextResponse } from 'next/server';
import { getStore } from '@/lib/hydrant-store';
import { searchHydrants } from '@/lib/hydrant-search';

export const runtime = 'nodejs'; // explicit — required for fs access
export const dynamic = 'force-dynamic'; // never cache API responses by default

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;

    const store = await getStore();

    const result = searchHydrants(store.records, {
      q: searchParams.get('q') ?? undefined,
      district: searchParams.get('district') ?? undefined,
      type: searchParams.get('type') ?? undefined,
      neighborhood: searchParams.get('neighborhood') ?? undefined,
      page: Number(searchParams.get('page') ?? 1),
      limit: Number(searchParams.get('limit') ?? 20),
    });

    return NextResponse.json(result, {
      headers: {
        // Allow browser to cache for 30s to avoid re-fetching on fast navigation
        'Cache-Control': 'public, max-age=30, stale-while-revalidate=60',
      },
    });
  } catch (error) {
    console.error('[GET /api/hydrants]', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
