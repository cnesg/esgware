import "./globals.css";

export const metadata = {
  title: "CNCITY에너지 그룹웨어",
  description: "뉴스 · 트렌드 · ESG 현황 대시보드",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className="bg-slate-100 text-slate-900"
        style={{ fontFamily: `'IBM Plex Sans KR','Noto Sans KR',-apple-system,'Malgun Gothic',sans-serif` }}
      >
        {children}
      </body>
    </html>
  );
}
