import { getStore } from '@/lib/hydrant-store';
import { SearchPage } from '@/components/search-page';

export default async function HomePage() {
  // Warm the store and get districts server-side
  // The client sees a pre-populated dropdown with no loading state
  const store = await getStore();

  return (
    <main className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-5xl">
        <h1 className="text-3xl font-bold mb-2 text-gray-900">서울 소방용수시설 검색</h1>
        <p className="text-gray-600 mb-8">
          서울시 소방용수시설(소화전, 급수탑, 저수조 등)을 검색하고 상세 정보를 확인할 수 있습니다.
        </p>
        <SearchPage initialDistricts={store.districts} />
      </div>
    </main>
  );
}
