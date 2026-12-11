# CLAUDE.md — 도구상자 프로젝트 지침

> 이 문서는 Claude Code가 매 세션 자동으로 읽고 따르는 지침서입니다. 작업 전 반드시 숙지하고, 이 문서와 실제 코드가 달라지게 되는 작업을 했다면 **같은 작업 안에서 이 문서도 갱신**하세요(→ "이 문서를 최신으로 유지하는 규칙" 참고).

## 1. 프로젝트 한 줄 요약

**도구상자**는 백엔드/서버 없이 100% 클라이언트 사이드(브라우저 JavaScript)로만 동작하는 무료 온라인 도구 모음 사이트입니다.

- **도메인**: https://dogubox.shop (`CNAME` 파일로 지정한 커스텀 도메인)
- **배포 방식**: GitHub Pages (정적 호스팅, 빌드 스텝 없음 — 푸시하면 그대로 서빙)
- **수익 모델**: Google AdSense 광고 (`client=ca-pub-6448118773813567`)
- **언어**: UI·콘텐츠 모두 한국어

## 2. 핵심 원칙 / 절대 규칙

1. **클라이언트 사이드 전용**: 모든 기능은 서버 없이 브라우저 JavaScript로만 구현합니다. 백엔드·DB가 필요한 기능(예: URL 단축, 서버 저장형 공유, 회원 기능, 서버 측 파일 변환 등)은 추가하지 않습니다. 사용자가 업로드/입력한 파일·텍스트는 서버로 전송하지 않고 브라우저 안에서만 처리합니다(개인정보 보호 + 정적 호스팅 제약).
2. **AdSense 스크립트 보존**: 모든 페이지 `<head>`의 Google AdSense 스크립트(`client=ca-pub-6448118773813567`)는 절대 제거하지 않습니다. (예외 두 곳: `404.html` — 오류 페이지 광고 게재는 AdSense 정책 위반이라 의도적으로 스크립트를 넣지 않음. `all/index.html`(전체 도구) — 게시자 콘텐츠 없는 탐색용 링크 목록이라 같은 이유로 넣지 않음.)
3. **민감 파일 보호**: `CNAME`, `ads.txt`, `robots.txt`, `privacy.html`은 함부로 수정/삭제하지 않습니다(각각 도메인·광고·크롤링·정책에 직결). 변경이 꼭 필요하면 이유를 명확히 하고 사용자에게 확인합니다.
4. **자동 커밋·푸시**: 작업을 마치면 Claude Code가 직접 `git add` → `commit` → `push`(브랜치 `main`)까지 수행합니다. 단, push 직전 보호 파일/스크립트 자가 점검을 반드시 거치며, 이상이 감지되면 push를 중단하고 보고합니다. 자세한 절차는 아래 **「자동 커밋·푸시 규칙」** 섹션을 따릅니다.

## 자동 커밋·푸시 규칙

- 작업(도구 추가, 콘텐츠 수정 등)을 마치면 Claude Code가 직접 `git add` → `commit` → `push`까지 수행한다. (브랜치는 `main`)
- 단, push 하기 **직전**에 반드시 아래 보호 파일들이 삭제되거나 의도치 않게 변경되지 않았는지 **자가 점검**한다:
  - `CNAME` (도메인 연결 — 삭제 시 dogubox.shop 끊김)
  - `ads.txt` (AdSense 소유권)
  - `robots.txt` (크롤링)
  - `privacy.html` (개인정보처리방침)
  - 각 페이지 `<head>`의 AdSense 스크립트(`ca-pub-6448118773813567`)
- 위 보호 파일/스크립트에 삭제나 비정상 변경이 감지되면 **push를 중단하고 사용자에게 즉시 보고**한다(임의로 복구하거나 강행하지 않는다).
- 커밋 메시지는 무엇을 했는지 **한국어로 명확하게** 작성한다(예: "이미지 자르기 도구 추가").
- push 완료 후, 무엇을 커밋·푸시했는지(**커밋 메시지 + 변경/추가된 파일 목록**)를 요약해 보고한다.
- git 인증 오류 등으로 push가 실패하면, 변경사항은 그대로 두고(**커밋까지는 한 상태로**) 사용자에게 오류 내용을 보고한다.

## 3. 디렉터리 / 파일 구조

```
toolbox/
├── index.html          # 허브 페이지: ★색인 대상 도구(indexed.json tools 58개)만 카테고리별 카드 + 전체 도구(/all/) 바로가기 + 활용 가이드 카드 (소개·FAQ·문의는 about.html로 분리). 홈 검색어가 있으면 "전체 도구에서 찾기"(/all/?q=) 링크·Enter 이동
├── all/index.html      # ★ 전체 도구 페이지 — hidden이 아닌 모든 도구 카드(222)를 9개 카테고리 그리드(`id="cat-<key>"`)로 + 검색(`?q=` 지원). noindex,follow·sitemap 제외·AdSense 없음(탐색 전용, 규칙 2 예외). 사이드바 카테고리 링크의 목적지
├── about.html          # 사이트 소개 페이지: 소개·만든 사람(#maker)·검증하고 고친 기록(#log — 날짜별 검증·수정 기록, 색인 도구로만 링크)·이용 방법·FAQ(#faq)·문의(#contact) — FAQPage JSON-LD 포함, AboutPage `dateModified`
├── 404.html            # 404 페이지 (GitHub Pages 자동 사용) — noindex, ★AdSense 스크립트 없음(오류 페이지 광고 금지 정책 — all/index.html과 함께 두 예외)
├── privacy.html        # 개인정보처리방침 (수정 주의)
├── terms.html          # 이용약관 (privacy와 동일 디자인, 전 페이지 푸터에서 링크)
├── ads.txt             # AdSense 게시자 인증 (수정 주의)
├── robots.txt          # 크롤러 정책 (수정 주의)
├── sitemap.xml         # 사이트맵 — ★색인 대상 URL만(125개). 손으로 고치지 말고 scripts/apply-index-policy.js가 재작성
├── rss.xml             # RSS 2.0 피드(네이버 서치어드바이저 제출용) — ★색인 대상 도구·가이드만(120개), 최신순. 손으로 고치지 말고 scripts/make-rss.js가 생성(apply-index-policy.js 실행 시 자동 재생성). 홈 head에 `<link rel="alternate" type="application/rss+xml">`
├── CNAME               # 커스텀 도메인 dogubox.shop (수정 주의)
├── tool-page.css       # 공통 스타일시트 (최신 도구 페이지가 참조)
├── tool-search.js      # 도구 카드 검색(ALIASES 보조 검색어 포함)·카테고리 개수 배지·도구 수(#tool-count·#ha-tools·#all-count = DGB_TOOLS.toolCount) — index.html과 all/index.html이 공유, sidebar.js 다음에 로드
├── guide.css           # 가이드(블로그) 전용 스타일 (tool-page.css 위에 얹어 사용 — 아티클 프로즈·표·도구 CTA·허브 그리드)
├── guide/index.html    # ★ 가이드 허브(블로그 글 목록) — SEO/AdSense용 읽을거리 콘텐츠
├── guide/<슬러그>/index.html # 각 가이드 글 = 독립 페이지(독립 URL)
├── guide/<슬러그>/cover.png # 가이드 대표 이미지(1200×630, 카테고리 색·h1 제목) — Article JSON-LD `image`·og:image·twitter:image가 가리킴. 손으로 만들지 말고 scripts/make-covers.py로 생성
├── .nojekyll           # GitHub Pages의 Jekyll 빌드 생략(배포 속도↑, 닷·밑줄 경로 그대로 서빙)
├── .well-known/security.txt # 보안 제보 채널(RFC 9116) — Expires 매년 갱신 필요(현재 2027-06-12)
├── theme.css           # 다크모드 스타일 + 전 페이지 공통 보조 스타일(테마 토글, 사이드바 라벨 타이포 — 모든 페이지가 마지막에 로드하므로 구형 인라인 CSS도 덮어씀) + ★작업대 임베드 모드(html.embed) 규칙(?embed=1 로 열린 도구 페이지의 상단바·사이드바·푸터·.crumb·.lede·.content·h1·광고를 숨겨 순수 도구 UI만 남김)
├── theme.js            # 다크모드 토글 로직 (#darkModeToggle 버튼 제어, ★전환은 View Transitions 원형 스윕 — 토글 버튼에서 새 테마가 번짐, 미지원·reduced-motion은 즉시 전환) + 프레임버스터(★같은 출처=작업대 iframe이면 탈출 안 함, 외부 클릭재킹만 방어) + ?embed=1 감지 시 html에 .embed 클래스 부여(작업대 임베드 모드)
├── sidebar.js          # ★ 공통 사이드바 생성 + 전체 도구 목록 데이터(단일 출처). 각 카테고리에 key(image/text/…)가 있어 .grp에 data-cat 부여(카테고리 색조). CATEGORIES·iconHtml + toolCount·catCount·guideCount를 window.DGB_TOOLS로 노출 → 작업대·소개글이 재사용. ★GUIDE_COUNT 상수 = 가이드 수 단일 출처(새 가이드 추가 시 함께 갱신)
├── workbench.js        # ★ 작업대 — 홈 상단 #workbenchToggle 버튼으로 홈 위에 "떠 있는 창"을 띄워 도구를 1~5칸 나란히 사용. 각 칸은 도구를 /<슬러그>/?embed=1 iframe으로 로드. 도구 목록은 window.DGB_TOOLS(단일 출처). 기능: 검색 가능한 도구 피커(.wb-pop)·분할 수(1~5) 선택·칸 사이 너비 드래그·도구를 다른 칸으로 끌어 옮기기(.wb-grip 드래그→"여기에 놓기"). ★배치는 flex order(vorder)로만 바꿔 iframe을 reparent하지 않음 → 옮겨도 입력 상태 보존. MAX_PANES=5. **index.html에서만 로드**
├── workbench.css       # 작업대 스타일(상단바 .wb-btn + 스크림 .wb-overlay + 떠 있는 창 .wb-window + 분할 칸 .wb-pane + 너비 손잡이 .wb-divider + 검색 팝오버 .wb-pop + 드래그 고스트 .wb-drag-ghost). workbench.js와 한 쌍, index.html에서만 로드
├── footer.js           # ★ 공통 푸터 생성(★초안·미배포) — sidebar.js 패턴. `#site-footer` 컨테이너가 있는 페이지에서만 동작(없으면 무동작 → 현재 사이트 영향 0). 푸터 링크 단일 출처(LINKS)·저작권 연도 자동. AdSense 승인 후 빅스윕에서 전 페이지 `<footer>`를 컨테이너로 치환 + 이 스크립트 로드하면 활성화(치환 패턴은 파일 상단 주석 참고)
├── analytics.js        # GA4 로더 — 측정 ID(GA_ID)는 이 파일 한 곳에서만 관리. placeholder 상태면 무동작. 전 페이지가 theme.js 다음에 로드. ★?embed=1(작업대 iframe)이면 페이지뷰(page_view)를 끄고 대신 `workbench_tool_open`(tool_slug 포함) 이벤트로 기록 → 방문 통계는 깨끗하게 유지
├── instrument-audio.js # "악기" 도구 공통 모듈(DGBInstrument): Tone.js 지연 로드·SRI·오디오 활성화 + 키맵 엔진 + 누름 피드백 (drum-pad·piano가 사용, Tone SRI는 여기 한 곳에서 관리)
├── 02a6550d208a4969b895c0335b97356b.txt # ★ IndexNow 인증 키 파일(삭제 금지 — Bing·네이버 색인 제출용, 파일명=키)
├── scripts/indexed.json # ★ 색인 정책 단일 출처 — 검색에 색인시킬 도구(58)·가이드(62) 슬러그 목록. 여기 없는 페이지는 noindex,follow + sitemap 제외(→ 섹션 4-2)
├── scripts/make-covers.py # 표지(cover.png) 생성 + JSON-LD `image`·og/twitter 이미지 반영(멱등). 대상 = 가이드 전부 + **색인 대상 도구**(indexed.json tools — 도구 표지는 sidebar.js의 카테고리·Lucide 아이콘 사용, og:image:alt도 도구명으로). `python scripts/make-covers.py [슬러그...]` — Playwright(Python) + 설치된 Chrome 필요. 제목·카테고리·아이콘을 바꾸거나 도구를 색인 대상에 올리면 해당 슬러그로 재실행
├── <슬러그>/cover.png # 색인 대상 도구의 대표 이미지(1200×630) — SoftwareApplication `image`·og:image·twitter:image가 가리킴. 색인 제외 도구는 공통 og-image.png 유지
├── scripts/make-rss.js # rss.xml 생성 — indexed.json의 tools·guides만. title=<title>의 " | 도구상자" 앞, description=meta description, pubDate=JSON-LD dateModified→datePublished→sitemap lastmod. 단독 실행 `node scripts/make-rss.js`(멱등)
├── scripts/apply-index-policy.js # indexed.json을 실제 페이지(robots 메타)와 sitemap.xml·rss.xml에 반영. indexed.json을 바꾸거나 도구·가이드를 추가한 뒤 `node scripts/apply-index-policy.js` 실행(멱등). ★sitemap `lastmod`는 페이지 JSON-LD `dateModified`가 있으면 그 날짜를 따름(없으면 기존 값 유지) — 본문을 고치면 dateModified만 갱신하고 스크립트 실행
├── scripts/gsc-index-queue.md # 구글 Search Console 수동 색인 요청 대기열(하루 10개 체크리스트, 색인 대상 125 URL만)
├── scripts/validate.js # ★ 검증 하네스 — 단일 출처(sidebar.js) 슬러그가 폴더·/all/ 카드(hidden 제외)에 다 있는지, 홈 카드 = indexed.json tools, 사이드바에 없는 고아 폴더(all/ 제외), 보호 파일, AdSense(404.html·all/index.html 제외), /all/ noindex, JSON-LD 유효성, 깨진 내부 링크를 점검. **로컬에서 `node scripts/validate.js`로 직접 실행 가능**(도구 추가 후 권장) / CI에서 자동 실행
├── scripts/hardening-check.js # ★ "굳히기" 전용 검증기 — 인자로 받은 슬러그들의 도구 페이지가 골드 스탠다드 기준(설명 sec-label≥5, 본문 FAQ 5개 = JSON-LD FAQPage 5개 **글자단위 일치**, 답변 평문, 깨진 내부 링크 0)을 충족하는지 점검. 사용: `node scripts/hardening-check.js <슬러그> ...`. 도구 굳히기 캠페인(200/200 완료, 2026-06-17)에서 작성·전수 통과
├── .github/workflows/validate.yml # ★ GitHub Actions(Stage 1·경고용) — main push/PR마다 JS 신택스(node --check)·sitemap XML 유효성·scripts/validate.js 실행. Pages는 브랜치를 그대로 서빙하므로 검증 실패해도 배포는 막지 않고 커밋에 빨간 X로 알림(go-live 게이팅은 Stage 2에서 Pages를 Actions 배포로 전환 시)
└── <슬러그>/index.html  # 각 도구 = 독립 페이지(독립 URL, SEO 목적)
```

- 각 도구는 `/<슬러그>/index.html` 형태의 독립 페이지입니다. 독립 URL을 가져 SEO에 유리합니다(예: `https://dogubox.shop/word-counter/`).
- 빌드 도구·번들러·패키지 매니저가 없습니다. 순수 HTML/CSS/JS이며 푸시 즉시 반영됩니다.

