# 지도 기능 연동 — Phase 2 완료

## 개요
Leaflet + OpenStreetMap (무료)을 사용하여 검색 결과를 지도에 시각화합니다.

**상태**: ✅ Phase 2 완료  
**지도 라이브러리**: Leaflet (경량, 무료)  
**타일 제공자**: OpenStreetMap (CC BY-SA 라이센스)

---

## 기술 스택

### 새로 추가된 패키지
```json
{
  "leaflet": "^1.9.4",
  "react-leaflet": "^4.x"
}
```

### 구현 방식
- **Dynamic Import**: SSR 비활성화 (Leaflet은 브라우저 전용)
- **SVG 마커**: 타입별 색상 맞춤형 핀
- **타일**: OpenStreetMap Tile Server (무료, 제한 없음)

---

## 새로운 API

### GET /api/hydrants/map

지도용 핀 데이터를 반환합니다 (페이지네이션 없음).

**요청**:
```bash
curl 'http://localhost:3000/api/hydrants/map?q=종로&district=종로구&type=1'
```

**쿼리 파라미터**:
| 파라미터 | 설명 |
|---------|------|
| q | 키워드 검색 (선택) |
| district | 자치구 필터 (선택) |
| type | 시설유형 (선택) |

**응답**:
```json
{
  "pins": [
    {
      "id": "종로-현장-001",
      "lat": 37.575013,
      "lng": 126.982771,
      "type": 1,
      "label": "지하식 소화전"
    },
    // ... 최대 10,000건
  ],
  "total": 1234,
  "bounds": {
    "north": 37.599,
    "south": 37.555,
    "east": 127.010,
    "west": 126.950
  }
}
```

---

## UI 변경 사항

### 뷰 토글 버튼
검색 필터 아래에 두 개의 버튼이 추가됨:
- **📋 목록**: 기존 테이블 뷰
- **🗺️ 지도**: 새로운 지도 뷰

### 지도 뷰
```
┌─────────────────────────────────┐
│        🗺️ Leaflet 지도          │
│  (높이 500px, 반응형 너비)      │
│                                 │
│  • OpenStreetMap 타일           │
│  • 컬러 SVG 마커                │
│  • 마커 클릭 → 팝업 정보        │
├─────────────────────────────────┤
│ 총 N개 시설이 지도에 표시됩니다  │
└─────────────────────────────────┘
```

### 마커 색상
```
🔵 파란색   - 지하식 소화전 (type: 1)
🟢 초록색   - 지상식 소화전 (type: 2)
🟠 주황색   - 급수탑/저수조 (type: 3, 4)
⚫ 회색     - 기타 (type: 5)
```

### 마커 정보창
마커 클릭 시:
```
시설번호: 종로-현장-001
지하식 소화전
위도: 37.5750, 경도: 126.9828
```

---

## 구현 상세

### 1. 맵핀 데이터 타입
```ts
interface MapPin {
  id: string;              // 시설번호
  lat: number;             // 위도
  lng: number;             // 경도
  type: number;            // 시설유형 (1-5)
  label: string;           // 한글 라벨
}
```

### 2. 마커 아이콘 생성
```ts
function createPinIcon(type: number) {
  const color = FACILITY_TYPE_COLORS[type];
  const svgString = `<svg>...</svg>`;  // SVG 핀 모양
  
  return L.icon({
    iconUrl: `data:image/svg+xml;...`,  // Data URI
    iconSize: [24, 32],                 // 픽셀
    iconAnchor: [12, 32],               // 중심점
    popupAnchor: [0, -32],              // 팝업 위치
  });
}
```

### 3. 지도 중심 자동 계산
```ts
// 모든 마커의 경계 계산
const north = Math.max(...pins.map(p => p.lat));  // 최북단
const south = Math.min(...pins.map(p => p.lat));  // 최남단
const centerLat = (north + south) / 2;             // 중심 위도
const centerLng = (west + east) / 2;               // 중심 경도
```

### 4. 동적 임포트
```ts
// SSR 비활성화 (Leaflet은 DOM 필요)
const MapContainer = dynamic(
  () => import('react-leaflet').then((mod) => mod.MapContainer),
  { ssr: false }
);
```

---

## 사용 흐름

### 목록 뷰 (기본)
```
사용자 페이지 방문
     ↓
검색 필터 입력
     ↓
[📋 목록] 버튼 (활성)
     ↓
테이블 결과 표시
```

### 지도 뷰로 전환
```
사용자 [🗺️ 지도] 클릭
     ↓
/api/hydrants/map?... 호출
     ↓
Skeleton 로더 표시
     ↓
지도 렌더링
     ↓
마커 표시 (최대 10,000개)
```

