'use client';

import { useState, useCallback, useEffect } from 'react';
import { useDebounce } from '@/hooks/use-debounce';
import { SearchFilters } from './search-filters';
import { SearchResults } from './search-results';
import { Pagination } from './pagination';
import { MapView } from './map-view';
import { Button } from '@/components/ui/button';
import type { HydrantSearchResult } from '@/types/hydrant';
import type { MapPin } from '@/app/api/hydrants/map/route';

interface SearchPageProps {
  initialDistricts: string[];
}

export function SearchPage({ initialDistricts }: SearchPageProps) {
  const [keyword, setKeyword] = useState('');
  const [district, setDistrict] = useState('');
  const [facilityType, setFacilityType] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [page, setPage] = useState(1);
  const [results, setResults] = useState<HydrantSearchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<'list' | 'map'>('list');
  const [mapPins, setMapPins] = useState<MapPin[]>([]);
  const [mapLoading, setMapLoading] = useState(false);

  const debouncedKeyword = useDebounce(keyword, 300);

  // Reset to page 1 when filters change
  useEffect(() => {
    setPage(1);
  }, [debouncedKeyword, district, facilityType, neighborhood]);

  const fetchResults = useCallback(async () => {
    setLoading(true);
    setError(null);

    const params = new URLSearchParams();
    if (debouncedKeyword) params.set('q', debouncedKeyword);
    if (district) params.set('district', district);
    if (facilityType) params.set('type', facilityType);
    if (neighborhood) params.set('neighborhood', neighborhood);
    params.set('page', String(page));
    params.set('limit', '20');

    try {
      const res = await fetch(`/api/hydrants?${params}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: HydrantSearchResult = await res.json();
      setResults(data);
    } catch (e) {
      setError('검색 중 오류가 발생했습니다.');
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [debouncedKeyword, district, facilityType, neighborhood, page]);

  useEffect(() => {
    fetchResults();
  }, [fetchResults]);

  // Fetch map pins when view changes to map
  useEffect(() => {
    if (view === 'map') {
      setMapLoading(true);
      const params = new URLSearchParams();
      if (debouncedKeyword) params.set('q', debouncedKeyword);
      if (district) params.set('district', district);
      if (facilityType) params.set('type', facilityType);
      if (neighborhood) params.set('neighborhood', neighborhood);

      fetch(`/api/hydrants/map?${params}`)
        .then(res => res.json())
        .then(data => {
          setMapPins(data.pins || []);
          setMapLoading(false);
        })
        .catch(err => {
          console.error(err);
          setMapLoading(false);
        });
    }
  }, [view, debouncedKeyword, district, facilityType, neighborhood]);

  return (
    <div className="space-y-6">
      <SearchFilters
        keyword={keyword}
        district={district}
        facilityType={facilityType}
        neighborhood={neighborhood}
        districts={initialDistricts}
        onKeywordChange={setKeyword}
        onDistrictChange={setDistrict}
        onFacilityTypeChange={setFacilityType}
        onNeighborhoodChange={setNeighborhood}
      />

      {/* View toggle buttons */}
      <div className="flex gap-2">
        <Button
          variant={view === 'list' ? 'default' : 'outline'}
          onClick={() => setView('list')}
        >
          📋 목록
        </Button>
        <Button
          variant={view === 'map' ? 'default' : 'outline'}
          onClick={() => setView('map')}
        >
          🗺️ 지도
        </Button>
      </div>

      {error && (
        <div className="rounded-md bg-red-50 p-4 text-sm text-red-800">
          {error}
        </div>
      )}

      {view === 'list' ? (
        <>
          <SearchResults results={results} loading={loading} />
          {results && results.totalPages > 1 && (
            <Pagination
              page={page}
              totalPages={results.totalPages}
              onPageChange={setPage}
            />
          )}
        </>
      ) : (
        <MapView pins={mapPins} loading={mapLoading} />
      )}
    </div>
  );
}
