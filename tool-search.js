/*
 * 도구 카드 검색 + 도구 수 표시 — 홈(index.html)과 전체 도구(/all/)가 함께 쓴다.
 * 카드 DOM(.grid .card)만 읽고 마크업은 건드리지 않는다. sidebar.js 다음에 로드.
 *  - #tool-count·#ha-tools·#all-count = 전체 도구 수(window.DGB_TOOLS.toolCount, hidden 제외)
 *  - 카테고리 라벨(.sec-label) 옆에 그 그리드의 카드 수 배지
 *  - #tool-search 입력으로 카드 필터. ?q=… 로 열면 미리 채워 검색
 *  - #all-search(홈 전용)가 있으면 검색어가 있을 때 "/all/?q=…" 링크를 보여 주고 Enter로 이동
 */
(function () {
  var cards = [].slice.call(document.querySelectorAll('.grid .card'));
  var grids = [].slice.call(document.querySelectorAll('.grid'));
  var input = document.getElementById('tool-search');
  var noResult = document.getElementById('no-result');
  var nrQ = document.getElementById('nr-q');
  // 도구 수는 홈 카드 수가 아니라 단일 출처(sidebar.js) 전체 수 — 정적 숫자는 JS 실패 시 폴백
  var d = window.DGB_TOOLS;
  if (d && d.toolCount != null) {
    ['tool-count', 'ha-tools', 'all-count'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.textContent = d.toolCount;
    });
  }
  // 카테고리 섹션 라벨에 도구 개수 배지 자동 부착(가이드 카드 그리드는 제외)
  grids.forEach(function (g) {
    if (g.className.indexOf('guide-cards') >= 0) return;
    var lbl = g.previousElementSibling;
    if (!lbl || lbl.className.indexOf('sec-label') < 0 || lbl.querySelector('.cnt')) return;
    var b = document.createElement('span');
    b.className = 'cnt';
    b.textContent = g.querySelectorAll('.card').length;
    lbl.appendChild(b);
  });
  if (!input) return;

  // 한글 발음·약칭 등 보조 검색어 (카드 마크업은 건드리지 않고 여기서만 보강)
  var ALIASES = {
    'qr-code': '큐알 큐알코드 qrcode',
    'password-generator': '비번 패스워드 password 암호',
    'image-compressor': '용량 압축 줄이기',
    'image-converter': '포맷 변환 jpg png webp',
    'age-calculator': '만나이 생일 띠',
    'json-formatter': '제이슨 정렬 포맷',
    'hex-rgb-converter': '헥스 색상코드 컬러코드',
    'uuid-generator': '유유아이디 식별자',
    'csv-json': '엑셀 시트',
    'timezone-converter': '시차 해외시간 세계시간',
    'percentage-calculator': '퍼센트 비율',
    'salary-calculator': '연봉 월급 실수령 세후 4대보험 세금',
    'loan-calculator': '대출 이자 원리금 상환 월상환액 융자',
    'savings-calculator': '적금 예금 이자 만기 복리 단리 수령액',
    'vat-calculator': '부가세 부가가치세 vat 공급가 세금 10%',
    'compound-interest': '복리 이자 복리계산 미래가치 재테크 투자',
    'stock-average': '물타기 평단가 평균단가 주식 추가매수 분할매수 평단',
    'stock-profit': '주식 수익률 손익 매도 수수료 거래세 양도 본전 수익 손실',
    'dividend-calculator': '배당금 배당 세후 시가배당률 배당소득세 dividend',
    'target-price': '목표가 손절가 목표주가 손절 수익률 stoploss 손익비',
    'severance-pay': '퇴직금 평균임금 퇴직 계산 退職',
    'url-parser': 'url 쿼리스트링 파라미터 querystring 파서 분해',
    'calorie-calculator': '기초대사량 칼로리 bmr tdee 다이어트 권장 열량',
    'glassmorphism': '글래스모피즘 유리 backdrop blur 반투명 css',
    'slug-generator': '슬러그 slug url 로마자 퍼머링크 한글',
    'image-border': '이미지 테두리 여백 프레임 정사각형 인스타',
    'image-ascii': '아스키 ascii 아트 문자 그림 텍스트아트',
    'business-days': '근무일수 영업일 워킹데이 주말 공휴일 제외',
    'text-shadow-generator': 'text-shadow 글자 그림자 css 텍스트',
    'html-entities': 'html 엔티티 entity 인코딩 디코딩 특수문자',
    'word-counter': '글자수 단어수 바이트',
    'subnet-calculator': '서브넷 subnet cidr ip 아이피 네트워크 마스크 브로드캐스트 호스트 ipv4',
    'pdf-page-numbers': 'pdf 페이지 번호 쪽번호 페이지번호 page number 넘버링',
    'word-frequency': '단어 빈도 키워드 횟수 빈도수 frequency 분석 통계',
    'roman-numerals': '로마 숫자 로마숫자 roman numeral 변환 아라비아',
    'electricity-bill': '전기요금 전기세 누진제 한전 kwh 전력 청구액 계산',
    'statistics-calculator': '통계 평균 중앙값 표준편차 분산 최빈값 mean median 합계',
    'fuel-cost': '유류비 기름값 연비 주유비 기름 카풀 정산 휘발유 경유',
    'morse-code': '모스부호 모스 부호 morse code sos 점선 변환',
    'wage-calculator': '시급 주휴수당 알바비 알바 최저임금 주급 시간당 아르바이트',
    'due-date-calculator': '출산 예정일 임신 주수 분만 네겔레 예정일 임신주수',
    'parcel-weight': '택배 부피무게 부피 무게 적용무게 운임 항공 부피계수 cbm',
    'hangul-chosung': '초성 추출 한글 자모 분리 초성퀴즈 닉네임 ㄱㄴㄷ 자음',
    'car-tax': '자동차세 자동차 세금 배기량 cc 연납 차령 위택스',
    'unemployment-benefit': '실업급여 구직급여 고용보험 실업 수급 퇴직 이직',
    'acquisition-tax': '취득세 부동산 주택 매매 등기 지방교육세 농특세 세금',
    'health-insurance': '건강보험료 건보료 장기요양 직장가입자 보험료 4대보험',
    'annual-leave': '연차 연차휴가 휴가 일수 근속 입사일 월차 근로기준법',
    'sleep-calculator': '수면 시간 잠 취침 기상 수면주기 90분 알람 꿀잠',
    'cooking-converter': '요리 계량 컵 큰술 작은술 그램 ml 환산 레시피 베이킹',
    'chmod-calculator': 'chmod 권한 퍼미션 permission 755 644 8진수 rwx 리눅스',
    'luhn-validator': '신용카드 카드번호 검증 luhn 룬 체크섬 카드 유효성',
    'dsr-calculator': 'dsr dti 총부채원리금상환비율 대출한도 부채비율 상환능력',
    'jeonse-conversion': '전월세 전환 전세 월세 반전세 전환율 보증금 환산',
    'work-hours': '근무시간 근로시간 출퇴근 야근 연장근로 휴게시간 워라밸',
    'team-generator': '랜덤 팀 조 편성 그룹 모둠 조나누기 팀나누기 팀짜기 추첨',
    'installment-calculator': '할부 카드 수수료 무이자 개월 월납입 분할결제',
    'gcd-lcm': '최대공약수 최소공배수 gcd lcm 약수 배수 서로소 약분 통분',
    'area-calculator': '도형 면적 넓이 둘레 사각형 삼각형 원 사다리꼴 평행사변형',
    'dice-roller': '주사위 동전 던지기 굴리기 랜덤 dice coin 보드게임 다면체',
    'quadratic-equation': '이차방정식 근의공식 판별식 이차 방정식 꼭짓점 해 수학',
    'exercise-calories': '운동 칼로리 소모 다이어트 met 달리기 걷기 유산소 열량',
    'ovulation-calculator': '배란일 가임기 생리주기 임신 배란 가임 주기 임신준비',
    'image-invert': '이미지 색 반전 네거티브 음화 반전 invert 보색 사진',
    'todo-list': '할일 투두 체크리스트 todo 할 일 목록 to-do 체크 리스트',
    'ascii-table': '아스키 코드표 ascii 유니코드 unicode 코드포인트 문자코드 16진수',
    'list-converter': '줄바꿈 쉼표 변환 목록 콤마 구분자 한줄 csv 따옴표',
    'color-shades': '색상 명암 틴트 셰이드 tint shade 팔레트 색 단계 명도',
    'case-style-converter': 'camelcase snake_case kebab pascalcase 표기법 변수명 케이스 카멜 스네이크',
    'unicode-escape': '유니코드 이스케이프 unicode escape u 코드포인트 디코딩 인코딩',
    'image-info': '이미지 정보 사진 정보 해상도 exif 촬영정보 메타데이터 용량 gps',
    'nickname-generator': '닉네임 별명 생성 랜덤 아이디 게임 닉 작명 nickname',
    'image-upscale': '이미지 업스케일 사진 확대 화질 키우기 해상도 높이기 선명하게 upscale 보간',
    'handwriting': '손글씨 글씨체 손편지 자필 손글씨 폰트 글꼴 다이어리 감성 이미지',
    'body-fat': '체지방률 체지방 미해군 둘레 공식 인바디 체성분 비만 다이어트 bodyfat',
    'one-rep-max': '1rm 최대중량 원렙맥스 epley brzycki 헬스 웨이트 스쿼트 벤치 데드 무게',
    'child-height': '자녀 키 예측 아이 키 성인 키 중간부모키 유전 성장 mph 키계산',
    'housing-subscription': '주택청약 청약 가점 무주택 부양가족 청약통장 84점 청약홈 아파트',
    'tojeong': '토정비결 신년운세 새해 운세 사주 토정 이지함 한해운세 띠운세'
  };
  function norm(s) { return (s || '').toLowerCase().replace(/[\s\-]/g, ''); }
  cards.forEach(function (c) {
    var slug = (c.getAttribute('href') || '').replace(/\//g, '');
    var name = (c.querySelector('h3') || {}).textContent || '';
    var desc = (c.querySelector('p') || {}).textContent || '';
    c._hay = norm(name + ' ' + desc + ' ' + slug + ' ' + (ALIASES[slug] || ''));
  });
  function toggleCats() {
    grids.forEach(function (g) {
      var any = [].slice.call(g.querySelectorAll('.card')).some(function (c) { return c.style.display !== 'none'; });
      g.style.display = any ? '' : 'none';
      var lbl = g.previousElementSibling;
      if (lbl && lbl.className.indexOf('sec-label') >= 0) lbl.style.display = any ? '' : 'none';
    });
  }
  var featured = document.getElementById('featured');
  var homeIntro = document.querySelector('.home-intro');
  var allSearch = document.getElementById('all-search');  // 홈 전용: 전체 도구에서 찾기 링크
  function allUrl() { return '/all/?q=' + encodeURIComponent(input.value.trim()); }
  function filter() {
    var q = norm(input.value);
    if (featured) featured.style.display = q ? 'none' : '';  // 검색 중엔 인기 도구 행 숨김
    if (homeIntro) homeIntro.style.display = q ? 'none' : '';  // 검색 중엔 소개 블록 숨김
    if (allSearch) {
      allSearch.hidden = !q;
      if (q) { allSearch.href = allUrl(); allSearch.querySelector('b').textContent = input.value.trim(); }
    }
    if (!q) {
      cards.forEach(function (c) { c.style.display = ''; });
      grids.forEach(function (g) {
        g.style.display = '';
        var l = g.previousElementSibling;
        if (l && l.className.indexOf('sec-label') >= 0) l.style.display = '';
      });
      noResult.style.display = 'none';
      return;
    }
    var total = 0;
    cards.forEach(function (c) { var m = c._hay.indexOf(q) >= 0; c.style.display = m ? '' : 'none'; if (m) total++; });
    toggleCats();
    if (total === 0) { nrQ.textContent = input.value; noResult.style.display = 'block'; }
    else noResult.style.display = 'none';
  }
  input.addEventListener('input', filter);
  if (allSearch) {
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.isComposing && norm(input.value)) location.href = allUrl();
    });
  }
  // ?q=… 로 열리면 검색어를 채우고 바로 필터
  try {
    var pre = new URLSearchParams(location.search).get('q');
    if (pre) { input.value = pre; filter(); }
  } catch (e) {}
})();
