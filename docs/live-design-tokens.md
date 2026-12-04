# LIVE Design Tokens — KREAM TECH redesign

- **Measured**: Playwright headless Chromium, `1440×900`, Desktop Chrome UA, `ko-KR` · `scripts/audit-design-refs.mjs`
- **Raw dump**: `docs/benchmark-raw/live-design-refs.json` · screenshots `docs/benchmark-raw/shots/`
- **Local assets read before measuring**: `~/.gemini/design-benchmarks/{cosmos,linear-dark,resend-dark,nothing-tech,kream}.md`, `docs/kream-ui-benchmark.md`, skills `reference-visual-qa`, `culture-editorial-typography`, `tactile-motion-physics`
- **Rule**: a value below is either a LIVE measurement or an explicit number from the brief. Where the brief overrides a measurement (dark adaptation of a light reference), both are shown in the **Applied** column with the reason.

| Source | URL (final) | HTTP |
| :-- | :-- | :-- |
| Savee | `https://savee.com/` (savee.it → 301) | 200 |
| Cosmos | `https://www.cosmos.so/`, `/explore` | 200 |
| IKEA rooms | `https://www.ikea.com/kr/ko/rooms/living-room/` | 200 |
| KREAM STYLE | `https://kream.co.kr/social` → post `2012827` | 200 |
| Linear | `https://linear.app/` | 200 |

## 1. Chromeless dark grid (Savee · Cosmos · KREAM)

| Token | LIVE measurement | Applied in KREAM TECH |
| :-- | :-- | :-- |
| Grid container | Savee `display:grid; gap:16px; grid-template-columns: 262px ×5` | CSS columns masonry, `column-gap:16px`, tile `margin-bottom:16px` (mobile `8px`, KREAM 390 measurement) |
| Columns @1440 | Savee 5 (262px) · Cosmos explore 5 (246px) · KREAM 4 (288px) | 4 (KREAM width class, 12 tiles = 3 full rows) |
| Tile radius | Savee `figure.rounded-xl` → **`12px`**, `overflow:hidden` · KREAM `.social_image_box` `10px` | **`12px`** |
| Tile placeholder fill | Savee `rgb(228,228,228)` (light canvas) | `#111215` (Linear `--color-bg` step on dark canvas) |
| Text / border on tile | Savee: none (no caption, `border:0`) · Cosmos: none | none on the image; one meta line under it (KREAM user row) |
| Meta line under tile | KREAM user row `15px / 400 / -0.15px`, `rgba(34,34,34,.8)`; like count `15px` `rgba(34,34,34,.5)` | brief: `@handle 13px / 500 #E4E4E7` + right `N items 12px #71717A` |
| Header height | Savee `nav h-16` = **`64px`**, transparent, no border · Cosmos `92px` · KREAM `86px` | `64px` (Savee) |
| Canvas | Savee `#FDFDFD` · Cosmos `#FFFFFF` (light) · Linear **`#08090A`** | **`#08090A`** (Linear, brief) |

## 2. Room hotspot + product tag (IKEA `pxmf__shoppable-image`)

