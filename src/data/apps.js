// ============================================================================
// 2. 정적 데이터 정의 (10개 카테고리 · 84개 앱 · 18개 윈도우 초기 설정)
// ============================================================================
export const CATEGORIES = [
  {
    id: 'browsers',
    title: '웹 브라우저',
    en: 'Browsers',
    description: '빠르고 쾌적한 웹 서핑을 위한 크로미움 및 오픈소스 브라우저'
  },
  {
    id: 'utilities',
    title: '필수 유틸리티',
    en: 'Utilities',
    description: '압축, 파일 검색, 볼륨 제어 등 윈도우 사용성을 높여주는 필수 도구'
  },
  {
    id: 'communication',
    title: '메신저 · 협업',
    en: 'Communication',
    description: '일상 메신저, 게이밍 음성 채팅 및 팀 협업 클라이언트'
  },
  {
    id: 'media',
    title: '미디어 · 캡처',
    en: 'Media & Capture',
    description: '동영상·음악 재생, 화면 캡처, 방송 및 오디오 라우팅 도구'
  },
  {
    id: 'productivity',
    title: '문서 · 생산성',
    en: 'Productivity',
    description: '텍스트 편집, PDF 뷰어·편집기, 노트 및 오피스 작업 도구'
  },
  {
    id: 'gaming',
    title: '게이밍 · 런타임',
    en: 'Gaming & Runtimes',
    description: '게임 런처, 네트워크 핑 최적화, 오버레이 및 필수 실행 런타임'
  },
  {
    id: 'security',
    title: '보안 · 네트워크',
    en: 'Security & Network',
    description: '비밀번호 관리, VPN, 원격 데스크톱 및 샌드박스 격리 도구'
  },
  {
    id: 'hardware',
    title: '하드웨어 · 시스템 점검',
    en: 'Hardware & System',
    description: '드라이버, 센서 모니터링, 디스크 수명·용량 분석 및 주변기기 설정'
  },
  {
    id: 'dev',
    title: '개발 도구 · 터미널',
    en: 'Developer Tools',
    description: '코드 에디터, Git, 터미널, SSH 및 AI 코딩 에이전트 환경'
  },
  {
    id: 'ai',
    title: 'AI 데스크톱 앱',
    en: 'AI Desktop Apps',
    description: '최신 AI 데스크톱 클라이언트 및 로컬 LLM 실행 도구'
  }
];

