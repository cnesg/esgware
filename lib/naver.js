// ─────────────────────────────────────────────
// 네이버 오픈API 호출 모듈
// 서버(API Route)에서만 import 하세요. 클라이언트에 키가 노출되면 안 됩니다.
// ─────────────────────────────────────────────

const BASE = "https://openapi.naver.com/v1/search";

function headers() {
  return {
    "X-Naver-Client-Id": process.env.NAVER_CLIENT_ID,
    "X-Naver-Client-Secret": process.env.NAVER_CLIENT_SECRET,
  };
}

// HTML 태그(<b> 등)와 엔티티 제거
export function clean(str = "") {
  return str
    .replace(/<[^>]+>/g, "")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#39;/g, "'");
}

/**
 * 네이버 검색 API 공통 호출
 * @param {"news"|"blog"|"cafearticle"} type
 * @param {string} query 검색 키워드
 * @param {number} display 결과 수 (최대 100)
 * @param {"date"|"sim"} sort date=최신순
 */
export async function naverSearch(type, query, display = 20, sort = "date") {
  const url = `${BASE}/${type}.json?query=${encodeURIComponent(query)}&display=${display}&sort=${sort}`;
  const res = await fetch(url, {
    headers: headers(),
    // 같은 요청은 10분간 캐시 → API 호출량 절약
    next: { revalidate: 600 },
  });
  if (!res.ok) {
    throw new Error(`네이버 API 오류 (${type}): ${res.status} ${await res.text()}`);
  }
  const data = await res.json();
  return (data.items || []).map((it) => ({
    title: clean(it.title),
    description: clean(it.description),
    link: it.link,
    // 뉴스에만 pubDate가 있음. 블로그는 postdate(YYYYMMDD)
    date: it.pubDate || it.postdate || null,
    source: type,
    press: it.originallink ? new URL(it.originallink).hostname.replace("www.", "") : (it.bloggername || it.cafename || ""),
  }));
}

/** 여러 키워드로 검색해서 중복(같은 링크) 제거 후 합치기 */
export async function searchMulti(type, keywords, displayEach = 20) {
  const results = await Promise.all(
    keywords.map((kw) => naverSearch(type, kw, displayEach).catch(() => []))
  );
  const seen = new Set();
  const merged = [];
  for (const list of results) {
    for (const item of list) {
      if (!seen.has(item.link)) {
        seen.add(item.link);
        merged.push(item);
      }
    }
  }
  // 최신순 정렬 (pubDate 있는 뉴스 기준)
  merged.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
  return merged;
}
