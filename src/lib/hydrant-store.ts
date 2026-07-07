import * as fs from 'fs';
import * as path from 'path';
import { parseCSVBuffer } from './csv-parser';
import type { HydrantRecord } from '@/types/hydrant';

const FACILITY_TYPE_LABELS: Record<number, string> = {
  1: '지하식 소화전',
  2: '지상식 소화전',
  3: '급수탑',
  4: '저수조',
  5: '기타',
};

// Column index constants (0-based)
const COL = {
  FACILITY_ID: 0,
  TYPE_CODE: 1,
  SIDO: 2,
  DISTRICT: 3,
  DISTRICT_CODE: 4,
  ROAD_ADDRESS: 5,
  LOT_ADDRESS: 6,
  LAT: 7,
  LNG: 8,
  DETAIL: 9,
  SAFETY_CENTER: 10,
  PROTECTION_FRAME: 11,
  USABLE: 12,
  INSTALL_YEAR: 13,
  PIPE_DEPTH: 14,
  PRESSURE: 15,
  DIAMETER: 16,
  FIRE_STATION: 17,
  FIRE_STATION_PHONE: 18,
  DATA_DATE: 19,
} as const;

interface HydrantStore {
  records: HydrantRecord[];
  districts: string[];
  loadedAt: Date;
  totalCount: number;
}

// Module-level singleton — survives across requests in the same Node.js process
let store: HydrantStore | null = null;
let initPromise: Promise<HydrantStore> | null = null;

export async function getStore(): Promise<HydrantStore> {
  if (store) return store;
  if (initPromise) return initPromise;

  initPromise = loadStore();
  store = await initPromise;
  return store;
}

async function loadStore(): Promise<HydrantStore> {
  const csvPath = path.join(process.cwd(), 'public', 'data',
    '서울시 소방재난본부_소방용수시설_20251231.csv');

  const buffer = fs.readFileSync(csvPath);
  const rows = parseCSVBuffer(buffer);

  // Skip header row
  const dataRows = rows.slice(1);
  const records: HydrantRecord[] = [];
  const districtSet = new Set<string>();

  for (const cols of dataRows) {
    if (cols.length < 18) continue; // skip malformed rows

    const typeCode = parseInt(cols[COL.TYPE_CODE], 10);
    const lat = parseFloat(cols[COL.LAT]) || null;
    const lng = parseFloat(cols[COL.LNG]) || null;
    const district = cols[COL.DISTRICT];
    const facilityId = cols[COL.FACILITY_ID];
    const roadAddress = cols[COL.ROAD_ADDRESS];
    const lotAddress = cols[COL.LOT_ADDRESS];

    // Only add real district names (filter out the '11290' anomaly)
    if (district && district.endsWith('구')) {
      districtSet.add(district);
    }

    const record: HydrantRecord = {
      facilityId,
      facilityType: (typeCode >= 1 && typeCode <= 5 ? typeCode : 5) as HydrantRecord['facilityType'],
      district,
      roadAddress,
      lotAddress,
      safetyCenter: cols[COL.SAFETY_CENTER],
      fireStation: cols[COL.FIRE_STATION],
      fireStationPhone: cols[COL.FIRE_STATION_PHONE],
      lat: lat && !isNaN(lat) ? lat : null,
      lng: lng && !isNaN(lng) ? lng : null,
      // Precomputed search index for fast text matching
      searchIndex: `${facilityId} ${roadAddress} ${lotAddress}`.toLowerCase(),
    };

    records.push(record);
  }

  const districts = Array.from(districtSet).sort();

  console.log(`[hydrant-store] Loaded ${records.length} records, ${districts.length} districts`);

  return {
    records,
    districts,
    loadedAt: new Date(),
    totalCount: records.length,
  };
}

export { FACILITY_TYPE_LABELS };
