"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

/* ─────────────────────────────────────────────
   메인 대시보드
   - 회사 뉴스: /api/news (네이버 뉴스 API, 실데이터)
   - 트렌드:   /api/trends?region=daejeon|korea (실데이터)
   - GRESB / 인스타: 아직 관리자 입력·연동 전이라 표시용 값
────────────────────────────────────────────── */

function FlameLogo({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <path d="M16 3c1 5-6 8-6 15a6 6 0 0 0 12 0c0-3-2-5-3-7-.6 2-2 3-2 3s-1-6-1-11z" fill="#f59e0b" />
      <path d="M16 13c.5 3-3 4-3 7.5a3 3 0 0 0 6 0c0-2.5-2.4-4.5-3-7.5z" fill="#0d9488" />
    </svg>
  );
}

function GresbGauge({ score }) {
  const pct = Math.max(0, Math.min(100, score));
  const r = 70, cx = 90, cy = 90;
  const angle = Math.PI * (1 - pct / 100);
  const x = cx + r * Math.cos(angle), y = cy - r * Math.sin(angle);
  const large = pct > 50 ? 1 : 0;
  return (
    <svg viewBox="0 0 180 105" className="w-full max-w-xs mx-auto">
      <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`} fill="none" stroke="#e2e8f0" strokeWidth="14" strokeLinecap="round" />
      <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 ${large} 1 ${x} ${y}`} fill="none" stroke="url(#gg)" strokeWidth="14" strokeLinecap="round" />
      <defs>
        <linearGradient id="gg" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#0d9488" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
      </defs>
      <text x={cx} y={cy - 14} textAnchor="middle" fontSize="30" fontWeight="700" fill="#0f172a">{pct}</text>
      <text x={cx} y={cy + 4} textAnchor="middle" fontSize="10" fill="#64748b">GRESB SCORE / 100</text>
    </svg>
  );
}

function timeAgo(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (isNaN(d)) {
    // 블로그 postdate = "YYYYMMDD"
    if (/^\d{8}$/.test(dateStr)) return `${dateStr.slice(0, 4)}.${dateStr.slice(4, 6)}.${dateStr.slice(6, 8)}`;
    return "";
  }
  const diff = (Date.now() - d.getTime()) / 60000; // 분
  if (diff < 60) return `${Math.max(1, Math.round(diff))}분 전`;
  if (diff < 60 * 24) return `${Math.round(diff / 60)}시간 전`;
  return `${Math.round(diff / 60 / 24)}일 전`;
}

