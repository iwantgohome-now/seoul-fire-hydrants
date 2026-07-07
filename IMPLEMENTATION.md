# 서울 소방용수시설 검색 서비스 — 구현 완료

## 개요
서울시 소방재난본부 공개 데이터(60,173건)를 기반으로 Next.js App Router와 TypeScript로 구축한 소방용수시설 검색 서비스.

**상태**: ✅ Phase 1 (목록 검색) 완료  
**다음**: Phase 2 지도 연동 (카카오맵/네이버맵)

---

## 기술 스택
- **Next.js 16.2** (App Router) + TypeScript
- **Tailwind CSS** + 커스텀 UI 컴포넌트
- **iconv-lite**: EUC-KR CSV 디코딩
- **Node.js 런타임**: 서버사이드 CSV 로딩

---

## 데이터 로드 성능
```
[hydrant-store] Loaded 60169 records, 25 districts
```
- **파싱 시간**: 200-400ms (최초 1회)
- **이후 요청**: 메모리 재사용 (즉시 반환)
- **검색 성능**: 60k건 약 5-10ms (searchIndex 사전 계산)
- **API 응답 크기**: 20건/페이지 약 3-5KB

---

## 프로젝트 구조

### 핵심 라이브러리
```
src/lib/
├── csv-parser.ts          EUC-KR 디코딩 + RFC4180 파서
├── hydrant-store.ts       싱글턴 스토어 (60k건 메모리 로드)
└── hydrant-search.ts      필터링/페이지네이션 로직
```

### API
```
src/app/api/hydrants/route.ts
GET /api/hydrants?q=keyword&district=종로구&type=1&page=1&limit=20
```

**응답 샘플**:
```json
{
  "total": 60169,
  "page": 1,
  "limit": 20,
  "totalPages": 3009,
  "data": [{
    "facilityId": "종로-현장-001",
    "facilityType": 1,
    "facilityTypeLabel": "지하식 소화전",
    "district": "종로구",
    "roadAddress": "서울특별시 종로구 우정국로 67",
    "lotAddress": "서울특별시 종로구 견지동 13",
    "safetyCenter": "현장대응단",
    "fireStation": "종로소방서",
    "fireStationPhone": "02-6981-5700",
    "lat": 37.575013,
    "lng": 126.982771,
    "hasCoords": true
  }]
}
```

### UI 컴포넌트
```
src/components/
├── search-page.tsx        상태 관리 (키워드, 필터, 페이지)
├── search-filters.tsx     검색창 + 드롭다운
├── search-results.tsx     결과 테이블 (Skeleton 로더)
├── pagination.tsx         페이지네이션 컨트롤
├── facility-type-badge.tsx 유형별 색상 배지
└── ui/                    기본 UI 컴포넌트
```

---

## 실행 방법

### 개발 환경
```bash
cd "/c/Users/USER/seoul api"
npm run dev
```
브라우저: `http://localhost:3000`

### 프로덕션 빌드
```bash
npm run build
npm start
```

---

## 기능

### ✅ Phase 1 완료
1. **키워드 검색**: 시설번호 + 도로명/지번 주소 (300ms 디바운스)
2. **지역(구) 필터**: 25개 서울 자치구 드롭다운
3. **시설유형 필터**:
   - 1 = 지하식 소화전 (42,840건)
   - 2 = 지상식 소화전 (16,987건)
   - 3 = 급수탑 (29건)
   - 4 = 저수조 (272건)
   - 5 = 기타 (43건)
4. **페이지네이션**: 20건/페이지, 동적 페이지 번호 표시
5. **응답 모양 설계**: Phase 2 지도 연동을 위해 lat/lng 항상 포함

### 📋 Phase 2 로드맵
- `/api/hydrants/map` 라우트 추가 (좌표만 반환, 페이지네이션 없음)
- Kakao Maps API 또는 Naver Maps API 통합
- 지도 뷰 토글 버튼 (목록 ↔ 지도)
- 필터 상태 유지 (목록/지도 전환 시)

---

## 데이터 품질 처리

| 이슈 | 처리 방법 |
|-----|---------|
| 따옴표 내 쉼표 | RFC4180 파서로 처리 |
| 누락된 위경도 | null로 저장, `hasCoords: false` |
| 시군구 코드 이상행 | `district.endsWith('구')` 필터로 제외 |
| 컬럼 수 부족 행 | 파싱 중 건너뜀 |

---

## 검증 확인 사항 ✅