## 4. 현재 존재하는 모든 도구 목록

> **총 223개** (실제 도구 폴더 수와 일치해야 함). 도구를 추가/삭제/이름변경하면 이 표를 반드시 갱신하세요.

> **★ 정렬(순서) 규칙 — 새 도구는 아무 데나 끝에 붙이지 말고 아래 순서에 맞는 위치에 넣습니다.** 이 순서는 `sidebar.js`의 CATEGORIES, 전체 도구 `all/index.html` 카드(홈 `index.html`은 색인 도구만 같은 상대 순서로), 이 표(섹션 4), `README.md`가 **모두 동일**해야 합니다.
> - **카테고리 순서(일상 → 전문 → 재미)**: 이미지·PDF → 텍스트·생성 → 생활·편의 → 금융 → 직장인·생산성 → 색상·디자인 → 개발자 도구 → 재미·운세 → 악기.
> - **카테고리 안 도구 순서**: 비슷한 기능끼리 묶고(예: 이미지편집 → 이미지변환·유틸 → PDF, 텍스트편집 → 변환 → 생성기, 계산 → 변환 → 날짜·시간 → 추첨·재미 등), 더 자주 쓰는 핵심 도구를 그 그룹 앞쪽에 둡니다.
> - 새 도구를 추가할 때는 같은 카테고리의 알맞은 그룹 위치에 끼워 넣고, 위 4곳(sidebar·/all/·이 표·README)의 순서를 동일하게 맞춥니다.

### 이미지 · PDF (37)
| 슬러그 | 이름 |
|---|---|
| image-converter | 이미지 포맷 변환 |
| image-compressor | 이미지 압축·리사이즈 |
| image-resizer | 이미지 크기 조절 |
| image-upscale | 이미지 업스케일·확대 |
| image-crop | 이미지 자르기 |
| instagram-grid | 인스타 9분할 그리드 자르기 |
| image-border | 이미지 테두리·여백 추가 |
| profile-picture | 원형·둥근 프로필 사진 만들기 |
| image-rotate | 이미지 회전·뒤집기 |
| image-adjust | 이미지 밝기·대비·채도 조절 |
| image-filter | 흑백·세피아 필터 |
| image-invert | 이미지 색 반전 |
| watermark | 이미지 워터마크 넣기 |
| image-blur | 이미지 모자이크·블러 |
| bg-remover | 이미지 배경 제거 (누끼) |
| image-merge | 이미지 합치기·콜라주 |
| meme-generator | 밈·짤 생성기 |
| id-photo | 증명사진 규격 맞추기 |
| remove-exif | EXIF·위치정보 제거 |
| image-info | 이미지 정보 보기 |
| youtube-thumbnail | 유튜브 썸네일 다운로드 (★`hidden: true` — 페이지는 유지, 사이드바·/all/·작업대·도구 수에서 제외) |
| heic-to-jpg | HEIC → JPG 변환 |
| svg-to-png | SVG → PNG 변환 |
| image-base64 | 이미지 ↔ Base64 |
| image-ocr | 이미지 OCR·글자 추출 |
| image-ascii | 이미지 → ASCII 아트 |
| gif-maker | 이미지로 GIF 만들기 |
| video-to-gif | 동영상 → GIF 변환 |
| pdf-merge | PDF 합치기 |
| pdf-split | PDF 페이지 분할 |
| pdf-organize | PDF 회전·페이지 정리 |
| pdf-compressor | PDF 용량 줄이기 |
| pdf-watermark | PDF 워터마크 |
| pdf-page-numbers | PDF 페이지 번호 넣기 |
| image-to-pdf | 이미지 → PDF |
| pdf-to-image | PDF → 이미지 |
| pdf-to-text | PDF → 텍스트 추출 |

### 텍스트 · 생성 (31)
| 슬러그 | 이름 |
|---|---|
| word-counter | 글자수 세기 |
| word-frequency | 단어 빈도 분석기 |
| clean-text | 공백·줄바꿈 정리 |
| text-replace | 텍스트 찾기·바꾸기 |
| remove-duplicate-lines | 중복 줄 제거 |
| sort-lines | 텍스트 줄 정렬 |
| list-converter | 줄바꿈 ↔ 쉼표 변환기 |
| instagram-linebreak | 인스타 줄바꿈 |
| line-numbers | 줄 번호 매기기 |
| case-converter | 대소문자·표기 변환 |
| text-reverser | 글자 거꾸로·뒤집기 |
| morse-code | 모스부호 변환기 |
| text-diff | 텍스트 비교(diff) |
| reading-time | 읽는 시간 계산기 |
| fancy-text | 유니코드 꾸미기 글자 변환 |
| handwriting | 손글씨 생성기 |
| nickname-generator | 랜덤 닉네임 생성기 |
| special-characters | 특수문자·이모지 복사 |
| kaomoji | 카오모지·이모티콘 텍스트 모음 |
| romanizer | 한글 → 로마자 변환 |
| keyboard-typo | 한/영 키보드 오타 변환 |
| hangul-chosung | 초성 추출기 |
| number-to-korean | 숫자 → 한글 금액 변환 |
| tts | 텍스트 → 음성 (TTS) |
| qr-code | QR코드 생성 |
| qr-reader | QR코드 읽기 |
| barcode-generator | 바코드 생성기 |
| password-generator | 비밀번호 생성 |
| password-strength | 비밀번호 강도 검사기 |
| lorem-ipsum | 로렘 입숨 생성기 |
| json-formatter | JSON 포매터 |

### 생활 · 편의 (35)
| 슬러그 | 이름 |
|---|---|
| calculator | 계산기 (일반·공학용) |
| percentage-calculator | 퍼센트 계산기 |
| dutch-pay | 더치페이 계산기 |
| statistics-calculator | 통계 계산기 |
| gcd-lcm | 최대공약수·최소공배수 계산기 |
| area-calculator | 도형 면적 계산기 |
| quadratic-equation | 이차방정식 계산기 |
| electricity-bill | 전기요금 계산기 |
| fuel-cost | 유류비·연비 계산기 |
| parcel-weight | 택배 부피무게 계산기 |
| unit-converter | 단위 변환 |
| pyeong-converter | 평 ↔ ㎡ 변환 |
| size-converter | 옷·신발 사이즈 변환 |
| roman-numerals | 로마 숫자 변환기 |
| cooking-converter | 요리 계량 변환기 |
| age-calculator | 만 나이 계산기 |
| dday-calculator | D-Day · 날짜 계산 |
| anniversary | 100일·기념일 계산기 |
| due-date-calculator | 출산 예정일 계산기 |
| ovulation-calculator | 배란일·가임기 계산기 |
| business-days | 근무일수·영업일 계산기 |
| military-discharge | 전역일 계산기 |
| lunar-solar-converter | 음력 ↔ 양력 변환 |
| timezone-converter | 세계 시간 변환 |
| stopwatch-timer | 스톱워치·타이머 |
| sleep-calculator | 수면 시간 계산기 |
| blood-alcohol | 혈중알코올농도 계산기 |
| bmi-calculator | BMI 계산기 |
| calorie-calculator | 기초대사량·칼로리 계산기 |
| exercise-calories | 운동 칼로리 소모 계산기 |
| body-fat | 체지방률 계산기 |
| one-rep-max | 1RM 최대중량 계산기 |
| child-height | 자녀 키 예측 계산기 |
| gpa-calculator | 학점·GPA 계산기 |
| typing-speed | 타자 속도 측정 |

### 금융 (27)
| 슬러그 | 이름 |
|---|---|
| salary-calculator | 연봉 실수령액 계산기 |
| wage-calculator | 시급·주휴수당 계산기 |
| unemployment-benefit | 실업급여 계산기 |
| health-insurance | 건강보험료 계산기 |
| four-insurances | 4대보험 계산기 |
| national-pension | 국민연금 예상 수령액 계산기 |
| severance-pay | 퇴직금 계산기 |
| loan-calculator | 대출 이자 계산기 |
| savings-calculator | 적금·예금 이자 계산기 |
| dsr-calculator | DSR·DTI 계산기 |
| jeonse-conversion | 전월세 전환 계산기 |
| housing-subscription | 주택청약 가점 계산기 |
| compound-interest | 복리 계산기 |
| stock-average | 물타기(평단가) 계산기 |
| stock-profit | 주식 수익률·손익 계산기 |
| dividend-calculator | 배당금 계산기 |
| target-price | 목표가·손절가 계산기 |
| car-tax | 자동차세 계산기 |
| acquisition-tax | 취득세 계산기 |
| brokerage-fee | 부동산 중개수수료(복비) 계산기 |
| gift-tax | 증여세 계산기 |
| inheritance-tax | 상속세 계산기 |
| comprehensive-income-tax | 종합소득세 계산기 |
| capital-gains-tax | 양도소득세 계산기 |
| vat-calculator | 부가가치세 계산기 |
| discount-calculator | 할인가 계산기 |
| installment-calculator | 할부 계산기 |

### 직장인 · 생산성 (10)
| 슬러그 | 이름 |
|---|---|
| notepad | 임시 메모장 |
| todo-list | 할 일 체크리스트 |
| pomodoro | 포모도로 타이머 |
| white-noise | 백색소음 생성기 |
| annual-leave | 연차 계산기 |
| work-hours | 근무시간 계산기 |
| signature-maker | 서명 만들기 (전자서명) |
| email-signature | 이메일 서명 생성기 |
| utm-builder | UTM 빌더 |
| device-test | 마이크·웹캠 테스트 |

