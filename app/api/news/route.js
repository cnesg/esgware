import { searchMulti } from "@/lib/naver";

// GET /api/news
// "CNCITY에너지", "씨엔씨티에너지" 두 키워드로 네이버 뉴스 검색 → 최신순 병합
export async function GET() {
  try {
    const items = await searchMulti("news", ["CNCITY에너지", "씨엔씨티에너지"], 30);
    return Response.json({ ok: true, count: items.length, items });
  } catch (e) {
    return Response.json({ ok: false, error: e.message }, { status: 500 });
  }
}