export default function Dashboard() {
  const [news, setNews] = useState(null);        // null = 로딩중
  const [newsErr, setNewsErr] = useState("");
  const [region, setRegion] = useState("daejeon");
  const [trends, setTrends] = useState(null);
  const [trendErr, setTrendErr] = useState("");
  const [activeTrend, setActiveTrend] = useState(null);

  // 뉴스 로드
  useEffect(() => {
    fetch("/api/news")
      .then((r) => r.json())
      .then((d) => (d.ok ? setNews(d.items) : setNewsErr(d.error)))
      .catch((e) => setNewsErr(e.message));
  }, []);

  // 트렌드 로드 (지역 전환 시 재요청)
  useEffect(() => {
    setTrends(null);
    setActiveTrend(null);
    fetch(`/api/trends?region=${region}`)
      .then((r) => r.json())
      .then((d) => (d.ok ? setTrends(d.trends) : setTrendErr(d.error)))
      .catch((e) => setTrendErr(e.message));
  }, [region]);

  const gresb = { total: 78, e: 82, s: 75, g: 77, updated: "관리자 입력 대기" };
  const today = new Date().toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric", weekday: "long" });

  const heatStyle = (heat) => {
    if (heat >= 80) return { background: "#0d9488", color: "#fff" };
    if (heat >= 50) return { background: "#ccfbf1", color: "#0f766e" };
    return { background: "#f1f5f9", color: "#475569" };
  };

  return (
    <div className="min-h-screen">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FlameLogo />
            <div>
              <div className="font-extrabold leading-tight tracking-tight">CNCITY에너지 그룹웨어</div>
              <div className="text-xs text-slate-400">{today}</div>
            </div>
          </div>
          <Link href="/admin" className="text-sm font-medium px-4 py-2 rounded-lg bg-slate-900 text-white hover:bg-slate-700">
            관리자
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 flex flex-col gap-5">
          {/* 회사 뉴스 (실데이터) */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5">
            <div className="flex items-baseline gap-2 mb-3">
              <h2 className="text-base font-bold">회사 뉴스</h2>
              <span className="text-xs text-slate-400">CNCITY에너지 · 씨엔씨티에너지 (네이버 뉴스 API)</span>
            </div>
            {news === null && !newsErr && <p className="text-sm text-slate-400 py-8 text-center">뉴스를 불러오는 중…</p>}
            {newsErr && (
              <p className="text-sm text-red-500 py-4">
                불러오기 실패: {newsErr}
                <br />
                <span className="text-slate-400">.env.local에 네이버 API 키가 설정되어 있는지 확인하세요.</span>
              </p>
            )}
            {news && news.length === 0 && <p className="text-sm text-slate-400 py-8 text-center">최근 기사가 없습니다.</p>}
            {news && (
              <ul className="divide-y divide-slate-100">
                {news.slice(0, 10).map((n, i) => (
                  <li key={i} className="py-3">
                    <a href={n.link} target="_blank" rel="noreferrer" className="text-sm font-medium text-slate-800 hover:text-teal-700 hover:underline block">
                      {n.title}
                    </a>
                    <div className="text-xs text-slate-400 mt-0.5">{n.press} · {timeAgo(n.date)}</div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* 트렌드 (실데이터) */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold">지금 뜨는 키워드</h2>
              <div className="flex gap-1">
                {[["daejeon", "대전"], ["korea", "전국"]].map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => setRegion(key)}
                    className={`text-xs px-3 py-1.5 rounded-full font-medium ${
                      region === key ? "bg-teal-600 text-white" : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            {trends === null && !trendErr && <p className="text-sm text-slate-400 py-6 text-center">최근 글을 분석하는 중…</p>}
            {trendErr && <p className="text-sm text-red-500 py-4">분석 실패: {trendErr}</p>}
            {trends && (
              <div className="flex flex-wrap gap-2">
                {trends.map((t) => (
                  <button
                    key={t.tag}
                    onClick={() => setActiveTrend(activeTrend?.tag === t.tag ? null : t)}
                    style={heatStyle(t.heat)}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium ${activeTrend?.tag === t.tag ? "ring-2 ring-amber-400" : ""}`}
                  >
                    #{t.tag}
                  </button>
                ))}
              </div>
            )}
            {activeTrend && (
              <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-4 flex-wrap">
                <div>
                  <div className="font-bold">#{activeTrend.tag}</div>
                  <div className="text-sm text-slate-500 mt-0.5">
                    최근 글 {activeTrend.count}건에서 언급 · 출처: {activeTrend.sources.map((s) => ({ news: "뉴스", blog: "블로그", cafearticle: "카페" }[s])).join(", ")}
                  </div>
                </div>
                <a
                  href={`https://search.naver.com/search.naver?query=${encodeURIComponent((region === "daejeon" ? "대전 " : "") + activeTrend.tag)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-medium px-3 py-2 rounded-lg bg-teal-600 text-white hover:bg-teal-700"
                >
                  네이버에서 검색
                </a>
              </div>
            )}
            <p className="text-xs text-slate-400 mt-3">최근 뉴스·블로그·카페 글 제목을 분석해 자주 언급된 키워드를 보여줍니다.</p>
          </section>
        </div>

        {/* 우측 패널 */}
        <div className="flex flex-col gap-5">
          <section className="bg-white rounded-2xl border border-slate-200 p-5">
            <h2 className="text-base font-bold mb-3">ESG 진행 현황판</h2>
            <GresbGauge score={gresb.total} />
            <div className="mt-3 space-y-2">
              {[["환경 (E)", gresb.e], ["사회 (S)", gresb.s], ["거버넌스 (G)", gresb.g]].map(([label, v]) => (
                <div key={label}>
                  <div className="flex justify-between text-xs text-slate-500 mb-1">
                    <span>{label}</span><span className="font-semibold text-slate-700">{v}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full rounded-full bg-teal-500" style={{ width: `${v}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="text-xs text-slate-400 mt-3">{gresb.updated} · DB 연동 후 관리자 입력값 반영</div>
          </section>

          <section className="bg-white rounded-2xl border border-slate-200 p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold">Instagram</h2>
              <a href="https://instagram.com/cncityenergy" target="_blank" rel="noreferrer" className="text-xs font-medium text-teal-600 hover:underline">
                @cncityenergy →
              </a>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { caption: "최근 게시물 1", grad: "linear-gradient(135deg,#0f766e,#14b8a6)" },
                { caption: "최근 게시물 2", grad: "linear-gradient(135deg,#f59e0b,#fbbf24)" },
              ].map((p, i) => (
                <a key={i} href="https://instagram.com/cncityenergy" target="_blank" rel="noreferrer" className="block">
                  <div className="aspect-square rounded-xl flex items-end p-2 text-white text-xs font-medium" style={{ background: p.grad }}>
                    {p.caption}
                  </div>
                </a>
              ))}
            </div>
            <p className="text-xs text-slate-400 mt-2">Instagram API 연동 전 표시용입니다.</p>
          </section>
        </div>
      </main>
    </div>
  );
}
