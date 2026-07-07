# CNCITY에너지 그룹웨어

네이버 검색 API 기반 뉴스 수집 + 대전/전국 트렌드 분석 대시보드.

## 1. 로컬에서 실행하기

```bash
# 의존성 설치 (Node.js 18 이상 필요)
npm install

# 네이버 API 키 설정
cp .env.local.example .env.local
# → .env.local 파일을 열어 발급받은 키 입력

# 개발 서버 실행
npm run dev
# → http://localhost:3000
```

## 2. 화면 구성

| 경로 | 내용 |
|---|---|
| `/` | 메인 대시보드 (회사 뉴스, 대전/전국 트렌드, ESG 현황판, 인스타) |
| `/admin` | 관리자 페이지 (데모 로그인 admin / 1234) |
| `/api/news` | 네이버 뉴스 API — "CNCITY에너지"+"씨엔씨티에너지" 최신순 |
| `/api/trends?region=daejeon` | 뉴스+블로그+카페 글 분석 → 트렌드 키워드 |
| `/api/trends?region=korea` | 전국 트렌드 |

## 3. Vercel 배포

1. 이 폴더를 GitHub 저장소에 push
2. vercel.com → New Project → 저장소 선택
3. **Environment Variables**에 `NAVER_CLIENT_ID`, `NAVER_CLIENT_SECRET` 입력
4. Deploy → `프로젝트명.vercel.app` URL 발급 완료

> ⚠️ `.env.local`은 절대 GitHub에 올리지 마세요 (.gitignore에 이미 제외되어 있음)

## 4. 지금 실데이터인 것 / 아닌 것

- ✅ 회사 뉴스 — 네이버 뉴스 API 실시간
- ✅ 트렌드 키워드 — 최근 뉴스·블로그·카페 글 제목 분석 (10분 캐시)
- ⏳ GRESB 점수 — 관리자 입력 UI만 있음, DB(Supabase) 연동 필요
- ⏳ 인스타그램 — Meta API 연동 필요 (비즈니스 계정 전환 후)
- ⏳ 관리자 로그인/툴 목록 — 새로고침 시 초기화 (DB 연동 필요)

## 5. 다음 단계 로드맵

1. **Supabase 연동** — GRESB 점수, 툴 목록, 관리자 계정 영구 저장
2. **트렌드 고도화** — 검색 쿼리 추가, 불용어 보강, 네이버 데이터랩 검색량 추이
3. **콘텐츠 제작** — 트렌드 클릭 → Claude API로 카드뉴스 문구/블로그 초안 생성
4. **인스타그램 연동** — 최근 게시물 2건 자동 표시

## 트렌드 수집 키워드 바꾸기

`app/api/trends/route.js`의 `queries` 배열을 수정하면 됩니다.
불용어(트렌드에서 제외할 단어)는 `lib/trends.js`의 `STOPWORDS`에 추가하세요.