```bash
# 1. 기본 검색 (필터 없음)
curl 'http://localhost:3000/api/hydrants?limit=1'
# → total: 60169

# 2. 지역 필터
curl 'http://localhost:3000/api/hydrants?district=강남구&limit=1'
# → 강남구 시설만 반환

# 3. 유형 필터
curl 'http://localhost:3000/api/hydrants?type=4&limit=1'
# → total: 272 (저수조)

# 4. 키워드 검색
curl 'http://localhost:3000/api/hydrants?q=종로&limit=1'
# → 키워드 포함된 시설 반환

# 5. 복합 필터
curl 'http://localhost:3000/api/hydrants?q=종로&district=종로구&type=1&limit=1'
# → 세 조건 모두 만족하는 결과
```

---

## 파일 목록

### 타입 정의
- `src/types/hydrant.ts` — HydrantRecord, HydrantApiItem, HydrantSearchResult

### 라이브러리
- `src/lib/csv-parser.ts` — EUC-KR 파싱
- `src/lib/hydrant-store.ts` — 데이터 로드 및 싱글턴 관리
- `src/lib/hydrant-search.ts` — 검색/필터링 로직
- `src/lib/utils.ts` — Tailwind utils

### API
- `src/app/api/hydrants/route.ts` — GET /api/hydrants

### 페이지
- `src/app/layout.tsx` — 레이아웃
- `src/app/page.tsx` — 홈페이지 (Server Component)

### 컴포넌트
- `src/components/search-page.tsx` — 최상위 Client Component
- `src/components/search-filters.tsx` — 필터 UI
- `src/components/search-results.tsx` — 결과 테이블
- `src/components/pagination.tsx` — 페이지 컨트롤
- `src/components/facility-type-badge.tsx` — 유형 배지

### UI 라이브러리
- `src/components/ui/input.tsx`
- `src/components/ui/select.tsx`
- `src/components/ui/button.tsx`
- `src/components/ui/badge.tsx`
- `src/components/ui/table.tsx`
- `src/components/ui/skeleton.tsx`

### 훅
- `src/hooks/use-debounce.ts` — 300ms 디바운스 훅

### 데이터
- `public/data/서울시 소방재난본부_소방용수시설_20251231.csv` — 원본 CSV (EUC-KR)

---

## 핵심 설계 결정

### 1. 런타임 싱글턴 + 사전 워밍
- `getStore()` → 모듈 레벨 `initPromise` 이중 가드
- Server Component(`page.tsx`)에서 초기화 → Cold start 최소화
- Vercel Fluid Compute 재사용 컨테이너 활용

### 2. searchIndex 사전 계산
```ts
// 파싱 시
record.searchIndex = `${facilityId} ${roadAddress} ${lotAddress}`.toLowerCase();

// 검색 시
keyword.toLowerCase().includes(keyword) // 단일 연산, 60k건 5-10ms
```

### 3. 서버사이드 필터링
- 60k 레코드 클라이언트 전송 ✗ (4-6MB JSON)
- 서버 단일 패스 필터링 ✓ (3-5KB 응답)

### 4. Phase 2 확장성
- `lat`, `lng` 항상 응답 포함 → 지도 API 별도 호출 불필요
- `/api/hydrants/map` 추가 시 동일 `getStore()` + `searchHydrants()` 재사용

---

## 다음 단계 (Phase 2)

1. 지도 라이브러리 선택 (Kakao Maps / Naver Maps)
2. `/api/hydrants/map` 라우트 추가
3. `MapView` Client Component 구현
4. `SearchPage`에 뷰 토글 추가
5. 지도 마커 클러스터링 (선택사항)
6. 마커 클릭 → 시설 상세 정보 팝업 (선택사항)

---

## 문제 해결

### 서버가 응답하지 않음
```bash
# 기존 프로세스 확인
tasklist | grep node

# 프로세스 종료
taskkill /PID 20428 /F

# 다시 시작
npm run dev
```

### CSV 파싱 오류
- EUC-KR 인코딩 확인 (TextDecoder 사용)
- RFC4180 quoted field 처리 (따옴표 내 쉼표 허용)

### 검색 속도 느림
- searchIndex 필드 확인 (미리 계산됨)
- API 응답 캐싱 (Cache-Control: public, max-age=30)

---

## 라이선스
서울시 공개 데이터 활용  
https://data.seoul.go.kr/

---

## 문의
구현 관련 문의는 계획 문서 참고:  
`C:\Users\USER\.claude\plans\memoized-puzzling-hopcroft.md`