### 색상 · 디자인 (18)
| 슬러그 | 이름 |
|---|---|
| color-picker | 컬러 피커·색상 변환 |
| hex-rgb-converter | HEX ↔ RGB 변환 |
| color-palette | 컬러 팔레트 생성 |
| color-shades | 색상 명암 생성기 |
| color-extractor | 이미지에서 색 추출 |
| gradient-generator | 그라데이션 생성기 |
| mesh-gradient | 메시 그라데이션 생성기 |
| font-preview | 글꼴 미리보기 |
| glassmorphism | 글래스모피즘 생성기 |
| box-shadow-generator | 그림자(box-shadow) 생성기 |
| text-shadow-generator | text-shadow 생성기 |
| border-radius-generator | 테두리 둥글기 생성기 |
| clip-path-generator | clip-path 생성기 |
| cubic-bezier | cubic-bezier 이징 생성기 |
| css-unit-converter | CSS 단위 변환 (px↔rem↔em) |
| contrast-checker | 색상 대비 검사 |
| color-blindness | 색맹·색약 시뮬레이터 |
| favicon-generator | 파비콘 생성 |

### 개발자 도구 (28)
| 슬러그 | 이름 |
|---|---|
| encoder-decoder | 인코더 · 디코더 |
| url-parser | URL 쿼리스트링 파서 |
| slug-generator | 슬러그(URL) 생성기 |
| case-style-converter | 개발 표기법 변환 |
| html-entities | HTML 엔티티 변환기 |
| hash-generator | Hash 생성 |
| jwt-decoder | JWT 디코더 |
| uuid-generator | UUID 생성 |
| luhn-validator | 신용카드 번호 검증 |
| base-converter | 진법 변환 |
| subnet-calculator | 서브넷 계산기 |
| chmod-calculator | chmod 권한 계산기 |
| timestamp | 타임스탬프 변환 |
| cron-parser | cron 표현식 변환·설명 |
| regex-tester | 정규식 테스터 |
| json-yaml | JSON ↔ YAML 변환 |
| json-xml | JSON ↔ XML 변환 |
| csv-json | CSV ↔ JSON 변환 |
| json-to-types | JSON → 타입 변환 (TS/Python/Go) |
| json-to-java-dto | JSON → Java DTO |
| table-converter | 표 변환기 |
| mock-data | 더미 데이터 생성기 |
| sql-formatter | SQL 포매터 |
| markdown-preview | 마크다운 → HTML 변환 |
| code-image | 코드 이미지 생성기 |
| http-status-codes | HTTP 상태 코드 치트시트 |
| ascii-table | 아스키 코드표·유니코드 변환 |
| unicode-escape | 유니코드 이스케이프 변환 |

### 재미 · 운세 (22)
| 슬러그 | 이름 |
|---|---|
| mbti-test | MBTI 성격유형 테스트 |
| mbti-compatibility | MBTI 궁합 |
| egen-teto | 에겐·테토 테스트 |
| personal-color | 퍼스널컬러 진단 |
| animal-face | 동물상 테스트 |
| hearing-age-test | 청력 나이 테스트 |
| reaction-test | 반응속도 테스트 |
| daily-fortune | 오늘의 운세 |
| tarot | 타로 카드 뽑기 |
| dream-interpretation | 꿈해몽 |
| saju | 사주팔자 만세력 |
| tojeong | 토정비결 만세력 신년 운세 |
| zodiac-finder | 띠·별자리 찾기 |
| lunch-menu | 오늘 뭐 먹지 |
| balance-game | 밸런스 게임 |
| name-compatibility | 이름 궁합 테스트 |
| random-picker | 랜덤 추첨기 |
| team-generator | 랜덤 팀 나누기 |
| dice-roller | 주사위·동전 던지기 |
| spinner-wheel | 돌림판 추첨 (룰렛) |
| ladder-game | 사다리타기 |
| lotto-generator | 로또 번호 생성 |

### 악기 (15)
| 슬러그 | 이름 |
|---|---|
| piano | 피아노 |
| synth | 신디사이저 |
| xylophone | 실로폰 |
| kalimba | 칼림바 |
| handpan | 핸드팬 |
| harp | 하프 |
| guitar | 기타 |
| gayageum | 가야금 |
| drum-pad | 드럼 패드 |
| launchpad | 런치패드 |
| sequencer | 스텝 시퀀서 |
| theremin | 테레민 |
| metronome | 메트로놈 |
| tuner | 튜너(조율기) |
| recorder | 녹음기 |

## 4-1. 가이드(블로그) 섹션 — `/guide/`

> **목적**: 순수 유틸리티만 있는 사이트는 AdSense·검색에서 "가치 없는 콘텐츠(thin content)"로 평가받기 쉽습니다. 이를 보완하려고 **읽을거리형 editorial 콘텐츠**(도구 활용 가이드)를 `/guide/` 하위에 둡니다. 도구 개수(115)에는 포함하지 않습니다.

