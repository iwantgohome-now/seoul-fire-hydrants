// Raw parsed record from CSV (all strings)
export interface RawHydrantRecord {
  facilityId: string;
  facilityTypeCode: string;
  sido: string;
  district: string;
  districtCode: string;
  roadAddress: string;
  lotAddress: string;
  lat: string;
  lng: string;
  detailLocation: string;
  safetyCenter: string;
  hasProtectionFrame: string;
  isUsable: string;
  installYear: string;
  pipeDepth: string;
  pressure: string;
  diameter: string;
  fireStation: string;
  fireStationPhone: string;
  dataDate: string;
}

// Processed record for in-memory store (numbers parsed, searchable)
export interface HydrantRecord {
  facilityId: string;
  facilityType: 1 | 2 | 3 | 4 | 5;
  district: string;
  roadAddress: string;
  lotAddress: string;
  safetyCenter: string;
  fireStation: string;
  fireStationPhone: string;
  lat: number | null;
  lng: number | null;
  searchIndex: string;
}

// API response item
export interface HydrantApiItem {
  facilityId: string;
  facilityType: number;
  facilityTypeLabel: string;
  district: string;
  roadAddress: string;
  lotAddress: string;
  safetyCenter: string;
  fireStation: string;
  fireStationPhone: string;
  lat: number | null;
  lng: number | null;
  hasCoords: boolean;
}

export interface HydrantSearchParams {
  q?: string;
  district?: string;
  type?: string;
  page?: number;
  limit?: number;
}

export interface HydrantSearchResult {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  data: HydrantApiItem[];
}
