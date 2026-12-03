# KREAM UI Benchmark → KREAM TECH · BLACK EDITION

- **측정일**: 2026-12-03 · Playwright Headless Chromium 159 (Desktop Chrome UA, `ko-KR`)
- **뷰포트**: `1440×900`, `390×844`
- **대상 (LIVE DOM, HTTP 200)**
  - STYLE 탭: `https://kream.co.kr/social` → `/social/tabs/style_discovery` (발견 탭)
  - STYLE 게시물 상세(태그 상품): `https://kream.co.kr/social/posts/2012827`
  - SHOP 검색(테크): `https://kream.co.kr/search?keyword=키보드`
- **원시 데이터**: `docs/benchmark-raw/kream-style-computed.json` (getComputedStyle 덤프)
- **재현 스크립트**: `scripts/measure-kream.mjs`, `scripts/measure-kream-detail.mjs`, `scripts/measure-kream-post.mjs`, `scripts/probe-kream.mjs`
- **한계**: 4번째 계측 패스에서 kream.co.kr가 HTTP 500을 반환해(반복 요청 차단으로 추정) 탭 간 간격·피드 세로 리듬 2개 값은 1440 스크린샷 픽셀 판독값을 사용했다(표에 `스크린샷 판독` 표기).

## 1. 헤더 · 워드마크 · GNB

| 항목 | KREAM 실측 | KREAM TECH 이식값 |
| :-- | :-- | :-- |
| 헤더 전체 높이 | `86px` (유틸 `22px` + 메인 `64px`) | 1단 GNB `64px` (`h-16`) — 메인 행만 이식, 유틸 행 생략 |
| 헤더 배경 / 하단선 | `#FFFFFF` / 하단선 없음(탭 nav가 `1px #F0F0F0`) | `#09090B` 95% + `backdrop-blur` / `1px rgba(255,255,255,.08)` |
| 콘텐츠 폭 | `1280px` 래퍼(`margin 0 80px`) 안쪽 `1200px` | `max-w-[1200px]` + 대화면 `clamp()` 확장 |
| 워드마크 | `a.logo` SVG `120×24` (5 : 1), 볼드 오블리크 | 인라인 SVG `KREAM` 오블리크(동일 5 : 1 비율) + `TECH` + `STYLE ARCHIVE` 슬림 태그 |
| GNB 링크 | `20px` / `400` / `letter-spacing -0.3px` / `#222` | `20px` → 데스크톱 `clamp(15px,1.1vw,20px)` / `#A1A1AA` |
| GNB 활성 | `700` + 우상단 `6px` 레드 도트(`::after`) | `700` + `#FFFFFF` + 하단 `2px` 화이트 바 (STYLE 서브탭 규격 재사용) |

## 2. STYLE 서브 탭 & 키워드 칩

| 항목 | KREAM 실측 | 이식값 |
| :-- | :-- | :-- |
| 서브 탭 nav | 높이 `46px`, `border-bottom 1px #F0F0F0` | 높이 `46px`, `1px rgba(255,255,255,.08)` |
| 탭 링크 | `16px/20px`, `padding 15px 0 6px`, `border-bottom 2px transparent` | 동일 |
| 탭 활성 | `font-weight 700`, `border-bottom 2px #222` | `700`, `2px #FFFFFF` |
| 탭 간격 | ≈`24px` (스크린샷 판독) | `gap-6` (`24px`) |
| 키워드 숏컷 | 원형 썸네일 `80×80` (`50%`) + `13px/16px` 라벨, 아이템 `90px` 폭, `gap 4px` | 원형 숏컷 대신 SHOP 필터 칩(아래) 규격으로 대체 — 데스크 무드/기기 필터는 텍스트 칩이 정보 밀도에 유리 |
| 필터 칩 (`/search` `.filter_button.shape_pill`) | 높이 `30px`, `padding 0 8px`, `border-radius 30px`, `13px/400`, bg `#F4F4F4`, 글자 `#4E4E4E`, 칩 간격 `8px` | 높이 `30px`, `px-2`(→ 터치 여유로 `px-3`), `rounded-[30px]`, `13px`, bg `#18181B`, 글자 `#D4D4D8`, 활성 `#FFFFFF` bg + `#09090B` 글자, 간격 `8px` |
| 정렬(인기순/최신순) | `16px 0` 패딩, `14px` 텍스트 | 결과 수 + 정렬 메타 행으로 이식 |

## 3. STYLE Masonry 피드