- **허브**: `/guide/index.html` — 글 목록을 **주제별 10개 섹션**(`.sec-label` + 섹션별 `.guide-grid`)으로 묶어 표시: 이미지·사진 / PDF·문서 / 텍스트·생성 / 생활·편의 / 금융 / 직장인·생산성 / 색상·디자인 / 개발자 / 재미·운세(`data-cat="fun"`) / 악기·음악(도구 카테고리와 같은 순서). 새 글 카드는 해당 주제 섹션의 `.guide-grid` 안에 추가. 상단에 클라이언트 검색 필터(`#guide-search`, 카드 텍스트로 필터링·빈 섹션 라벨 숨김) 있음. canonical `https://dogubox.shop/guide/`. JSON-LD는 `CollectionPage` + `BreadcrumbList`.
- **각 글**: `/guide/<슬러그>/index.html` — `tool-page.css` + **`guide.css`** + `theme.css` 참조. 본문은 `<article class="inner">` 안에 `<h1>` 1개 + `<section class="content">`(h2 소제목·표·`.callout`·`.tool-cta`·`.toc`·FAQ·관련 글). JSON-LD는 **Article + FAQPage + BreadcrumbList**(홈>가이드>글). Article에는 `image`(그 글의 `cover.png`)가 있어야 함 — `scripts/make-covers.py`가 생성·반영. FAQPage 질문·답변은 본문 FAQ와 글자 단위로 동일해야 함(단 본문 질문 앞의 `Q. ` 같은 시각적 라벨 접두사는 비교에서 제외 — 질문 텍스트 자체만 일치하면 됨). 바이라인(`.article-meta`)은 저자 이름을 `<a href="/about.html#author">도구상자 지기</a>`로 링크하고 발행일을 `<time datetime>`으로 감싸며, Article `dateModified`가 `datePublished`와 다르면 발행일 뒤에 `<span class="mod">수정 <time datetime="YYYY-MM-DD">YYYY.MM.DD</time></span>`을 붙인다(2026-12-11 색인 가이드 62편 적용 — 본문을 고쳐 dateModified를 바꾸면 이 표시도 함께 갱신). JSON-LD author는 `@id`·`url` 모두 `https://dogubox.shop/about.html#author`, publisher는 `@id` `https://dogubox.shop/#org`(about.html의 Person·Organization 노드와 연결).
- **도구로 연결**: 글마다 관련 도구로 가는 `.tool-cta` 카드(아이콘은 `data-icon`로 두면 `sidebar.js`가 채움)와 본문 내부 링크(`a.inlink`)를 넣습니다.
- **사이드바 노출**: `sidebar.js`의 `render()`가 즐겨찾기 그룹 다음에 **"가이드 · 사용법"** 링크(book-open 아이콘)를 자동 삽입 → 전 페이지(도구·허브)에서 노출. `/guide` 경로에서 active. (개별 페이지 수정 불필요)
- **허브(홈) 노출**: `index.html`에 "활용 가이드" 섹션(`.grid.guide-cards`)으로 7개 카드. **이 그리드는 도구 개수 카운트에서 제외**됩니다(홈 스크립트가 `.guide-cards` 부모를 가진 카드를 제외하고 셈). 푸터에도 `/guide/` 링크.
- **현재 글(224)**: `self-intro-character-count`(자기소개서 글자 수), `heic-to-jpg-guide`(HEIC→JPG), `reduce-image-size`(이미지 용량 줄이기), `merge-split-pdf`(PDF 합치기·분할), `make-qr-code`(QR코드 만들기), `strong-password`(안전한 비밀번호), `id-photo-size`(증명사진 규격), `remove-photo-location`(사진 EXIF 위치정보 제거), `pyeong-conversion`(평↔㎡ 변환), `unit-conversion`(단위 변환), `percentage-calculation`(퍼센트 계산법), `json-basics`(JSON 입문), `lunar-solar-conversion`(음력↔양력), `dday-calculation`(D-Day 계산), `hex-rgb-color-codes`(색상 코드 HEX·RGB·HSL), `markdown-syntax`(마크다운 문법), `bmi-calculation`(BMI 계산법), `age-calculation`(만 나이 계산법), `regex-basics`(정규식 입문), `timestamp-conversion`(유닉스 타임스탬프), `csv-json-conversion`(CSV·엑셀·JSON), `size-conversion`(옷·신발 사이즈), `base64-encoding`(Base64·URL 인코딩), `discount-calculation`(할인율 계산), `gpa-calculation`(학점·GPA 계산), `lotto-probability`(로또 확률), `timezone-difference`(시차 계산), `make-gif`(움짤 GIF 만들기), `extract-text-from-image`(사진 글자 추출 OCR), `zodiac-animal`(띠·별자리), `add-watermark`(워터마크 넣기), `what-is-jwt`(JWT 토큰), `pomodoro-technique`(포모도로 공부법), `what-is-hash`(해시·SHA-256), `utm-parameters`(UTM 파라미터), `number-base-conversion`(진법 변환), `electronic-signature`(전자서명), `cron-expression`(cron 표현식), `color-contrast-accessibility`(색상 대비·접근성), `text-comparison`(텍스트 비교 diff), `korean-romanization`(로마자 표기법), `what-is-favicon`(파비콘), `text-to-speech`(TTS 활용법), `barcode-types`(바코드 종류), `typing-speed-tips`(타자 속도), `what-is-lorem-ipsum`(로렘 입숨), `video-call-check`(화상 면접·회의 점검), `fair-random-draw`(공정한 추첨), `color-scheme-basics`(배색 기초), `make-meme`(밈·짤 만들기), `sql-formatting`(SQL 쿼리 정리), `markdown-table`(마크다운 표 만들기), `css-gradient`(CSS 그라데이션), `css-box-shadow`(box-shadow 그림자), `password-strength-check`(비밀번호 강도 점검), `study-timer`(순공시간·스톱워치 공부법), `http-error-codes`(404·500 에러 의미), `broken-text-encoding`(글자 깨짐·인코딩), `guitar-tuning`(기타 튜닝), `metronome-practice`(메트로놈 연습법), `piano-keys`(피아노 건반 기초), `what-is-uuid`(UUID란?), `json-vs-yaml`(JSON vs YAML), `read-qr-code`(사진 속 QR 읽기), `find-color-code`(색상 코드 따기), `korean-english-typo`(한/영 오타 원리), `korean-money-notation`(금액 한글 표기), `type-special-characters`(특수문자 입력법), `compress-pdf`(PDF 용량 줄이기), `photo-adjust-basics`(사진 보정 기초), `photos-to-pdf`(사진→PDF 제출), `photo-collage`(사진 콜라주), `clean-text-list`(목록 정리 워크플로), `make-beat`(비트 만들기 입문), `speech-script-length`(발표 대본 분량), `fancy-nickname`(꾸미기 글자 원리), `extract-from-pdf`(PDF에서 글자·이미지 꺼내기), `browser-instruments`(브라우저 악기 둘러보기), `crop-aspect-ratio`(사진 비율 자르기), `voice-recording`(음성 녹음 요령), `blur-personal-info`(개인정보 모자이크), `photo-rotation-fix`(사진 회전 문제), `image-formats`(JPG·PNG·WebP 선택), `organize-pdf-pages`(PDF 페이지 정리), `watermark-pdf`(PDF 워터마크), `bw-sepia-filter`(흑백·세피아 활용), `browser-notepad`(브라우저 메모장), `image-data-uri`(Base64 데이터 URI), `regex-patterns`(정규식 패턴 모음), `finger-drumming`(손가락 드럼 입문), `kalimba-basics`(칼림바 입문), `launchpad-loops`(런치패드 입문), `synth-basics`(신디사이저 기초), `what-is-theremin`(테레민이란?), `harp-glissando`(하프 글리산도), `gayageum-basics`(가야금 이야기), `xylophone-play`(실로폰 음악놀이), `handpan-relax`(핸드팬이란?), `write-readme`(README 잘 쓰기), `json-to-types-guide`(JSON에서 타입 만들기), `naming-conventions`(개발 표기법), `line-endings`(LF·CRLF 줄바꿈), `percent-vs-percentpoint`(%와 %p), `what-is-xml`(XML이란?), `manuscript-paper`(원고지 매수), `html-table-basics`(HTML 표 기초), `wifi-qr-code`(와이파이 QR), `scientific-calculator`(공학용 계산기), `find-and-replace`(찾기·바꾸기), `wallpaper-resolution`(배경화면 해상도), `css-units`(px·rem·em 차이), `colorblind-design`(색맹·색약과 디자인), `css-easing`(이징 곡선 입문), `css-border-radius`(둥근 모서리 디자인), `passport-english-name`(여권 영문 이름), `cooking-measurements`(요리 계량 환산), `aspect-ratio`(화면 비율 계산), `photo-print-size`(사진 인화 사이즈), `internet-speed-units`(Mbps vs MB/s), `a4-paper-size`(A4 픽셀·dpi), `csv-excel-encoding`(CSV 한글 깨짐), `apartment-area-types`(아파트 면적 용어), `audio-file-formats`(MP3·WAV·M4A), `photo-storage-size`(사진 용량 계산), `qr-not-scanning`(QR 인식 실패), `ladder-game-fairness`(사다리타기 확률), `insurance-age`(보험 나이·상령일), `what-is-passkey`(패스키란?), `double-discount`(중복할인의 함정), `week-number`(주차 계산법), `byte-vs-character`(글자 수 vs 바이트), `rounding-methods`(반올림·올림·버림), `food-expiration-dates`(유통기한 vs 소비기한), `volumetric-weight`(택배 부피무게), `installment-fees`(할부 수수료), `monitor-inches`(모니터 인치), `screenshot-basics`(스크린샷 찍기), `wifi-bands`(와이파이 2.4 vs 5GHz), `leap-year-month`(윤년 vs 윤달), `fahrenheit-celsius`(화씨 온도), `streaming-data-usage`(스트리밍 데이터), `solar-terms-24`(24절기), `raw-vs-jpg`(RAW vs JPG), `fullwidth-halfwidth`(전각·반각 문자), `usb-versions`(USB 속도), `korean-keyboard-layouts`(두벌식·세벌식), `messenger-photo-quality`(카톡 사진 화질), `emoji-not-showing`(이모지 두부 현상), `print-to-pdf`(PDF로 저장), `legal-ages`(법정 나이 기준), `take-home-pay`(연봉 실수령액 계산법), `loan-repayment-methods`(대출 상환 방식), `upside-down-text`(거꾸로 글자 원리), `url-structure`(URL 구조), `savings-interest`(적금·예금 이자 계산법), `compound-effect`(복리의 힘·72 법칙), `what-is-vat`(부가가치세란), `severance-pay-guide`(퇴직금 계산법), `stock-averaging-down`(물타기·평단가), `stock-tax-fees`(주식 수수료·세금), `dividend-investing`(배당 투자 기초), `stop-loss-take-profit`(손절·익절 원칙), `add-image-border`(사진 테두리·여백), `invert-image-colors`(이미지 색 반전), `check-image-info`(이미지 정보 보기), `ascii-art-from-image`(사진 ASCII 아트), `add-pdf-page-numbers`(PDF 페이지 번호), `pdf-to-image-guide`(PDF→이미지 변환), `word-frequency-analysis`(단어 빈도 분석), `sort-text-lines`(텍스트 줄 정렬), `instagram-line-break`(인스타 줄바꿈), `add-line-numbers`(줄 번호 매기기), `morse-code-guide`(모스부호), `hangul-chosung-guide`(초성 추출), `dutch-pay-guide`(더치페이 정산), `statistics-basics`(기초 통계), `gcd-lcm-guide`(최대공약수·최소공배수), `area-calculation`(도형 면적 공식), `quadratic-formula`(이차방정식 근의 공식), `electricity-bill-guide`(전기요금 계산법), `fuel-cost-guide`(유류비·연비), `roman-numerals-guide`(로마 숫자), `due-date-calculation`(출산 예정일), `ovulation-guide`(배란일·가임기), `business-days-guide`(영업일 계산), `military-discharge-guide`(전역일 계산), `sleep-cycle-guide`(수면 주기), `exercise-calories-guide`(운동 칼로리), `wage-calculation`(시급·주휴수당), `unemployment-benefit-guide`(실업급여), `dsr-dti-guide`(DSR·DTI), `jeonse-monthly-conversion`(전월세 전환), `car-tax-guide`(자동차세), `acquisition-tax-guide`(취득세), `gift-tax-guide`(증여세), `inheritance-tax-guide`(상속세), `comprehensive-income-tax-guide`(종합소득세), `capital-gains-tax-guide`(양도소득세), `todo-list-guide`(할 일 관리), `annual-leave-guide`(연차 계산), `work-hours-guide`(근무시간), `glassmorphism-guide`(글래스모피즘), `text-shadow-guide`(text-shadow), `clip-path-guide`(clip-path), `slug-guide`(URL 슬러그), `html-entities-guide`(HTML 엔티티), `luhn-algorithm-guide`(룬 알고리즘), `subnet-guide`(서브넷·CIDR), `chmod-guide`(chmod 권한), `json-to-dto-guide`(JSON→자바 DTO), `ascii-table-guide`(아스키 코드), `unicode-escape-guide`(유니코드 이스케이프), `mbti-guide`(MBTI), `egen-teto-guide`(에겐·테토), `animal-face-guide`(동물상), `tarot-guide`(타로), `dream-interpretation-guide`(꿈해몽), `name-compatibility-guide`(이름 궁합), `lunch-menu-guide`(점심 메뉴), `balance-game-guide`(밸런스 게임), `team-generator-guide`(팀 나누기), `dice-roller-guide`(주사위 확률), `spinner-wheel-guide`(돌림판), `guitar-chords-guide`(기타 코드).
- **새 글 추가 시**: ① `/guide/<슬러그>/index.html` 생성(위 패턴) → ② `guide/index.html` 허브에 카드 1개 추가(주제 섹션의 `.guide-grid[data-cat]` 안에) → ③ `node scripts/apply-index-policy.js` 실행(기본 색인 제외 — 색인시킬 글만 `scripts/indexed.json`에 추가, 섹션 4-2) → ④ 필요하면 홈 "활용 가이드" 카드 갱신 → ⑤ 이 목록 갱신 → ⑥ **`sidebar.js`의 `GUIDE_COUNT` 숫자 +1**(소개글·홈 통계의 가이드 수 단일 출처). (사이드바 "가이드" 링크는 단일 진입점이라 글마다 수정 불필요.)
- **카테고리 색조**: 허브의 각 주제 `.guide-grid`에는 `data-cat`(image/text/life/finance/work/color/dev/inst; 이미지·사진과 PDF·문서는 둘 다 image)이 있어 카드 eyebrow(`.gi-cat`)·호버 색이 카테고리 색으로 통일됨(guide.css). 새 섹션을 만들 일은 거의 없지만, 만들면 `data-cat`를 부여.

## 4-2. 색인 정책 — "적게, 깊게" (2026-10-03 도입)

> **배경**: 애드센스가 "가치가 별로 없는 콘텐츠"로 3회 거절. 447개 페이지가 3주 만에 같은 틀로 만들어져 대량 생성 콘텐츠로 보이는 것이 원인이라, **검색·심사에 내보이는 페이지를 강한 것만으로 줄이고 그 페이지를 깊게 만드는** 방향으로 전환했습니다.

