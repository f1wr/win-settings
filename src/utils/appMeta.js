// 앱별 한글 별칭 (검색 편의성 개선)
export const APP_ALIASES = {
  chrome: ['크롬', '구글크롬', 'google chrome'],
  edge: ['엣지', '마이크로소프트 엣지'],
  firefox: ['파폭', '파이어폭스'],
  brave: ['브레이브'],
  whale: ['웨일', '네이버웨일'],
  arc: ['아크'],
  zen: ['젠', '젠브라우저'],
  kakaotalk: ['카톡', '카카오톡', 'kakao'],
  discord: ['디코', '디스코드'],
  telegram: ['텔레그램', '텔그'],
  slack: ['슬랙'],
  zoom: ['줌'],
  steam: ['스팀'],
  epic: ['에픽', '에픽게임즈'],
  vscode: ['브이에스코드', '비주얼스튜디오코드', 'code'],
  git: ['깃'],
  nodejs: ['노드', '노드js', 'node'],
  python: ['파이썬'],
  docker: ['도커'],
  notion: ['노션'],
  obsidian: ['옵시디언'],
  spotify: ['스포티파이'],
  'apple-music': ['애플뮤직'],
  vlc: ['브이엘씨'],
  potplayer: ['팟플', '팟플레이어'],
  bandizip: ['반디집'],
  '7zip': ['7집', '세븐집'],
  everything: ['에브리씽'],
  powertoys: ['파워토이즈'],
  alzip: ['알집'],
  hancom: ['한글', '한컴', '오피스'],
  photoshop: ['포토샵'],
  figma: ['피그마'],
  cursor: ['커서'],
  claude: ['클로드'],
  'claude-code': ['클로드코드'],
  '1password': ['원패스워드'],
  expressvpn: ['익스프레스vpn'],
  nordvpn: ['노드vpn'],
  gemini: ['제미나이', '구글ai'],
  chatgpt: ['챗지피티', '지피티', 'gpt']
};

/**
 * 앱 메타 정보 표시 기준:
 * - isWebApp: 로컬 설치 대신 브라우저 웹 앱으로 여는 항목
 * - priceLabel: 유료 구독 또는 무료/유료 혼합 요금제가 있는 앱에 명시 (기본 무료 오픈소스 앱은 생략)
 * - requiresAccount: 핵심 기능 사용에 계정이 필수인 서비스
 * - requirement: 특정 Windows 에디션·가상화·재부팅 등 사전 조건이 있는 앱
 */
export const APP_EXTRA_META = {
  gemini: { isWebApp: true, priceLabel: '무료/구독', requiresAccount: true },
  chatgpt: { priceLabel: '무료/구독', requiresAccount: true },
  claude: { priceLabel: '무료/구독', requiresAccount: true },
  'claude-code': { priceLabel: '유료/구독', requiresAccount: true },
  cursor: { priceLabel: '무료/구독', requiresAccount: true },
  '1password': { priceLabel: '유료 구독', requiresAccount: true },
  expressvpn: { priceLabel: '유료 구독', requiresAccount: true },
  nordvpn: { priceLabel: '유료 구독', requiresAccount: true },
  'apple-music': { priceLabel: '유료 구독', requiresAccount: true },
  notion: { priceLabel: '무료/구독', requiresAccount: true },
  spotify: { priceLabel: '무료/구독', requiresAccount: true },
  netflix: { isWebApp: true, priceLabel: '유료 구독', requiresAccount: true },
  tablecloth: { requirement: 'Windows Pro/Enterprise (Sandbox 필요)' },
  docker: { requirement: 'WSL 2 / 가상화 활성화 및 재부팅 필요' },
  'docker-desktop': { requirement: 'WSL 2 / 가상화 활성화 및 재부팅 필요' },
  vscode: { priceLabel: '무료' },
  discord: { requiresAccount: true },
  kakaotalk: { requiresAccount: true },
  steam: { requiresAccount: true },
  epic: { requiresAccount: true },
  'microsoft-office': { priceLabel: '유료/구독', requiresAccount: true },
  'adobe-creative-cloud': { priceLabel: '유료 구독', requiresAccount: true }
};

export function getAppAliases(app) {
  const idLower = (app.id || '').toLowerCase();
  const list = new Set();
  if (APP_ALIASES[idLower]) {
    APP_ALIASES[idLower].forEach((a) => list.add(a));
  }
  Object.entries(APP_ALIASES).forEach(([key, vals]) => {
    if (idLower.includes(key)) {
      vals.forEach((a) => list.add(a));
    }
  });
  return Array.from(list);
}

export function getAppExtraMeta(app) {
  const idLower = (app.id || '').toLowerCase();
  if (APP_EXTRA_META[idLower]) return APP_EXTRA_META[idLower];
  const matchedKey = Object.keys(APP_EXTRA_META).find((k) => idLower.includes(k));
  if (matchedKey) return APP_EXTRA_META[matchedKey];
  if (app.name && /gemini/i.test(app.name)) {
    return { isWebApp: true, priceLabel: '무료/구독', requiresAccount: true };
  }
  if (app.name && /tablecloth/i.test(app.name)) {
    return { requirement: 'Windows Pro/Enterprise (Sandbox 필요)' };
  }
  if (app.name && /docker/i.test(app.name)) {
    return { requirement: 'WSL 2 / 가상화 활성화 및 재부팅 필요' };
  }
  return {};
}