export const RAW_APPS = [
  // 1. 웹 브라우저 (5)
  {
    id: 'google-chrome',
    category: 'browsers',
    name: 'Google Chrome',
    recommended: true,
    type: 'winget',
    wingetId: 'Google.Chrome',
    url: 'https://www.google.com/chrome/',
    icons: [
      'https://api.iconify.design/logos/chrome.svg',
      'https://cdn.simpleicons.org/googlechrome'
    ],
    glyph: 'globe',
    color: '#4285F4',
    description: '구글 대표 웹 브라우저'
  },
  {
    id: 'brave',
    category: 'browsers',
    name: 'Brave',
    type: 'winget',
    wingetId: 'Brave.Brave',
    url: 'https://brave.com/',
    icons: [
      'https://api.iconify.design/logos/brave.svg',
      'https://cdn.simpleicons.org/brave'
    ],
    glyph: 'shield',
    color: '#FB542B',
    description: '광고 차단·프라이버시 브라우저'
  },
  {
    id: 'firefox',
    category: 'browsers',
    name: 'Firefox',
    type: 'winget',
    wingetId: 'Mozilla.Firefox',
    url: 'https://www.mozilla.org/firefox/',
    icons: [
      'https://api.iconify.design/logos/firefox.svg',
      'https://cdn.simpleicons.org/firefox'
    ],
    glyph: 'globe',
    color: '#FF7139',
    description: '모질라 오픈소스 웹 브라우저'
  },
  {
    id: 'zen-browser',
    category: 'browsers',
    name: 'Zen Browser',
    type: 'winget',
    wingetId: 'Zen-Team.Zen-Browser',
    url: 'https://zen-browser.app/',
    icons: [
      'https://raw.githubusercontent.com/zen-browser/desktop/dev/docs/assets/zen-light.svg',
      'https://cdn.jsdelivr.net/gh/zen-browser/desktop@dev/docs/assets/zen-light.svg',
      'https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/svg/zen-browser.svg',
      'https://cdn.simpleicons.org/zenbrowser'
    ],
    glyph: 'globe',
    color: '#18181B',
    description: '수직 탭·분할 화면 모던 브라우저'
  },
  {
    id: 'naver-whale',
    category: 'browsers',
    name: '네이버 웨일',
    type: 'winget',
    wingetId: 'NAVER.Whale',
    url: 'https://whale.naver.com/',
    icons: [
      'https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/svg/naver-whale.svg',
      'https://www.google.com/s2/favicons?domain=whale.naver.com&sz=128'
    ],
    glyph: 'globe',
    color: '#03C75A',
    description: '사이드바·번역 지원 네이버 브라우저'
  },

  // 2. 필수 유틸리티 (10)
  {
    id: 'eartrumpet',
    category: 'utilities',
    name: 'EarTrumpet',
    recommended: true,
    type: 'winget',
    wingetId: 'File-New-Project.EarTrumpet',
    url: 'https://eartrumpet.app/',
    icons: [
      'https://store-images.s-microsoft.com/image/apps.13971.13510798887629242.fde3f4b7-ddb2-475b-aabf-ff422a1a22df.86674486-8391-4455-ad54-d68010ac95a0?h=307',
      'https://raw.githubusercontent.com/File-New-Project/EarTrumpet/master/EarTrumpet.Package/Assets/Square150x150Logo.scale-100.png',
      'https://cdn.jsdelivr.net/gh/File-New-Project/EarTrumpet@master/EarTrumpet.Package/Assets/Square150x150Logo.scale-100.png'
    ],
    glyph: 'speaker',
    color: '#6366F1',
    description: '앱별 볼륨·출력 장치 개별 조절'
  },
  {
    id: 'powertoys',
    category: 'utilities',
    name: 'Microsoft PowerToys',
    recommended: true,
    type: 'winget',
    wingetId: 'Microsoft.PowerToys',
    url: 'https://learn.microsoft.com/windows/powertoys/',
    icons: [
      'https://cdn.jsdelivr.net/gh/selfhst/icons@main/svg/microsoft-powertoys.svg',
      'https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/svg/microsoft-powertoys.svg'
    ],
    glyph: 'grid',
    color: '#2563EB',
    description: '윈도우 공식 파워유저 유틸리티'
  },
  {
    id: 'bandizip',
    category: 'utilities',
    name: '반디집',
    recommended: true,
    type: 'winget',
    wingetId: 'Bandisoft.Bandizip',
    url: 'https://www.bandisoft.com/bandizip/',
    icons: [
      'https://commons.wikimedia.org/wiki/Special:FilePath/Bandizip_logo.png',
      'https://www.google.com/s2/favicons?domain=bandisoft.com&sz=128'
    ],
    glyph: 'archive',
    color: '#0EA5E9',
    description: '가볍고 빠른 국산 압축 프로그램'
  },
  {
    id: 'everything',
    category: 'utilities',
    name: 'Everything',
    type: 'winget',
    wingetId: 'voidtools.Everything',
    url: 'https://www.voidtools.com/',
    icons: ['https://www.google.com/s2/favicons?domain=voidtools.com&sz=128'],
    glyph: 'search',
    color: '#F59E0B',
    description: '초고속 윈도우 파일 검색기'
  },
  {
    id: 'ezclean',
    category: 'utilities',
    name: 'EzClean',
    type: 'direct',
    url: 'https://ezclean.info',
    icons: ['https://www.google.com/s2/favicons?domain=ezclean.info&sz=128'],
    glyph: 'sparkle',
    color: '#10B981',
    description: '임시 파일·레지스트리 간편 정리'
  },
  {
    id: 'hitomi-downloader',
    category: 'utilities',
    name: 'Hitomi Downloader',
    type: 'direct',
    url: 'https://gitflic.ru/project/kurtbestor/hitomi-downloader/release',
    icons: [
      'https://www.google.com/s2/favicons?domain=gitflic.ru&sz=128',
      'https://cdn.simpleicons.org/github/181717'
    ],
    glyph: 'download',
    color: '#EC4899',
    description: '이미지·영상 고속 일괄 다운로더'
  },
  {
    id: 'nanazip',
    category: 'utilities',
    name: 'NanaZip',
    type: 'winget',
    wingetId: 'M2Team.NanaZip',
    url: 'https://github.com/M2Team/NanaZip',
    icons: ['https://www.google.com/s2/favicons?domain=nanazip.org&sz=128'],
    glyph: 'archive',
    color: '#3B82F6',
    description: '윈도우 11 우클릭 지원 오픈소스 압축'
  },
  {
    id: 'raidrive',
    category: 'utilities',
    name: 'RaiDrive',
    type: 'winget',
    wingetId: 'OpenBoxLab.RaiDrive',
    url: 'https://www.raidrive.com/',
    icons: ['https://www.google.com/s2/favicons?domain=raidrive.com&sz=128'],
    glyph: 'cloud',
    color: '#0284C7',
    description: '클라우드·NAS 네트워크 드라이브 연결'
  },
  {
    id: 'unigetui',
    category: 'utilities',
    name: 'UniGetUI',
    type: 'winget',
    wingetId: 'Devolutions.UniGetUI',
    url: 'https://github.com/Devolutions/UniGetUI/releases/latest',
    icons: [
      'https://raw.githubusercontent.com/Devolutions/UniGetUI/main/media/icon.png',
      'https://cdn.jsdelivr.net/gh/Devolutions/UniGetUI@main/media/icon.png',
      'https://www.google.com/s2/favicons?domain=marticliment.com&sz=128'
    ],
    glyph: 'package',
    color: '#0D9488',
    description: 'winget 패키지 통합 관리 GUI'
  },
  {
    id: 'memory-cleaner',
    category: 'utilities',
    name: '메모리클리너',
    type: 'direct',
    url: 'https://memorycleaner.kilho.net',
    icons: ['https://www.google.com/s2/favicons?domain=kilho.net&sz=128'],
    glyph: 'chip',
    color: '#14B8A6',
    description: '불필요한 RAM 점유율 즉시 정리'
  },

  // 3. 메신저 · 협업 (6)
  {
    id: 'discord',
    category: 'communication',
    name: 'Discord',
    recommended: true,
    type: 'winget',
    wingetId: 'Discord.Discord',
    url: 'https://discord.com/',
    icons: [
      'https://api.iconify.design/logos/discord-icon.svg',
      'https://cdn.simpleicons.org/discord'
    ],
    glyph: 'chat',
    color: '#5865F2',
    description: '음성·채팅 올인원 커뮤니티'
  },
  {
    id: 'kakaotalk',
    category: 'communication',
    name: '카카오톡',
    recommended: true,
    type: 'winget',
    wingetId: 'Kakao.KakaoTalk',
    url: 'https://www.kakaocorp.com/page/service/service/KakaoTalk',
    icons: ['https://cdn.simpleicons.org/kakaotalk/3C1E1E'],
    iconBg: '#FEE500',
    glyph: 'chat',
    color: '#3C1E1E',
    description: '국내 필수 PC 메신저'
  },
  {
    id: 'discord-ptb',
    category: 'communication',
    name: 'Discord PTB',
    type: 'winget',
    wingetId: 'Discord.Discord.PTB',
    url: 'https://discord.com/',
    icons: [
      'https://cdn.simpleicons.org/discord/5865F2',
      'https://api.iconify.design/logos/discord-icon.svg'
    ],
    glyph: 'chat',
    color: '#5865F2',
    description: 'Discord 공개 테스트 빌드'
  },
  {
    id: 'slack',
    category: 'communication',
    name: 'Slack',
    type: 'winget',
    wingetId: 'SlackTechnologies.Slack',
    url: 'https://slack.com/',
    icons: [
      'https://api.iconify.design/logos/slack-icon.svg',
      'https://cdn.simpleicons.org/slack'
    ],
    glyph: 'chat',
    color: '#4A154B',
    description: '채널 중심 팀 협업 메신저'
  },
  {
    id: 'teamspeak',
    category: 'communication',
    name: 'TeamSpeak',
    type: 'winget',
    wingetId: 'TeamSpeakSystems.TeamSpeakClient',
    url: 'https://www.teamspeak.com/',
    icons: [
      'https://cdn.simpleicons.org/teamspeak',
      'https://api.iconify.design/simple-icons/teamspeak.svg',
      'https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/svg/teamspeak.svg'
    ],
    glyph: 'chat',
    color: '#2580C3',
    description: '저지연 게이밍 전용 음성 채팅'
  },
  {
    id: 'zoom',
    category: 'communication',
    name: 'Zoom',
    type: 'winget',
    wingetId: 'Zoom.Zoom',
    url: 'https://zoom.us/',
    icons: [
      'https://api.iconify.design/logos/zoom-icon.svg',
      'https://cdn.simpleicons.org/zoom'
    ],
    glyph: 'chat',
    color: '#2D8CFF',
    description: '온라인 화상 회의 클라이언트'
  },

  // 4. 미디어 · 캡처 (11)
  {
    id: 'potplayer',
    category: 'media',
    name: '팟플레이어',
    recommended: true,
    type: 'winget',
    wingetId: 'Daum.PotPlayer',
    url: 'https://potplayer.tv/',
    icons: [
      'https://commons.wikimedia.org/wiki/Special:FilePath/PotPlayer_logo_(2017).png',
      'https://commons.wikimedia.org/wiki/Special:FilePath/Potplayer_Logo.png',
      'https://commons.wikimedia.org/wiki/Special:FilePath/PotPlayer_logo_(legacy).svg'
    ],
    glyph: 'play',
    color: '#F59E0B',
    description: '고성능 무료 동영상 플레이어'
  },
  {
    id: 'aimp',
    category: 'media',
    name: 'AIMP',
    type: 'direct',
    url: 'https://www.aimp.ru/?do=download&os=windows',
    icons: [
      'https://cdn.simpleicons.org/aimp',
      'https://www.google.com/s2/favicons?domain=aimp.ru&sz=128'
    ],
    glyph: 'play',
    color: '#EA580C',
    description: '가벼운 고음질 로컬 음악 플레이어'
  },
  {
    id: 'apple-music',
    category: 'media',
    name: 'Apple Music',
    type: 'winget',
    wingetId: '9PFHDD62MXS1',
    wingetSource: 'msstore',
    url: 'https://apps.microsoft.com/detail/9pfhdd62mxs1',
    icons: ['https://cdn.simpleicons.org/applemusic/ffffff'],
    iconBg: '#FA243C',
    glyph: 'play',
    color: '#FFFFFF',
    description: '무손실 음원 지원 Apple Music 앱'
  },
  {
    id: 'elgato-wavelink',
    category: 'media',
    name: 'Elgato Wave Link',
    type: 'winget',
    wingetId: 'Elgato.WaveLink',
    url: 'https://www.elgato.com/wave-link',
    icons: [
      'https://cdn.simpleicons.org/elgato',
      'https://www.google.com/s2/favicons?domain=elgato.com&sz=128'
    ],
    glyph: 'speaker',
    color: '#1D4ED8',
    description: '방송용 멀티 채널 오디오 믹서'
  },
  {
    id: 'foobar2000',
    category: 'media',
    name: 'foobar2000',
    type: 'winget',
    wingetId: 'PeterPawlowski.foobar2000',
    url: 'https://www.foobar2000.org/',
    icons: [
      'https://cdn.simpleicons.org/foobar2000',
      'https://www.google.com/s2/favicons?domain=foobar2000.org&sz=128'
    ],
    glyph: 'play',
    color: '#52525B',
    description: '초경량 커스텀 로컬 음악 플레이어'
  },
  {
    id: 'melon-player',
    category: 'media',
    name: 'Melon Player',
    type: 'winget',
    wingetId: 'KakaoEntertainmentCorp.MelonPlayer',
    url: 'https://www.melon.com/',
    icons: ['https://www.google.com/s2/favicons?domain=melon.com&sz=128'],
    glyph: 'play',
    color: '#00CD3C',
    description: '국내 대표 음원 스트리밍 플레이어'
  },
  {
    id: 'obs',
    category: 'media',
    name: 'OBS Studio',
    type: 'winget',
    wingetId: 'OBSProject.OBSStudio',
    url: 'https://obsproject.com/',
    icons: [
      'https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/svg/obs-studio.svg',
      'https://cdn.simpleicons.org/obsstudio'
    ],
    glyph: 'play',
    color: '#18181B',
    description: '고화질 화면 녹화·스트리밍 도구'
  },
  {
    id: 'picpick',
    category: 'media',
    name: 'PicPick',
    type: 'winget',
    wingetId: 'NGWIN.PicPick',
    url: 'https://picpick.app/ko/',
    icons: ['https://www.google.com/s2/favicons?domain=picpick.app&sz=128'],
    glyph: 'palette',
    color: '#0EA5E9',
    description: '화면 캡처·이미지 편집 올인원 툴'
  },
  {
    id: 'sharex',
    category: 'media',
    name: 'ShareX',
    type: 'winget',
    wingetId: 'ShareX.ShareX',
    url: 'https://getsharex.com/',
    icons: [
      'https://cdn.simpleicons.org/sharex',
      'https://www.google.com/s2/favicons?domain=getsharex.com&sz=128'
    ],
    glyph: 'palette',
    color: '#0284C7',
    description: '스크롤 캡처·GIF 녹화·OCR 지원'
  },
  {
    id: 'spotify',
    category: 'media',
    name: 'Spotify',
    type: 'direct',
    url: 'https://open.spotify.com/download',
    icons: [
      'https://api.iconify.design/logos/spotify-icon.svg',
      'https://cdn.simpleicons.org/spotify'
    ],
    glyph: 'play',
    color: '#1DB954',
    description: '글로벌 음악 스트리밍 데스크톱 앱'
  },
  {
    id: 'vlc',
    category: 'media',
    name: 'VLC',
    type: 'winget',
    wingetId: 'VideoLAN.VLC',
    url: 'https://www.videolan.org/vlc/',
    icons: [
      'https://cdn.simpleicons.org/vlcmediaplayer',
      'https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/svg/vlc.svg'
    ],
    glyph: 'play',
    color: '#F97316',
    description: '모든 포맷 지원 오픈소스 플레이어'
  },

  // 5. 문서 · 생산성 (6)
  {
    id: 'notepadpp',
    category: 'productivity',
    name: 'Notepad++',
    recommended: true,
    type: 'winget',
    wingetId: 'Notepad++.Notepad++',
    url: 'https://notepad-plus-plus.org/',
    icons: [
      'https://cdn.simpleicons.org/notepadplusplus',
      'https://www.google.com/s2/favicons?domain=notepad-plus-plus.org&sz=128'
    ],
    glyph: 'doc',
    color: '#65A30D',
    description: '가벼운 코드·텍스트 편집기'
  },
  {
    id: 'ezpdf',
    category: 'productivity',
    name: 'ezPDF Editor 3.0',
    type: 'direct',
    url: 'https://www.ezpdf.co.kr/main.do#editor30',
    icons: ['https://www.google.com/s2/favicons?domain=ezpdf.co.kr&sz=128'],
    glyph: 'doc',
    color: '#DC2626',
    description: 'PDF 편집·병합·문서 변환기'
  },
  {
    id: 'libreoffice',
    category: 'productivity',
    name: 'LibreOffice',
    type: 'winget',
    wingetId: 'TheDocumentFoundation.LibreOffice',
    url: 'https://www.libreoffice.org/',
    icons: ['https://cdn.simpleicons.org/libreoffice'],
    glyph: 'doc',
    color: '#16A34A',
    description: '무료 오픈소스 오피스 스위트'
  },
  {
    id: 'notion',
    category: 'productivity',
    name: 'Notion',
    type: 'winget',
    wingetId: 'Notion.Notion',
    url: 'https://www.notion.so/',
    icons: [
      'https://api.iconify.design/logos/notion-icon.svg',
      'https://cdn.simpleicons.org/notion'
    ],
    glyph: 'doc',
    color: '#18181B',
    description: '문서·DB 올인원 워크스페이스'
  },
  {
    id: 'obsidian',
    category: 'productivity',
    name: 'Obsidian',
    type: 'winget',
    wingetId: 'Obsidian.Obsidian',
    url: 'https://obsidian.md/',
    icons: [
      'https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/svg/obsidian.svg',
      'https://cdn.simpleicons.org/obsidian'
    ],
    glyph: 'doc',
    color: '#7C3AED',
    description: '로컬 마크다운 지식 관리 노트'
  },
  {
    id: 'sumatrapdf',
    category: 'productivity',
    name: 'SumatraPDF',
    type: 'winget',
    wingetId: 'SumatraPDF.SumatraPDF',
    url: 'https://www.sumatrapdfreader.org/',
    icons: ['https://www.google.com/s2/favicons?domain=sumatrapdfreader.org&sz=128'],
    glyph: 'book',
    color: '#D97706',
    description: '초경량 PDF·EPUB 뷰어'
  },

  // 6. 게이밍 · 런타임 (13)
  {
    id: 'battlenet',
    category: 'gaming',
    name: 'Battle.net',
    type: 'winget',
    wingetId: 'Blizzard.BattleNet',
    wingetLocation: 'C:\\Program Files (x86)\\Battle.net',
    url: 'https://www.blizzard.com/',
    icons: [
      'https://cdn.simpleicons.org/battledotnet',
      'https://www.google.com/s2/favicons?domain=battle.net&sz=128'
    ],
    glyph: 'gamepad',
    color: '#0074E0',
    description: '블리자드 게임 통합 런처'
  },
  {
    id: 'epic',
    category: 'gaming',
    name: 'Epic Games Launcher',
    type: 'winget',
    wingetId: 'EpicGames.EpicGamesLauncher',
    url: 'https://store.epicgames.com/',
    icons: ['https://cdn.simpleicons.org/epicgames'],
    glyph: 'gamepad',
    color: '#27272A',
    description: '에픽게임즈 스토어·무료 게임 런처'
  },
  {
    id: 'exitlag',
    category: 'gaming',
    name: 'ExitLag',
    type: 'direct',
    url: 'https://www.exitlag.com/download',
    icons: ['https://www.google.com/s2/favicons?domain=exitlag.com&sz=128'],
    glyph: 'bolt',
    color: '#E11D48',
    description: '해외 게임 핑 최적화 게이밍 VPN'
  },
  {
    id: 'gearup',
    category: 'gaming',
    name: 'GearUP Booster',
    type: 'direct',
    url: 'https://www.gearupbooster.com',
    icons: ['https://www.google.com/s2/favicons?domain=gearupbooster.com&sz=128'],
    glyph: 'rocket',
    color: '#EA580C',
    description: '온라인 게임 핑·지터 저감 부스터'
  },
  {
    id: 'modrinth',
    category: 'gaming',
    name: 'Modrinth Launcher',
    type: 'winget',
    wingetId: 'Modrinth.ModrinthApp',
    url: 'https://modrinth.com/app',
    icons: [
      'https://cdn.jsdelivr.net/gh/selfhst/icons@main/svg/modrinth.svg',
      'https://cdn.simpleicons.org/modrinth'
    ],
    glyph: 'gamepad',
    color: '#1BD96A',
    description: '마인크래프트 모드 원클릭 런처'
  },
  {
    id: 'noping',
    category: 'gaming',
    name: 'NoPing',
    type: 'direct',
    url: 'https://noping.com',
    icons: ['https://www.google.com/s2/favicons?domain=noping.com&sz=128'],
    glyph: 'signal',
    color: '#22C55E',
    description: '최단 경로 게임 핑 개선 터널링'
  },
  {
    id: 'nvidia-app',
    category: 'gaming',
    name: 'Nvidia App',
    type: 'direct',
    url: 'https://www.nvidia.com/ko-kr/software/nvidia-app/',
    icons: ['https://cdn.simpleicons.org/nvidia'],
    glyph: 'chip',
    color: '#76B900',
    description: '지포스 드라이버·녹화·최적화 앱'
  },
  {
    id: 'osu',
    category: 'gaming',
    name: 'osu!',
    type: 'winget',
    wingetId: 'ppy.osu',
    url: 'https://osu.ppy.sh/',
    icons: ['https://cdn.simpleicons.org/osu'],
    glyph: 'gamepad',
    color: '#FF66AA',
    description: '무료 오픈소스 PC 리듬 게임'
  },
  {
    id: 'outplayed',
    category: 'gaming',
    name: 'OutPlayed',
    type: 'direct',
    url: 'https://outplayed.tv',
    icons: [
      'https://cdn.simpleicons.org/overwolf',
      'https://www.google.com/s2/favicons?domain=outplayed.tv&sz=128'
    ],
    glyph: 'play',
    color: '#EF4444',
    description: '게임 킬·하이라이트 자동 녹화'
  },
  {
    id: 'riot-client',
    category: 'gaming',
    name: 'Riot Client',
    type: 'direct',
    url: 'https://www.riotgames.com/ko',
    icons: ['https://cdn.simpleicons.org/riotgames'],
    glyph: 'gamepad',
    color: '#D13639',
    description: '롤·발로란트 라이엇 통합 런처'
  },
  {
    id: 'steam',
    category: 'gaming',
    name: 'Steam',
    type: 'winget',
    wingetId: 'Valve.Steam',
    url: 'https://store.steampowered.com/',
    icons: [
      'https://cdn.simpleicons.org/steam',
      'https://api.iconify.design/logos/steam.svg'
    ],
    glyph: 'gamepad',
    color: '#1B2838',
    description: 'PC 최대 디지털 게임 스토어'
  },
  {
    id: 'valorant-tracker',
    category: 'gaming',
    name: 'Valorant Tracker',
    type: 'direct',
    url: 'https://tracker.gg/valorant/app',
    icons: [
      'https://cdn.simpleicons.org/valorant',
      'https://www.google.com/s2/favicons?domain=tracker.gg&sz=128'
    ],
    glyph: 'gamepad',
    color: '#FF4655',
    description: '발로란트 실시간 전적 오버레이'
  },
  {
    id: 'vcredist',
    category: 'gaming',
    name: 'VC++ 2015-2022 (x64)',
    type: 'winget',
    wingetId: 'Microsoft.VCRedist.2015+.x64',
    url: 'https://learn.microsoft.com/cpp/windows/latest-supported-vc-redist',
    icons: [
      'https://api.iconify.design/logos/microsoft-icon.svg',
      'https://api.iconify.design/logos/c-plusplus.svg'
    ],
    glyph: 'package',
    color: '#6D28D9',
    description: '게임·앱 실행 필수 C++ 런타임'
  },

  // 7. 보안 · 네트워크 (11)
  {
    id: 'tablecloth',
    category: 'security',
    name: 'TableCloth (식탁보)',
    recommended: true,
    type: 'direct',
    requiresSandbox: true,
    url: 'https://yourtablecloth.app',
    preCommand:
      'Enable-WindowsOptionalFeature -FeatureName "Containers-DisposableClientVM" -All -Online -NoRestart',
    icons: ['https://www.google.com/s2/favicons?domain=yourtablecloth.app&sz=128'],
    glyph: 'shield',
    color: '#0D9488',
    description: '은행 보안프로그램 격리 실행'
  },
  {
    id: '1password',
    category: 'security',
    name: '1Password',
    type: 'winget',
    wingetId: 'AgileBits.1Password',
    url: 'https://1password.com/',
    icons: [
      'https://api.iconify.design/logos/1password-icon.svg',
      'https://cdn.simpleicons.org/1password'
    ],
    glyph: 'shield',
    color: '#0094F5',
    description: '패스키·비밀번호 통합 관리자'
  },
  {
    id: 'bitwarden',
    category: 'security',
    name: 'Bitwarden',
    type: 'winget',
    wingetId: 'Bitwarden.Bitwarden',
    url: 'https://bitwarden.com/',
    icons: [
      'https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/svg/bitwarden.svg',
      'https://cdn.simpleicons.org/bitwarden'
    ],
    glyph: 'shield',
    color: '#175DDC',
    description: '오픈소스 비밀번호·2FA 관리자'
  },
  {
    id: 'warp',
    category: 'security',
    name: 'Cloudflare WARP',
    type: 'winget',
    wingetId: 'Cloudflare.Warp',
    url: 'https://one.one.one.one/',
    icons: [
      'https://api.iconify.design/logos/cloudflare-icon.svg',
      'https://cdn.simpleicons.org/cloudflare'
    ],
    glyph: 'cloud',
    color: '#F38020',
    description: '1.1.1.1 DNS 암호화·우회 클라이언트'
  },
  {
    id: 'expressvpn',
    category: 'security',
    name: 'ExpressVPN',
    type: 'winget',
    wingetId: 'ExpressVPN.ExpressVPN',
    url: 'https://www.expressvpn.com/',
    icons: ['https://cdn.simpleicons.org/expressvpn'],
    glyph: 'shield',
    color: '#DA3940',
    description: '고속 글로벌 서버 보안 VPN'
  },
  {
    id: 'localsend',
    category: 'security',
    name: 'LocalSend',
    type: 'winget',
    wingetId: 'LocalSend.LocalSend',
    url: 'https://localsend.org/',
    icons: [
      'https://cdn.jsdelivr.net/gh/selfhst/icons@main/svg/localsend.svg',
      'https://www.google.com/s2/favicons?domain=localsend.org&sz=128'
    ],
    glyph: 'signal',
    color: '#10B981',
    description: '같은 와이파이 기기 간 파일 전송'
  },
  {
    id: 'nordvpn',
    category: 'security',
    name: 'NordVPN',
    type: 'winget',
    wingetId: 'NordSecurity.NordVPN',
    url: 'https://nordvpn.com/download/windows/',
    icons: ['https://cdn.simpleicons.org/nordvpn'],
    glyph: 'shield',
    color: '#4687FF',
    description: '위협 방지 지원 글로벌 보안 VPN'
  },
  {
    id: 'parsec',
    category: 'security',
    name: 'Parsec',
    type: 'winget',
    wingetId: 'Parsec.Parsec',
    url: 'https://parsec.app/',
    icons: ['https://avatars.githubusercontent.com/u/22990620?s=200&v=4'],
    glyph: 'signal',
    color: '#E11D48',
    description: '60fps 초저지연 원격 제어·게이밍'
  },
  {
    id: 'rustdesk',
    category: 'security',
    name: 'RustDesk',
    type: 'direct',
    url: 'https://github.com/rustdesk/rustdesk/releases/latest',
    icons: [
      'https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/svg/rustdesk.svg',
      'https://cdn.simpleicons.org/rustdesk'
    ],
    glyph: 'signal',
    color: '#2563EB',
    description: '오픈소스 원격 데스크톱 제어'
  },
  {
    id: 'surfshark',
    category: 'security',
    name: 'Surfshark',
    type: 'winget',
    wingetId: 'Surfshark.Surfshark',
    url: 'https://surfshark.com/',
    icons: ['https://cdn.simpleicons.org/surfshark'],
    glyph: 'shield',
    color: '#1EC9C3',
    description: '무제한 기기 연결 지원 보안 VPN'
  },
  {
    id: 'tailscale',
    category: 'security',
    name: 'Tailscale',
    type: 'winget',
    wingetId: 'Tailscale.Tailscale',
    url: 'https://tailscale.com/',
    icons: [
      'https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/svg/tailscale.svg',
      'https://cdn.simpleicons.org/tailscale'
    ],
    glyph: 'signal',
    color: '#27272A',
    description: '간편한 개인 기기·서버 메시 VPN'
  },

  // 8. 하드웨어 · 시스템 점검 (9)
  {
    id: 'logitech-omm',
    category: 'hardware',
    name: 'Logitech Onboard Memory Manager',
    recommended: true,
    type: 'direct',
    url: 'https://support.logi.com/hc/en-sg/articles/360059641133-Onboard-Memory-Manager',
    icons: [
      'https://cdn.simpleicons.org/logitechg/00B8FC',
      'https://api.iconify.design/simple-icons/logitechg.svg?color=%2300b8fc',
      'https://cdn.simpleicons.org/logitechg'
    ],
    glyph: 'chip',
    color: '#00B8FC',
    description: '로지텍 마우스 온보드 설정기'
  },
  {
    id: 'amd-chipset',
    category: 'hardware',
    name: 'AMD Chipset Driver',
    type: 'direct',
    url: 'https://www.amd.com/ko/support/download/drivers.html',
    icons: ['https://cdn.simpleicons.org/amd'],
    glyph: 'chip',
    color: '#ED1C24',
    description: '라이젠 CPU 공식 칩셋 드라이버'
  },
  {
    id: 'cpuz',
    category: 'hardware',
    name: 'CPU-Z',
    type: 'winget',
    wingetId: 'CPUID.CPU-Z',
    url: 'https://www.cpuid.com/softwares/cpu-z.html',
    icons: ['https://www.google.com/s2/favicons?domain=cpuid.com&sz=128'],
    glyph: 'chip',
    color: '#7C3AED',
    description: 'CPU·메인보드·RAM 사양 확인'
  },
  {
    id: 'crystaldiskinfo',
    category: 'hardware',
    name: 'CrystalDiskInfo',
    type: 'winget',
    wingetId: 'CrystalDewWorld.CrystalDiskInfo',
    url: 'https://crystalmark.info/en/software/crystaldiskinfo/',
    icons: ['https://www.google.com/s2/favicons?domain=crystalmark.info&sz=128'],
    glyph: 'disk',
    color: '#0284C7',
    description: 'SSD·HDD 수명 및 온도 점검'
  },
  {
    id: 'hwinfo',
    category: 'hardware',
    name: 'HWiNFO',
    type: 'winget',
    wingetId: 'REALiX.HWiNFO',
    url: 'https://www.hwinfo.com/',
    icons: ['https://www.google.com/s2/favicons?domain=hwinfo.com&sz=128'],
    glyph: 'gauge',
    color: '#0369A1',
    description: 'CPU·GPU 정밀 센서 모니터링'
  },
  {
    id: 'logitech-ghub',
    category: 'hardware',
    name: 'Logitech G HUB',
    type: 'winget',
    wingetId: 'Logitech.GHUB',
    url: 'https://www.logitechg.com/ko-kr/innovation/g-hub.html',
    icons: [
      'https://cdn.simpleicons.org/logitechg/00B8FC',
      'https://api.iconify.design/simple-icons/logitechg.svg?color=%2300b8fc',
      'https://cdn.simpleicons.org/logitechg'
    ],
    glyph: 'gamepad',
    color: '#0096D6',
    description: '로지텍 G 주변기기 통합 제어'
  },
  {
    id: 'occt',
    category: 'hardware',
    name: 'OCCT',
    type: 'winget',
    wingetId: 'OCBase.OCCT.Personal',
    url: 'https://www.ocbase.com/',
    icons: ['https://www.google.com/s2/favicons?domain=ocbase.com&sz=128'],
    glyph: 'gauge',
    color: '#DC2626',
    description: 'CPU·GPU·RAM 안정성 부하 테스트'
  },
  {
    id: 'steelseries-gg',
    category: 'hardware',
    name: 'SteelSeries GG',
    type: 'winget',
    wingetId: 'SteelSeries.GG',
    url: 'https://steelseries.com/gg',
    icons: ['https://cdn.simpleicons.org/steelseries'],
    glyph: 'gamepad',
    color: '#FF5200',
    description: '스틸시리즈 기기·Sonar 믹서'
  },
  {
    id: 'wiztree',
    category: 'hardware',
    name: 'WizTree',
    type: 'winget',
    wingetId: 'AntibodySoftware.WizTree',
    url: 'https://diskanalyzer.com/',
    icons: ['https://www.google.com/s2/favicons?domain=diskanalyzer.com&sz=128'],
    glyph: 'disk',
    color: '#16A34A',
    description: '초고속 디스크 용량 트리맵 분석'
  },

  // 9. 개발 도구 · 터미널 (8)
  {
    id: 'cursor',
    category: 'dev',
    name: 'Cursor',
    type: 'winget',
    wingetId: 'Anysphere.Cursor',
    url: 'https://www.cursor.com/',
    icons: [
      'https://cdn.simpleicons.org/cursor/18181B',
      'https://www.google.com/s2/favicons?domain=cursor.com&sz=128'
    ],
    glyph: 'terminal',
    color: '#18181B',
    description: 'AI 기반 차세대 코드 에디터'
  },
  {
    id: 'antigravity',
    category: 'dev',
    name: 'Antigravity',
    type: 'winget',
    wingetId: 'Google.Antigravity',
    url: 'https://antigravity.google/',
    icons: [
      'https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/svg/google-antigravity.svg',
      'https://www.google.com/s2/favicons?domain=antigravity.google&sz=128',
      'https://api.iconify.design/logos/google-icon.svg'
    ],
    glyph: 'sparkle',
    color: '#4285F4',
    description: 'Google 에이전트 AI 개발 환경'
  },
  {
    id: 'claude-code',
    category: 'dev',
    name: 'Claude Code',
    type: 'winget',
    wingetId: 'Anthropic.ClaudeCode',
    url: 'https://docs.anthropic.com/en/docs/claude-code',
    icons: [
      'https://cdn.simpleicons.org/claude/D97757',
      'https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/svg/claude-ai.svg'
    ],
    glyph: 'terminal',
    color: '#D97757',
    description: '터미널 기반 AI 코딩 에이전트'
  },
  {
    id: 'docker',
    category: 'dev',
    name: 'Docker Desktop',
    type: 'winget',
    wingetId: 'Docker.DockerDesktop',
    url: 'https://www.docker.com/products/docker-desktop/',
    icons: [
      'https://api.iconify.design/logos/docker-icon.svg',
      'https://cdn.simpleicons.org/docker'
    ],
    glyph: 'package',
    color: '#2496ED',
    description: 'WSL2 기반 컨테이너 실행 환경'
  },
  {
    id: 'git',
    category: 'dev',
    name: 'Git',
    type: 'winget',
    wingetId: 'Git.Git',
    url: 'https://git-scm.com/',
    icons: [
      'https://api.iconify.design/logos/git-icon.svg',
      'https://cdn.simpleicons.org/git'
    ],
    glyph: 'terminal',
    color: '#F05032',
    description: '분산 버전 관리 및 Git Bash'
  },
  {
    id: 'termius',
    category: 'dev',
    name: 'Termius',
    type: 'winget',
    wingetId: 'Termius.Termius',
    url: 'https://termius.com/',
    icons: ['https://cdn.simpleicons.org/termius'],
    glyph: 'terminal',
    color: '#10B981',
    description: '모던 SSH·SFTP 원격 클라이언트'
  },
  {
    id: 'vscode',
    category: 'dev',
    name: 'Visual Studio Code',
    recommended: true,
    type: 'winget',
    wingetId: 'Microsoft.VisualStudioCode',
    url: 'https://code.visualstudio.com/',
    icons: [
      'https://api.iconify.design/logos/visual-studio-code.svg',
      'https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/svg/vscode.svg'
    ],
    glyph: 'terminal',
    color: '#007ACC',
    description: '표준 코드 에디터·확장 생태계'
  },
  {
    id: 'windows-terminal',
    category: 'dev',
    name: 'Windows Terminal',
    type: 'winget',
    wingetId: 'Microsoft.WindowsTerminal',
    url: 'https://github.com/microsoft/terminal',
    icons: ['https://api.iconify.design/logos/microsoft-windows-icon.svg'],
    glyph: 'terminal',
    color: '#27272A',
    description: '멀티 탭 통합 윈도우 터미널'
  },

  // 10. AI 데스크톱 앱 (5)
  {
    id: 'chatgpt',
    category: 'ai',
    name: 'ChatGPT',
    type: 'winget',
    wingetId: 'OpenAI.ChatGPT',
    url: 'https://openai.com/chatgpt/desktop/',
    icons: [
      'https://api.iconify.design/logos/openai-icon.svg',
      'https://cdn.simpleicons.org/openai'
    ],
    glyph: 'sparkle',
    color: '#10A37F',
    description: 'OpenAI 공식 AI 데스크톱 앱'
  },
  {
    id: 'claude',
    category: 'ai',
    name: 'Claude',
    type: 'winget',
    wingetId: 'Anthropic.Claude',
    url: 'https://claude.ai/download',
    icons: [
      'https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/svg/claude-ai.svg',
      'https://cdn.simpleicons.org/claude'
    ],
    glyph: 'sparkle',
    color: '#D97757',
    description: 'Anthropic 공식 AI 데스크톱 앱'
  },
  {
    id: 'gemini',
    category: 'ai',
    name: 'Gemini',
    type: 'direct',
    url: 'https://gemini.google.com',
    icons: [
      'https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/svg/google-gemini.svg',
      'https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/png/google-gemini.png',
      'https://api.iconify.design/logos/google-gemini.svg',
      'https://cdn.simpleicons.org/googlegemini'
    ],
    glyph: 'sparkle',
    color: '#4E86F5',
    description: 'Google Gemini 공식 AI 웹 앱'
  },
  {
    id: 'lmstudio',
    category: 'ai',
    name: 'LM Studio',
    type: 'winget',
    wingetId: 'ElementLabs.LMStudio',
    url: 'https://lmstudio.ai/',
    icons: [
      'https://cdn.jsdelivr.net/gh/selfhst/icons@main/svg/lm-studio.svg',
      'https://www.google.com/s2/favicons?domain=lmstudio.ai&sz=128'
    ],
    glyph: 'sparkle',
    color: '#6366F1',
    description: 'GUI 기반 로컬 LLM 실행기'
  },
  {
    id: 'ollama',
    category: 'ai',
    name: 'Ollama',
    type: 'winget',
    wingetId: 'Ollama.Ollama',
    url: 'https://ollama.com/',
    icons: [
      'https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/svg/ollama.svg',
      'https://cdn.simpleicons.org/ollama'
    ],
    glyph: 'terminal',
    color: '#18181B',
    description: 'CLI 기반 로컬 LLM 실행 엔진'
  }
];