- **단일 출처**: `scripts/indexed.json`의 `tools`(58)·`guides`(62). 여기 있는 페이지만 색인 대상입니다.
- **색인 제외 페이지**(도구 165·가이드 162): `<link rel="canonical">` 다음 줄에 `<meta name="robots" content="noindex,follow">` + sitemap 제외. **페이지는 삭제하지 않습니다** — 사이드바·전체 도구(/all/)·가이드 허브에서 그대로 쓸 수 있고, indexed.json에 슬러그를 넣고 스크립트를 돌리면 언제든 색인 대상으로 되돌릴 수 있습니다.
- **반영 방법**: `node scripts/apply-index-policy.js` — robots 메타 삽입/제거 + sitemap 재작성. sitemap `lastmod`는 페이지 JSON-LD `dateModified`(본문·계산식을 실제로 고친 날)를 따릅니다(2026-12-10 — 색인 도구 58개 전부 dateModified 보유). **월 1회 SEO 심화 점검**(그 달 첫 월요일)은 `.claude/skills/site-audit/SKILL.md` 6절 절차를 따릅니다. noindex 메타나 sitemap을 손으로 고치지 않습니다. `scripts/validate.js`가 정책과 실제 상태의 일치를 검사합니다.
- **새 도구·가이드를 추가하면 기본은 색인 제외**입니다(스크립트 실행 시 noindex가 붙음). 색인시키려면 본문이 고유하고 충분히 깊은지 확인한 뒤 indexed.json에 추가합니다.
- **색인 대상 도구에 올리면** `python scripts/make-covers.py <슬러그>`로 표지(`/<슬러그>/cover.png`)도 만든다(SoftwareApplication `image`·og/twitter 이미지 반영).
- **색인 대상으로 올리는 기준**: 실제로 동작하는 실용 도구이고, 본문에 계산 근거·실제 예시·주의점 같은 그 페이지만의 내용이 있을 것. 운세·테스트류, 저작권·정책 위험이 있는 도구(유튜브 썸네일 다운로드 등), 도구 설명을 되풀이하는 가이드는 올리지 않습니다.
- **본문 보강("숫자로 보는 예시") 진행 현황**: 색인 대상 도구 페이지의 `활용 팁` 앞에 `<div class="sec-label">숫자로 보는 예시 — …</div>` 섹션을 넣습니다. 표는 `theme.css`의 `.ex-wrap > table.ex-table`(글자 위주 표는 `.ex-left`, 줄바꿈 허용 칸은 `td.wrap`, 여러 줄 입력·출력 예시는 `<code class="ex-code">`). ★이 스타일은 tool-page.css가 아니라 theme.css에 있음 — tool-page.css를 참조하지 않는 구형 인라인 페이지에도 적용되어야 해서(2026-10-03 이동). **표의 숫자는 반드시 그 페이지 계산식으로 직접 계산한 값**만 쓰고(어림값·기억에 의존한 수치 금지), 법·제도 수치는 출처를 확인한 것만 씁니다. 하루에 몰아서 넣지 말고 몇 페이지씩 나눠 진행합니다(대량 생성 인상 방지). 페이지를 보강하면 sitemap의 해당 `lastmod`도 갱신합니다.
  - ★**공개 기록 규칙(2026-12-12)**: 색인 대상 도구의 계산·동작 오류를 고치면, 같은 커밋에서 `about.html` `#log`(검증하고 고친 기록) 목록 맨 위에 날짜(`<time datetime>`)·도구 링크·고친 내용 한 줄을 추가하고 about.html AboutPage `dateModified`·"최종 수정" 표시도 갱신한다. 이 문서·git 기록으로 확인되는 사실만 쓴다.
  - 완료(2026-10-03): `loan-calculator`, `savings-calculator`(적금 월복리 계산을 매달 초 납입 기준으로 수정 — 이전엔 단리보다 이자가 적게 나오는 오류), `compound-interest`
  - 완료(2026-10-03, 2차): `vat-calculator`, `pyeong-converter`, `jeonse-conversion`, `dsr-calculator`
  - 완료(2026-10-03, 3차): `age-calculator`(총 일수를 내림→반올림으로 수정 — 1954~1961년 출생은 당시 표준시 차이로 하루 적게 나오던 오류), `bmi-calculator`(구간 판정을 화면에 보이는 소수 첫째 자리 값 기준으로 통일 — 23.0인데 '정상'으로 뜨던 불일치), `unit-converter`(1e-6 미만 값이 0으로 표시되던 것을 유효숫자 표기로 수정), `severance-pay`(퇴사일이 29~31일일 때 3개월 전 날짜가 다음 달로 넘어가 일수가 줄던 오류 — 말일로 보정)
  - 완료(2026-10-03, 4차): `dday-calculator`(기본 "오늘"이 UTC 기준이라 오전 9시 전에는 어제로 잡히던 오류·결과 날짜 표시를 시간대와 무관하게 수정), `wage-calculator`, `unemployment-benefit`, `brokerage-fee`, `annual-leave`, `calculator`(-2^2가 4로 나오던 것을 -4로 — 단항 마이너스 우선순위 수정, DEG tan(90) 정의되지 않음 처리, 1e15 이상 큰 수가 Infinity로 표시되던 오류 수정)
  - 완료(2026-10-03, 5차): `timestamp`, `cron-parser`, `hash-generator`, `encoder-decoder`(Base64 디코딩이 URL-safe 형식·줄바꿈 섞인 입력도 받도록 수정), `jwt-decoder`("Bearer " 접두어 자동 제거), `regex-tester`, `json-yaml`, `csv-json`(JSON→CSV에서 첫 객체에 없는 키가 누락되던 오류·객체 하나만 넣으면 빈 결과가 나오던 오류·중첩 값이 [object Object]로 나오던 것 수정, CSV 다운로드에 UTF-8 BOM 추가)
  - 완료(2026-10-03, 6차): `word-counter`, `clean-text`(특수 공백 옵션이 폭 없는 문자를 공백으로 바꾸던 것을 삭제로 수정), `password-generator`, `json-formatter`, `text-diff`, `qr-code`(★라이브러리 교체: qrcodejs 1.0.0은 한글 뒤에 영문·숫자가 오면 내용이 깨지거나 생성 실패 + 한글 내용 앞에 BOM이 붙던 결함 → qrcode-generator 1.4.4로 교체, 캔버스에 직접 그려 흰 여백 4칸 포함 PNG 저장, 사용법 문구를 실제 동작에 맞게 수정), `qr-reader`
  - 완료(2026-10-03, 7차): `color-picker`(RGB·HSL·HEX 칸에 직접 타이핑하면 입력 도중 칸이 덮어써져 값을 끝까지 칠 수 없던 오류 수정), `color-palette`, `gradient-generator`("+ 색 추가"로 넣은 정지점이 100% 뒤에 붙어 화면에 반영되지 않던 오류 — CSS 출력 시 위치순 정렬), `contrast-checker`, `pomodoro`, `signature-maker`, `piano`, `metronome`, `tuner`(센트 계산 내림→반올림)
  - 완료(2026-10-03, 8차 — 이미지·PDF 15종, 실제 파일을 헤드리스 크롬에서 도구에 넣어 측정): `image-converter`·`image-compressor`(★본문·FAQ가 안내하던 "여러 장 한 번에"가 실제로는 첫 파일만 처리되던 것 수정, 압축기는 투명 PNG가 검은 배경으로 저장되던 것을 흰 배경으로), `image-resizer`, `image-crop`, `bg-remover`, `id-photo`(반명함판 설명이 프리셋 3×4cm와 달랐던 문구 수정), `remove-exif`(수정 날짜만 든 파일도 날짜 배지 표시), `heic-to-jpg`, `image-ocr`, `gif-maker`(프레임이 선택 순서가 아니라 로딩 완료 순서로 들어가던 오류 수정), `pdf-merge`, `pdf-split`, `pdf-compressor`, `image-to-pdf`, `pdf-to-image`
  - 완료(2026-10-03, 9차): `lunar-solar-converter`(★라이브러리 교체: lunar-javascript는 중국 음력 기준이라 1900~2050년 중 1,978일(3.6%)이 한국 음력과 달랐음 — 예: 2027년 설날을 2월 6일로 계산. korean-lunar-calendar 0.3.6으로 교체, 지원 범위 1900~2050년으로 조정)
  - FAQ 문구 오류 3건 수정(2026-10-03, 본문·JSON-LD 동시): `unit-converter`(84㎡ ≈ 25.7평 → 25.4평), `age-calculator`(2월 29일생은 평년 3월 1일에 한 살 오름), `password-generator`(95^16 → 실제 문자 풀 70종 기준 70^16 ≈ 3.3×10^29)
  - 완료(2026-10-03, 10차): `salary-calculator` — 소득세를 근사식에서 **근로소득 간이세액표(소득세법 시행령 별표 2, 2026.2.27. 개정)** 로 교체. 별표 2 주석 1의 산출 방식을 구현해 표의 646개 구간 × 가족 1~11명(7,106칸)과 전부 일치함을 대조(10원 차이 7칸은 표 값으로 보정), 1,000만 원 초과 구간 계산식·가족 11명 초과·8~20세 자녀 공제(1명 20,830원·2명 45,830원·추가 1명당 33,330원) 반영. 4대보험 10원 절사의 부동소수 오차(27,000원이 26,990원으로 나오던 것)도 수정. ★간이세액표가 개정되면(보통 2~3월) 이 페이지의 `ganyi*` 함수와 자녀 공제액을 원문과 다시 대조할 것 — 본표는 2024년판과 동일, 2026년 개정은 자녀 공제액만 변경.
  - **연도별 요율 도구 2027 대응(2026-11-23)**: `salary-calculator`·`four-insurances`(2026/2027 연도 선택 버튼, 기본값은 올해 — 2027-01-01부터 2027), `health-insurance`(연도 선택 → 7.19%·장기요양 13.14/13.90% 자동 입력, 기본값이 2025년 7.09·12.95로 낡아 있던 것 수정), `unemployment-benefit`(2027 하한 68,480원, 상한은 현행 68,100원 유지 — 하한 우선 계산), `wage-calculator`(2027 최저임금 10,700원), `national-pension`(2026 A값 3,193,511·상한 659만/하한 41만·부양가족연금 306,630/204,360·2026년 이후 가입분 상수 1.29(43%)로 갱신). 2027 확정치: 국민연금 근로자 5.0%, 건강보험 7.19% 동결, 장기요양 건보료의 13.90%, 최저임금 10,700원. ★미확정이라 미반영: 고용보험 2.0% 인상·구직급여 상한 하한×103%·주6일 지급(2026.9.1. 정부안, 입법 전), 2027.7 국민연금 상·하한 재고시, 2027년 A값(1월 고시), 간이세액표 개정(통상 2~3월), 전기요금, 2026 세제개편안(국회 심의 중). 위 항목이 확정되면 해당 도구를 다시 갱신할 것.
  - **색인 대상 도구 58개 전부 보강 완료(2026-10-03).**
  - **색인 대상 가이드 62편 전부 보강 완료(2026-10-03).** 가이드는 형식이 도구와 다릅니다 — FAQ(`<div class="sec-label">자주 묻는 질문</div>`) 바로 앞에 `<h2 id="numbers">소제목</h2>` + 도입 문단 + 일반 `<table>`(guide.css가 스타일) + 해설 문단을 넣고, `.toc` 목록 끝에 `#numbers` 항목을 추가하며, Article JSON-LD의 `dateModified`와 sitemap `lastmod`를 갱신합니다(`csv-excel-encoding`만 기존에 `id="numbers"` 절이 있어 `id="measured"` 사용). 숫자는 짝이 되는 도구 페이지의 계산식·실제 동작으로 구한 값만 씁니다. 가이드 본문에서 `<pre>`·`<blockquote>`는 스타일이 없으므로 쓰지 말고 `code.ex-code`·`.callout`을 씁니다.
  - 이후 과제는 색인·트래픽 추이 확인.
  - 2026-12-11(홈 재구성): 홈 카드를 223개 → **색인 대상 도구 58개**로 줄이고(색인 도구가 없는 재미·운세는 홈 섹션 없음) 나머지는 새 **전체 도구 페이지 `/all/`**(noindex·AdSense 없음)로 이동. 이유: 애드센스 3회 "가치 없는 콘텐츠" 거절 — 홈이 noindex 도구 165개(운세·테스트 22개 포함)를 나열해 툴팜 인상. 사이드바 카테고리 링크는 `/all/#cat-<key>`로. `youtube-thumbnail`은 `hidden: true`로 목록에서 내림(페이지 유지). 표시되는 도구 수는 hidden 제외(222). 삭제한 페이지 없음.
  - 2026-11-24(추가 보강): 가이드 `what-is-vat`(사업자 납부세액 = 매출세액 − 매입세액 절·단계별 표·불공제·신고 시기 + FAQ 4번째 문항, 본문·JSON-LD 동시), `compound-effect`(일찍 시작 vs 늦게 시작 적립 비교표 — compound-interest 계산식으로 산출)
  - 2026-11-25(계산 검증): `loan-calculator`(3억·4%·30년 세 방식·금리·기간 표 전부, 0%·1원·50억·50년 경계값 — 본문 숫자와 일치, 원금균등 총이자 공식=월별 합산 확인), `jeonse-conversion`(본문 예시 ①~④ 일치 확인 + 월세→전세에서 전환율 0일 때 결과는 보증금만인데 설명 줄에 월세×12가 '월세 환산'으로 뜨던 불일치 수정, 남길 보증금이 더 클 때 안내 문구, 금액 칸 중간 수정 시 커서가 끝으로 튀던 것 수정)
  - 2026-12-03(추가 보강): 가이드 `savings-interest`에 `#rate-table` 절 — 적금 금리 3~10%별 세전·세후 이자·같은 이자를 주는 예금 금리 표, 단리 적금 공식 n(n+1)/2·평균 예치 (n+1)/2개월 기간별 표(savings-calculator 계산식으로 산출) + FAQ 4번째 문항(본문·JSON-LD 동시)
  - 2026-12-04(추가 보강): 가이드 `loan-repayment-methods`에 `#prepay` 절 — 1억·5%·10년 원리금균등에서 1,000만 원 중도상환 시점(12·36·60·96회차)별 기간 유지 vs 월 상환액 유지 이자 절감 표(loan-calculator 계산식으로 산출) + 중도상환수수료 비교 안내 + FAQ 4번째 문항(본문·JSON-LD 동시)
  - 2026-12-02(계산 검증): `wage-calculator`(본문 예시 표 2개 16칸·14h vs 15h 차액·209시간 고시액 비교 전부 계산식과 일치, 14.9시간·0시간·10시간×4일·큰 수 경계값 확인 + 시급·최저임금 칸 중간 수정 시 커서가 끝으로 튀던 것 수정, 주 7일·하루 24시간 초과 입력 시 경고)
  - 2026-11-26(추가 보강): 가이드 `severance-pay-guide`에 `#edge` 절 — 재직 364일 vs 365일, 연차수당·상여 포함 시 금액 표(severance-pay 계산식으로 산출) + 퇴사일=마지막 근무 다음 날, 퇴직 시 정산 연차수당은 평균임금 제외 안내
  - 2026-12-10(전체 검수): 문맥형 사이드바 전환(섹션 5), 색인 도구 58·가이드 62 본문의 noindex행 링크를 색인 페이지로 교체·보강(색인 페이지 링크 3개 미만 41곳 → 0, 대체할 색인 페이지가 없는 링크는 유지), 색인 도구 56개에 `dateModified` 추가(본문·계산식을 실제로 고친 커밋 날짜 — 이제 색인 도구 전부 보유), 가이드 `take-home-pay` 콜아웃 `<div>`가 `</p>`로 닫혀 본문 전체를 감싸던 오류 수정, `pomodoro` 단계 라벨 글자 대비 미달 수정(다크 포함). ★색인 페이지에 관련 카드를 넣을 때는 색인 대상 페이지를 우선할 것.
  - 2026-12-11(계산 근거·추정치 안내): 색인 금융·직장 도구 11개(`salary-calculator`·`wage-calculator`·`unemployment-benefit`·`severance-pay`·`loan-calculator`·`savings-calculator`·`dsr-calculator`·`jeonse-conversion`·`compound-interest`·`vat-calculator`·`annual-leave`)의 `.lede` 바로 아래에 `<p class="hint lede-note">` 한 줄 — 계산 근거와 "추정치·실제와 다를 수 있음"을 화면에 상시 표시(계산 후에만 뜨던 note·JS 주석에만 있던 근거를 위로). ★근거 문구는 그 페이지 본문·코드 주석·이 문서에 이미 적힌 사실(법령명·개정일·요율)만 씀 — 새 수치·법령명 금지. `brokerage-fee`는 상자 안 상시 주석(2021년 개편 요율·참고용)이 이미 있어 제외. `.lede-note`는 theme.css에서 lede 아래 간격 조정 + 작업대 임베드 모드에서 숨김. dateModified 2026-12-11.
  - 2026-12-07~10(SEO 지시, 사장님 승인 12/5): site-audit 월 1회 SEO 심화 점검 절 추가 + apply-index-policy.js가 sitemap `lastmod`를 JSON-LD `dateModified`에 맞춤(f136c22), 색인 도구 9개 관련 카드에 색인 페이지 링크 보강(30417dc·84dcb7e·91f326a). 이미지 도구 8개 미리보기 `<img>` width/height(지시 B3)는 **적용하지 않기로 판정(2026-12-11)** — 모두 페이지 로드 때 src가 없고 숨겨진 상태라 레이아웃 이동(CLS)이 생기지 않으며, 사용자가 올린 사진의 비율을 미리 알 수 없어 고정 크기를 넣으면 이득 없이 위험만 생김. 남은 일: 지시 B6(salary·loan·severance·unemployment·wage에 공식 출처 링크·기준일).
  - 2026-11-20: 대표 이미지(표지) — 가이드 224편 + 색인 대상 도구 58개에 `cover.png`(1200×630) 생성, Article·SoftwareApplication JSON-LD `image`와 og/twitter 이미지 반영(39910f8, 4b94f5f). 같은 날 JSON-LD `name`을 h1과 일치(4곳, 2eed82f), 모바일 가로 넘침 7곳 수정(07d2cf9).

