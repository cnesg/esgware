import { naverSearch } from "@/lib/naver";
import { extractTrends } from "@/lib/trends";

// GET /api/trends?region=daejeon | korea
// 뉴스 + 블로그 + 카페글을 모아서 빈출 키워드를 트렌드로 추출
export async function GET(request) {
  const region = new URL(request.url).searchParams.get("region") || "daejeon";
  // 지역별 수집 쿼리 (필요하면 자유롭게 추가/수정)
  const queries =
    region === "korea"
      ? ["오늘 화제", "실시간 이슈", "요즘 유행"]
      : ["대전", "대전 핫플", "대전 축제", "대전 맛집"];

  try {
    const batches = await Promise.all([
      ...queries.map((q) => naverSearch("news", q, 30).catch(() => [])),
      ...queries.map((q) => naverSearch("blog", q, 30).catch(() => [])),
      ...queries.map((q) => naverSearch("cafearticle", q, 30).catch(() => [])),
    ]);
    const items = batches.flat();
    const trends = extractTrends(items, 12);
    return Response.json({
      ok: true,
      region,
      analyzed: items.length, // 분석에 쓰인 글 수
      trends,
    });
  } catch (e) {
    return Response.json({ ok: false, error: e.message }, { status: 500 });
  }
}