export const RAW_TWEAKS = [
  {
    id: 'fileExt',
    title: '파일 확장명 표시',
    description: '탐색기에서 .exe, .zip 등 모든 파일의 확장자를 표시합니다.',
    explorerRestart: true,
    commands: [
      'reg add "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Advanced" /v HideFileExt /t REG_DWORD /d 0 /f'
    ]
  },
  {
    id: 'hiddenFiles',
    title: '숨김 파일 및 폴더 표시',
    description: 'AppData 등 숨김 처리된 시스템 폴더와 파일을 표시합니다.',
    explorerRestart: true,
    commands: [
      'reg add "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Advanced" /v Hidden /t REG_DWORD /d 1 /f'
    ]
  },
  {
    id: 'thisPC',
    title: "탐색기 실행 시 '내 PC'로 열기",
    description: '탐색기 실행 시 홈(즐겨찾기) 대신 드라이브 목록이 보이는 내 PC로 엽니다.',
    explorerRestart: true,
    commands: [
      'reg add "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Advanced" /v LaunchTo /t REG_DWORD /d 1 /f'
    ]
  },
  {
    id: 'disableQuickAccessRecent',
    title: '탐색기 즐겨찾기 최근 파일 · 자주 사용 폴더 표시 끄기',
    description: '파일 탐색기 홈 및 즐겨찾기에 최근 열어본 파일과 자주 사용하는 폴더 기록을 숨깁니다.',
    explorerRestart: true,
    commands: [
      'reg add "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer" /v ShowRecent /t REG_DWORD /d 0 /f',
      'reg add "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer" /v ShowFrequent /t REG_DWORD /d 0 /f'
    ]
  },
  {
    id: 'classicContextMenu',
    title: 'Windows 10 방식 우클릭 메뉴(클래식 컨텍스트 메뉴) 적용',
    description: 'Windows 11 우클릭 메뉴를 기존 Windows 10 전체 메뉴로 변경합니다. (구버전 및 최신 빌드 CLSID 2종 동시 적용)',
    explorerRestart: true,
    commands: [
      'reg add "HKCU\\Software\\Classes\\CLSID\\{86ca1aa0-34aa-4e8b-a509-50c905bae2a2}\\InprocServer32" /ve /f',
      'reg add "HKCU\\Software\\Classes\\CLSID\\{51668040-5e31-4023-bbe3-149163bd80f1}\\InprocServer32" /ve /f'
    ]
  },
  {
    id: 'taskbarLeft',
    title: '작업 표시줄 버튼 왼쪽 정렬',
    description: 'Windows 11 기본 중앙 정렬인 시작 메뉴와 작업 표시줄 아이콘을 왼쪽으로 정렬합니다.',
    explorerRestart: true,
    commands: [
      'reg add "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Advanced" /v TaskbarAl /t REG_DWORD /d 0 /f'
    ]
  },
  {
    id: 'hideWidgets',
    title: '작업 표시줄 위젯 숨기기',
    description: '작업 표시줄의 뉴스·날씨 위젯 아이콘을 숨겨 공간을 확보합니다.',
    explorerRestart: true,
    commands: [
      'reg add "HKLM\\SOFTWARE\\Policies\\Microsoft\\Dsh" /v AllowNewsAndInterests /t REG_DWORD /d 0 /f',
      'reg add "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Advanced" /v TaskbarDa /t REG_DWORD /d 0 /f 2>$null | Out-Null'
    ]
  },
  {
    id: 'hideSearch',
    title: '작업 표시줄 검색 상자 숨기기',
    description: '작업 표시줄의 검색 입력창과 돋보기 아이콘을 숨겨 깔끔하게 유지합니다.',
    explorerRestart: true,
    commands: [
      'reg add "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Search" /v SearchboxTaskbarMode /t REG_DWORD /d 0 /f'
    ]
  },
  {
    id: 'taskbarDateDay',
    title: '작업 표시줄 날짜·시간에 1글자 요일 추가',
    description: '우측 하단 시계의 짧은 날짜 형식에 1글자 요일(yyyy-MM-dd ddd)을 함께 표시합니다.',
    explorerRestart: true,
    commands: [
      'Set-ItemProperty -Path "HKCU:\\Control Panel\\International" -Name "sShortDate" -Value "yyyy-MM-dd ddd"'
    ]
  },
  {
    id: 'disableHibernate',
    title: '최대 절전 모드 비활성화',
    description: '최대 절전 모드를 끄고 C드라이브의 hiberfil.sys 점유 용량을 즉시 확보합니다.',
    explorerRestart: false,
    commands: ['powercfg -h off']
  },
  {
    id: 'highPerfPower',
    title: '고성능 / 최고의 성능 전원 옵션 활성화',
    description: '숨겨진 최고의 성능 전원 관리 옵션을 추가하고 즉시 활성화합니다.',
    explorerRestart: false,
    commands: [
      '$perfOut = powercfg -duplicatescheme e9a42b02-d5df-448d-aa00-03f14749eb61',
      'if ($perfOut -match "([0-9a-fA-F-]{36})") { powercfg /setactive $matches[1] } else { powercfg /setactive SCHEME_MIN }'
    ]
  },
  {
    id: 'disableDisplaySleep',
    title: '디스플레이 일정 시간 후 꺼짐 비활성화',
    description: '전원 연결 및 배터리 사용 시 화면 자동 꺼짐 시간을 모두 안 함(0)으로 설정합니다.',
    explorerRestart: false,
    commands: [
      'powercfg /change monitor-timeout-ac 0',
      'powercfg /change monitor-timeout-dc 0'
    ]
  },
  {
    id: 'mouseAccelOff',
    title: '마우스 가속(포인터 정확도 향상) 끄기',
    description: '제어판 마우스 [포인터 옵션] 창을 열어 포인터 정확도 향상(가속)을 직접 해제할 수 있도록 띄웁니다.',
    explorerRestart: false,
    commands: [
      'Start-Process control.exe -ArgumentList "main.cpl,,2"'
    ]
  },
  {
    id: 'keyboardFast',
    title: '키보드 재입력 시간(가장 짧게) · 반복 속도(가장 빠름) 설정',
    description: '제어판 [키보드 속성] 창을 열어 재입력 시간(가장 짧게)과 반복 속도(가장 빠름)를 직접 설정할 수 있도록 띄웁니다.',
    explorerRestart: false,
    commands: [
      'Start-Process control.exe -ArgumentList "keyboard"'
    ]
  },
  {
    id: 'disableGameDvr',
    title: 'GameDVR 및 백그라운드 게임 녹화 비활성화',
    description: '게임 프레임 드랍과 스터터링을 유발하는 Xbox Game Bar 백그라운드 녹화를 끕니다.',
    explorerRestart: false,
    commands: [
      'Set-ItemProperty -Path "HKCU:\\System\\GameConfigStore" -Name "GameDVR_Enabled" -Type DWord -Value 0 -Force',
      'New-Item -Path "HKCU:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\GameDVR" -Force | Out-Null',
      'Set-ItemProperty -Path "HKCU:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\GameDVR" -Name "AppCaptureEnabled" -Type DWord -Value 0 -Force',
      'New-Item -Path "HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows\\GameDVR" -Force | Out-Null',
      'Set-ItemProperty -Path "HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows\\GameDVR" -Name "AllowGameDVR" -Type DWord -Value 0 -Force'
    ]
  },
  {
    id: 'disableAdId',
    title: '맞춤형 광고 ID 비활성화',
    description: '앱 간 활동 추적을 통한 맞춤형 광고 식별자 수집을 비활성화합니다.',
    explorerRestart: false,
    commands: [
      'New-Item -Path "HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\AdvertisingInfo" -Force | Out-Null',
      'Set-ItemProperty -Path "HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\AdvertisingInfo" -Name "Enabled" -Type DWord -Value 0 -Force'
    ]
  },
  {
    id: 'pauseUpdate3000',
    title: '윈도우 업데이트 3000년까지 일시 정지',
    description: '수동으로 업데이트 재개를 누르거나 재설치하기 전까지 자동 업데이트를 차단합니다.',
    explorerRestart: false,
    commands: [
      '$wuPath = "HKLM:\\SOFTWARE\\Microsoft\\WindowsUpdate\\UX\\Settings"',
      'New-Item -Path $wuPath -Force | Out-Null',
      'Set-ItemProperty -Path $wuPath -Name "FlightSettingsMaxPauseDays" -Type DWord -Value 365250 -Force',
      'Set-ItemProperty -Path $wuPath -Name "PauseFeatureUpdatesStartTime" -Type String -Value "2024-01-01T00:00:00Z" -Force',
      'Set-ItemProperty -Path $wuPath -Name "PauseFeatureUpdatesEndTime" -Type String -Value "3000-01-01T00:00:00Z" -Force',
      'Set-ItemProperty -Path $wuPath -Name "PauseQualityUpdatesStartTime" -Type String -Value "2024-01-01T00:00:00Z" -Force',
      'Set-ItemProperty -Path $wuPath -Name "PauseQualityUpdatesEndTime" -Type String -Value "3000-01-01T00:00:00Z" -Force',
      'Set-ItemProperty -Path $wuPath -Name "PauseUpdatesStartTime" -Type String -Value "2024-01-01T00:00:00Z" -Force',
      'Set-ItemProperty -Path $wuPath -Name "PauseUpdatesExpiryTime" -Type String -Value "3000-01-01T00:00:00Z" -Force'
    ]
  },
  {
    id: 'hvciEnable',
    title: 'HVCI (메모리 무결성) 강제 활성화',
    description: '디펜더가 제거된 트윅 윈도우 환경에서 레지스트리로 VBS 및 HVCI를 강제 활성화합니다.',
    explorerRestart: false,
    commands: [
      'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\DeviceGuard" /v "EnableVirtualizationBasedSecurity" /t REG_DWORD /d 1 /f',
      'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\DeviceGuard" /v "RequirePlatformSecurityFeatures" /t REG_DWORD /d 1 /f',
      'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\DeviceGuard\\Scenarios\\HypervisorEnforcedCodeIntegrity" /v "Enabled" /t REG_DWORD /d 1 /f',
      'reg add "HKLM\\SYSTEM\\CurrentControlSet\\Control\\DeviceGuard\\Scenarios\\HypervisorEnforcedCodeIntegrity" /v "Locked" /t REG_DWORD /d 0 /f'
    ]
  }
];

