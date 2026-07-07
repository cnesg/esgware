// ─────────────────────────────────────────────
// 트렌드 키워드 추출
// 원리: 최근 뉴스/블로그/카페 글 제목을 모아서
//       자주 등장하는 단어 = 지금 뜨는 키워드로 점수화
// (형태소 분석기 없이 동작하는 경량 버전. 나중에 정교화 가능)
// ─────────────────────────────────────────────

// 트렌드로 의미 없는 단어들 (검색 지역명, 조사, 일반어)
const STOPWORDS = new Set([
  "대전", "대전시", "대한민국", "한국", "뉴스", "오늘", "내일", "어제",
  "관련", "위한", "통해", "대해", "및", "그리고", "하는", "있는", "없는",
  "합니다", "했다", "한다", "이번", "지난", "올해", "내년", "예정",
  "추천", "후기", "정보", "안내", "공지", "모집", "일정", "방법",
  "단독", "속보", "종합", "인터뷰", "포토", "영상",
]);

/** 제목 문자열에서 후보 단어 추출 (한글 2자 이상 / 영문+숫자 조합) */
function tokenize(title) {
  const tokens = title.match(/[가-힣]{2,}|[A-Za-z0-9]{2,}/g) || [];
  return tokens.filter((t) => !STOPWORDS.has(t) && t.length <= 10);
}

/**
 * @param {Array<{title:string, source:string}>} items 수집된 글 목록
 * @param {number} top 상위 몇 개
 * @returns {Array<{tag, count, heat, sources}>}
 */
export function extractTrends(items, top = 12) {
  const counter = new Map(); // word -> { count, sources:Set }

  for (const item of items) {
    const seenInThis = new Set(); // 한 글에서 같은 단어 중복 카운트 방지
    for (const word of tokenize(item.title)) {
      if (seenInThis.has(word)) continue;
      seenInThis.add(word);
      const entry = counter.get(word) || { count: 0, sources: new Set() };
      entry.count += 1;
      entry.sources.add(item.source);
      counter.set(word, entry);
    }
  }

  const ranked = [...counter.entries()]
    .filter(([, v]) => v.count >= 2) // 2회 이상 언급된 것만
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, top);

  const max = ranked[0]?.[1].count || 1;
  return ranked.map(([tag, v]) => ({
    tag,
    count: v.count,
    heat: Math.round((v.count / max) * 100), // 0~100 상대 점수
    sources: [...v.sources], // 어떤 채널(news/blog/cafearticle)에서 나왔는지
  }));
}
