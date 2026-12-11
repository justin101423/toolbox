---
name: site-audit
description: 도구상자 전수 점검 — 전 사이트 내부 링크, 폴더/허브/sitemap/문서 카운트 일치, 가이드 JSON-LD·FAQ 본문 일치, AdSense·보호 파일 검사를 한 번에 실행하고 발견 문제를 보고(요청 시 수정)한다.
---

# /site-audit — 전수 점검

아래 검사를 순서대로 실행하고 결과를 표로 보고한다. 문제가 발견되면 사용자에게 보고하되, 명백한 오류(깨진 링크, FAQ 불일치, 카운트 어긋남)는 바로 수정하고 커밋한다.

## 1. 전 사이트 내부 링크 (bash)

```bash
{ for d in */ guide/*/; do [ -f "$d/index.html" ] && echo "/$d"; done; echo "/"; echo "/guide/"; } | sort -u > /tmp/existing.txt
grep -rhoE 'href="/[a-z0-9-]+(/[a-z0-9-]+)?/"' --include='*.html' . | sed 's/href="//; s/"$//' | sort -u | while read u; do grep -qxF "$u" /tmp/existing.txt || echo "BROKEN: $u"; done
```

## 2. 카운트 일치

- 가이드: `ls -d guide/*/ | wc -l` = `guide/index.html`의 `class="guide-item"` 수 = sitemap의 `/guide/` URL 수(허브 제외) = README의 가이드 항목 수 = CLAUDE.md "현재 글(N)".
- 도구: 루트 도구 폴더 수(`all/` 제외) = sidebar.js `{ slug:` 수 = CLAUDE.md 4번 총 개수. `all/index.html` 카드 수 = sidebar.js 슬러그 중 `hidden: true` 아닌 수. 홈 도구 카드 수(guide-cards 제외) = `scripts/indexed.json` tools 수(validate.js가 슬러그 단위로 검사).

## 3. 가이드 JSON-LD 전수 (node)

```bash
node -e "
const fs=require('fs'),path=require('path');
let bad=0,checked=0;
for(const d of fs.readdirSync('guide')){
  const f=path.join('guide',d,'index.html');
  if(!fs.existsSync(f))continue;
  const s=fs.readFileSync(f,'utf8');
  const blocks=[...s.matchAll(/<script type=\"application\/ld\+json\">([\s\S]*?)<\/script>/g)].map(m=>m[1]);
  let faq=null,art=null,bc=null;
  for(const b of blocks){ try{ const j=JSON.parse(b); if(j['@type']==='FAQPage')faq=j; if(j['@type']==='Article')art=j; if(j['@type']==='BreadcrumbList')bc=j; }catch(e){ console.log('JSON parse error:',d); bad++; } }
  if(!faq||!art||!bc){ console.log('missing JSON-LD:',d); bad++; continue; }
  checked++;
  for(const q of faq.mainEntity){ if(q['@type']!=='Question'){console.log('bad Question:',d);bad++;} }
  const qas=[...s.matchAll(/<div class=\"qa\"><b>Q\. ([\s\S]*?)<\/b><p>([\s\S]*?)<\/p><\/div>/g)];
  const norm=t=>t.replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
  const bm=new Map(qas.map(m=>[norm(m[1]),norm(m[2])]));
  for(const q of faq.mainEntity){
    const n=norm(q.name.replace(/^Q\. /,''));
    if(bm.get(n)!==norm(q.acceptedAnswer.text)){ console.log('FAQ mismatch:',d,'|',n.slice(0,35)); bad++; }
  }
  const can=(s.match(/rel=\"canonical\" href=\"([^\"]+)\"/)||[])[1];
  if(can!==art.mainEntityOfPage){ console.log('canonical mismatch:',d); bad++; }
}
console.log('checked',checked,'guides, issues:',bad);
"
```

## 4. 공통 요소

- AdSense 누락 페이지: `grep -rL 'ca-pub-6448118773813567' --include='index.html' .` → 0이어야 함 (404.html·`all/index.html`은 의도적 제외 — 오류·탐색 전용 페이지라 광고 금지).
- analytics.js·theme.js·sidebar.js 로드 누락: `grep -rL '/analytics.js' --include='*.html' .` (google 인증 파일·terms 등 예외 확인).
- sitemap 중복: `grep -o '<loc>[^<]*' sitemap.xml | sort | uniq -d`.