export const PRESETS = [
  {
    id: 'basic',
    label: '기본',
    tagline: '꼭 필요한 것만 담았습니다.',
    apps: ['google-chrome', 'kakaotalk', 'potplayer'],
    tweaks: [
      'fileExt',
      'hiddenFiles',
      'thisPC',
      'disableQuickAccessRecent',
      'classicContextMenu',
      'taskbarLeft',
      'hideWidgets',
      'hideSearch',
      'taskbarDateDay',
      'mouseAccelOff',
      'keyboardFast',
      'disableGameDvr',
      'disableAdId'
    ]
  },
  {
    id: 'gaming',
    label: '게이밍',
    tagline: '최고의 프레임과 쾌적한 플레이를 위한 세팅입니다.',
    apps: [
      'google-chrome',
      'eartrumpet',
      'discord',
      'potplayer',
      'steam',
      'epic',
      'vcredist',
      'nvidia-app',
      'logitech-omm',
      'hwinfo'
    ],
    tweaks: [
      'fileExt',
      'classicContextMenu',
      'disableGameDvr',
      'mouseAccelOff',
      'keyboardFast',
      'highPerfPower',
      'disableDisplaySleep',
      'taskbarDateDay',
      'taskbarLeft'
    ]
  },
  {
    id: 'dev',
    label: '개발자',
    tagline: '에디터, 터미널, AI 코딩 환경까지 한 번에 준비합니다.',
    apps: [
      'google-chrome',
      'powertoys',
      'everything',
      'bandizip',
      'notepadpp',
      'discord',
      'vscode',
      'git',
      'windows-terminal',
      'docker',
      'termius',
      'claude-code',
      'antigravity',
      'claude',
      'obsidian'
    ],
    tweaks: [
      'fileExt',
      'hiddenFiles',
      'thisPC',
      'disableQuickAccessRecent',
      'classicContextMenu',
      'taskbarLeft',
      'taskbarDateDay',
      'keyboardFast',
      'disableAdId'
    ]
  },
  {
    id: 'office',
    label: '사무 · 업무',
    tagline: '문서 작업과 협업, 보안 환경에 최적화했습니다.',
    apps: [
      'google-chrome',
      'bandizip',
      'everything',
      'powertoys',
      'kakaotalk',
      'slack',
      'notion',
      'notepadpp',
      'ezpdf',
      'tablecloth'
    ],
    tweaks: [
      'fileExt',
      'thisPC',
      'disableQuickAccessRecent',
      'classicContextMenu',
      'taskbarLeft',
      'hideWidgets',
      'taskbarDateDay',
      'disableAdId'
    ]
  }
];