## 5. 모든 도구 페이지가 공유하는 공통 구조

각 `/<슬러그>/index.html`은 동일한 골격을 따릅니다(예: `word-counter/`, `clean-text/`, `qr-code/`).

### `<head>`
- `<meta charset>`, `<meta viewport>` — 모바일 반응형
- 고유 `<title>` 과 `<meta name="description">` (도구별로 다르게, SEO용)
- **Google AdSense 스크립트** (`adsbygoogle.js?client=ca-pub-6448118773813567`) — 제거 금지
- 폰트: Google Fonts(`Bricolage Grotesque`, `JetBrains Mono`) + Pretendard CDN — **가변 다이내믹 서브셋** `https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.css`(SRI `sha384-2nNKoOPa…`). 글꼴 이름은 `Pretendard Variable`이라 font-family는 `'Pretendard Variable','Pretendard',…` 순서로 씀(tool-page.css `--kr` 등)
- 그 도구에 필요한 외부 라이브러리만 추가 (예: `qr-code`는 qrcode-generator, PDF 도구는 pdf-lib 등). 불필요한 라이브러리는 넣지 않음
- **스타일**: 두 가지 패턴이 공존합니다 —
  - (최신) 외부 `<link rel="stylesheet" href="/tool-page.css">` 참조 (예: `clean-text`, `word-counter`)
  - (기존) 동일한 CSS를 페이지 내 `<style>`로 인라인 (예: `qr-code`)
  - **새 도구는 `/tool-page.css`를 참조하는 최신 패턴을 권장**합니다(중복 제거).
- `<link rel="stylesheet" href="/theme.css">` — 다크모드 스타일

### 상단바 / 사이드바 / 푸터
- **상단바(.topbar)**: 브랜드 로고(`.brand`, `href="/"`), 다크모드 토글 버튼(`#darkModeToggle`), 모바일 메뉴 버튼
- **좌측 사이드바(.side)**: 카테고리(`이미지·PDF / 텍스트·생성 / 생활·편의 / 금융 / 직장인·생산성 / 색상·디자인 / 개발자 도구 / 재미·운세 / 악기`)를 **문맥형**으로 표시(2026-12-10 전환 — 이전엔 전 페이지가 도구 223개를 모두 나열해 페이지 링크의 95%가 사이드바였고 그중 165개가 noindex행이었음). 도구 페이지(`/<슬러그>/`)에서는 ① 즐겨찾기 ② "가이드 · 사용법" ③ **현재 도구가 속한 카테고리만 펼친 도구 목록**(현재 도구 active, 복원된 스크롤에 가려지면 보이는 위치로 이동) ④ "다른 카테고리" 그룹 — 나머지 카테고리당 링크 한 줄(`a.navlink.catlink[data-cat]`, 색 사각형 + 도구 수)로 전체 도구 페이지의 `/all/#cat-<key>`로 이동. 도구가 아닌 페이지(홈·가이드·소개 등)에서는 "카테고리" 9개 링크만. 전체 도구 페이지(`all/index.html`)의 9개 카테고리 제목에는 `CATEGORIES`의 `key`와 같은 `id="cat-<key>"`가 있어야 함(**새 카테고리 추가 시 함께 추가**). 스타일은 `theme.css`의 `.side .catlink`. 전체 목록은 `/all/` 카드·검색·작업대 피커(`window.DGB_TOOLS`)로 접근. `CATEGORIES` 항목에 `hidden: true`를 주면 페이지는 남기고 사이드바·`/all/`·작업대·도구 수에서 뺌(`window.DGB_TOOLS.categories`는 hidden 제외본). **★ 사이드바는 더 이상 각 페이지에 하드코딩하지 않습니다.** 모든 페이지는 빈 컨테이너 `<aside class="side" id="sidebar">`(JS 비활성 대비 `<noscript>` "모든 도구" 폴백 포함)만 두고, 공통 스크립트 **`/sidebar.js`** 가 자신의 도구 목록 데이터 배열로부터 사이드바 HTML을 생성해 채웁니다. **전체 도구 목록의 단일 출처(source of truth)는 `sidebar.js`의 `CATEGORIES` 배열**입니다. **현재 페이지의 active 처리**는 `sidebar.js`가 경로(슬러그)로 자동 판별하므로 페이지마다 따로 표시하지 않습니다(`/sidebar.js`와 `<script src="/sidebar.js">`는 각 페이지에 포함).
- 본문 상단 `← 모든 도구` 링크(`.crumb`)는 `/` 로 연결
- **푸터**: `/guide/`(가이드) · `/about.html`(소개) · `/about.html#faq`(자주 묻는 질문) · `/about.html#contact`(문의) · `/privacy.html`(개인정보처리방침) · `/terms.html`(이용약관)

### 본문 콘텐츠
- 기능 UI(`.box` 등) 아래에 한국어 콘텐츠 섹션(`.content`):
  - **사용법** (`.steps-list`, 순서 단계)
  - **활용 팁** (`.tips-list`)
  - **자주 묻는 질문 / FAQ** (`.faq-list` > `.qa`)
- `<script src="/theme.js"></script>` 로 다크모드 토글 로직 로드

## 5-1. 작업대(워크벤치) — 도구 1~5칸 동시 사용

> **목적**: 사용자가 도구 하나만 쓰는 게 아니라 **여러 개를 동시에** 쓰고 싶을 때(예: 글자수 세기 + 컬러 피커). 홈 화면 위에 **떠 있는 창**을 띄워 도구를 나란히 놓는다. **새 페이지로 이동하지 않는다.**

- **진입점**: 홈(`index.html`) 상단바의 `#workbenchToggle`(`.wb-btn`, "작업대") 버튼 — **홈에서만 노출**. 누르면 `workbench.js`가 `.wb-overlay`(z-index 200)를 띄운다(Esc·"닫기"·스크림 클릭으로 종료). 오버레이는 `role="dialog" aria-modal="true"`라 열 때 직전 포커스를 기억하고 "닫기" 버튼(`.wb-close`)으로 포커스를 옮기며, 닫을 때 그 요소(없으면 `#workbenchToggle`)로 되돌린다.
- **떠 있는 창 구조**: `.wb-overlay`는 **딤+블러 스크림**(뒤 홈이 비침), 그 안의 `.wb-window`가 **둥근 모서리·그림자를 가진 플로팅 창**(종이 노이즈 텍스처 + 상단 액센트 글로우). 창은 `.wb-bar`(상단바) + `.wb-row`(분할 영역)로 구성.
- **분할 수(1~5) 선택**: 상단바의 `.wb-layout` 세그먼트(1·2·3·4·5)로 칸 수를 직접 지정한다(`setPaneCount`). 늘리면 빈 칸 추가, 줄이면 끝 칸부터 제거(기존 칸 유지). `MAX_PANES=5`. 칸 사이 `.wb-divider`는 드래그로 너비 조절(모바일은 세로 적층·드래그 비활성).
- **칸 구조**: 각 칸(`.wb-pane`)은 상단에 **검색 피커 버튼**(`.wb-picker` — 아이콘 칩 + 도구명) + **이동 그립**(`.wb-grip`) + 새 탭 링크 + 칸 닫기, 아래에 도구를 띄우는 `<iframe>`.
- **검색 가능한 도구 피커**: 피커 버튼을 누르면 `body`에 붙는 싱글턴 팝오버 `.wb-pop`(검색 입력 + 카테고리별 도구 목록)이 버튼 아래에 뜬다. 입력하면 이름·슬러그로 즉시 필터(`filterPop`), 클릭/Enter로 선택. 도구가 많아져도 스크롤 대신 검색으로 빠르게 고른다.
- **도구 끌어 옮기기(드래그&드롭) — 입력 상태 보존**: 칸 헤더의 `.wb-grip`을 잡아 끌면, 커서 위로 살짝 떠오른 고스트(`.wb-drag-ghost`)가 따라오고 출발 칸은 흐려진다(`.wb-drag-source`). 마우스가 올라간 대상 칸에 **"여기에 놓기"** 힌트(`.wb-drop-hint` + `.wb-drop-target` 점선)가 뜨고, 놓으면 두 칸의 **시각 위치를 맞바꾼다**(대상이 비었으면 이동). 드래그 중 `body.wb-tool-dragging`이 iframe 포인터를 꺼 대상 칸 감지를 가능하게 한다.
- **★ 레이아웃 모델(입력 보존의 핵심)**: 칸의 배치는 **DOM 순서가 아니라 flex `order`** 로만 바꾼다. `vorder`(칸의 시각 좌→우 순서 배열)가 source of truth이고, `relayout()`이 각 칸에 `order`를, 칸 사이 분할 손잡이(`.wb-divider`, `(칸-1)`개 재사용 풀)에 그 사이 `order`를 부여한다. 도구를 옮길 때(`movePane`)는 `vorder`의 두 항목만 swap하고 `order`만 다시 매긴다 → **iframe을 DOM에서 이동(reparent)하지 않으므로 새로고침되지 않아 양쪽 도구의 입력 상태가 모두 보존**된다(브라우저는 iframe을 reparent하면 무조건 reload함). 위치 이동은 FLIP 트랜지션으로 부드럽게. 분할 손잡이 너비조절도 DOM 형제가 아니라 `vorder` 기준 양옆 칸을 조절한다.
- **빈 칸 런처**: 도구 미선택 칸(`.wb-empty`)은 "자주 쓰는 도구" 칩(`.wb-chip`)을 보여줘 바로 시작하게 한다. 칩 목록은 `workbench.js`의 `SUGGESTED`(슬러그 배열) 큐레이션, 이름·아이콘은 `DGB_TOOLS`에서 조회.
- **같은 도구 중복 방지(`trySelect`/`paneWithSlug`)**: 같은 도구를 두 칸에 띄우면 두 iframe이 **같은 origin의 localStorage(같은 키)를 공유**해 서로의 작업 데이터를 덮어쓴다(메모장·악기 설정 등). origin이 같아 인스턴스별 저장소 격리가 불가능하므로 **"한 도구는 한 칸"**으로 막는다: 이미 다른 칸에 열린 도구는 피커에서 `.taken`("열림" 배지)으로 비활성 표시하고, 칩·피커·Enter로 고르려 하면 로드하지 않고 안내 토스트(`.wb-toast`) + 기존 칸 강조(`.wb-flash`)만 한다. 드래그 맞바꿈은 애초에 중복을 만들지 않는다. 저장값 복원 시에도 중복 슬러그는 한 칸만 살린다.
- **임베드 모드(핵심)**: iframe은 도구를 **`/<슬러그>/?embed=1`** 로 로드한다. 그러면 `theme.js`가 `<html>`에 `.embed` 클래스를 붙이고, `theme.css`의 `html.embed` 규칙이 **상단바·사이드바·푸터·`.crumb`·`.lede`·`.content`·`h1`·광고를 숨겨** 순수 도구 UI(`.box`)만 남긴다 → "설명 없이 순수 도구만". **별도 페이지 작업이 필요 없다.**
- **프레임버스터 주의**: `theme.js`의 클릭재킹 방어는 **같은 출처(우리 작업대 iframe)면 탈출하지 않도록** 되어 있다(외부 사이트 프레임만 탈출). 이 동작을 깨면 작업대 iframe이 통째로 튕겨 나가므로 수정 시 주의.
- **도구 목록 단일 출처**: 피커는 `sidebar.js`가 노출하는 `window.DGB_TOOLS`(= `CATEGORIES`)를 그대로 쓴다 → **새 도구를 추가하면 작업대 피커에도 자동 반영**된다. 단, 그 도구 페이지가 표준 구조(`.box` 기능 UI + `.lede`/`.content` 설명, `theme.js` 로드)를 따라야 임베드 모드가 크롬을 깔끔히 걷어낸다.
- **다듬기(frontend-design 적용)**: 등장은 스크림 페이드 + 창 팝인 + 칸 스태거 상승으로 오케스트레이션, "밤의 종이" 무드·`#df4324` 액센트 안에서 라이트/다크 동일 동작. (`prefers-reduced-motion`은 홈 인라인 규칙이 전역 처리)
- **로드 위치**: `index.html`만 `<link rel="stylesheet" href="/workbench.css">`(head) + `<script src="/workbench.js">`(sidebar.js 다음, theme.js 앞)를 포함한다. 다른 페이지는 포함하지 않는다.
- **애널리틱스**: 작업대 iframe(`?embed=1`)으로 열린 도구는 GA4 페이지뷰로 집계하지 않고 `analytics.js`가 `workbench_tool_open`(tool_slug) 이벤트로만 기록한다 → 실제 방문 통계는 부풀지 않고, 작업대 사용량은 따로 추적된다.

