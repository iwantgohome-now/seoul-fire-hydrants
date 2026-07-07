'use client';

import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';

const FACILITY_TYPES = [
  { value: '1', label: '지하식 소화전' },
  { value: '2', label: '지상식 소화전' },
  { value: '3', label: '급수탑' },
  { value: '4', label: '저수조' },
  { value: '5', label: '기타' },
];

const NEIGHBORHOODS = [
  { value: '부암동', label: '부암동' },
  { value: '구기동', label: '구기동' },
  { value: '평창동', label: '평창동' },
  { value: '신영동', label: '신영동' },
];

interface SearchFiltersProps {
  keyword: string;
  district: string;
  facilityType: string;
  neighborhood: string;
  districts: string[];
  onKeywordChange: (v: string) => void;
  onDistrictChange: (v: string) => void;
  onFacilityTypeChange: (v: string) => void;
  onNeighborhoodChange: (v: string) => void;
}

export function SearchFilters({
  keyword,
  district,
  facilityType,
  neighborhood,
  districts,
  onKeywordChange,
  onDistrictChange,
  onFacilityTypeChange,
  onNeighborhoodChange,
}: SearchFiltersProps) {
  return (
    <div className="space-y-3">
      <Input
        placeholder="시설번호 또는 주소 검색..."
        value={keyword}
        onChange={(e) => onKeywordChange(e.target.value)}
        className="w-full"
      />
      <div className="flex flex-col sm:flex-row gap-3">
        <Select value={district} onChange={(e) => onDistrictChange(e.target.value)}>
          <option value="">전체 구</option>
          {districts.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </Select>
        <Select value={facilityType} onChange={(e) => onFacilityTypeChange(e.target.value)}>
          <option value="">전체 유형</option>
          {FACILITY_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </Select>
        <Select value={neighborhood} onChange={(e) => onNeighborhoodChange(e.target.value)}>
          <option value="">전체 동</option>
          {NEIGHBORHOODS.map((n) => (
            <option key={n.value} value={n.value}>
              {n.label}
            </option>
          ))}
        </Select>
      </div>
    </div>
  );
}