| Token | LIVE measurement (`.pxmf__shoppable-image__dot`, 121 dots on page) | Applied |
| :-- | :-- | :-- |
| Hotspot box | `32×32`, `border-radius:64px` | brief **`26px`** |
| Hotspot fill | `rgba(17,17,17,0.48)` | brief `rgba(15,15,18,0.56)` + `backdrop-filter: blur(12px)` |
| Hotspot ring | `2px solid rgba(223,223,223,0.48)` | brief `1px solid rgba(255,255,255,0.28)` |
| Core dot | `::after` **`12×12`** `#FFFFFF`, `box-shadow: 0 1px 4px rgba(17,17,17,.55)` | brief **`7px`** `#FFFFFF` + IKEA shadow `0 1px 4px rgba(17,17,17,.55)` |
| Hit area | `::before` **`44×44`** transparent | **`44×44`** transparent hit box (IKEA) |
| Transition | `border-color/opacity/visibility 0.25s ease-in-out` | brief `180ms cubic-bezier(0.23,1,0.32,1)` (Linear `--ease-out-quint`, measured) |
| Resting visibility | always visible on IKEA (light editorial page) | hidden until tile hover (brief) |
| Tag placement | `.pxmf__shoppable-image__tag--top-left` (also `--top-right/--bottom-*/--left/--right` variants = edge flip); tag box `174×123` sits **above** the dot, left edge = dot left, **8px** gap | above the dot, left-aligned, 8px gap; flips to below / right-aligned when the viewport edge would clip |
| Tag surface | `.tag-inner` `#FFFFFF`, `border-radius:0`, `box-shadow: 0 4px 16px rgba(0,0,0,.1)` | brief dark glass: `rgba(20,20,23,0.86)`, `blur(24px) saturate(180%)`, `1px solid rgba(255,255,255,0.14)`, `radius 12px`, `0 16px 40px rgba(0,0,0,.55)` |
| Tag width / padding | `174px`; text inset **`12px`** from card edge | brief `236px`, `px-3.5 py-3` (14 / 12px) |
| Tag text | label `12px/700`, name `12px/700`, description `12px/400`, price **`24px/700`** | brief brand `11px/600 #A1A1AA`, model `13px/600 #F4F4F5` truncate, price `13px/700 tabular-nums #FFFFFF` |
| Tag chevron | `.pipf-shoppable__chevron` **`25px`** column at the right, `rgb(72,72,72)`, hairline divider | `›` in a right column, `#71717A` |
| Interaction | whole tag is one link (`a`), **0 buttons** | whole tag is one `<a href={kreamUrl}>`, 0 buttons |

## 3. Tagged-product list (KREAM post `2012827`) & Linear surfaces

| Token | LIVE measurement | Applied |
| :-- | :-- | :-- |
| Row | `li.social-product__item` `320×96`, `padding: 8px 4px`, wrapped in a link, **0 buttons per row** | one link per row, `py-3.5 px-2 -mx-2 rounded-[10px] hover:bg-white/[0.04]` (brief), stretched link |
| Thumb | `.social-product__thumbnail` **`80×80`**, `radius 8px` | brief `44×44`, `radius 8px`, `bg rgba(255,255,255,.06)` |
| Name | `.social-product__name` `12px / 400 / 14px` `#333333` | brief brand `12px/700 #FFFFFF` · model `13px #A1A1AA` |
| Price | `.social-product__amount` `12px / 600 / 14px` `#222222` | brief `13px/600 tabular-nums #F4F4F5` |
| Canvas | Linear `body` `rgb(8,9,10)` = **`#08090A`**, `--color-bg-primary:#08090a` | page canvas |
| Panel surface | Linear most-used surface `rgb(15,16,17)` (37 nodes) · `--color-bg-secondary:#1c1c1f` | brief detail panel `#0E0F12`; tile placeholder `#111215` |
| Hairline | Linear top 1px border colour `rgba(255,255,255,0.08)` (65 nodes), next `0.12`, `0.05` | `--line: rgba(255,255,255,0.08)`; list dividers `0.06` (brief) |
| Text | Linear `--color-text-primary #f7f8f8`, `secondary #d0d6e0`, `tertiary #8a8f98`, `quaternary #62666d` | `#F4F4F5 / #E4E4E7 / #A1A1AA / #71717A` (brief zinc scale, all ≥ 4.5:1 on `#08090A` except `#71717A` = 4.1:1, used only for 12px meta counts) |
| Radius scale | Linear `--radius-8:8px`, `--radius-12:12px` | 8px thumbs, 12px tiles / tags |
| Popover curve | Linear `--ease-out-quint: cubic-bezier(.23,1,.32,1)` | hotspot + tag + row transitions |
| Icon actions | Linear header nav button `32px`, radius `9999px` (benchmark file) | modal actions = `32px` round icon buttons (bookmark, PNG, close) |
| Font weights | Linear `--font-weight-medium:510`, `--font-weight-semibold:590` | Pretendard 500 / 600 |

## 4. Removed (no reference counterpart)

`PINNED #001` sticker · `N GEAR | CURATED` capsule · setup/gear counters + hover hint row · palette dots, Korean titles, ₩ totals and 2-line descriptions under tiles · developer copy in the modal · `KREAM TECH` inverted badges, white `KREAM 시세` / `DELTA 스펙` pills · `QWER` sound-test box (→ one `28px` `♪ 타건음` pill on keyboard rows) · numbered `01/02` pins.