## 6. 새 도구 추가 시 체크리스트

새 도구 `<슬러그>`를 추가할 때 아래를 **모두** 수행합니다:

1. **`/<슬러그>/index.html` 생성** — 기존 도구 페이지와 동일한 패턴(head · 상단바 · 푸터 · 디자인). `/tool-page.css` 참조 패턴 권장. **사이드바는 직접 작성하지 말고** 빈 컨테이너 `<aside class="side" id="sidebar"><noscript><a class="navlink" href="/"><span class="ic">←</span> 모든 도구</a></noscript></aside>` 만 두고, 본문 끝(`theme.js` 앞)에 `<script src="/sidebar.js"></script>`를 추가합니다. `theme.js` 다음 줄에는 `<script src="/analytics.js" defer></script>`도 추가합니다(전 페이지 공통).
   - **★ 표준 문서 구조(SEO)**: 파일 맨 첫 줄 `<!DOCTYPE html>`, 그다음 `<html lang="ko">`로 시작해 맨 끝을 `</html>`로 닫습니다. `<head>`에 `<link rel="canonical" href="https://dogubox.shop/<슬러그>/">`를 넣고, 페이지 **대표 제목은 `<h1>` 한 개**만 둡니다(콘텐츠 섹션 라벨은 `<div class="sec-label">` 유지 — h1/h2로 만들지 않음). h1 스타일은 `tool-page.css`의 `h1,h2{…}` 규칙이 담당합니다. (명시적 `<head>`·`<body>` 태그는 필수가 아닙니다 — meta·title·link를 `<html>` 바로 아래에 두면 브라우저가 자동으로 `<head>`/`<body>`를 보정하므로 기능·SEO 영향이 없습니다. 기존 페이지의 태그 생략 패턴도 정상으로 간주하며 별도 수정 대상이 아닙니다.)
