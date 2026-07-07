'use client';

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { FacilityTypeBadge } from './facility-type-badge';
import type { HydrantSearchResult } from '@/types/hydrant';

interface SearchResultsProps {
  results: HydrantSearchResult | null;
  loading: boolean;
}

export function SearchResults({ results, loading }: SearchResultsProps) {
  if (loading) {
    return (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>시설번호</TableHead>
            <TableHead>시설유형</TableHead>
            <TableHead>주소</TableHead>
            <TableHead>안전센터</TableHead>
            <TableHead>관할 소방서</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {[...Array(5)].map((_, i) => (
            <TableRow key={i}>
              <TableCell><Skeleton className="h-6 w-24" /></TableCell>
              <TableCell><Skeleton className="h-6 w-20" /></TableCell>
              <TableCell><Skeleton className="h-6 w-48" /></TableCell>
              <TableCell><Skeleton className="h-6 w-24" /></TableCell>
              <TableCell><Skeleton className="h-6 w-24" /></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  }

  if (!results || results.data.length === 0) {
    return (
      <div className="flex items-center justify-center rounded-md border border-gray-200 bg-gray-50 py-12">
        <p className="text-center text-gray-500">
          {results ? '검색 결과가 없습니다.' : '검색 조건을 입력해주세요.'}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600">
        총 <strong>{results.total.toLocaleString()}</strong>건 중{' '}
        <strong>{results.data.length}</strong>건 표시
      </p>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>시설번호</TableHead>
            <TableHead>시설유형</TableHead>
            <TableHead>주소</TableHead>
            <TableHead>안전센터</TableHead>
            <TableHead>관할 소방서</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {results.data.map((item) => (
            <TableRow key={item.facilityId}>
              <TableCell className="font-medium text-sm">{item.facilityId}</TableCell>
              <TableCell>
                <FacilityTypeBadge type={item.facilityType} label={item.facilityTypeLabel} />
              </TableCell>
              <TableCell className="text-sm max-w-xs">
                <div>{item.roadAddress}</div>
                <div className="text-xs text-gray-500">{item.lotAddress}</div>
              </TableCell>
              <TableCell className="text-sm">{item.safetyCenter}</TableCell>
              <TableCell className="text-sm">
                <div>{item.fireStation}</div>
                <div className="text-xs text-gray-500">{item.fireStationPhone}</div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
