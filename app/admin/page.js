"use client";

import { useState } from "react";
import Link from "next/link";

/* ─────────────────────────────────────────────
   관리자 페이지 (데모 로그인: admin / 1234)
   ※ 현재는 새로고침하면 초기화되는 임시 저장.
      Supabase 연동 단계에서 실제 저장으로 교체 예정.
────────────────────────────────────────────── */

const TABS = [
  { key: "sns", label: "SNS" },
  { key: "archive", label: "뉴스 아카이브" },
  { key: "csr", label: "시설관리 · CSR" },
  { key: "esg", label: "ESG 경영" },
];

const INITIAL_TOOLS = {
  sns: [
    { id: 1, name: "카드뉴스 만들기", desc: "홍보용 카드뉴스 제작 툴", link: "", status: "링크 준비중" },
    { id: 2, name: "블로그 작성 도우미", desc: "카드뉴스 이미지 + 설명을 넣으면 블로그 글 초안 생성", link: "", status: "개발 예정" },
  ],
  archive: [{ id: 1, name: "보도자료 폴더", desc: "월별 보도자료 원문 보관", link: "", status: "링크 준비중" }],
  csr: [],
  esg: [{ id: 1, name: "GRESB 제출 자료실", desc: "평가 제출 문서 및 증빙 모음", link: "", status: "링크 준비중" }],
};

function ToolCard({ tool }) {
  const clickable = !!tool.link;
  const Wrapper = clickable ? "a" : "div";
  return (
    <Wrapper
      {...(clickable ? { href: tool.link, target: "_blank", rel: "noreferrer" } : {})}
      className={`block bg-white rounded-xl border border-slate-200 p-4 ${clickable ? "hover:border-teal-400 hover:shadow-sm transition" : ""}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="font-semibold text-sm">{tool.name}</div>
        {tool.status && <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 whitespace-nowrap">{tool.status}</span>}
      </div>
      <div className="text-xs text-slate-500 mt-1 leading-relaxed">{tool.desc}</div>
      {clickable && <div className="text-xs text-teal-600 mt-2 font-medium">열기 →</div>}
    </Wrapper>
  );
}

function AddToolForm({ onAdd }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [link, setLink] = useState("");

  if (!open)
    return (
      <button onClick={() => setOpen(true)} className="w-full border-2 border-dashed border-slate-300 rounded-xl p-4 text-sm text-slate-400 hover:border-teal-400 hover:text-teal-600 transition">
        + 툴 추가
      </button>
    );

  const inputCls = "w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500";
  return (
    <div className="bg-white rounded-xl border border-teal-300 p-4 space-y-2">
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="툴 이름" className={inputCls} />
      <input value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="설명" className={inputCls} />
      <input value={link} onChange={(e) => setLink(e.target.value)} placeholder="링크 (선택, https://…)" className={inputCls} />
      <div className="flex gap-2">
        <button
          onClick={() => {
            if (!name.trim()) return;
            onAdd({ id: Date.now(), name: name.trim(), desc: desc.trim(), link: link.trim(), status: link.trim() ? "" : "링크 준비중" });
            setName(""); setDesc(""); setLink(""); setOpen(false);
          }}
          className="flex-1 py-2 rounded-lg bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700"
        >
          추가
        </button>
        <button onClick={() => setOpen(false)} className="px-4 py-2 rounded-lg bg-slate-100 text-slate-500 text-sm hover:bg-slate-200">취소</button>
      </div>
    </div>
  );
}

export default function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [id, setId] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [tab, setTab] = useState("sns");
  const [tools, setTools] = useState(INITIAL_TOOLS);
  const [gresb, setGresb] = useState({ total: 78, e: 82, s: 75, g: 77 });
  const [saved, setSaved] = useState(false);

  const login = () => {
    if (id === "admin" && pw === "1234") setAuthed(true);
    else setErr("아이디 또는 비밀번호가 올바르지 않습니다. (데모: admin / 1234)");
  };

  if (!authed) {
    const inputCls = "w-full mb-3 px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500";
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 w-full max-w-sm">
          <div className="font-extrabold mb-6">관리자 로그인</div>
          <label className="block text-xs font-medium text-slate-500 mb-1">아이디</label>
          <input value={id} onChange={(e) => setId(e.target.value)} className={inputCls} placeholder="admin" />
          <label className="block text-xs font-medium text-slate-500 mb-1">비밀번호</label>
          <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} onKeyDown={(e) => e.key === "Enter" && login()} className={inputCls} placeholder="••••" />
          {err && <p className="text-xs text-red-500 mb-3">{err}</p>}
          <button onClick={login} className="w-full py-2.5 rounded-lg bg-teal-600 text-white font-semibold text-sm hover:bg-teal-700">로그인</button>
          <Link href="/" className="block text-center mt-3 text-sm text-slate-400 hover:text-slate-600">← 메인으로 돌아가기</Link>
          <p className="text-xs text-slate-300 mt-4 text-center">데모 계정 admin / 1234</p>
        </div>
      </div>
    );
  }

  const addTool = (tool) => setTools((prev) => ({ ...prev, [tab]: [...prev[tab], tool] }));
  const numInput = (key, label) => (
    <div>
      <label className="block text-xs font-medium text-slate-500 mb-1">{label}</label>
      <input
        type="number" min="0" max="100"
        value={gresb[key]}
        onChange={(e) => setGresb({ ...gresb, [key]: e.target.value })}
        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
      />
    </div>
  );

  return (
    <div className="min-h-screen">
      <header className="bg-slate-900 text-white">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <span className="font-extrabold tracking-tight">관리자 페이지</span>
          <div className="flex gap-2">
            <Link href="/" className="text-sm px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600">대시보드 보기</Link>
            <button onClick={() => setAuthed(false)} className="text-sm px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600">로그아웃</button>
          </div>
        </div>
        <nav className="max-w-6xl mx-auto px-4 flex gap-1">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-4 py-2.5 text-sm font-medium rounded-t-lg ${tab === t.key ? "bg-slate-100 text-slate-900" : "text-slate-400 hover:text-white"}`}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        {tab === "esg" && (
          <section className="bg-white rounded-2xl border border-slate-200 p-5 mb-5">
            <div className="flex items-baseline gap-2 mb-3">
              <h2 className="text-base font-bold">GRESB 점수 입력</h2>
              <span className="text-xs text-slate-400">DB 연동 후 대시보드에 실제 반영됩니다</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {numInput("total", "종합 점수")}
              {numInput("e", "환경 (E)")}
              {numInput("s", "사회 (S)")}
              {numInput("g", "거버넌스 (G)")}
            </div>
            <div className="flex items-center gap-3 mt-4">
              <button
                onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 2000); }}
                className="px-5 py-2 rounded-lg bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700"
              >
                저장
              </button>
              {saved && <span className="text-sm text-teal-600 font-medium">저장되었습니다 ✓ (임시)</span>}
            </div>
          </section>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {tools[tab].map((t) => <ToolCard key={t.id} tool={t} />)}
          <AddToolForm onAdd={addTool} />
        </div>
        {tools[tab].length === 0 && <p className="text-sm text-slate-400 mt-3">아직 등록된 툴이 없습니다. "+ 툴 추가"로 시작하세요.</p>}
      </main>
    </div>
  );
}
