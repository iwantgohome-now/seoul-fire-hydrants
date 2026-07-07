import type { HydrantRecord, HydrantApiItem, HydrantSearchParams, HydrantSearchResult } from '@/types/hydrant';
import { FACILITY_TYPE_LABELS } from './hydrant-store';

export function searchHydrants(
  records: HydrantRecord[],
  params: HydrantSearchParams & { neighborhood?: string }
): HydrantSearchResult {
  const { q, district, type, neighborhood, page = 1, limit = 20 } = params;

  const keyword = q?.trim().toLowerCase();
  const typeNum = type ? parseInt(type, 10) : null;
  const safePage = Math.max(1, page);
  const safeLimit = Math.min(100, Math.max(1, limit)); // cap at 100

  // Single-pass filter — O(n) regardless of how many filters are active
  const filtered = records.filter(record => {
    if (district && record.district !== district) return false;
    if (typeNum !== null && record.facilityType !== typeNum) return false;
    if (keyword && !record.searchIndex.includes(keyword)) return false;
    if (neighborhood) {
      // Check if the address contains the neighborhood name
      const addr = (record.roadAddress + ' ' + record.lotAddress).toLowerCase();
      if (!addr.includes(neighborhood.toLowerCase())) return false;
    }
    return true;
  });

  const total = filtered.length;
  const totalPages = Math.ceil(total / safeLimit);
  const start = (safePage - 1) * safeLimit;
  const pageRecords = filtered.slice(start, start + safeLimit);

  const data: HydrantApiItem[] = pageRecords.map(record => ({
    facilityId: record.facilityId,
    facilityType: record.facilityType,
    facilityTypeLabel: FACILITY_TYPE_LABELS[record.facilityType] ?? '기타',
    district: record.district,
    roadAddress: record.roadAddress,
    lotAddress: record.lotAddress,
    safetyCenter: record.safetyCenter,
    fireStation: record.fireStation,
    fireStationPhone: record.fireStationPhone,
    lat: record.lat,
    lng: record.lng,
    hasCoords: record.lat !== null && record.lng !== null,
  }));

  return { total, page: safePage, limit: safeLimit, totalPages, data };
}