## 5. 보호 파일 (CLAUDE.md 자동 커밋 규칙)

`git status --short`에서 CNAME, ads.txt, robots.txt, privacy.html에 의도치 않은 변경이 없는지 확인. AdSense 스크립트가 어떤 diff에서도 제거되지 않았는지 확인.

## 6. 월 1회 SEO 심화 점검 (그 달 첫 월요일)

**범위**: `scripts/indexed.json`의 색인 도구·가이드만 깊게 본다. 보호 파일·AdSense·robots.txt는 수정하지 않고, 새 도구·가이드를 추가하지 않으며, noindex·sitemap은 `node scripts/apply-index-policy.js`로만 바꾼다. 하루 작업량(페이지 1~3개) 안에서 고치고 나머지는 보고·다음 출근으로 넘긴다.

1. `node scripts/validate.js` 실패 0 + 색인 도구 전체 `node scripts/hardening-check.js $(node -e 'console.log(require("./scripts/indexed.json").tools.join(" "))')`.
2. `<title>` 30~60자, meta description 80~160자(휴리스틱). **누락·중복만 자동 수정**, 길이만 벗어나면 보고(이미 노출 중인 제목 변경은 위험).
3. canonical = 자기 주소(`https://dogubox.shop/<슬러그>/`), og:url과 같게 — 어긋나면 수정.
4. h1 1개, JSON-LD 이름(도구 SoftwareApplication `name`) = h1 — 어긋나면 수정. 가이드 Article `headline`이 h1과 다르면 보고.
5. 스키마: 도구 SoftwareApplication+BreadcrumbList, 가이드 Article+BreadcrumbList. HowTo는 새로 넣지 않는다. 기존 FAQPage는 두되(본문과 글자 단위 일치 유지) FAQ 리치 결과를 노린 새 작업은 하지 않는다. 확인 안 된 값·placeholder 금지.
6. 날짜: sitemap `lastmod` = 페이지 JSON-LD `dateModified` = 본문·계산식을 실제로 고친 날(`git log -- <파일>`로 확인, 표지·CSP 같은 일괄 기계 수정은 제외). `apply-index-policy.js`가 `dateModified`를 lastmod로 옮기므로 **페이지의 dateModified만 고치고 스크립트를 돌린다**(sitemap 손수정 금지). dateModified가 없는 도구는 기존 lastmod 유지.
7. 연도별 요율 도구는 CLAUDE.md 4-2 '미확정' 값이 공식 고시로 확정됐는지만 확인해 보고(숫자를 지어내 갱신 금지).
8. 내부 링크: 색인 도구마다 관련 **색인** 페이지 링크 3개 이상. noindex 페이지로 가는 관련 카드는 색인 페이지로 교체 제안.
9. 얇은 콘텐츠: '숫자로 보는 예시'·계산 근거 절이 있는지, 다른 페이지와 문장이 거의 같은지 — 보고만(보강은 화·목).
10. CWV 대리 지표: `<img>` width/height(자동 수정), 첫 이미지에 `loading="lazy"` 없음, head 외부 스크립트 async/defer(도구 라이브러리는 인라인 스크립트가 의존하므로 동작 확인 없이 defer로 바꾸지 말고 보고).
11. 수치 옆 공식 출처·기준일, 첫 단락에 '무엇을 어떤 기준으로 계산하는지' 한두 문장(AI 검색 인용용). llms.txt는 만들지 않는다.
12. rss.xml은 `node scripts/make-rss.js`(또는 apply-index-policy.js)로 재생성만.

GitHub Pages 정적 사이트라 서버·HTTP 헤더 권고는 보고만 한다. 유료 API(DataForSEO·Ahrefs·Search Console API 등)는 쓰지 않는다.

## 보고

결과를 항목별 표(검사 항목 / 결과 / 조치)로 요약하고, 수정 커밋이 있었다면 커밋 메시지와 함께 보고한다.