| 항목 | KREAM 실측 1440 | KREAM 실측 390 | 이식값 |
| :-- | :-- | :-- | :-- |
| 컬럼 수 | **4** (`x = 120 / 424 / 728 / 1032`) | **2** (`x = 16 / 199`) | ≥1280: 4열, ≥768: 3열, ≥600: 2열, 모바일 2열 / ≥2200: 5열 |
| 카드 폭 | `288px` | `175px` | 컨테이너 기준 유동 |
| column-gap | `16px` (`.gutter_item` 16px) | `8px` | 데스크톱 `16px`, 모바일 `8px` |
| 세로 간격 | ≈`24px` (메타 영역 포함, 스크린샷 판독) | — | 카드 하단 `margin-bottom 24px`(모바일 `16px`) |
| 이미지 라운드 | `border-radius 10px; overflow hidden` | `10px` | `rounded-[10px]` (이미지 래퍼만 clip, 핀 오버레이는 형제 레이어) |
| 카드 메타 | `padding 8px 4px 0` | 동일 | 동일 |
| 유저 행 | 높이 `28px`, 이름 `15px` `rgba(34,34,34,.8)` `-0.15px` 1줄 말줄임, 좋아요 `15px` `rgba(34,34,34,.5)` | 이름 `12px` | 타이틀 `15px` `#F4F4F5` 1줄 말줄임, 카운트 `#A1A1AA` `tabular-nums` |
| 본문 | `14px/20px` `-0.21px` 2줄 clamp, `margin-top 6px` | `13px/16px` `-0.07px` | 동일 규격 (부제) |
| 미디어 하단 메타 | `physical_info` 좌하단 `14px` 흰 글자 + 하단 dim(`72px` 그라데이션) | 동일 | 우하단 반투명 다크 캡슐(`N GEAR` + 트랙 배지) |

## 4. 착용(태그) 상품 미니 카드 — STYLE 게시물 상세

| 항목 | KREAM 실측 | 이식값 (호버 카드 / 장비 리스트 행) |
| :-- | :-- | :-- |
| 행 | `li.social-product__item` `320×96`, `padding 8px 4px` | 리스트 행 `padding 8px 4px`, 2열 그리드 |
| 썸네일 | `80×80` 정사각, `border-radius 8px` | `56×56`(호버 카드) / `64×64`(시트) 정사각 `8px`, 카테고리 아이콘 SVG |
| 썸네일 내부 태그 | `26×26` `radius 6px`, `13px/600` | 번호 배지 `01`~`06` |
| 브랜드 | (STYLE 행에는 없음) SHOP 카드: `12px/600/14.4px` 1줄 말줄임 | `12px` **`700`** (요구사항) |
| 상품명 | `12px/14px` `#333` 1줄 말줄임 | `13px/18px` `#F4F4F5` 2줄 clamp |
| 가격 | `12px/600/14px` `#222`, 할인율 `#F15746` | `13px/700` `#FFFFFF` `tabular-nums` |
| 보조 메타 | `11px/13.2px` `#A7A7A7` (관심 14) | `11px` `#A1A1AA` (가격 기준) |

## 5. SHOP 검색 상품 카드 (`/search?keyword=키보드`)

| 항목 | 실측 |
| :-- | :-- |
| 카드 | `238.4px` 폭, `border-radius 6px`, `padding-bottom 10px`, 세로 `gap 6px` |
| 썸네일 | 1:1 (`238×238`), `radius 6px`, `overflow hidden` |
| 텍스트 블록 | `padding 0 6px 0 2px`, 행 간 `gap 2px~4px` |
| 브랜드 / 상품명 / 가격 | `12px 600` / `12px 400 #333` / `12px 600` |

## 6. 모션 (기존 벤치마크 `~/.gemini/design-benchmarks/kream.md` 계승)

| 패턴 | 값 |
| :-- | :-- |
| 탭/드로어 | `330ms cubic-bezier(0.33, 1, 0.68, 1)` |
| 카드/컨트롤 | `200ms cubic-bezier(0.25, 0.46, 0.45, 1)` |
| 페이드 | `150ms ease-in-out` |

## 7. BLACK EDITION 컬러 토큰 (구조는 위 실측, 색만 반전)

| 토큰 | 값 | 대비 (vs `#09090B`) |
| :-- | :-- | :-- |
| `--canvas` | `#09090B` | — |
| `--surface` | `#121317` | — |
| `--glass` | `rgba(18,19,23,.94)` + `backdrop-blur-md` | — |
| `--line` / `--line-hover` | `rgba(255,255,255,.08)` / `rgba(255,255,255,.22)` | — |
| `--ink` | `#F4F4F5` | 18.1 : 1 |
| `--ink-strong` | `#FFFFFF` | 19.9 : 1 |
| `--ink-meta` | `#A1A1AA` | 7.8 : 1 |
| `--walnut` (BRAND EXPANSION) | `#D99B52` | 8.6 : 1 |
| 폰트 | `Pretendard Variable` (KREAM 동일), 숫자 `tabular-nums`, 한글 `word-break: keep-all` | |
