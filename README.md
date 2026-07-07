# 서울시 소방용수시설 검색 (seoul-fire-hydrants)

서울시 소방재난본부에서 제공하는 소방용수시설(소화전, 급수탑, 저수조 등) 데이터를 검색·필터링하고 지도에서 확인할 수 있는 Next.js 웹 애플리케이션입니다.

## 주요 기능

- **키워드 검색**: 시설번호, 도로명주소, 지번주소로 검색 (300ms 디바운스)
- **지역 필터**: 서울시 25개 자치구별 필터링
- **시설유형 필터**: 지하식/지상식 소화전, 급수탑, 저수조, 기타
- **복합 필터**: 키워드 + 지역 + 유형 동시 적용
- **페이지네이션**: 전체 약 6만여 건을 20건씩 표시
- **지도 연동**: Leaflet + OpenStreetMap 기반으로 검색 결과를 지도 핀으로 시각화

자세한 기능 명세는 [FEATURES.md](./FEATURES.md), 지도 연동 상세는 [MAP_INTEGRATION.md](./MAP_INTEGRATION.md), 구현 상세는 [IMPLEMENTATION.md](./IMPLEMENTATION.md)를 참고하세요.

## 기술 스택

- [Next.js](https://nextjs.org) 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS 4
- Leaflet / react-leaflet (지도)

## 시작하기

의존성 설치 후 개발 서버를 실행합니다.

```bash
npm install
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000) 접속.

## 데이터

`서울시 소방재난본부_소방용수시설_20251231.csv` 파일을 서버 기동 시 메모리에 로드하여 검색 인덱스를 구성합니다.

## API

### `GET /api/hydrants`

키워드/지역/유형 필터와 페이지네이션을 지원하는 목록 조회 API입니다.

```
GET /api/hydrants?q=종로&district=종로구&type=1&page=1&limit=20
```

### `GET /api/hydrants/map`

지도 표시를 위한 핀 좌표 데이터를 반환합니다 (페이지네이션 없음, 최대 10,000건).

## 배포

[Vercel](https://vercel.com)에 배포되어 있습니다.

```bash
npm run build
npm run start
```