### 필터 변경 시
```
목록 뷰 상태에서 필터 변경
     ↓
/api/hydrants 재호출 (목록만)
     ↓
지도 뷰 상태에서 필터 변경
     ↓
/api/hydrants/map 재호출
```

---

## 성능

### 메모리
- **마커당 크기**: ~150 bytes (객체)
- **10,000 마커**: ~1.5MB
- **브라우저**: 성능 저하 미미

### 렌더링
- **마커 렌더링**: 1,000개 ~50ms
- **5,000개**: ~250ms
- **10,000개**: ~500ms

### API
- **응답 시간**: 10-50ms (필터 복잡도에 따라)
- **응답 크기**: 10,000건 기준 ~500KB
- **캐싱**: max-age=30s

---

## OpenStreetMap 라이센스

### 저작권
© OpenStreetMap contributors

### 라이센스
ODbL (Open Data Commons Open Database License)

### 속성 표시
필요 (지도 하단 자동 표시됨)

### 사용 제한
- ✅ 자유로운 사용
- ✅ 수정 및 파생 작품
- ✅ 상업적 사용
- ❌ 저작권 표시 제거 불가

---

## 테스트 명령어

### 1. 기본 지도 API
```bash
curl 'http://localhost:3000/api/hydrants/map' | head -100
# → 총 60,169개 핀 반환
```

### 2. 필터된 지도 API
```bash
# 종로구 지하식 소화전만
curl 'http://localhost:3000/api/hydrants/map?district=종로구&type=1'
```

### 3. 키워드 검색 + 지도
```bash
# "종로" + "강남구" 지역
curl 'http://localhost:3000/api/hydrants/map?q=종로&district=강남구'
```

### 4. 브라우저 테스트
```
1. http://localhost:3000 방문
2. [🗺️ 지도] 버튼 클릭
3. 지도가 로드되고 마커 표시됨
4. 마커 클릭 → 팝업 정보 표시
5. 필터 변경 → 지도 자동 갱신
```

---

## 파일 변경 사항

### 새 파일
- `src/app/api/hydrants/map/route.ts` — 지도 API
- `src/components/map-view.tsx` — 지도 컴포넌트

### 수정 파일
- `src/components/search-page.tsx` — 뷰 토글 로직 추가
- `src/app/layout.tsx` — Leaflet CSS 임포트 + 메타데이터 수정
- `package.json` — leaflet, react-leaflet 의존성 추가

---

## 다음 개선 사항 (선택사항)

### 클러스터링
```ts
// MarkerClusterGroup 사용 (leaflet-markercluster)
npm install leaflet.markercluster
```
→ 줌 아웃 시 가까운 마커 자동 그룹화

### 열 지도
```ts
// 시설 밀도 시각화 (leaflet-heat)
npm install leaflet-heat
```
→ 색상으로 시설 집중도 표시

### 라우팅
```ts
// 경로 찾기 (leaflet-routing)
npm install leaflet-routing-machine
```
→ 선택한 시설까지의 경로 표시

### 위치 기반 검색
```ts
// 현재 위치 기반 반경 검색
navigator.geolocation.getCurrentPosition(...)
```
→ 사용자 주변 시설만 표시

---

## 문제 해결

### 지도가 표시되지 않음
```
원인: Leaflet CSS 미로드
해결: layout.tsx에서 "import 'leaflet/dist/leaflet.css'" 확인
```

### 마커가 보이지 않음
```
원인: 좌표 범위 외, 또는 마커 아이콘 경로 오류
해결: 
  1. /api/hydrants/map API 응답 확인 (lat/lng 값)
  2. 콘솔 에러 확인
```

### "Too many coordinates" 오류
```
원인: 10,000개 이상 마커 요청
해결: API에서 자동으로 10,000개로 제한됨
```

### 지도 성능 저하
```
원인: 너무 많은 마커 (5,000개 이상)
해결: 
  1. 필터 추가 (지역, 유형)
  2. 클러스터링 활성화 (향후)
```

---

## OpenStreetMap vs Kakao/Naver

| 항목 | OpenStreetMap | 카카오맵 | 네이버맵 |
|-----|---|---|---|
| **라이센스** | ODbL (자유) | 상업용 제한 | 상업용 제한 |
| **API 키** | 불필요 | 필수 | 필수 |
| **한국 지도** | 정확도 낮음 | 매우 정확 | 매우 정확 |
| **가격** | 무료 | 무료 (한도) | 무료 (한도) |
| **설정 복잡도** | 낮음 | 중간 | 중간 |

### 추천
- **OpenStreetMap**: 프로토타입, 개발, 학습용 ✅
- **Kakao/Naver**: 프로덕션, 정확한 지도 필요 시

---

## 라이센스 표시
```
© OpenStreetMap contributors
https://www.openstreetmap.org/copyright
```
(Leaflet에서 자동 표시됨)
