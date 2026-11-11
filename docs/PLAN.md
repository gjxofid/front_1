# 책방지도 — 동네 독립서점·북카페 큐레이션 웹사이트 계획서

작성일: 2026-11-11
저장소: https://github.com/gjxofid/front_1

> **[내 판단]** 표시는 사용자와 정하지 않고 Claude가 임시로 정한 부분입니다. 마음에 들지 않으면 바꾸면 됩니다.

---

## 1. 목표

- 하나의 주제(동네 독립서점·북카페)로 **실제로 쓸 수 있는** 웹사이트를 만든다.
- 모든 페이지가 빈 껍데기가 아니라 실제 데이터와 기능으로 동작해야 한다.
- 설치된 Claude Code 플러그인을 단계마다 실제로 활용한다.

### 하지 않는 것 (범위 밖)
- 결제·책 판매 기능 (서점 소개와 추천에 집중)
- 모바일 앱 (반응형 웹으로 대신)
- 다국어 지원 (한국어만)

### 실패로 보는 경우
- 화면은 예쁜데 버튼을 누르면 아무 일도 일어나지 않는 페이지가 있다.
- 어디서 본 듯한 흔한 템플릿 디자인이다.

---

## 2. 사용자 **[내 판단]**

| 사용자 | 하고 싶은 일 |
|---|---|
| 방문자 | 근처의 분위기 좋은 서점·북카페를 찾고, 오늘 갈 곳을 고른다 |
| 회원 | 가 본 곳에 리뷰를 남기고, 가고 싶은 곳을 저장한다 |
| 관리자 | 서점 정보를 등록·수정하고 부적절한 리뷰를 관리한다 |

---

## 3. 페이지 구성

| # | 페이지 | 경로 | 주요 기능 |
|---|---|---|---|
| 1 | 홈 | `/` | 이번 주 추천 서점, 큐레이션 테마, 검색창 |
| 2 | 서점 목록 | `/shops` | 지역·분위기·카페 여부 필터, 검색, 정렬 |
| 3 | 지도 | `/map` | 지도에서 서점 위치 보기, 지도 마커를 누르면 미리보기 |
| 4 | 서점 상세 | `/shops/[id]` | 사진, 소개, 영업시간, 위치, 리뷰, 저장 버튼 |
| 5 | 큐레이션 테마 | `/themes`, `/themes/[slug]` | "비 오는 날 가기 좋은 곳" 같은 테마별 모음 |
| 6 | AI 책·서점 추천 | `/recommend` | 기분이나 취향을 입력하면 AI가 책과 서점을 추천 |
| 7 | 로그인 / 회원가입 | `/login` | 이메일 로그인 |
| 8 | 마이페이지 | `/me` | 저장한 서점, 내가 쓴 리뷰 |
| 9 | 관리자 | `/admin` | 서점 등록·수정·삭제, 리뷰 관리 |
| 10 | 소개 / 404 | `/about`, 없는 경로 | 사이트 소개, 잘못된 주소 안내 |

---

## 4. 기술 선택 **[내 판단]**

| 영역 | 선택 | 이유 |
|---|---|---|
| 프레임워크 | Next.js (App Router) + TypeScript | Vercel 배포와 가장 잘 맞음 |
| UI | Tailwind CSS + shadcn/ui | 컴포넌트를 빠르게 만들고 직접 수정하기 쉬움 |
| 데이터베이스·로그인 | Supabase (Postgres + Auth + Storage) | 서점·리뷰·회원·사진을 한 곳에서 관리 |
| AI 추천 | Vercel AI SDK + AI Gateway | 모델을 쉽게 바꿀 수 있음 |
| 지도 | Leaflet + OpenStreetMap | 무료이고 API 키가 필요 없음 |
| 테스트 | Playwright | 주요 화면 흐름을 자동으로 확인 |
| 배포 | Vercel | GitHub에 push하면 자동 배포 |

---

## 5. 데이터 구조

```
shops      서점: id, name, description, address, lat, lng, district,
           has_cafe, mood_tags[], hours, photos[], created_at
themes     테마: id, slug, title, description, cover_image
theme_shops 테마-서점 연결: theme_id, shop_id
reviews    리뷰: id, shop_id, user_id, rating(1~5), body, created_at
bookmarks  저장: user_id, shop_id
profiles   회원: id(=auth 사용자), nickname, role('user' | 'admin')
```

- 보안: Supabase RLS(행 단위 권한)를 켠다. 리뷰와 저장 목록은 본인만 수정할 수 있고, 서점과 테마는 관리자만 수정할 수 있다.
- 처음 데이터: 실제 서점처럼 보이는 **예시 데이터 약 20곳**을 넣는다. 실존 서점 정보는 쓰지 않는다. **[내 판단]**

---

## 6. 디자인 방향 **[내 판단]**

- 분위기: 종이, 잉크, 오래된 책방의 따뜻한 느낌. 크림색 배경에 짙은 갈색·초록색 포인트를 준다.
- 글꼴: 제목은 명조 계열(예: Noto Serif KR), 본문은 고딕 계열(예: Pretendard).
- 모바일 화면을 먼저 설계하고 다크 모드를 지원한다.
- 접근성: 키보드만으로 모든 기능을 쓸 수 있고, 이미지에는 대체 텍스트를 넣는다.

---

## 7. 단계별 진행과 사용할 플러그인

| 단계 | 할 일 | 사용할 플러그인 | 완료 기준 |
|---|---|---|---|
| 0. 계획 | 이 문서 작성 | superpowers:brainstorming | 사용자가 문서를 승인 |
| 1. 디자인 | 색상, 글꼴, 핵심 화면 시안 | frontend-design, ecc:frontend-design-direction, (figma 선택) | 홈·목록·상세 시안 확정 |
| 2. 프로젝트 준비 | Next.js 생성, shadcn 설치 | vercel:nextjs, vercel:shadcn | `npm run dev`로 실행됨 |
| 3. 화면 구현 | 10개 페이지 UI를 예시 데이터로 구현 | frontend-design, vercel:shadcn, ecc:accessibility | 모든 페이지 이동 가능 |
| 4. 데이터 연결 | Supabase 테이블, RLS, 로그인 | supabase:supabase, supabase:supabase-postgres-best-practices | 실제 데이터 조회·저장 동작 |
| 5. AI 추천 | `/recommend` 구현 | vercel:ai-sdk, vercel:ai-gateway | 입력하면 추천 결과가 나옴 |
| 6. 테스트 | 주요 흐름 E2E 테스트 | playwright, ecc:e2e-testing | 로그인→리뷰→저장 흐름 통과 |
| 7. 점검 | 성능·접근성·SEO·코드 리뷰 | chrome-devtools (Lighthouse), ecc:seo, code-review | Lighthouse 각 항목 90점 이상 |
| 8. 배포 | Vercel 배포, 환경변수 설정 | vercel:deploy, vercel:env | 공개 URL에서 동작 |

> 각 단계가 끝날 때마다 GitHub에 commit과 push를 한다.

---

## 8. 시작 전에 필요한 것

- [ ] `/mcp`에서 **supabase**, **vercel** 인증 (4단계·8단계 전까지)
- [ ] Vercel CLI 설치: `npm i -g vercel`
- [ ] GitHub 로그인: `gh auth login`
- [ ] (선택) figma 인증 — Figma 시안을 만들 경우

---

## 9. 나중에 정할 것

- 사이트 이름 ("책방지도"는 임시 이름)
- 실존 서점 데이터를 쓸지 여부 (쓴다면 출처와 허락 필요)
- AI 추천에 사용할 모델과 월 사용 한도