2. **외부 라이브러리** — 그 도구에 꼭 필요한 라이브러리만 `<head>`에 추가.
3. **★ 사이드바 = `sidebar.js` 데이터에 한 줄 추가** — `sidebar.js`의 `CATEGORIES`에서 알맞은 카테고리의 `tools` 배열에 `{ slug, name, icon }` 한 줄만 추가하면 **전 페이지 사이드바와 active 처리가 자동 반영**됩니다. (더 이상 개별 페이지 사이드바를 수정하지 않습니다.) **아이콘은 Lucide 인라인 SVG로 통일**되어 있습니다 — `icon` 값은 `sidebar.js`의 `ICONS` 매핑에 있는 Lucide 아이콘 이름(예: `"crop"`)을 쓰고, 새 아이콘이 필요하면 `ICONS`에 해당 Lucide SVG의 inner path를 추가합니다(`stroke="currentColor"`라 다크모드 자동 대응, 외부 CDN·SRI 불필요).
4. **카드 추가** — `all/index.html`(전체 도구)의 해당 카테고리 카드 그리드(`.grid`)에 새 카드 추가. 홈 `index.html`에는 그 도구가 `scripts/indexed.json` tools에 있을 때만 같은 카테고리 그리드에 카드를 넣습니다(색인 도구 ⇔ 홈 카드 — validate.js가 검사). 아이콘은 이모지 대신 `<div class="ic" data-icon="<Lucide이름>">`로 두면 `sidebar.js`가 같은 `ICONS` 매핑으로 채웁니다(사이드바와 허브가 단일 아이콘 세트 공유).
5. **색인 정책 반영** — `node scripts/apply-index-policy.js` 실행. 새 도구는 기본 색인 제외(noindex)이며, 색인시킬 도구만 `scripts/indexed.json`에 추가한 뒤 실행합니다(sitemap은 스크립트가 재작성 — 섹션 4-2).
6. **콘텐츠 섹션** — 사용법(3~5단계) / 활용 팁(2~3개, 도구별 고유) / FAQ(3개). 한국어, 도구별 고유 내용, 합계 약 250~400단어. 고유 `<title>`·`<meta description>`.
7. **★ JSON-LD 구조화 데이터(SEO)** — `<head>`에 `<script type="application/ld+json">` 블록으로 **SoftwareApplication + FAQPage + BreadcrumbList**(홈 > 도구명) 3개를 추가합니다(화면 표시 없음, 검색 리치 스니펫용). 모든 값은 그 페이지의 **실제 내용과 일치**해야 합니다 — `name`=h1 도구명, `description`=meta description, `url`=canonical, `applicationCategory`=카테고리에 맞는 값(이미지·PDF→`MultimediaApplication`, 텍스트/생활·편의→`UtilityApplication`, 색상·디자인→`DesignApplication`, 금융→`FinanceApplication`, 직장인·생산성→`BusinessApplication`, 개발자→`DeveloperApplication`), `operatingSystem`="Web", `inLanguage`="ko", `offers`(price 0, KRW), `provider`(도구상자, https://dogubox.shop/). **FAQPage의 질문·답변은 페이지 본문 FAQ와 글자 단위로 동일**해야 합니다(페이지에 없는 FAQ를 넣으면 구글 정책 위반 — 단 본문 질문 앞의 `Q. ` 같은 시각적 라벨 접두사는 제외하고 질문 텍스트 자체만 일치하면 됨). 허브(`index.html`)는 `WebSite`(검색이 클라이언트 필터라 `SearchAction`은 넣지 않음)만 둡니다. 구글 Rich Results Test로 검증. ※ **구글은 2026-05-07부터 FAQ 리치 결과(검색 결과의 펼침 질문)를 표시하지 않음** — FAQPage는 여전히 유효한 Schema.org 타입이고 구글이 내용 이해에 쓰므로 유지하되, 리치 결과 노출 효과는 없음. 본문과의 일치 규칙은 그대로 지킴(마크업은 보이는 내용과 일치해야 한다는 정책). Rich Results Test가 FAQ를 감지하지 못해도 오류가 아님.
8. **다크모드/모바일 반응형 확인** — `theme.css`/`theme.js` 연동, 좁은 화면에서 사이드바 토글 동작 확인.
9. **★ 문서 갱신** — 이 CLAUDE.md의 도구 목록(4번 섹션)에 새 도구를 추가하고, `README.md`의 도구 목록도 갱신.
10. **커밋·푸시** — 작업 완료 후 「자동 커밋·푸시 규칙」에 따라 Claude Code가 직접 `add`→`commit`→`push`(`main`). push 직전 보호 파일/AdSense 스크립트 자가 점검, 이상 시 중단·보고.

> 검증 팁: `node scripts/validate.js` — `sidebar.js` 슬러그 수 == 실제 도구 폴더 수, hidden 아닌 슬러그 == `/all/` 카드, 홈 카드 == `indexed.json` tools == `sitemap.xml`의 도구 URL 이 모두 일치하는지 확인합니다. (사이드바는 `sidebar.js` 한 곳에서 그리므로 페이지별 누락은 발생하지 않지만, 데이터·카드·sitemap 간 불일치는 확인 대상입니다.)

## 7. 이 문서(CLAUDE.md)를 최신으로 유지하는 규칙

**이 문서는 항상 실제 코드 상태와 일치해야 합니다.** 다음을 반드시 지킵니다:

- 도구를 **추가/삭제/이름변경**할 때마다 **`sidebar.js`의 `CATEGORIES` 배열**(실제 사이드바를 그리는 단일 출처), 이 문서의 도구 목록(4번 섹션), `README.md`의 도구 목록을 **모두 함께** 갱신합니다(총 개수와 카테고리 분류 포함).
- 새 **규칙·구조 변경·새 공통 파일**이 생기면 관련 섹션(핵심 규칙, 파일 구조, 공통 구조 등)도 함께 갱신합니다.
- 즉, **어떤 작업으로 이 문서의 내용과 실제 코드가 달라지게 되면, 같은 작업 안에서 이 문서도 수정**해 항상 실제 상태와 일치시킵니다. 문서 갱신은 별도 작업이 아니라 해당 작업의 일부입니다.

## 8. 톤 / 언어

- 사이트 UI·콘텐츠는 **한국어**. 친절하고 간결하게.
- 도구 설명·FAQ는 실제 사용 맥락(자기소개서 글자 수, 엑셀 붙여넣기 정리, 인쇄용 QR 등)을 담아 구체적으로.

## 9. 운영 현황 (2026-12-11 기준 — 상태 바뀌면 이 표를 갱신할 것)

| 채널 | 상태 | 다음 액션 |
|---|---|---|
| **애드센스** | **2차 거절(2026-07-01) — "가치가 별로 없는 콘텐츠(thin content)"**. 진단: 콘텐츠 양·질은 충분(도구 900~1900단어·가이드 800~1000단어)하나 ①449개 판박이 템플릿=쿠키커터/툴팜 인상 ②홈·허브가 탐색용 화면 ③운영자 정체성(E-E-A-T) 부재 ④색인/트래픽 미축적이 원인으로 추정. **대응 완료**: about.html '만든 사람' 섹션+Organization JSON-LD(ba1dcfc), 홈 인트로 운영주체 문단(ba1dcfc), 가이드 224편 저자 Person('도구상자 지기')+바이라인 E-E-A-T(7776c4e). 이후 3번째 거절 → 2026-10-03 색인 정책 전환(섹션 4-2). 2026-11-20: 가이드 224편·색인 대상 도구 58개 대표 이미지(cover.png) + JSON-LD `image` 반영(39910f8, 4b94f5f), JSON-LD 도구명 h1 일치 4곳·무시되던 CSP meta 제거(2eed82f), 모바일 가로 넘침 7곳 수정(07d2cf9). 2026-11-23~12-04: 2027 요율 대응 6개 도구(7f3944b), 가이드 보강 5편(what-is-vat·compound-effect·severance-pay-guide·savings-interest·loan-repayment-methods), 계산 검증 3개 도구(loan-calculator·jeonse-conversion·wage-calculator — 표시·입력 오류 수정 2건). 2026-12-07~10: SEO 심화 점검 절차·sitemap lastmod 정합(f136c22), 색인 페이지 내부 링크 보강·도구 dateModified·문맥형 사이드바(10b4bbb 외 3건) | **확장(도구·가이드 추가) 중단** — 판박이 비율 악화. **2026-10-03 색인 정책 전환(섹션 4-2)**: 색인 대상을 도구 58·가이드 62로 축소, 나머지 327페이지 noindex + sitemap 제외. 다음은 색인 대상 페이지 본문 보강 → 색인·트래픽 몇 주 쌓고 재신청. 스팸성 즉시 재신청 금지 |
| 구글 Search Console | sitemap 125 URL 재제출 완료(2026-10-03, 상태 성공·발견된 페이지 125, 잘못 제출돼 있던 `/age-calculator/` 항목 삭제). **재제출 직전 색인 현황: 색인됨 4 / "크롤링됨 – 현재 색인이 생성되지 않음" 88 / 대체 페이지 1** — 구글은 6/17 이후 사이트맵을 다시 읽지 않아 6월 상태로 판단하고 있었음(나머지 약 340개는 크롤링조차 안 됨) | **`scripts/gsc-index-queue.md` 대기열 125/125 요청 완료(Day 13, 2026-10-21 — 42ad57d, 2026-12-04 재확인)**. 색인 추이 주 1회 확인. 색인 대상에 새 URL을 올리면 대기열 끝에 추가 |
| **IndexNow (Bing·네이버)** | 키 파일 `/02a6550d208a4969b895c0335b97356b.txt` 배포(2026-07-03), 전체 452 URL 제출. 2026-12-12: 라이브 sitemap.xml의 색인 대상 125 URL 재제출(api.indexnow.org 응답 200) | 새 도구·가이드 추가 시 해당 URL을 api.indexnow.org에 재제출(선택). 키 파일 삭제 금지 |
| 네이버 서치어드바이저 | 등록 완료 — 소유 확인(홈 head 메타) + sitemap 제출 + 홈·가이드 허브 수집 요청. 2026-11-21: `rss.xml`(색인 대상 120개) 생성·배포 | 서치어드바이저 "요청 → RSS 제출"에 `https://dogubox.shop/rss.xml` 제출(수동). 며칠 뒤 "검증 → 사이트 최적화" 리포트 확인 |
| 다음 웹마스터 도구 | 다음 웹마스터 도구 — robots.txt PIN 인증. 2026-11-21: `robots.txt` 맨 끝에 `#DaumWebMasterTool:…` 인증 줄 추가(사장님 허락, 다른 줄 변경 없음) | 웹마스터 도구에서 인증 확인. 인증 줄 삭제 금지 |
| 본문 글꼴(Pretendard) | **가변 다이내믹 서브셋으로 전환(2026-12-11)** — 정적 5웨이트(`static/pretendard.min.css`, 페이지당 woff2 약 3.9MB)를 `variable/pretendardvariable-dynamic-subset.css`(SRI `sha384-2nNKoOPayicGa+aRguOQuiZP+RqQ4G3jalfDeOgftkKD7zBM2gJXTwcFqCZltdv0`, jsDelivr 자동 .min.css가 아닌 원본 파일)로 교체 — 페이지에 쓰인 글자의 unicode-range 조각만 받아 측정값 0.36~0.61MB. 글꼴 이름이 `Pretendard Variable`이므로 CSS·캔버스 font 스택은 `"Pretendard Variable", Pretendard`로 시작. 헤드리스 크롬에서 4개 페이지 로드·SRI 오류 없음 확인. ★`privacy.html`만 사장님 확인 전이라 기존 정적 링크(`sha384-ei/b2Mz3F…`) 유지. (2026-10-03: 정적 링크 SRI 해시 오류로 전 페이지 글꼴이 차단되던 것 수정한 이력 있음 — 해시가 틀리면 전 페이지 글꼴이 막힘) | 새 페이지는 기존 페이지의 Pretendard `<link>`(가변 서브셋)를 그대로 복사할 것. privacy.html 전환은 사장님 확인 후 |
| GA4 | 활성화됨 — 측정 ID `G-EQH5P4E001`, `/analytics.js` 한 곳에서 관리 | 데이터 1주 쌓이면 인기 콘텐츠 기반으로 다음 방향 결정 |

## 10. 향후 작업 (보류 중)

- **도구 폴더를 루트 → `tools/` 하위로 이전 예정**(예: `/qr-code/` → `/tools/qr-code/`). **단, (1) AdSense 승인 완료 + (2) 구글 색인이 어느 정도 안정화된 이후에만 진행.** URL이 전부 바뀌는 작업이므로 이전 시 반드시 함께 처리: ① 기존 URL→새 URL **301 리다이렉트** 설정, ② `sitemap.xml`의 전 URL 갱신, ③ 각 페이지 **canonical·JSON-LD(`url`·`BreadcrumbList`)** 갱신, ④ `sidebar.js`·허브 카드 링크 갱신, ⑤ 서치 콘솔에 **새 sitemap 재제출**. **색인/심사 안정화 전에는 절대 진행 금지.**
- **푸터 공통화(`footer.js`) — AdSense 승인 후 진행하기로 사용자와 합의(2026-06-12).** `sidebar.js`와 같은 패턴으로: 공통 스크립트가 푸터를 그리고, 각 페이지에는 빈 `<footer>` 컨테이너 + `<noscript>` 폴백(최소한 홈·개인정보처리방침 링크)만 남김. 전 페이지(270+) 1회 스윕 필요 — 푸터 형식이 2종(가이드형 여러 줄 / 구형 도구 인라인 체인)이므로 각각 패턴 매치로 치환. 이후 푸터 수정은 footer.js 한 곳에서. (전면 OOP 레이어링·빌드 도구 도입은 하지 않기로 함 — 정적 사이트 원칙 유지.) 같은 스윕에 함께 처리할 잔여 항목: ① 구형 페이지 인라인 `<style>` → `/tool-page.css` 참조로 통합, ② ~~일부 페이지의 `<meta http-equiv="Content-Security-Policy" content="frame-ancestors...">` 제거~~ **완료(2026-11-20, 224페이지)** — meta로 전달된 frame-ancestors는 브라우저가 무시해 콘솔 경고만 냈으므로 동작 변화 없음. 클릭재킹 방어는 theme.js 프레임버스터가 담당. 새 페이지에 이 meta를 다시 넣지 말 것, ③ `<head>`에 AdSense 도메인 preconnect 추가 검토. **★`footer.js` 초안 작성 완료(2026-06-14)** — 파일은 리포에 있으나 `#site-footer` 컨테이너가 없으면 무동작이라 미배포 상태로 안전. 표준 푸터(가이드 포함 전체 링크 + 자동 연도)를 그리는 것까지 렌더 검증함. **스윕 때 남은 일은**: 각 페이지의 `<footer>…</footer>`를 `<footer id="site-footer"><noscript>…</noscript></footer>` + `<script src="/footer.js"></script>`로 치환하는 것뿐(치환 패턴·noscript 폴백은 footer.js 상단 주석에 명시). 현재 푸터가 모두 동일 내용이라 블록 통째 치환으로 처리.
- **디자인 구조 개선 — 디자인 리뷰 후속(사용자가 시안 확인 후 AdSense 승인 전이라도 ②③ 적용 결정, 2026-06-13).** **적용 완료**: 아이콘 칩 배경·텍스트 대비(f96f498), 본문 줄글 폭 제한 해제(3034aea), 홈 카드 그리드 1320px 5열 확장 + 히어로 정렬(972b895), 홈 카테고리 섹션 헤더 강화+개수 배지(ee5ac3c), **② 도구 박스(.box) 상단 액센트 스트립+그림자 강조 / ③ 사용법 액센트 번호 원·팁 인라인 마커·FAQ만 테두리 카드(8c85ed5)** — tool-page.css·theme.css + 가이드 98편 steps-list 인라인 `list-style:decimal` 제거(번호 통일) + 구형 인라인 도구 20개 v2 CSS 주입. ★주의: `.steps-list`는 이제 CSS 카운터(`::before`)로 번호를 그림 → **steps 항목에 수동 번호(①②③)나 인라인 `list-style` 넣지 말 것**(중복됨). 새 도구/가이드도 이 규칙을 따름. (디자인 잔여 항목은 모두 적용 완료.)
- **홈 "인기 도구" 피처링 행 — 완료(2026-06-14).** 히어로 아래(첫 카테고리 위) `<section class="featured" id="featured">`에 가로형 카드 6개(`.feat-card`, data-cat로 카테고리 색조·호버 시 칩 채움). ★`.grid .card`가 아니라 `.feat-card`이므로 **도구 개수 카운트·검색 카드 집합에 포함되지 않음**(중복 도구를 피처링해도 총계 안 늘어남). 검색 중에는 홈 스크립트가 `#featured`를 숨김. 피처링 도구를 바꾸려면 이 섹션의 6개 `<a>`만 교체.
- **소개글·홈 통계 개수 동기화 — 완료(2026-06-14).** about.html 본문(도구 수·카테고리 수·가이드 수)과 홈 히어로 통계(`#ha-tools`·`#ha-guides`)를 `window.DGB_TOOLS`(toolCount·catCount는 CATEGORIES 자동 산출, guideCount는 sidebar.js의 GUIDE_COUNT 상수)에서 채워 드리프트 방지. SEO 메타/og/JSON-LD의 정적 숫자도 현재값으로 갱신(2026-07-02 기준 223 도구/224 가이드/9 카테고리 — 도구·가이드가 늘면 about.html의 meta description·og·JSON-LD·본문 폴백 숫자도 함께 갱신할 것).
- **v2 촉각 폴리시 — 작업대 작업 이후 전 페이지 결 통일(frontend-design 플러그인 기념, 2026-06-14).** 홈 카드·rel-card·tool-cta에 이미 쓰이던 "인쇄물(리소그래프)" 시그니처(오프셋 그림자+리프트+액센트)를 공통 컴포넌트에도 일관 적용. **적용 완료**: `tool-page.css` 폴리시 — `.sec-label` 앞 액센트 사각 불릿, `.btn` 호버 리프트+오프셋 그림자(`.active`는 눌림), `.steps-list` 번호 원 오프셋 그림자, `.qa`(FAQ) 호버 리프트+그림자, `.crumb` 화살표 방향 nudge; `theme.css` 글로벌 — 사이드바 `.navlink` 좌측 액센트 탭(hover=액센트/active=`--paper`, 전 페이지 적용). 모두 가산적·토큰 기반(다크 자동 대응), reduced-motion 가드 안. 라이트/다크 헤드리스 렌더 검증 완료. (작업대 디자인은 이 패스에서 제외 — 이미 별도 다듬음.)
- **카테고리별 아이콘 색조 차별화 — 완료(2026-06-14).** 9개 카테고리에 "밤의 종이" 팔레트와 어울리는 고유 색조를 부여(사이드바 아이콘 + 홈 카드 아이콘; 홈 카드는 아이콘 칩 없이 아이콘을 제목 왼쪽에 두고(2026-11-22 impeccable layout 적용: 칩 위·제목 아래 구조 → 좌우 배치), 호버 시 아이콘·제목이 카테고리 색으로 바뀜). 구조: ① `sidebar.js`의 각 `CATEGORIES` 항목에 `key`(image/text/life/finance/work/color/dev/**fun**/inst) → `render()`가 사이드바 `.grp`에 `data-cat` 부여, ② `all/index.html`의 9개 `.grid`(홈 `index.html`의 카테고리 `.grid`도)에 같은 `data-cat`, ③ `theme.css`가 `--cat-<key>` 색 변수(라이트 + 다크 한 톤 밝게)를 정의하고 `[data-cat=<key>]{--cat:…}`로 매핑한 뒤 `.side .grp[data-cat] .navlink .ic`·`.grid[data-cat] .card .ic`가 `var(--cat)` 참조. **카테고리 색조 적용 범위**(2026-06-14 확장): 사이드바·홈 카드 외에 **홈 인기 도구 행(`.feat-card[data-cat]`)·가이드 허브 카드(`.guide-grid[data-cat]` → `.gi-cat`)·작업대 도구 선택 창(`.wb-pop-grp[data-cat] .wb-pop-ic`)·작업대 빈 칸 칩(`.wb-chip[data-cat]`)·작업대 칸 헤더 아이콘(`.wb-pane[data-cat] .wb-pane-ic`)**에도 적용. 전부 theme.css의 `[data-cat]{--cat:…}` 전역 매핑 + `var(--cat)` 참조 한 시스템. **새 카테고리 추가 시**: sidebar.js에 `key` + theme.css에 `--cat-<key>`(라이트/다크) 색 + `[data-cat=<key>]` 매핑 + /all/·홈 `.grid`에 `data-cat`를 함께 추가해야 색조가 적용됨.
