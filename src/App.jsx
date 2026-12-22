import React, { useState, useEffect, useMemo, useCallback, useRef, memo } from 'react';

// ============================================================================
// 1. 전역 설정
// ============================================================================
const CONFIG = {
  siteName: 'How to Setting my Windows',
  siteUrl: 'https://win-settings.vercel.app',
  repoUrl: 'https://github.com/f1wr/win-settings',
  issueRequestUrl: 'https://github.com/f1wr/win-settings/issues',
  activationCmd: 'irm https://get.activated.win | iex',
  ps1PolicyCmd: 'Set-ExecutionPolicy RemoteSigned -Scope CurrentUser',
  genpUrl: 'https://wiki.dbzer0.com/genp-guides/',
  mzkUrl: 'https://malzero.xyz/download',
  guraUrl: 'https://teus.me'
};

// ============================================================================
// 2. 정적 데이터 정의 (10개 카테고리 · 84개 앱 · 18개 윈도우 초기 설정)
// ============================================================================
const CATEGORIES = [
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

const RAW_APPS = [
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

const RAW_TWEAKS = [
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

const PRESETS = [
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

// ============================================================================
// 3. Windows Install Guide 정적 데이터
// ============================================================================
const INSTALL_METHODS = [
  {
    id: 'rufus',
    tabLabel: 'Rufus',
    title: 'Rufus',
    badge: '가장 추천 · 제한 우회',
    summary:
      'Windows 11 ISO를 이용해 TPM 2.0·RAM·온라인 계정 요구·BitLocker 자동 암호화 등을 해제한 맞춤형 설치 USB를 제작합니다.',
    links: [
      { label: 'Rufus 공식 다운로드', url: 'https://rufus.ie/ko/' },
      { label: 'Windows 11 ISO 다운로드', url: 'https://www.microsoft.com/software-download/windows11' }
    ],
    steps: [
      'Microsoft 공식 페이지에서 Windows 11 디스크 이미지(ISO) 파일을 다운로드합니다.',
      '8GB 이상의 빈 USB를 연결하고 Rufus를 실행한 뒤 ISO 파일을 선택합니다. 파티션 방식은 GPT, 대상 시스템은 UEFI (비 CSM)로 설정합니다.',
      '[시작]을 클릭하면 나타나는 Windows 사용자 환경 설정 팝업에서 TPM 2.0·RAM 제한 제거, 온라인 Microsoft 계정 요구 제거, BitLocker 자동 장치 암호화 비활성화 등 원하는 옵션을 체크합니다.',
      '제작 완료 후 재부팅하여 아래 BIOS 부트 메뉴로 USB를 선택해 클린 설치를 진행합니다.'
    ]
  },
  {
    id: 'ventoy',
    tabLabel: 'Ventoy',
    title: 'Ventoy',
    badge: '멀티 부팅 · ISO 복사 방식',
    summary:
      'USB를 매번 포맷할 필요 없이 Ventoy 파티션에 여러 OS의 ISO 파일을 그대로 복사해 두고 부팅 시 선택해 설치할 수 있습니다.',
    links: [
      { label: 'Ventoy 공식 다운로드', url: 'https://www.ventoy.net/en/download.html' },
      { label: 'Secure Boot 공식 문서', url: 'https://www.ventoy.net/en/doc_secure.html' }
    ],
    steps: [
      'Ventoy2Disk.exe를 실행하고 상단 메뉴에서 Option > Secure Boot Support 체크 여부(v1.0.76 이상 기본 활성)와 Partition Style > GPT를 확인한 뒤 Install을 클릭합니다.',
      '설치가 끝나면 탐색기에 생성된 Ventoy 파티션에 Windows 11 ISO 파일을 그대로 복사합니다. (Linux 등 다른 ISO도 함께 넣어둘 수 있습니다.)',
      'USB로 부팅한 뒤 Ventoy 메뉴에서 원하는 Windows ISO를 선택해 설치를 진행합니다.'
    ],
    hasSecureBootGuide: true
  },
  {
    id: 'microsoft',
    tabLabel: 'Microsoft 공식 도구',
    title: 'Microsoft 공식 도구 (Media Creation Tool)',
    badge: '순정 권장 · 별도 프로그램 불필요',
    summary:
      '별도의 서드파티 프로그램 없이 Microsoft 공식 유틸리티만으로 가장 안전하게 순정 Windows 11 설치 USB를 만듭니다.',
    links: [
      { label: 'Microsoft 공식 다운로드', url: 'https://www.microsoft.com/software-download/windows11' }
    ],
    steps: [
      'Microsoft 공식 페이지에서 Windows 11 설치 미디어 만들기(MediaCreationTool)를 다운로드하여 실행합니다.',
      '사용권 계약에 동의한 뒤 언어(한국어)와 에디션(Windows 11)이 올바르게 선택되었는지 확인합니다.',
      '사용할 미디어에서 [USB 플래시 드라이브]를 선택하고 8GB 이상의 빈 USB 드라이브를 지정합니다.',
      '자동 다운로드 및 설치 USB 제작이 완료되면 재부팅하여 BIOS 부트 메뉴로 클린 설치를 진행합니다.'
    ]
  }
];

const VENTOY_MOK_STEPS = [
  '첫 부팅 시 파란색 Verification failed 창에서 Enter → Press any key to perform MOK management 화면에서 아무 키나 입력합니다.',
  'Enroll key from disk → VTOYEFI 파티션을 선택합니다.',
  'ENROLL_THIS_KEY_IN_MOKMANAGER.cer 파일을 선택합니다.',
  'Continue → Yes → Reboot을 선택합니다. (PC당 최초 1회만 진행하면 이후 Secure Boot를 끄지 않고 바로 부팅 가능합니다.)',
  '참고 팁: 일부 ThinkPad·Dell·Surface 등에서는 BIOS에서 Allow Microsoft 3rd-Party UEFI CA 옵션 활성화가 필요할 수 있습니다.'
];

const SETUP_COMMANDS = [
  { label: 'OOBE 네트워크 우회 (인터넷 없이 로컬 계정 생성)', cmd: 'oobe\\bypassnro' },
  { label: '로컬 계정 화면 즉시 호출 (최신 24H2+ 빌드용)', cmd: 'start ms-cxh:localonly' },
  { label: 'Windows 버전 및 빌드 확인', cmd: 'winver' },
  { label: '최대 절전 모드 끄기 (C드라이브 용량 확보)', cmd: 'powercfg -h off' }
];

const BIOS_SHORTCUTS = [
  { vendor: 'ASUS', bios: 'F2 / Del', bootMenu: 'F8' },
  { vendor: 'MSI', bios: 'Del', bootMenu: 'F11' },
  { vendor: 'GIGABYTE', bios: 'Del', bootMenu: 'F12' },
  { vendor: 'ASRock', bios: 'F2 / Del', bootMenu: 'F11' },
  { vendor: '삼성 (Samsung)', bios: 'F2', bootMenu: 'F10' },
  { vendor: 'LG (그램 등)', bios: 'F2', bootMenu: 'F10' },
  { vendor: 'Lenovo', bios: 'F1 / F2', bootMenu: 'F12' },
  { vendor: 'HP', bios: 'F10 / Esc', bootMenu: 'F9' },
  { vendor: 'Dell', bios: 'F2', bootMenu: 'F12' }
];

const INSTALL_FAQS = [
  {
    q: '부팅 메뉴에서 설치 USB가 보이지 않아요.',
    a: 'USB가 PC 뒷면 메인보드 직결 포트에 꽂혀 있는지 확인하세요. BIOS에서 Fast Boot(빠른 부팅)를 끄거나, UEFI 부팅 옵션이 활성화되어 있는지 점검한 뒤 다른 USB 포트로 다시 시도해 보세요.'
  },
  {
    q: '"이 디스크에 Windows를 설치할 수 없습니다 (GPT/MBR 오류)"가 뜹니다.',
    a: '해당 드라이브에 중요한 데이터가 없다면 설치 화면에서 Shift + F10을 열고 diskpart → list disk → select disk [번호] → clean → convert gpt 순서로 입력하면 해결됩니다. (clean 실행 시 해당 디스크 전체가 초기화되니 번호를 꼭 확인하세요.)'
  },
  {
    q: 'oobe\\bypassnro 명령어가 먹히지 않는 최신 빌드예요.',
    a: '최신 Windows 11 빌드에서는 bypassnro 스크립트가 제거된 경우가 있습니다. Shift + F10으로 연 명령 프롬프트에서 start ms-cxh:localonly를 입력하면 로컬 계정 생성 창이 바로 열립니다.'
  },
  {
    q: '설치 직후 인터넷(Wi-Fi/유선랜)이 안 잡혀요.',
    a: '설치 전 USB에 담아둔 메인보드 제조사 랜카드 드라이버를 먼저 설치하세요. 스마트폰을 USB 테더링으로 PC에 연결해 Windows 업데이트로 드라이버를 받는 방법도 매우 빠릅니다.'
  }
];

// ============================================================================
// 3-B. Windows Driver Hub 정적 데이터
// ============================================================================
const DRIVER_INSTALL_ORDER = [
  {
    step: '01',
    title: '메인보드 칩셋',
    desc: 'CPU·PCIe·USB 컨트롤러가 제 성능을 내도록 가장 먼저 설치합니다.'
  },
  {
    step: '02',
    title: '그래픽카드 (GPU)',
    desc: '게임 성능과 고주사율·다중 모니터 출력을 위해 공식 드라이버를 설치합니다.'
  },
  {
    step: '03',
    title: '랜 / Wi-Fi · 오디오',
    desc: '메인보드 지원 페이지 또는 자동 감지 도구로 네트워크와 사운드를 마무리합니다.'
  }
];

const DRIVER_ESSENTIALS = [
  {
    id: 'nvidia-app-driver',
    vendor: 'NVIDIA',
    category: 'GPU',
    name: 'NVIDIA App (지포스 드라이버)',
    badge: '자동 감지 · 권장',
    description: 'RTX / GTX 시리즈 최신 Game Ready 드라이버 자동 설치 및 업데이트',
    url: 'https://www.nvidia.com/ko-kr/software/nvidia-app/',
    color: '#76B900',
    matchKeywords: { gpu: ['nvidia', 'geforce', 'rtx', 'gtx', 'quadro'] }
  },
  {
    id: 'nvidia-manual-driver',
    vendor: 'NVIDIA',
    category: 'GPU',
    name: 'NVIDIA 공식 드라이버 수동 검색',
    badge: '드라이버 단독',
    description: 'NVIDIA App 없이 순수 그래픽 드라이버(.exe)만 직접 검색해 다운로드',
    url: 'https://www.nvidia.com/ko-kr/drivers/',
    color: '#76B900',
    matchKeywords: { gpu: ['nvidia', 'geforce', 'rtx', 'gtx', 'quadro'] }
  },
  {
    id: 'amd-adrenalin',
    vendor: 'AMD',
    category: 'GPU · 통합',
    name: 'AMD Adrenalin & 자동 감지 도구',
    badge: '자동 감지 · 권장',
    description: 'Radeon 그래픽카드 및 Ryzen 내장 그래픽·칩셋을 한 번에 감지해 설치',
    url: 'https://www.amd.com/ko/support/download/drivers.html',
    color: '#ED1C24',
    matchKeywords: { gpu: ['amd', 'radeon'], cpu: ['amd', 'ryzen'] }
  },
  {
    id: 'amd-chipset-driver',
    vendor: 'AMD',
    category: '칩셋',
    name: 'AMD Ryzen 칩셋 드라이버',
    badge: '라이젠 필수',
    description: 'AM4 / AM5 메인보드 전원 관리·코어 스케줄링 최적화 필수 드라이버',
    url: 'https://www.amd.com/ko/support/download/drivers.html',
    color: '#ED1C24',
    matchKeywords: { cpu: ['amd', 'ryzen'] }
  },
  {
    id: 'intel-dsa',
    vendor: 'Intel',
    category: '칩셋 · Wi-Fi · GPU',
    name: 'Intel 드라이버 및 지원 도우미 (DSA)',
    badge: '자동 감지 · 권장',
    description: '인텔 칩셋, Wi-Fi, 블루투스, 내장/Arc 그래픽 드라이버를 자동으로 검색·설치',
    url: 'https://www.intel.co.kr/content/www/kr/ko/support/detect.html',
    color: '#0071C5',
    matchKeywords: {
      cpu: ['intel'],
      gpu: ['intel', 'uhd', 'iris', 'arc'],
      net: ['intel']
    }
  },
  {
    id: 'intel-download-center',
    vendor: 'Intel',
    category: 'GPU · 칩셋',
    name: 'Intel 공식 다운로드 센터',
    badge: '수동 검색',
    description: 'Intel Arc 그래픽, 유선랜(I225/I226), 무선랜(AX200/BE200) 드라이버 직접 다운로드',
    url: 'https://www.intel.co.kr/content/www/kr/ko/download-center/home.html',
    color: '#0071C5',
    matchKeywords: { gpu: ['intel', 'arc'], net: ['intel'] }
  }
];

const MOTHERBOARD_VENDORS = [
  {
    id: 'asus',
    name: 'ASUS',
    sub: 'ROG · TUF · PRIME · 노트북',
    url: 'https://www.asus.com/kr/support/download-center/',
    keywords: ['asus', 'asustek']
  },
  {
    id: 'msi',
    name: 'MSI',
    sub: 'MPG · MAG · PRO · 노트북',
    url: 'https://kr.msi.com/support/download',
    keywords: ['msi', 'micro-star']
  },
  {
    id: 'gigabyte',
    name: 'GIGABYTE',
    sub: 'AORUS · Gaming · Ultra Durable',
    url: 'https://www.gigabyte.com/kr/Support',
    keywords: ['gigabyte', 'aorus']
  },
  {
    id: 'asrock',
    name: 'ASRock',
    sub: 'Taichi · Steel Legend · Phantom',
    url: 'https://www.asrock.com/support/index.kr.asp',
    keywords: ['asrock']
  },
  {
    id: 'samsung',
    name: '삼성전자 (Samsung)',
    sub: '갤럭시 북 · Samsung Update',
    url: 'https://www.samsungsvc.co.kr/download',
    keywords: ['samsung']
  },
  {
    id: 'lg',
    name: 'LG전자',
    sub: 'LG 그램 · 울트라PC · LG Update',
    url: 'https://www.lge.co.kr/support/product-manuals',
    keywords: ['lg electronics', 'lg ']
  },
  {
    id: 'lenovo',
    name: 'Lenovo',
    sub: 'ThinkPad · Legion · IdeaPad',
    url: 'https://pcsupport.lenovo.com/kr/ko/',
    keywords: ['lenovo']
  },
  {
    id: 'hp',
    name: 'HP',
    sub: 'OMEN · Victus · Pavilion',
    url: 'https://support.hp.com/kr-ko/drivers',
    keywords: ['hp', 'hewlett']
  },
  {
    id: 'dell',
    name: 'Dell',
    sub: 'XPS · Alienware · Inspiron',
    url: 'https://www.dell.com/support/home/ko-kr',
    keywords: ['dell']
  }
];

const DRIVER_UTILITIES = [
  {
    id: 'realtek-lan',
    name: 'Realtek 유선랜(PCIe) 드라이버',
    badge: '네트워크',
    description: '대부분의 메인보드에 탑재된 Realtek 1G / 2.5G 유선랜 공식 드라이버',
    url: 'https://www.realtek.com/Download/List?cate_id=584',
    matchKeywords: { net: ['realtek'] }
  },
  {
    id: 'ddu',
    name: 'DDU (Display Driver Uninstaller)',
    badge: '클린 제거',
    description: '그래픽카드 교체 또는 드라이버 충돌 시 잔여 파일·레지스트리를 완전히 제거',
    url: 'https://www.wagnardsoft.com/display-driver-uninstaller-DDU-',
    matchKeywords: {}
  },
  {
    id: 'nvcleanstall',
    name: 'NVCleanstall',
    badge: 'NVIDIA 경량화',
    description: 'NVIDIA 드라이버에서 텔레메트리 등 불필요한 구성 요소를 빼고 깔끔하게 설치',
    url: 'https://www.techpowerup.com/nvcleanstall/',
    matchKeywords: { gpu: ['nvidia', 'geforce', 'rtx', 'gtx'] }
  },
  {
    id: 'snappy-origin',
    name: 'Snappy Driver Installer Origin',
    badge: '오프라인 통합',
    description: '구형 PC나 드라이버를 찾기 어려운 장치의 드라이버를 오픈소스로 검색·설치',
    url: 'https://www.glenn.delahoy.com/snappy-driver-installer-origin/',
    matchKeywords: {}
  }
];

const SAMPLE_SPECS = [
  {
    label: 'AMD + NVIDIA + ASUS 예시',
    cpu: 'AMD Ryzen 7 7800X3D 8-Core Processor',
    gpu: 'NVIDIA GeForce RTX 4070 SUPER',
    mb: 'ASUSTeK COMPUTER INC. TUF GAMING B650-PLUS WIFI',
    net: 'Realtek PCIe 2.5GbE Family Controller, MediaTek Wi-Fi 6E'
  },
  {
    label: 'Intel + AMD + MSI 예시',
    cpu: '14th Gen Intel(R) Core(TM) i5-14600K',
    gpu: 'AMD Radeon RX 7800 XT',
    mb: 'Micro-Star International Co., Ltd. MAG B760 TOMAHAWK WIFI',
    net: 'Intel(R) Wi-Fi 6E AX211, Realtek PCIe 2.5GbE'
  }
];

// ============================================================================
// 4. 모듈 로드 시 1회 사전 연산 (O(1) 조회 · 사전 정렬 · 검색 키 캐싱)
// ============================================================================
const KO_COLLATOR = new Intl.Collator('ko-KR', { sensitivity: 'base', numeric: true });
const EN_COLLATOR = new Intl.Collator('en', { sensitivity: 'base', numeric: true });
const CATEGORY_TITLE_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.title]));

const APPS = RAW_APPS.map((app) => ({
  ...app,
  categoryTitle: CATEGORY_TITLE_MAP[app.category] || '',
  _searchKey: [
    app.name,
    app.description,
    app.wingetId || '',
    CATEGORY_TITLE_MAP[app.category] || ''
  ]
    .join(' ')
    .toLowerCase()
}));

const TWEAKS = RAW_TWEAKS.map((tweak) => ({
  ...tweak,
  _searchKey: `${tweak.title} ${tweak.description}`.toLowerCase()
}));

const APP_BY_ID = new Map(APPS.map((app) => [app.id, app]));
const TWEAK_BY_ID = new Map(TWEAKS.map((tweak) => [tweak.id, tweak]));

// 카테고리별 3단계 정렬: 1) 추천 우선 -> 2) 영어/비한글 이름순(A-Z) -> 3) 한글 이름순(가나다)
const isKoreanStart = (name) => /^[가-힣]/.test(name.trim());

const PRE_SORTED_CATEGORIES = CATEGORIES.map((cat) => ({
  ...cat,
  apps: APPS.filter((app) => app.category === cat.id).sort((a, b) => {
    const aRec = a.recommended ? 1 : 0;
    const bRec = b.recommended ? 1 : 0;
    if (aRec !== bRec) return bRec - aRec;

    const aKo = isKoreanStart(a.name) ? 1 : 0;
    const bKo = isKoreanStart(b.name) ? 1 : 0;
    if (aKo !== bKo) return aKo - bKo;

    return aKo === 0
      ? EN_COLLATOR.compare(a.name, b.name)
      : KO_COLLATOR.compare(a.name, b.name);
  })
}));

// ============================================================================
// 5. 순수 인라인 SVG 아이콘 & 벡터 폴백 글리프
// ============================================================================
const IconTerminal = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="4 17 10 11 4 5" />
    <line x1="12" y1="19" x2="20" y2="19" />
  </svg>
);

const IconSearch = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.3-4.3" />
  </svg>
);

const IconSun = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
  </svg>
);

const IconMoon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
  </svg>
);

const IconCopy = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
  </svg>
);

const IconCheck = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const IconPlus = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

const IconX = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </svg>
);

const IconLink = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
  </svg>
);

const IconDownload = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);

const IconExternal = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <polyline points="15 3 21 3 21 9" />
    <line x1="10" y1="14" x2="21" y2="3" />
  </svg>
);

const IconCode = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="16 18 22 12 16 6" />
    <polyline points="8 6 2 12 8 18" />
  </svg>
);

const IconShield = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
  </svg>
);

const IconStar = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2.5l2.9 5.88 6.5.94-4.7 4.58 1.11 6.47L12 17.3l-5.81 3.07 1.11-6.47-4.7-4.58 6.5-.94L12 2.5z" />
  </svg>
);

const IconKey = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="7.5" cy="15.5" r="5.5" />
    <path d="m21 2-9.6 9.6" />
    <path d="m15.5 7.5 3 3L22 7l-3-3" />
  </svg>
);

const IconChevronDown = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m6 9 6 6 6-6" />
  </svg>
);

const IconArrowRight = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14" />
    <path d="m12 5 7 7-7 7" />
  </svg>
);

const IconZoomIn = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
    <line x1="11" y1="8" x2="11" y2="14" />
    <line x1="8" y1="11" x2="14" y2="11" />
  </svg>
);

const IconCpu = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="6" y="6" width="12" height="12" rx="2" />
    <rect x="9" y="9" width="6" height="6" />
    <path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 15h3M1 9h3M1 15h3" />
  </svg>
);

// 커스텀 벡터 SVG 폴백 글리프
function FallbackGlyph({ glyph, color, className }) {
  const strokeProps = {
    className,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: color || '#0071e3',
    strokeWidth: '2',
    strokeLinecap: 'round',
    strokeLinejoin: 'round'
  };

  switch (glyph) {
    case 'speaker':
      return (
        <svg {...strokeProps}>
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
        </svg>
      );
    case 'grid':
      return (
        <svg {...strokeProps}>
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case 'archive':
      return (
        <svg {...strokeProps}>
          <rect width="20" height="5" x="2" y="3" rx="1" />
          <path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" />
          <path d="M10 12h4" />
        </svg>
      );
    case 'search':
      return (
        <svg {...strokeProps}>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-4.2-4.2" />
        </svg>
      );
    case 'sparkle':
      return (
        <svg {...strokeProps}>
          <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z" />
        </svg>
      );
    case 'download':
      return (
        <svg {...strokeProps}>
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
      );
    case 'cloud':
      return (
        <svg {...strokeProps}>
          <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
        </svg>
      );
    case 'package':
      return (
        <svg {...strokeProps}>
          <path d="M16.5 9.4 7.55 4.24" />
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
          <polyline points="3.29 7 12 12 20.71 7" />
          <line x1="12" y1="22" x2="12" y2="12" />
        </svg>
      );
    case 'chip':
      return (
        <svg {...strokeProps}>
          <rect x="6" y="6" width="12" height="12" rx="2" />
          <path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 15h3M1 9h3M1 15h3" />
        </svg>
      );
    case 'play':
      return (
        <svg {...strokeProps}>
          <circle cx="12" cy="12" r="9" />
          <polygon points="10 8 16 12 10 16 10 8" fill={color || '#0071e3'} />
        </svg>
      );
    case 'palette':
      return (
        <svg {...strokeProps}>
          <circle cx="12" cy="12" r="9" />
          <circle cx="9" cy="10" r="1" fill={color || '#0071e3'} />
          <circle cx="15" cy="10" r="1" fill={color || '#0071e3'} />
          <circle cx="12" cy="15" r="1" fill={color || '#0071e3'} />
        </svg>
      );
    case 'doc':
      return (
        <svg {...strokeProps}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="8" y1="13" x2="16" y2="13" />
          <line x1="8" y1="17" x2="13" y2="17" />
        </svg>
      );
    case 'book':
      return (
        <svg {...strokeProps}>
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </svg>
      );
    case 'bolt':
      return (
        <svg {...strokeProps}>
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
        </svg>
      );
    case 'rocket':
      return (
        <svg {...strokeProps}>
          <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
          <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
        </svg>
      );
    case 'signal':
      return (
        <svg {...strokeProps}>
          <path d="M5 12.55a11 11 0 0 1 14.08 0" />
          <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
          <line x1="12" y1="20" x2="12.01" y2="20" />
        </svg>
      );
    case 'disk':
      return (
        <svg {...strokeProps}>
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <circle cx="12" cy="11" r="3" />
          <line x1="7" y1="17" x2="17" y2="17" />
        </svg>
      );
    case 'gauge':
      return (
        <svg {...strokeProps}>
          <path d="m12 14 4-4" />
          <path d="M3.34 19a10 10 0 1 1 17.32 0" />
        </svg>
      );
    case 'terminal':
      return (
        <svg {...strokeProps}>
          <polyline points="4 17 10 11 4 5" />
          <line x1="12" y1="19" x2="20" y2="19" />
        </svg>
      );
    case 'chat':
      return (
        <svg {...strokeProps}>
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      );
    case 'gamepad':
      return (
        <svg {...strokeProps}>
          <rect x="2" y="6" width="20" height="12" rx="4" />
          <line x1="6" y1="12" x2="10" y2="12" />
          <line x1="8" y1="10" x2="8" y2="14" />
          <circle cx="16" cy="11" r="1" fill={color || '#0071e3'} />
          <circle cx="18" cy="13" r="1" fill={color || '#0071e3'} />
        </svg>
      );
    case 'shield':
      return (
        <svg {...strokeProps}>
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
      );
    default:
      return (
        <svg {...strokeProps}>
          <circle cx="12" cy="12" r="9" />
          <path d="M2 12h20" />
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
      );
  }
}

// ============================================================================
// 6. Memoized AppIcon, AppCard, TweakCard 컴포넌트
// ============================================================================
const AppIcon = memo(function AppIcon({ app, size = 'md' }) {
  const [iconIndex, setIconIndex] = useState(0);

  const icons = app.icons || [];
  const currentUrl = iconIndex < icons.length ? icons[iconIndex] : null;

  const sizeMap = {
    xs: { box: 'h-6 w-6 rounded-full', pad: 'p-1', img: 'h-4 w-4' },
    sm: { box: 'h-7 w-7 rounded-lg sm:h-8 sm:w-8', pad: 'p-1 sm:p-1.5', img: 'h-full w-full' },
    md: { box: 'h-11 w-11 rounded-xl', pad: 'p-2', img: 'h-7 w-7' }
  };

  const dims = sizeMap[size] || sizeMap.md;
  const customBg = app.iconBg ? { backgroundColor: app.iconBg } : undefined;

  return (
    <div
      style={customBg}
      className={`flex shrink-0 items-center justify-center overflow-hidden shadow-xs ${
        app.iconBg ? '' : 'border border-black/5 bg-white'
      } ${dims.box} ${dims.pad}`}
    >
      {currentUrl ? (
        <img
          src={currentUrl}
          alt={app.name}
          loading="lazy"
          decoding="async"
          onError={() => setIconIndex((prev) => prev + 1)}
          className={`${dims.img} object-contain`}
        />
      ) : (
        <FallbackGlyph glyph={app.glyph} color={app.color} className={dims.img} />
      )}
    </div>
  );
});

const AppCard = memo(function AppCard({ app, isSelected, darkMode, onToggle }) {
  const isDirect = app.type === 'direct';

  const handleKeyDown = (e) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      onToggle(app.id);
    }
  };

  return (
    <div
      role="checkbox"
      aria-checked={isSelected}
      tabIndex={0}
      onClick={() => onToggle(app.id)}
      onKeyDown={handleKeyDown}
      className={
        isSelected
          ? darkMode
            ? 'group flex cursor-pointer items-center gap-3.5 rounded-2xl bg-[#0071e3]/15 p-4 ring-2 ring-[#0071e3] transition select-none'
            : 'group flex cursor-pointer items-center gap-3.5 rounded-2xl bg-blue-50/50 p-4 ring-2 ring-[#0071e3] transition select-none'
          : darkMode
          ? 'group flex cursor-pointer items-center gap-3.5 rounded-2xl bg-zinc-900 p-4 transition select-none hover:bg-zinc-800/90'
          : 'group flex cursor-pointer items-center gap-3.5 rounded-2xl bg-[#f5f5f7] p-4 transition select-none hover:bg-[#eceef1]'
      }
    >
      <AppIcon app={app} size="md" />

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <h3 className="truncate text-[15px] font-semibold tracking-tight">{app.name}</h3>
          {app.recommended && (
            <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
              <span>•</span>
              <IconStar className="h-3 w-3" />
              <span>추천</span>
            </span>
          )}
        </div>
        <p
          className={
            darkMode
              ? 'mt-0.5 text-xs leading-snug text-zinc-400'
              : 'mt-0.5 text-xs leading-snug text-zinc-500'
          }
        >
          {app.description}
        </p>
        <div
          className={
            darkMode
              ? 'mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] text-zinc-500'
              : 'mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] text-zinc-400'
          }
        >
          <span>{app.categoryTitle}</span>
          <span>·</span>
          <span>
            {isDirect ? '직접 다운로드' : app.wingetSource === 'msstore' ? 'msstore' : 'winget'}
          </span>
          {app.wingetLocation && (
            <>
              <span>·</span>
              <span className={darkMode ? 'text-sky-400' : 'text-sky-600'}>경로 자동 지정</span>
            </>
          )}
          {app.noAdmin && (
            <>
              <span>·</span>
              <span className={darkMode ? 'text-amber-400' : 'text-amber-600'}>일반 권한</span>
            </>
          )}
          {app.requiresSandbox && (
            <>
              <span>·</span>
              <span className={darkMode ? 'text-teal-400' : 'text-teal-600'}>Sandbox 활성화</span>
            </>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        {isDirect && (
          <a
            href={app.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            title={`${app.name} 공식 다운로드`}
            className={
              darkMode
                ? 'flex h-7 w-7 items-center justify-center rounded-full text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100'
                : 'flex h-7 w-7 items-center justify-center rounded-full text-zinc-400 transition hover:bg-white hover:text-zinc-900'
            }
          >
            <IconExternal className="h-3.5 w-3.5" />
          </a>
        )}
        <div
          className={
            isSelected
              ? 'flex h-7 w-7 items-center justify-center rounded-full bg-[#0071e3] text-white transition'
              : darkMode
              ? 'flex h-7 w-7 items-center justify-center rounded-full border border-zinc-700 text-zinc-400 transition group-hover:border-zinc-500 group-hover:text-zinc-200'
              : 'flex h-7 w-7 items-center justify-center rounded-full border border-zinc-300 bg-white/70 text-zinc-500 transition group-hover:border-zinc-400 group-hover:text-zinc-800'
          }
        >
          {isSelected ? <IconCheck className="h-3.5 w-3.5" /> : <IconPlus className="h-3.5 w-3.5" />}
        </div>
      </div>
    </div>
  );
});

const TweakCard = memo(function TweakCard({ tweak, isSelected, darkMode, onToggle }) {
  const handleKeyDown = (e) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      onToggle(tweak.id);
    }
  };

  return (
    <div
      role="checkbox"
      aria-checked={isSelected}
      tabIndex={0}
      onClick={() => onToggle(tweak.id)}
      onKeyDown={handleKeyDown}
      className={
        isSelected
          ? darkMode
            ? 'group flex cursor-pointer items-center justify-between gap-3.5 rounded-2xl bg-[#0071e3]/15 p-4 ring-2 ring-[#0071e3] transition select-none'
            : 'group flex cursor-pointer items-center justify-between gap-3.5 rounded-2xl bg-blue-50/50 p-4 ring-2 ring-[#0071e3] transition select-none'
          : darkMode
          ? 'group flex cursor-pointer items-center justify-between gap-3.5 rounded-2xl bg-zinc-900 p-4 transition select-none hover:bg-zinc-800/90'
          : 'group flex cursor-pointer items-center justify-between gap-3.5 rounded-2xl bg-[#f5f5f7] p-4 transition select-none hover:bg-[#eceef1]'
      }
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-[15px] font-semibold tracking-tight">{tweak.title}</h3>
          {tweak.explorerRestart && (
            <span
              className={
                darkMode
                  ? 'rounded-full bg-zinc-800 px-2 py-0.5 text-[10px] font-medium text-zinc-400'
                  : 'rounded-full bg-white px-2 py-0.5 text-[10px] font-medium text-zinc-500'
              }
            >
              탐색기 재시작
            </span>
          )}
        </div>
        <p
          className={
            darkMode
              ? 'mt-1 text-xs leading-relaxed text-zinc-400'
              : 'mt-1 text-xs leading-relaxed text-zinc-500'
          }
        >
          {tweak.description}
        </p>
      </div>

      <div
        className={
          isSelected
            ? 'flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0071e3] text-white transition'
            : darkMode
            ? 'flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-zinc-700 text-zinc-400 transition group-hover:border-zinc-500 group-hover:text-zinc-200'
            : 'flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-zinc-300 bg-white/70 text-zinc-500 transition group-hover:border-zinc-400 group-hover:text-zinc-800'
        }
      >
        {isSelected ? <IconCheck className="h-3.5 w-3.5" /> : <IconPlus className="h-3.5 w-3.5" />}
      </div>
    </div>
  );
});

// ============================================================================
// 7. Windows Install Guide 페이지 컴포넌트
// ============================================================================
function InstallGuidePage({ darkMode, onCopyText, onGoToSetup }) {
  const [activeMethod, setActiveMethod] = useState('all'); // 'all' | 'rufus' | 'ventoy' | 'microsoft'
  const [gifError, setGifError] = useState(false);
  const [showGifModal, setShowGifModal] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    if (!showGifModal) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setShowGifModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showGifModal]);

  const visibleMethods = useMemo(() => {
    if (activeMethod === 'all') return INSTALL_METHODS;
    return INSTALL_METHODS.filter((m) => m.id === activeMethod);
  }, [activeMethod]);

  return (
    <main className="mx-auto max-w-4xl px-4 pt-12 pb-20 sm:px-6 sm:pt-16">
      {/* Guide Hero */}
      <section className="text-center">
        <span
          className={
            darkMode
              ? 'inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-3.5 py-1 text-xs font-semibold text-[#0071e3] ring-1 ring-zinc-800'
              : 'inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3.5 py-1 text-xs font-semibold text-[#0071e3]'
          }
        >
          Windows 10 / 11 Clean Install
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">
          Windows Install Guide
        </h1>
        <p
          className={
            darkMode
              ? 'mx-auto mt-4 max-w-2xl text-sm text-zinc-400 sm:text-base'
              : 'mx-auto mt-4 max-w-2xl text-sm text-zinc-500 sm:text-base'
          }
        >
          설치 USB 제작 방식 3가지(Rufus · Ventoy · Microsoft 공식 도구)부터
          <br className="hidden sm:inline" /> BIOS 부팅 및 초기 세팅까지 한눈에 확인하세요.
        </p>

        {/* Segmented Method Filter Bar */}
        <div className="mt-8 flex justify-center">
          <div
            className={
              darkMode
                ? 'inline-flex flex-wrap items-center justify-center gap-1 rounded-full bg-zinc-900 p-1 ring-1 ring-zinc-800'
                : 'inline-flex flex-wrap items-center justify-center gap-1 rounded-full bg-[#f5f5f7] p-1'
            }
          >
            {[
              { id: 'all', label: '전체' },
              { id: 'rufus', label: 'Rufus' },
              { id: 'ventoy', label: 'Ventoy' },
              { id: 'microsoft', label: 'Microsoft 공식 도구' }
            ].map((tab) => {
              const isActive = activeMethod === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveMethod(tab.id)}
                  className={
                    isActive
                      ? darkMode
                        ? 'rounded-full bg-zinc-800 px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition sm:text-[13px]'
                        : 'rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#1d1d1f] shadow-sm transition sm:text-[13px]'
                      : darkMode
                      ? 'rounded-full px-4 py-1.5 text-xs font-medium text-zinc-400 transition hover:text-zinc-200 sm:text-[13px]'
                      : 'rounded-full px-4 py-1.5 text-xs font-medium text-zinc-500 transition hover:text-zinc-900 sm:text-[13px]'
                  }
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3 Structured Install Method Parts */}
      <div className="mt-10 space-y-6">
        {visibleMethods.map((method, index) => (
          <section
            key={method.id}
            className={
              darkMode
                ? 'rounded-3xl bg-zinc-900 p-6 ring-1 ring-zinc-800/80 sm:p-7'
                : 'rounded-3xl bg-[#f5f5f7] p-6 sm:p-7'
            }
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#0071e3] text-xs font-bold text-white">
                    {activeMethod === 'all' ? index + 1 : INSTALL_METHODS.findIndex((m) => m.id === method.id) + 1}
                  </span>
                  <h2 className="text-xl font-bold tracking-tight sm:text-2xl">{method.title}</h2>
                  <span
                    className={
                      darkMode
                        ? 'rounded-full bg-zinc-800 px-2.5 py-0.5 text-[11px] font-semibold text-[#0071e3]'
                        : 'rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#0071e3] shadow-2xs'
                    }
                  >
                    {method.badge}
                  </span>
                </div>
                <p
                  className={
                    darkMode
                      ? 'mt-2 text-xs leading-relaxed text-zinc-400 sm:text-sm'
                      : 'mt-2 text-xs leading-relaxed text-zinc-500 sm:text-sm'
                  }
                >
                  {method.summary}
                </p>
              </div>
            </div>

            {/* External Download Links */}
            <div className="mt-4 flex flex-wrap gap-2">
              {method.links.map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={
                    darkMode
                      ? 'inline-flex items-center gap-1.5 rounded-full bg-zinc-800 px-3.5 py-1.5 text-xs font-semibold text-zinc-100 transition hover:bg-zinc-700'
                      : 'inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-800 shadow-2xs transition hover:bg-zinc-100'
                  }
                >
                  <span>{link.label}</span>
                  <IconExternal className="h-3.5 w-3.5 text-zinc-400" />
                </a>
              ))}
            </div>

            {/* Numbered Steps */}
            <ol
              className={
                darkMode
                  ? 'mt-5 space-y-2.5 text-xs leading-relaxed text-zinc-300 sm:text-sm'
                  : 'mt-5 space-y-2.5 text-xs leading-relaxed text-zinc-700 sm:text-sm'
              }
            >
              {method.steps.map((stepText, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span
                    className={
                      darkMode
                        ? 'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-zinc-800 text-[11px] font-bold text-zinc-300'
                        : 'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-[11px] font-bold text-zinc-700 shadow-2xs'
                    }
                  >
                    {idx + 1}
                  </span>
                  <span>{stepText}</span>
                </li>
              ))}
            </ol>

            {/* Ventoy Secure Boot Key Enroll Highlighted Sub-Box + Official GIF */}
            {method.hasSecureBootGuide && (
              <div
                className={
                  darkMode
                    ? 'mt-6 rounded-2xl border border-[#0071e3]/30 bg-zinc-950/70 p-5'
                    : 'mt-6 rounded-2xl border border-[#0071e3]/25 bg-white p-5 shadow-2xs'
                }
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <IconShield className="h-4 w-4 text-[#0071e3]" />
                    <h3 className="text-sm font-bold tracking-tight sm:text-[15px]">
                      Secure Boot 환경 최초 1회 Key Enroll 방법
                    </h3>
                  </div>
                  <a
                    href="https://www.ventoy.net/en/doc_secure.html"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0071e3] hover:underline"
                  >
                    <span>Ventoy 공식 문서 보기</span>
                    <IconExternal className="h-3.5 w-3.5" />
                  </a>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2 md:items-start">
                  {/* Dark-framed Official GIF Container */}
                  <div className="overflow-hidden rounded-xl bg-[#111113] p-2.5 ring-1 ring-white/10">
                    {!gifError ? (
                      <img
                        src="https://www.ventoy.net/static/img/secure_key.gif"
                        alt="Ventoy Secure Boot Key Enroll (MOK Manager) 가이드"
                        loading="lazy"
                        onError={() => setGifError(true)}
                        onClick={() => setShowGifModal(true)}
                        className="h-auto w-full cursor-zoom-in rounded-lg object-contain transition hover:opacity-90"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center gap-2 py-10 text-center text-xs text-zinc-400">
                        <p>GIF 이미지를 불러오지 못했습니다.</p>
                        <a
                          href="https://www.ventoy.net/en/doc_secure.html"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 font-semibold text-white hover:bg-white/20"
                        >
                          <span>공식 문서에서 직접 확인하기</span>
                          <IconExternal className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    )}
                    <div className="mt-2 flex items-center justify-between gap-2 px-0.5">
                      <p className="text-[11px] text-zinc-400">
                        Ventoy 공식 MOK Manager Key Enroll 진행 화면
                      </p>
                      {!gifError && (
                        <button
                          type="button"
                          onClick={() => setShowGifModal(true)}
                          className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-zinc-200 transition hover:bg-white/20 hover:text-white"
                        >
                          <IconZoomIn className="h-3 w-3" />
                          <span>크게 보기</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Numbered MOK Manager Steps */}
                  <ol
                    className={
                      darkMode
                        ? 'space-y-2.5 text-xs leading-relaxed text-zinc-300'
                        : 'space-y-2.5 text-xs leading-relaxed text-zinc-700'
                    }
                  >
                    {VENTOY_MOK_STEPS.map((mokStep, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#0071e3]/15 text-[10px] font-bold text-[#0071e3]">
                          {idx + 1}
                        </span>
                        <span>{mokStep}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            )}
          </section>
        ))}
      </div>

      {/* Manufacturer BIOS / Boot Menu Shortcut Table */}
      <section className="mt-14">
        <h2 className="text-xl font-bold tracking-tight sm:text-2xl">제조사별 BIOS · 부팅 메뉴 단축키</h2>
        <p
          className={
            darkMode ? 'mt-1 text-xs text-zinc-400 sm:text-sm' : 'mt-1 text-xs text-zinc-500 sm:text-sm'
          }
        >
          PC 전원을 켠 직후 제조사 로고가 나올 때 아래 키를 연타해 USB 부팅 메뉴로 진입하세요.
        </p>

        <div className="mt-4 overflow-x-auto">
          <div
            className={
              darkMode
                ? 'overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900'
                : 'overflow-hidden rounded-2xl border border-zinc-200/80 bg-white'
            }
          >
            <table className="w-full text-left text-xs sm:text-sm">
              <thead
                className={
                  darkMode
                    ? 'border-b border-zinc-800 bg-zinc-950/60 text-zinc-400'
                    : 'border-b border-zinc-200 bg-[#f5f5f7] text-zinc-500'
                }
              >
                <tr>
                  <th className="px-4 py-3 font-semibold">제조사</th>
                  <th className="px-4 py-3 font-semibold">BIOS 진입</th>
                  <th className="px-4 py-3 font-semibold">부팅 메뉴 (Boot Menu)</th>
                </tr>
              </thead>
              <tbody className={darkMode ? 'divide-y divide-zinc-800/80' : 'divide-y divide-zinc-100'}>
                {BIOS_SHORTCUTS.map((row) => (
                  <tr key={row.vendor}>
                    <td className="px-4 py-3 font-medium">{row.vendor}</td>
                    <td className="px-4 py-3 font-mono text-xs text-zinc-500">{row.bios}</td>
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-[#0071e3]">
                      {row.bootMenu}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Useful Windows Setup Commands Quick-Copy Cards */}
      <section className="mt-14">
        <h2 className="text-xl font-bold tracking-tight sm:text-2xl">설치 시 유용한 명령어</h2>
        <p
          className={
            darkMode ? 'mt-1 text-xs text-zinc-400 sm:text-sm' : 'mt-1 text-xs text-zinc-500 sm:text-sm'
          }
        >
          초기 설정(OOBE) 화면에서 <span className="font-mono font-semibold">Shift + F10</span>을 누르거나 설치 후 터미널에서 바로 사용할 수 있습니다.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {SETUP_COMMANDS.map((c) => (
            <div
              key={c.cmd}
              className="flex items-center justify-between gap-3 rounded-2xl bg-[#111113] px-4 py-3.5 text-xs ring-1 ring-white/10"
            >
              <div className="min-w-0">
                <p className="text-[11px] text-zinc-400">{c.label}</p>
                <code className="mt-1 block truncate font-mono text-emerald-400">{c.cmd}</code>
              </div>
              <button
                type="button"
                onClick={() => onCopyText(c.cmd, `'${c.cmd}' 명령어가 복사되었습니다.`)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20"
              >
                <IconCopy className="h-3.5 w-3.5" />
                <span>복사</span>
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Troubleshooting / FAQ Accordion */}
      <section className="mt-14">
        <h2 className="text-xl font-bold tracking-tight sm:text-2xl">자주 묻는 문제 해결 (FAQ)</h2>
        <p
          className={
            darkMode ? 'mt-1 text-xs text-zinc-400 sm:text-sm' : 'mt-1 text-xs text-zinc-500 sm:text-sm'
          }
        >
          클린 설치 과정에서 가장 자주 마주치는 오류와 해결 방법입니다.
        </p>

        <div className="mt-4 space-y-2.5">
          {INSTALL_FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={faq.q}
                className={
                  darkMode
                    ? 'overflow-hidden rounded-2xl bg-zinc-900'
                    : 'overflow-hidden rounded-2xl bg-[#f5f5f7]'
                }
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold"
                >
                  <span>{faq.q}</span>
                  <IconChevronDown
                    className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div
                    className={
                      darkMode
                        ? 'border-t border-zinc-800 px-5 pt-3 pb-4 text-xs leading-relaxed text-zinc-400 sm:text-sm'
                        : 'border-t border-zinc-200/70 px-5 pt-3 pb-4 text-xs leading-relaxed text-zinc-600 sm:text-sm'
                    }
                  >
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom CTA */}
      <section
        className={
          darkMode
            ? 'mt-14 rounded-3xl bg-zinc-900 p-7 text-center ring-1 ring-zinc-800'
            : 'mt-14 rounded-3xl bg-[#f5f5f7] p-7 text-center'
        }
      >
        <h2 className="text-lg font-bold tracking-tight sm:text-xl">
          윈도우 설치를 마치셨나요?
        </h2>
        <p className={darkMode ? 'mt-1.5 text-xs text-zinc-400 sm:text-sm' : 'mt-1.5 text-xs text-zinc-500 sm:text-sm'}>
          필수 프로그램 설치와 번거로운 초기 설정을 PowerShell 한 줄로 끝내보세요.
        </p>
        <button
          type="button"
          onClick={onGoToSetup}
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#0071e3] px-6 py-3 text-xs font-semibold text-white shadow-sm transition hover:bg-[#0077ed] sm:text-sm"
        >
          <span>세팅 도구로 이동하여 필수 앱 설치하기</span>
          <IconArrowRight className="h-4 w-4" />
        </button>
      </section>

      {/* Guide Footer */}
      <footer
        className={
          darkMode
            ? 'mt-14 border-t border-zinc-800/80 pt-8 pb-4 text-xs text-zinc-500'
            : 'mt-14 border-t border-zinc-200/80 pt-8 pb-4 text-xs text-zinc-400'
        }
      >
        <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
          <p className="font-medium">{CONFIG.siteName}</p>
          <a
            href={CONFIG.issueRequestUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="transition hover:text-[#0071e3]"
          >
            가이드 수정 / 앱 추가 요청 (GitHub Issues)
          </a>
        </div>
      </footer>

      {/* GIF Lightbox Modal */}
      {showGifModal && (
        <div
          onClick={() => setShowGifModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-w-4xl flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#111113] p-4 shadow-2xl sm:p-5"
          >
            <div className="mb-3 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <IconShield className="h-4 w-4 text-[#0071e3]" />
                <h3 className="text-sm font-bold text-white">
                  Ventoy Secure Boot Key Enroll (MOK Manager) 가이드
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGifModal(false)}
                aria-label="확대 보기 닫기"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-zinc-300 transition hover:bg-white/20 hover:text-white"
              >
                <IconX className="h-4 w-4" />
              </button>
            </div>
            <img
              src="https://www.ventoy.net/static/img/secure_key.gif"
              alt="Ventoy Secure Boot Key Enroll (MOK Manager) 가이드 확대 보기"
              className="max-h-[85vh] w-auto max-w-full rounded-xl object-contain"
            />
          </div>
        </div>
      )}
    </main>
  );
}

// ============================================================================
// 7-B. Windows Driver Hub 페이지 컴포넌트
// ============================================================================
function detectWebGLGpu() {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (!gl) return '';
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    if (!debugInfo) return '';
    const renderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
    if (!renderer || typeof renderer !== 'string') return '';
    // "ANGLE (NVIDIA, NVIDIA GeForce RTX 4070 Direct3D11...)" 형태를 보기 좋게 정리
    const angleMatch = renderer.match(/ANGLE\s*\((?:[^,]+,\s*)?([^()]+?)(?:\s+Direct3D|\s+OpenGL|\s+Vulkan|\s+vs_|\))/i);
    return (angleMatch ? angleMatch[1] : renderer).trim();
  } catch {
    return '';
  }
}

function DriversPage({
  darkMode,
  scannedSpecs,
  onApplySampleSpecs,
  onClearSpecs,
  onCopyText,
  onGoToSetup
}) {
  const [webglGpu, setWebglGpu] = useState('');

  useEffect(() => {
    setWebglGpu(detectWebGLGpu());
  }, []);

  const hasScannedSpecs = Boolean(
    scannedSpecs &&
      (scannedSpecs.cpu || scannedSpecs.gpu || scannedSpecs.mb || scannedSpecs.net)
  );

  // PowerShell 스캔 결과가 없으면 브라우저 WebGL GPU 정보를 보조 힌트로 활용
  const activeSpecs = useMemo(
    () => ({
      cpu: scannedSpecs?.cpu || '',
      gpu: scannedSpecs?.gpu || webglGpu || '',
      mb: scannedSpecs?.mb || '',
      net: scannedSpecs?.net || '',
      isWebglOnly: !hasScannedSpecs && Boolean(webglGpu)
    }),
    [scannedSpecs, webglGpu, hasScannedSpecs]
  );

  const scanCommand = useMemo(() => {
    let baseUrl = CONFIG.siteUrl;
    try {
      if (
        typeof window !== 'undefined' &&
        window.location &&
        /^https?:\/\//.test(window.location.origin) &&
        !window.location.hostname.includes('localhost') &&
        !window.location.hostname.includes('127.0.0.1')
      ) {
        baseUrl = `${window.location.origin}${window.location.pathname}`.replace(/\/$/, '');
      }
    } catch {
      // 기본 CONFIG.siteUrl 사용
    }
    return `$c=[string]((Get-CimInstance Win32_Processor|Select -First 1).Name);$g=[string]((Get-CimInstance Win32_VideoController).Name -join ', ');$b=Get-CimInstance Win32_BaseBoard;$m="$($b.Manufacturer) $($b.Product)".Trim();$n=[string]((Get-CimInstance Win32_NetworkAdapter -Filter 'PhysicalAdapter=True').Name -join ', ');$u="${baseUrl}/?tab=drivers&cpu=$([uri]::EscapeDataString($c))&gpu=$([uri]::EscapeDataString($g))&mb=$([uri]::EscapeDataString($m))&net=$([uri]::EscapeDataString($n))";Start-Process $u`;
  }, []);

  const matchesSpec = useCallback(
    (keywordsObj) => {
      if (!keywordsObj) return false;
      const checkField = (fieldVal, keys) => {
        if (!fieldVal || !keys || keys.length === 0) return false;
        const lower = fieldVal.toLowerCase();
        return keys.some((k) => lower.includes(k));
      };
      return (
        checkField(activeSpecs.cpu, keywordsObj.cpu) ||
        checkField(activeSpecs.gpu, keywordsObj.gpu) ||
        checkField(activeSpecs.mb, keywordsObj.mb) ||
        checkField(activeSpecs.net, keywordsObj.net)
      );
    },
    [activeSpecs]
  );

  const matchedMbVendorId = useMemo(() => {
    if (!activeSpecs.mb) return null;
    const lower = activeSpecs.mb.toLowerCase();
    const found = MOTHERBOARD_VENDORS.find((v) =>
      v.keywords.some((k) => lower.includes(k))
    );
    return found ? found.id : null;
  }, [activeSpecs.mb]);

  return (
    <main className="mx-auto max-w-4xl px-4 pt-12 pb-20 sm:px-6 sm:pt-16">
      {/* Drivers Hero */}
      <section className="text-center">
        <span
          className={
            darkMode
              ? 'inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-3.5 py-1 text-xs font-semibold text-[#0071e3] ring-1 ring-zinc-800'
              : 'inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3.5 py-1 text-xs font-semibold text-[#0071e3]'
          }
        >
          Drivers &amp; Hardware
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">
          Windows Driver Hub
        </h1>
        <p
          className={
            darkMode
              ? 'mx-auto mt-4 max-w-2xl text-sm text-zinc-400 sm:text-base'
              : 'mx-auto mt-4 max-w-2xl text-sm text-zinc-500 sm:text-base'
          }
        >
          별도 프로그램 설치 없이 PowerShell 한 줄로 내 PC 사양을 스캔하고,
          <br className="hidden sm:inline" /> 내 부품에 맞는 공식 드라이버와 제조사 지원 페이지를 바로 확인하세요.
        </p>
      </section>

      {/* 1. 무설치 PC 사양 자동 스캔 카드 */}
      <section
        className={
          darkMode
            ? 'mt-10 rounded-3xl bg-zinc-900 p-6 ring-1 ring-zinc-800/80 sm:p-7'
            : 'mt-10 rounded-3xl bg-[#f5f5f7] p-6 sm:p-7'
        }
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <IconCpu className="h-5 w-5 text-[#0071e3]" />
              <h2 className="text-lg font-bold tracking-tight sm:text-xl">
                내 PC 사양 자동 스캔 (무설치)
              </h2>
            </div>
            <p
              className={
                darkMode
                  ? 'mt-1.5 text-xs leading-relaxed text-zinc-400 sm:text-sm'
                  : 'mt-1.5 text-xs leading-relaxed text-zinc-500 sm:text-sm'
              }
            >
              아래 명령어를 PowerShell에 붙여넣어 실행하면 CPU·GPU·메인보드·랜카드 정보를 읽어 이 페이지를 자동으로 열어줍니다. (관리자 권한 불필요 · 외부 서버 전송 없음)
            </p>
          </div>
        </div>

        {/* 1-Line Scanner Command Box */}
        <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-[#111113] px-4 py-3.5 ring-1 ring-white/10">
          <code className="truncate font-mono text-xs text-emerald-400">{scanCommand}</code>
          <button
            type="button"
            onClick={() =>
              onCopyText(
                scanCommand,
                '사양 스캔 명령어가 복사되었습니다. PowerShell에 붙여넣어 실행하세요.'
              )
            }
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#0071e3] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0077ed]"
          >
            <IconCopy className="h-3.5 w-3.5" />
            <span>스캔 명령어 복사</span>
          </button>
        </div>

        {/* Demo / Quick Test Buttons */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-zinc-400">미리보기 테스트:</span>
            {SAMPLE_SPECS.map((sample) => (
              <button
                key={sample.label}
                type="button"
                onClick={() => onApplySampleSpecs(sample)}
                className={
                  darkMode
                    ? 'rounded-full bg-zinc-800 px-3 py-1 text-[11px] font-medium text-zinc-300 transition hover:bg-zinc-700 hover:text-white'
                    : 'rounded-full bg-white px-3 py-1 text-[11px] font-medium text-zinc-600 shadow-2xs transition hover:bg-zinc-200/70 hover:text-zinc-900'
                }
              >
                {sample.label}
              </button>
            ))}
          </div>

          {hasScannedSpecs && (
            <button
              type="button"
              onClick={onClearSpecs}
              className="text-xs font-medium text-zinc-400 transition hover:text-rose-500"
            >
              스캔 결과 초기화
            </button>
          )}
        </div>

        {/* Detected PC Spec Summary Box */}
        {(hasScannedSpecs || activeSpecs.isWebglOnly) && (
          <div
            className={
              darkMode
                ? 'mt-5 rounded-2xl border border-[#0071e3]/35 bg-zinc-950/70 p-4'
                : 'mt-5 rounded-2xl border border-[#0071e3]/25 bg-white p-4 shadow-2xs'
            }
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#0071e3]" />
                <span className="text-xs font-bold tracking-tight">
                  {hasScannedSpecs
                    ? '스캔된 내 PC 사양 (아래 추천 드라이버가 자동 강조되었습니다)'
                    : '브라우저에서 감지된 GPU (전체 사양은 위 PowerShell 스캔을 이용하세요)'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {activeSpecs.cpu && (
                <div
                  className={
                    darkMode
                      ? 'rounded-xl bg-zinc-900 px-3.5 py-2.5'
                      : 'rounded-xl bg-[#f5f5f7] px-3.5 py-2.5'
                  }
                >
                  <p className="text-[10px] font-semibold tracking-wider text-zinc-400 uppercase">
                    CPU
                  </p>
                  <p className="mt-0.5 truncate text-xs font-semibold" title={activeSpecs.cpu}>
                    {activeSpecs.cpu}
                  </p>
                </div>
              )}
              {activeSpecs.gpu && (
                <div
                  className={
                    darkMode
                      ? 'rounded-xl bg-zinc-900 px-3.5 py-2.5'
                      : 'rounded-xl bg-[#f5f5f7] px-3.5 py-2.5'
                  }
                >
                  <p className="text-[10px] font-semibold tracking-wider text-zinc-400 uppercase">
                    GPU {activeSpecs.isWebglOnly ? '(WebGL 감지)' : ''}
                  </p>
                  <p className="mt-0.5 truncate text-xs font-semibold" title={activeSpecs.gpu}>
                    {activeSpecs.gpu}
                  </p>
                </div>
              )}
              {activeSpecs.mb && (
                <div
                  className={
                    darkMode
                      ? 'rounded-xl bg-zinc-900 px-3.5 py-2.5'
                      : 'rounded-xl bg-[#f5f5f7] px-3.5 py-2.5'
                  }
                >
                  <p className="text-[10px] font-semibold tracking-wider text-zinc-400 uppercase">
                    메인보드
                  </p>
                  <p className="mt-0.5 truncate text-xs font-semibold" title={activeSpecs.mb}>
                    {activeSpecs.mb}
                  </p>
                </div>
              )}
              {activeSpecs.net && (
                <div
                  className={
                    darkMode
                      ? 'rounded-xl bg-zinc-900 px-3.5 py-2.5'
                      : 'rounded-xl bg-[#f5f5f7] px-3.5 py-2.5'
                  }
                >
                  <p className="text-[10px] font-semibold tracking-wider text-zinc-400 uppercase">
                    네트워크 어댑터
                  </p>
                  <p className="mt-0.5 truncate text-xs font-semibold" title={activeSpecs.net}>
                    {activeSpecs.net}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* 2. 권장 드라이버 설치 순서 */}
      <section className="mt-12">
        <h2 className="text-xl font-bold tracking-tight sm:text-2xl">권장 드라이버 설치 순서</h2>
        <p
          className={
            darkMode ? 'mt-1 text-xs text-zinc-400 sm:text-sm' : 'mt-1 text-xs text-zinc-500 sm:text-sm'
          }
        >
          포맷 직후 아래 순서대로 설치하면 장치 충돌 없이 가장 깔끔하게 인식됩니다.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-3">
          {DRIVER_INSTALL_ORDER.map((item) => (
            <div
              key={item.step}
              className={
                darkMode
                  ? 'rounded-2xl bg-zinc-900 p-5 ring-1 ring-zinc-800/80'
                  : 'rounded-2xl bg-[#f5f5f7] p-5'
              }
            >
              <span className="inline-flex rounded-full bg-[#0071e3]/15 px-2.5 py-0.5 font-mono text-xs font-bold text-[#0071e3]">
                STEP {item.step}
              </span>
              <h3 className="mt-2.5 text-[15px] font-bold tracking-tight">{item.title}</h3>
              <p
                className={
                  darkMode
                    ? 'mt-1 text-xs leading-relaxed text-zinc-400'
                    : 'mt-1 text-xs leading-relaxed text-zinc-500'
                }
              >
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. 필수 드라이버 (GPU · 칩셋 · 자동 감지) */}
      <section className="mt-14">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
              필수 드라이버 (GPU · 칩셋)
            </h2>
            <p
              className={
                darkMode ? 'mt-0.5 text-xs text-zinc-400 sm:text-sm' : 'mt-0.5 text-xs text-zinc-500 sm:text-sm'
              }
            >
              각 제조사 공식 다운로드 페이지 및 자동 감지 유틸리티입니다.
            </p>
          </div>
          <span className="text-xs font-medium text-zinc-400">
            Official Drivers · {DRIVER_ESSENTIALS.length}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {DRIVER_ESSENTIALS.map((drv) => {
            const isMatched = matchesSpec(drv.matchKeywords);
            return (
              <a
                key={drv.id}
                href={drv.url}
                target="_blank"
                rel="noopener noreferrer"
                className={
                  isMatched
                    ? darkMode
                      ? 'group flex items-start justify-between gap-3.5 rounded-2xl bg-[#0071e3]/15 p-4 ring-2 ring-[#0071e3] transition hover:bg-[#0071e3]/20'
                      : 'group flex items-start justify-between gap-3.5 rounded-2xl bg-blue-50/60 p-4 ring-2 ring-[#0071e3] transition hover:bg-blue-50'
                    : darkMode
                    ? 'group flex items-start justify-between gap-3.5 rounded-2xl bg-zinc-900 p-4 transition hover:bg-zinc-800/90'
                    : 'group flex items-start justify-between gap-3.5 rounded-2xl bg-[#f5f5f7] p-4 transition hover:bg-[#eceef1]'
                }
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      style={{ backgroundColor: drv.color }}
                      className="inline-block h-2 w-2 shrink-0 rounded-full"
                    />
                    <h3 className="text-[15px] font-semibold tracking-tight">{drv.name}</h3>
                    {isMatched && (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-[#0071e3] px-2 py-0.5 text-[10px] font-bold text-white">
                        <IconStar className="h-2.5 w-2.5" />
                        <span>내 PC 추천</span>
                      </span>
                    )}
                  </div>
                  <p
                    className={
                      darkMode
                        ? 'mt-1 text-xs leading-snug text-zinc-400'
                        : 'mt-1 text-xs leading-snug text-zinc-500'
                    }
                  >
                    {drv.description}
                  </p>
                  <div
                    className={
                      darkMode
                        ? 'mt-2 flex items-center gap-1.5 text-[11px] text-zinc-500'
                        : 'mt-2 flex items-center gap-1.5 text-[11px] text-zinc-400'
                    }
                  >
                    <span>{drv.vendor}</span>
                    <span>·</span>
                    <span>{drv.category}</span>
                    <span>·</span>
                    <span className={darkMode ? 'text-zinc-300' : 'text-zinc-600'}>{drv.badge}</span>
                  </div>
                </div>
                <IconExternal className="mt-1 h-4 w-4 shrink-0 text-zinc-400 transition group-hover:text-[#0071e3]" />
              </a>
            );
          })}
        </div>
      </section>

      {/* 4. 메인보드 · 노트북 제조사 공식 지원 허브 */}
      <section className="mt-14">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
              메인보드 · 노트북 공식 지원 페이지
            </h2>
            <p
              className={
                darkMode ? 'mt-0.5 text-xs text-zinc-400 sm:text-sm' : 'mt-0.5 text-xs text-zinc-500 sm:text-sm'
              }
            >
              BIOS 업데이트, 유선랜·Wi-Fi·블루투스·오디오 드라이버를 모델명으로 검색해 다운로드하세요.
            </p>
          </div>
          <span className="text-xs font-medium text-zinc-400">
            Motherboard &amp; OEM · {MOTHERBOARD_VENDORS.length}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
          {MOTHERBOARD_VENDORS.map((vendor) => {
            const isMatched = matchedMbVendorId === vendor.id;
            return (
              <a
                key={vendor.id}
                href={vendor.url}
                target="_blank"
                rel="noopener noreferrer"
                className={
                  isMatched
                    ? darkMode
                      ? 'group flex items-center justify-between gap-3 rounded-2xl bg-[#0071e3]/15 p-4 ring-2 ring-[#0071e3] transition hover:bg-[#0071e3]/20'
                      : 'group flex items-center justify-between gap-3 rounded-2xl bg-blue-50/60 p-4 ring-2 ring-[#0071e3] transition hover:bg-blue-50'
                    : darkMode
                    ? 'group flex items-center justify-between gap-3 rounded-2xl bg-zinc-900 p-4 transition hover:bg-zinc-800/90'
                    : 'group flex items-center justify-between gap-3 rounded-2xl bg-[#f5f5f7] p-4 transition hover:bg-[#eceef1]'
                }
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="truncate text-sm font-bold tracking-tight">{vendor.name}</h3>
                    {isMatched && (
                      <span className="shrink-0 rounded-full bg-[#0071e3] px-2 py-0.5 text-[10px] font-bold text-white">
                        감지됨
                      </span>
                    )}
                  </div>
                  <p className={darkMode ? 'mt-0.5 truncate text-[11px] text-zinc-400' : 'mt-0.5 truncate text-[11px] text-zinc-500'}>
                    {vendor.sub}
                  </p>
                </div>
                <IconExternal className="h-4 w-4 shrink-0 text-zinc-400 transition group-hover:text-[#0071e3]" />
              </a>
            );
          })}
        </div>
      </section>

      {/* 5. 네트워크 · 드라이버 보조 도구 */}
      <section className="mt-14">
        <div className="mb-4">
          <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
            네트워크 · 드라이버 보조 도구
          </h2>
          <p
            className={
              darkMode ? 'mt-0.5 text-xs text-zinc-400 sm:text-sm' : 'mt-0.5 text-xs text-zinc-500 sm:text-sm'
            }
          >
            드라이버 완전 삭제(DDU), 경량화 설치 및 공용 랜카드 드라이버입니다.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {DRIVER_UTILITIES.map((util) => {
            const isMatched = matchesSpec(util.matchKeywords);
            return (
              <a
                key={util.id}
                href={util.url}
                target="_blank"
                rel="noopener noreferrer"
                className={
                  isMatched
                    ? darkMode
                      ? 'group flex items-start justify-between gap-3.5 rounded-2xl bg-[#0071e3]/15 p-4 ring-2 ring-[#0071e3] transition hover:bg-[#0071e3]/20'
                      : 'group flex items-start justify-between gap-3.5 rounded-2xl bg-blue-50/60 p-4 ring-2 ring-[#0071e3] transition hover:bg-blue-50'
                    : darkMode
                    ? 'group flex items-start justify-between gap-3.5 rounded-2xl bg-zinc-900 p-4 transition hover:bg-zinc-800/90'
                    : 'group flex items-start justify-between gap-3.5 rounded-2xl bg-[#f5f5f7] p-4 transition hover:bg-[#eceef1]'
                }
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-[15px] font-semibold tracking-tight">{util.name}</h3>
                    <span
                      className={
                        darkMode
                          ? 'rounded-full bg-zinc-800 px-2 py-0.5 text-[10px] font-medium text-zinc-300'
                          : 'rounded-full bg-white px-2 py-0.5 text-[10px] font-medium text-zinc-600'
                      }
                    >
                      {util.badge}
                    </span>
                    {isMatched && (
                      <span className="rounded-full bg-[#0071e3] px-2 py-0.5 text-[10px] font-bold text-white">
                        추천
                      </span>
                    )}
                  </div>
                  <p
                    className={
                      darkMode
                        ? 'mt-1 text-xs leading-snug text-zinc-400'
                        : 'mt-1 text-xs leading-snug text-zinc-500'
                    }
                  >
                    {util.description}
                  </p>
                </div>
                <IconExternal className="mt-1 h-4 w-4 shrink-0 text-zinc-400 transition group-hover:text-[#0071e3]" />
              </a>
            );
          })}
        </div>
      </section>

      {/* Bottom CTA */}
      <section
        className={
          darkMode
            ? 'mt-14 rounded-3xl bg-zinc-900 p-7 text-center ring-1 ring-zinc-800'
            : 'mt-14 rounded-3xl bg-[#f5f5f7] p-7 text-center'
        }
      >
        <h2 className="text-lg font-bold tracking-tight sm:text-xl">
          드라이버 설치를 마치셨나요?
        </h2>
        <p className={darkMode ? 'mt-1.5 text-xs text-zinc-400 sm:text-sm' : 'mt-1.5 text-xs text-zinc-500 sm:text-sm'}>
          이제 세팅 도구에서 필수 프로그램 설치와 윈도우 초기 설정을 한 번에 끝내보세요.
        </p>
        <button
          type="button"
          onClick={onGoToSetup}
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#0071e3] px-6 py-3 text-xs font-semibold text-white shadow-sm transition hover:bg-[#0077ed] sm:text-sm"
        >
          <span>세팅 도구로 이동하여 필수 앱 설치하기</span>
          <IconArrowRight className="h-4 w-4" />
        </button>
      </section>

      {/* Drivers Footer */}
      <footer
        className={
          darkMode
            ? 'mt-14 border-t border-zinc-800/80 pt-8 pb-4 text-xs text-zinc-500'
            : 'mt-14 border-t border-zinc-200/80 pt-8 pb-4 text-xs text-zinc-400'
        }
      >
        <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
          <p className="font-medium">{CONFIG.siteName}</p>
          <a
            href={CONFIG.issueRequestUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="transition hover:text-[#0071e3]"
          >
            드라이버 링크 수정 / 추가 요청 (GitHub Issues)
          </a>
        </div>
      </footer>
    </main>
  );
}

// ============================================================================
// 8. 유틸리티 헬퍼
// ============================================================================
async function copyToClipboard(text) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // 폴백 실행
  }
  try {
    const el = document.createElement('textarea');
    el.value = text;
    el.style.position = 'fixed';
    el.style.opacity = '0';
    document.body.appendChild(el);
    el.focus();
    el.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(el);
    return ok;
  } catch {
    return false;
  }
}

function getInitialDarkMode() {
  try {
    const saved = window.localStorage.getItem('hts-win-theme');
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
  } catch {
    // 무시
  }
  return false;
}

// URL 쿼리 파라미터가 없으면 프로그램·트윅 모두 비어 있는 상태로 시작
function getInitialSelection() {
  try {
    const params = new URLSearchParams(window.location.search);
    const appsParam = params.get('apps');
    const tweaksParam = params.get('tweaks');
    if (appsParam !== null || tweaksParam !== null) {
      const validApps = appsParam
        ? appsParam.split(',').filter((id) => APP_BY_ID.has(id))
        : [];
      const validTweaks = tweaksParam
        ? tweaksParam.split(',').filter((id) => TWEAK_BY_ID.has(id))
        : [];
      return {
        apps: new Set(validApps),
        tweaks: new Set(validTweaks),
        preset: null
      };
    }
  } catch {
    // 무시
  }
  return {
    apps: new Set(),
    tweaks: new Set(),
    preset: null
  };
}

function getInitialRouteAndSpecs() {
  try {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get('tab');
    const cpu = params.get('cpu') || '';
    const gpu = params.get('gpu') || '';
    const mb = params.get('mb') || '';
    const net = params.get('net') || '';
    const hasSpecs = Boolean(cpu || gpu || mb || net);

    let page = 'setup';
    if (tab === 'drivers' || hasSpecs) page = 'drivers';
    else if (tab === 'guide') page = 'guide';

    return {
      page,
      specs: hasSpecs ? { cpu, gpu, mb, net } : null
    };
  } catch {
    return { page: 'setup', specs: null };
  }
}

// ============================================================================
// 9. 메인 애플리케이션
// ============================================================================
export default function App() {
  const initial = useMemo(() => getInitialSelection(), []);
  const initialRoute = useMemo(() => getInitialRouteAndSpecs(), []);

  const [darkMode, setDarkMode] = useState(getInitialDarkMode);
  const [activePage, setActivePage] = useState(initialRoute.page); // 'setup' | 'drivers' | 'guide'
  const [scannedSpecs, setScannedSpecs] = useState(initialRoute.specs);
  const [activeCategory, setActiveCategory] = useState('all'); // 'all' | categoryId | 'tweaks'

  const [selectedApps, setSelectedApps] = useState(initial.apps);
  const [selectedTweaks, setSelectedTweaks] = useState(initial.tweaks);
  const [activePreset, setActivePreset] = useState(initial.preset);
  const [searchQuery, setSearchQuery] = useState('');

  const [showActivationModal, setShowActivationModal] = useState(false);
  const [includeActivation, setIncludeActivation] = useState(false);
  const [showScriptModal, setShowScriptModal] = useState(false);
  const [showPs1GuideModal, setShowPs1GuideModal] = useState(false);
  const [showFullTerminal, setShowFullTerminal] = useState(false);

  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const searchInputRef = useRef(null);

  const triggerToast = useCallback((message) => {
    setToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2200);
  }, []);

  const handleCopyText = useCallback(
    async (text, successMsg = '클립보드에 복사되었습니다.') => {
      const ok = await copyToClipboard(text);
      if (ok) triggerToast(successMsg);
    },
    [triggerToast]
  );

  const switchPage = useCallback((page) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleApplySampleSpecs = useCallback(
    (sample) => {
      setScannedSpecs({
        cpu: sample.cpu,
        gpu: sample.gpu,
        mb: sample.mb,
        net: sample.net
      });
      triggerToast(`'${sample.label}' 사양이 적용되었습니다.`);
    },
    [triggerToast]
  );

  const handleClearSpecs = useCallback(() => {
    setScannedSpecs(null);
    try {
      const url = new URL(window.location.href);
      ['cpu', 'gpu', 'mb', 'net'].forEach((k) => url.searchParams.delete(k));
      window.history.replaceState({}, '', url.toString());
    } catch {
      // 무시
    }
    triggerToast('스캔된 사양 정보가 초기화되었습니다.');
  }, [triggerToast]);

  useEffect(() => {
    try {
      window.localStorage.setItem('hts-win-theme', darkMode ? 'dark' : 'light');
    } catch {
      // 무시
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      if (selectedApps.size > 0) {
        url.searchParams.set('apps', Array.from(selectedApps).join(','));
      } else {
        url.searchParams.delete('apps');
      }
      if (selectedTweaks.size > 0) {
        url.searchParams.set('tweaks', Array.from(selectedTweaks).join(','));
      } else {
        url.searchParams.delete('tweaks');
      }
      window.history.replaceState({}, '', url.toString());
    } catch {
      // 무시
    }
  }, [selectedApps, selectedTweaks]);

  useEffect(() => {
    const onKeyDown = (e) => {
      const target = e.target;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (activePage !== 'setup') setActivePage('setup');
        setTimeout(() => searchInputRef.current?.focus(), 0);
        return;
      }
      if (e.key === '/' && !isInput && activePage === 'setup') {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }
      if (e.key === 'Escape') {
        if (showActivationModal) setShowActivationModal(false);
        else if (showScriptModal) setShowScriptModal(false);
        else if (showPs1GuideModal) setShowPs1GuideModal(false);
        else if (document.activeElement === searchInputRef.current) {
          setSearchQuery('');
          searchInputRef.current?.blur();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showActivationModal, showScriptModal, showPs1GuideModal, activePage]);

  const toggleApp = useCallback((id) => {
    setActivePreset(null);
    setSelectedApps((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const toggleTweak = useCallback((id) => {
    setActivePreset(null);
    setSelectedTweaks((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const applyPreset = useCallback((preset) => {
    setActivePreset(preset.id);
    setSelectedApps(new Set(preset.apps));
    setSelectedTweaks(new Set(preset.tweaks));
  }, []);

  const clearAll = useCallback(() => {
    setActivePreset(null);
    setSelectedApps(new Set());
    setSelectedTweaks(new Set());
    setIncludeActivation(false);
    triggerToast('선택이 초기화되었습니다.');
  }, [triggerToast]);

  const scrollToSection = useCallback((id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const selectedAppList = useMemo(() => {
    const list = [];
    selectedApps.forEach((id) => {
      const app = APP_BY_ID.get(id);
      if (app) list.push(app);
    });
    return list;
  }, [selectedApps]);

  const generatedScript = useMemo(() => {
    const isEmpty =
      !includeActivation && selectedApps.size === 0 && selectedTweaks.size === 0;

    if (isEmpty) {
      return [
        '# How to Setting my Windows · PowerShell Setup Script',
        '# 아래에서 설치할 앱이나 윈도우 초기 설정을 선택해 주세요.'
      ].join('\r\n');
    }

    const lines = [
      '# How to Setting my Windows · PowerShell Setup Script (관리자 권한 실행)',
      '# (.ps1 파일 실행 시 오류가 나면 먼저 Set-ExecutionPolicy RemoteSigned -Scope CurrentUser 를 실행하세요.)',
      "# (참고: 실행 중 창 내부를 클릭해 제목이 '선택'으로 바뀌면 일시정지됩니다. Enter 또는 Esc를 누르세요.)",
      '[Console]::OutputEncoding = [System.Text.Encoding]::UTF8',
      '$OutputEncoding = [System.Text.Encoding]::UTF8',
      "$ErrorActionPreference = 'Continue'",
      "$ProgressPreference = 'SilentlyContinue'",
      '[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12'
    ];

    if (includeActivation) {
      lines.push('');
      lines.push('# [0] Windows / Office 정품 인증 실행 (MAS)');
      lines.push(CONFIG.activationCmd);
    }

    const wingetApps = [];
    const directApps = [];

    selectedApps.forEach((id) => {
      const app = APP_BY_ID.get(id);
      if (!app) return;
      if (app.type === 'direct') {
        directApps.push(app);
      } else {
        wingetApps.push(app);
      }
    });

    if (wingetApps.length > 0) {
      lines.push('');
      lines.push('# [1] winget 환경 점검 및 MSIX/UWP 런타임 자동 복구 준비');
      lines.push('$wgTempDir = Join-Path $env:TEMP "win-settings-winget"');
      lines.push('New-Item -Path $wgTempDir -ItemType Directory -Force | Out-Null');
      lines.push('$script:msixDepsReady = $false');
      lines.push('');
      lines.push('function Download-FastFile {');
      lines.push('    param([string]$Url, [string]$OutFile)');
      lines.push('    if (Get-Command curl.exe -ErrorAction SilentlyContinue) {');
      lines.push('        & curl.exe -fL --connect-timeout 20 --retry 2 --progress-bar $Url -o $OutFile');
      lines.push('        if ($LASTEXITCODE -eq 0 -and (Test-Path $OutFile)) { return $true }');
      lines.push('    }');
      lines.push('    try {');
      lines.push('        Invoke-WebRequest -Uri $Url -OutFile $OutFile -UseBasicParsing -TimeoutSec 120');
      lines.push('        return (Test-Path $OutFile)');
      lines.push('    } catch {');
      lines.push('        Write-Host "      [다운로드 실패] $($_.Exception.Message)" -ForegroundColor Red');
      lines.push('        return $false');
      lines.push('    }');
      lines.push('}');
      lines.push('');
      lines.push('function Install-MsixRuntimeDeps {');
      lines.push('    if ($script:msixDepsReady) { return }');
      lines.push('    $depZip = Join-Path $wgTempDir "DesktopAppInstaller_Dependencies.zip"');
      lines.push('    $depDir = Join-Path $wgTempDir "deps"');
      lines.push('    Write-Host "   [1/3] 공식 MSIX 런타임 패키지(VCLibs x86/x64 등) 다운로드 중..." -ForegroundColor Yellow');
      lines.push('    $ok = Download-FastFile -Url "https://github.com/microsoft/winget-cli/releases/latest/download/DesktopAppInstaller_Dependencies.zip" -OutFile $depZip');
      lines.push('    if ($ok) {');
      lines.push('        Write-Host "   [2/3] 압축 해제 및 x86/x64 필수 런타임 등록 중..." -ForegroundColor DarkGray');
      lines.push('        Expand-Archive -Path $depZip -DestinationPath $depDir -Force');
      lines.push('        $archList = if ($env:PROCESSOR_ARCHITECTURE -eq "ARM64") { @("arm64", "x64", "x86") } else { @("x64", "x86") }');
      lines.push('        foreach ($a in $archList) {');
      lines.push('            $archPath = Join-Path $depDir $a');
      lines.push('            if (Test-Path $archPath) {');
      lines.push('                Get-ChildItem -Path $archPath -Include *.appx,*.msix -Recurse | ForEach-Object {');
      lines.push('                    Write-Host "      -> 등록: $($_.Name)" -ForegroundColor DarkGray');
      lines.push('                    try {');
      lines.push('                        Add-AppxPackage -Path $_.FullName -ErrorAction Stop');
      lines.push('                    } catch {');
      lines.push('                        # 이미 상위 버전이 설치된 경우 무시');
      lines.push('                    }');
      lines.push('                }');
      lines.push('            }');
      lines.push('        }');
      lines.push('    }');
      lines.push('    if (Get-Command winget -ErrorAction SilentlyContinue) {');
      lines.push('        $hasVcX86 = Get-AppxPackage -Name "Microsoft.VCLibs.140.00" -ErrorAction SilentlyContinue | Where-Object { $_.Architecture -eq "X86" }');
      lines.push('        if (-not $hasVcX86) {');
      lines.push('            winget install --id Microsoft.VCLibs.14 -e --source winget -a x86 --force --silent --accept-package-agreements --accept-source-agreements');
      lines.push('        }');
      lines.push('        $hasVcDeskX86 = Get-AppxPackage -Name "Microsoft.VCLibs.140.00.UWPDesktop" -ErrorAction SilentlyContinue | Where-Object { $_.Architecture -eq "X86" }');
      lines.push('        if (-not $hasVcDeskX86) {');
      lines.push('            winget install --id Microsoft.VCLibs.Desktop.14 -e --source winget -a x86 --force --silent --accept-package-agreements --accept-source-agreements');
      lines.push('        }');
      lines.push('        $hasXaml = Get-AppxPackage -Name "Microsoft.UI.Xaml.2.8" -ErrorAction SilentlyContinue');
      lines.push('        if (-not $hasXaml) {');
      lines.push('            winget install --id Microsoft.UI.Xaml.2.8 -e --source winget --silent --accept-package-agreements --accept-source-agreements');
      lines.push('        }');
      lines.push('    }');
      lines.push('    $script:msixDepsReady = $true');
      lines.push('}');
      lines.push('');
      lines.push('$needWingetUpdate = $false');
      lines.push('if (-not (Get-Command winget -ErrorAction SilentlyContinue)) {');
      lines.push('    $needWingetUpdate = $true');
      lines.push('} else {');
      lines.push('    $wgVerText = (winget --version 2>$null | Out-String).Trim()');
      lines.push("    if ($wgVerText -match '(\\d+\\.\\d+)') {");
      lines.push('        if ([version]$matches[1] -lt [version]"1.7") { $needWingetUpdate = $true }');
      lines.push('    } else {');
      lines.push('        $needWingetUpdate = $true');
      lines.push('    }');
      lines.push('}');
      lines.push('if ($needWingetUpdate) {');
      lines.push('    Write-Host "구버전 또는 미설치 winget 감지 -> 최신 버전과 필수 패키지를 설치합니다..." -ForegroundColor Yellow');
      lines.push('    Install-MsixRuntimeDeps');
      lines.push('    $wgBundle = Join-Path $wgTempDir "Microsoft.DesktopAppInstaller.msixbundle"');
      lines.push('    if (Download-FastFile -Url "https://aka.ms/getwinget" -OutFile $wgBundle) {');
      lines.push('        try {');
      lines.push('            Add-AppxPackage -Path $wgBundle -ErrorAction Stop');
      lines.push('        } catch {');
      lines.push('            Write-Host "[경고] winget 자동 업데이트 실패: $($_.Exception.Message)" -ForegroundColor Red');
      lines.push('        }');
      lines.push('    }');
      lines.push('    $env:Path = [System.Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path", "User")');
      lines.push('}');
      lines.push('');
      lines.push('if (Get-Command winget -ErrorAction SilentlyContinue) {');
      lines.push('    Write-Host "winget 소스 최신화 중..." -ForegroundColor DarkGray');
      lines.push('    winget source update --name winget | Out-Null');
      lines.push('    if ($LASTEXITCODE -ne 0) {');
      lines.push('        winget source reset --force | Out-Null');
      lines.push('        winget source update --name winget | Out-Null');
      lines.push('    }');
      lines.push('');
      lines.push(`    # winget 앱 일괄 설치 (${wingetApps.length}개)`);
      lines.push('    $alreadyInstalledCodes = @(-1978335189, -1978335135, -1978334962, -1978334963)');
      lines.push('    $fallbackApps = @()');
      lines.push('    $wingetApps = @(');
      wingetApps.forEach((app) => {
        const src = app.wingetSource || 'winget';
        const loc = app.wingetLocation || '';
        const noAdmin = app.noAdmin ? '$true' : '$false';
        const safeName = app.name.replace(/"/g, '`"');
        lines.push(
          `        @{ Id = "${app.wingetId}"; Name = "${safeName}"; Source = "${src}"; Location = "${loc}"; NoAdmin = ${noAdmin}; Url = "${app.url}" }`
        );
      });
      lines.push('    )');
      lines.push('    foreach ($app in $wingetApps) {');
      lines.push('        $id = $app.Id');
      lines.push('        $name = $app.Name');
      lines.push('        $src = $app.Source');
      lines.push('        $loc = $app.Location');
      lines.push('        $noAdmin = $app.NoAdmin');
      lines.push('        $url = $app.Url');
      lines.push('        Write-Host ">> 설치 중: $name ($id)" -ForegroundColor Cyan');
      lines.push('        if ($noAdmin) {');
      lines.push('            Write-Host "   [일반 권한] 관리자 권한 제한 앱 -> 일반 사용자 권한 창에서 설치를 시작합니다: $name" -ForegroundColor Yellow');
      lines.push('            runas /trustlevel:0x20000 "cmd /c winget install --id $id -e --source $src --silent --accept-package-agreements --accept-source-agreements" | Out-Null');
      lines.push('            continue');
      lines.push('        }');
      lines.push('        $wgArgs = @("install", "--id", $id, "-e", "--source", $src, "--accept-package-agreements", "--accept-source-agreements")');
      lines.push('        if ($loc) {');
      lines.push('            New-Item -Path $loc -ItemType Directory -Force | Out-Null');
      lines.push('            $wgArgs += @("--location", $loc)');
      lines.push('        }');
      lines.push('        & winget @wgArgs --silent');
      lines.push('        if ($LASTEXITCODE -eq 0) {');
      lines.push('            Write-Host "   [완료] $name" -ForegroundColor Green');
      lines.push('        } elseif ($LASTEXITCODE -in $alreadyInstalledCodes) {');
      lines.push('            Write-Host "   [이미 설치됨] $name" -ForegroundColor DarkGray');
      lines.push('        } elseif ($LASTEXITCODE -eq -1978335146) {');
      lines.push('            Write-Host "   [일반 권한 전환] 관리자 권한 불가 -> 일반 사용자 권한으로 설치를 시작합니다: $name" -ForegroundColor Yellow');
      lines.push('            runas /trustlevel:0x20000 "cmd /c winget install --id $id -e --source $src --silent --accept-package-agreements --accept-source-agreements" | Out-Null');
      lines.push('        } elseif ($LASTEXITCODE -eq -1978334972) {');
      lines.push('            Write-Host "   [종속성 복구] MSIX/UWP 필수 런타임 설치 후 재시도: $name" -ForegroundColor Yellow');
      lines.push('            Install-MsixRuntimeDeps');
      lines.push('            Write-Host "   [3/3] $name 재설치 실행 중..." -ForegroundColor Cyan');
      lines.push('            & winget @wgArgs --silent');
      lines.push('            if ($LASTEXITCODE -eq 0) {');
      lines.push('                Write-Host "   [완료] $name" -ForegroundColor Green');
      lines.push('            } elseif ($LASTEXITCODE -in $alreadyInstalledCodes) {');
      lines.push('                Write-Host "   [이미 설치됨] $name" -ForegroundColor DarkGray');
      lines.push('            } else {');
      lines.push('                & winget @wgArgs');
      lines.push('                if ($LASTEXITCODE -eq 0) {');
      lines.push('                    Write-Host "   [완료] $name" -ForegroundColor Green');
      lines.push('                } elseif ($LASTEXITCODE -in $alreadyInstalledCodes) {');
      lines.push('                    Write-Host "   [이미 설치됨] $name" -ForegroundColor DarkGray');
      lines.push('                } else {');
      lines.push('                    Write-Host "   [실패 -> 공식 페이지 열기] $name (종료 코드: $LASTEXITCODE)" -ForegroundColor Red');
      lines.push('                    $fallbackApps += $name');
      lines.push('                    if ($url) { Start-Process $url }');
      lines.push('                }');
      lines.push('            }');
      lines.push('        } elseif ($LASTEXITCODE -in @(-1978335215, -1978335212, -2145844844)) {');
      lines.push('            $reason = switch ($LASTEXITCODE) {');
      lines.push('                -1978335215 { "설치 파일 해시 불일치 (관리자 권한 우회 불가)" }');
      lines.push('                -1978335212 { "winget 저장소에서 패키지를 찾을 수 없음" }');
      lines.push('                -2145844844 { "다운로드 서버 404 오류" }');
      lines.push('            }');
      lines.push('            Write-Host "   [공식 페이지 열기] $name - $reason" -ForegroundColor Yellow');
      lines.push('            $fallbackApps += $name');
      lines.push('            if ($url) { Start-Process $url }');
      lines.push('        } else {');
      lines.push('            Write-Host "   [재시도] 기본 모드로 재설치 시도: $name (종료 코드: $LASTEXITCODE)" -ForegroundColor Yellow');
      lines.push('            & winget @wgArgs');
      lines.push('            if ($LASTEXITCODE -eq 0) {');
      lines.push('                Write-Host "   [완료] $name" -ForegroundColor Green');
      lines.push('            } elseif ($LASTEXITCODE -in $alreadyInstalledCodes) {');
      lines.push('                Write-Host "   [이미 설치됨] $name" -ForegroundColor DarkGray');
      lines.push('            } else {');
      lines.push('                Write-Host "   [실패 -> 공식 페이지 열기] $name (종료 코드: $LASTEXITCODE)" -ForegroundColor Red');
      lines.push('                $fallbackApps += $name');
      lines.push('                if ($url) { Start-Process $url }');
      lines.push('            }');
      lines.push('        }');
      lines.push('    }');
      lines.push('    if ($fallbackApps.Count -gt 0) {');
      lines.push('        Write-Host ""');
      lines.push('        Write-Host ">> 아래 앱은 winget 설치 불가로 공식 다운로드 페이지를 자동으로 열었습니다:" -ForegroundColor Yellow');
      lines.push('        $fallbackApps | ForEach-Object { Write-Host "   - $_" -ForegroundColor Yellow }');
      lines.push('    }');
      lines.push('} else {');
      lines.push('    Write-Host "[오류] winget을 실행할 수 없습니다. App Installer를 최신 버전으로 설치한 뒤 다시 실행해 주세요." -ForegroundColor Red');
      lines.push('}');
    }

    if (directApps.length > 0) {
      lines.push('');
      lines.push(`# [2] 직접 다운로드 페이지 열기 (${directApps.length}개)`);
      directApps.forEach((app) => {
        lines.push(`# - ${app.name}`);
        if (app.preCommand) {
          lines.push(app.preCommand);
        }
        lines.push(`Start-Process "${app.url}"`);
      });
    }

    if (selectedTweaks.size > 0) {
      lines.push('');
      lines.push(`# [3] 윈도우 초기 설정 적용 (${selectedTweaks.size}개)`);
      let needsRestart = false;

      selectedTweaks.forEach((id) => {
        const tweak = TWEAK_BY_ID.get(id);
        if (!tweak) return;
        if (tweak.explorerRestart) needsRestart = true;
        lines.push(`# - ${tweak.title}`);
        tweak.commands.forEach((cmd) => lines.push(cmd));
      });

      if (needsRestart) {
        lines.push('');
        lines.push('# 탐색기 및 작업 표시줄 변경 사항 즉시 반영');
        lines.push('Stop-Process -Name explorer -Force');
      }
    }

    lines.push('');
    lines.push('Write-Host ""');
    lines.push('Write-Host "=== 모든 작업이 완료되었습니다 ===" -ForegroundColor Green');

    return lines.join('\r\n');
  }, [includeActivation, selectedApps, selectedTweaks]);

  const totalSelectedCount = selectedApps.size + selectedTweaks.size;

  const compactPreviewArgs = useMemo(() => {
    if (totalSelectedCount === 0 && !includeActivation) {
      return null;
    }
    const names = selectedAppList
      .slice(0, 3)
      .map((a) => (a.wingetId ? a.wingetId.split('.').pop() : a.name));
    if (selectedAppList.length > 3) {
      names.push(`+${selectedAppList.length - 3}`);
    }
    if (names.length === 0 && selectedTweaks.size > 0) {
      return `tweaks (${selectedTweaks.size})`;
    }
    if (names.length === 0 && includeActivation) {
      return 'activation';
    }
    return names.join(' ');
  }, [selectedAppList, selectedTweaks.size, totalSelectedCount, includeActivation]);

  const handleCopyCommand = useCallback(async () => {
    if (totalSelectedCount === 0 && !includeActivation) {
      triggerToast('먼저 앱이나 윈도우 초기 설정을 선택해 주세요.');
      return;
    }
    const ok = await copyToClipboard(generatedScript);
    if (ok) triggerToast('PowerShell 명령어가 클립보드에 복사되었습니다.');
  }, [generatedScript, totalSelectedCount, includeActivation, triggerToast]);

  const handleDownloadPs1 = useCallback(() => {
    if (totalSelectedCount === 0 && !includeActivation) {
      triggerToast('먼저 앱이나 윈도우 초기 설정을 선택해 주세요.');
      return;
    }
    const blob = new Blob(['\uFEFF' + generatedScript], {
      type: 'text/plain;charset=utf-8'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'how-to-setting-my-windows.ps1';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    triggerToast('how-to-setting-my-windows.ps1 파일이 저장되었습니다.');
    setShowPs1GuideModal(true);
  }, [generatedScript, totalSelectedCount, includeActivation, triggerToast]);

  const handleShareLink = useCallback(async () => {
    const ok = await copyToClipboard(window.location.href);
    if (ok) triggerToast('현재 선택 내역이 담긴 링크가 복사되었습니다.');
  }, [triggerToast]);

  const handleOpenActivation = useCallback(async () => {
    await copyToClipboard(CONFIG.activationCmd);
    setShowActivationModal(true);
    triggerToast('인증 명령어가 클립보드에 복사되었습니다.');
  }, [triggerToast]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  // 카테고리 필터 + 검색어 동시 적용
  const filteredCategories = useMemo(() => {
    if (activeCategory === 'tweaks') return [];
    const base =
      activeCategory === 'all'
        ? PRE_SORTED_CATEGORIES
        : PRE_SORTED_CATEGORIES.filter((cat) => cat.id === activeCategory);

    if (!normalizedQuery) return base;
    return base
      .map((cat) => ({
        ...cat,
        apps: cat.apps.filter((app) => app._searchKey.includes(normalizedQuery))
      }))
      .filter((cat) => cat.apps.length > 0);
  }, [activeCategory, normalizedQuery]);

  const filteredTweaks = useMemo(() => {
    if (activeCategory !== 'all' && activeCategory !== 'tweaks') return [];
    if (!normalizedQuery) return TWEAKS;
    return TWEAKS.filter((tweak) => tweak._searchKey.includes(normalizedQuery));
  }, [activeCategory, normalizedQuery]);

  const activePresetObj = PRESETS.find((p) => p.id === activePreset) || null;

  return (
    <div
      className={
        darkMode
          ? 'min-h-screen bg-[#0a0a0c] pb-28 text-zinc-100 antialiased transition-colors'
          : 'min-h-screen bg-white pb-28 text-[#1d1d1f] antialiased transition-colors'
      }
    >
      {/* 1. MINIMAL TOP NAVIGATION BAR (세팅 도구 / 드라이버 / 설치 가이드) */}
      <header
        className={
          darkMode
            ? 'sticky top-0 z-30 border-b border-zinc-800/80 bg-[#0a0a0c]/85 backdrop-blur-xl'
            : 'sticky top-0 z-30 border-b border-zinc-200/70 bg-white/85 backdrop-blur-xl'
        }
      >
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-3 px-4 py-3 sm:px-8 md:grid md:grid-cols-[1fr_auto_1fr]">
          {/* Left: Solid Black Terminal Logo + Site Name */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              switchPage('setup');
            }}
            className="flex shrink-0 items-center gap-2.5 justify-self-start"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-black text-white shadow-sm">
              <IconTerminal className="h-4 w-4" />
            </div>
            <span className="text-sm font-bold tracking-tight whitespace-nowrap sm:text-[15px]">
              {CONFIG.siteName}
            </span>
          </a>

          {/* Center: 3-Page Navigation — 세팅 도구 / 드라이버 / 설치 가이드 */}
          <nav
            aria-label="페이지 전환"
            className={
              darkMode
                ? 'hidden items-center gap-1 justify-self-center rounded-full bg-zinc-900 p-1 ring-1 ring-zinc-800 md:flex'
                : 'hidden items-center gap-1 justify-self-center rounded-full bg-[#f5f5f7] p-1 md:flex'
            }
          >
            <button
              type="button"
              onClick={() => switchPage('setup')}
              className={
                activePage === 'setup'
                  ? darkMode
                    ? 'rounded-full bg-zinc-800 px-4 py-1 text-[13px] font-semibold whitespace-nowrap text-white shadow-xs transition'
                    : 'rounded-full bg-white px-4 py-1 text-[13px] font-semibold whitespace-nowrap text-[#1d1d1f] shadow-xs transition'
                  : darkMode
                  ? 'rounded-full px-4 py-1 text-[13px] font-medium whitespace-nowrap text-zinc-400 transition hover:text-white'
                  : 'rounded-full px-4 py-1 text-[13px] font-medium whitespace-nowrap text-zinc-500 transition hover:text-black'
              }
            >
              세팅 도구
            </button>
            <button
              type="button"
              onClick={() => switchPage('drivers')}
              className={
                activePage === 'drivers'
                  ? darkMode
                    ? 'rounded-full bg-zinc-800 px-4 py-1 text-[13px] font-semibold whitespace-nowrap text-white shadow-xs transition'
                    : 'rounded-full bg-white px-4 py-1 text-[13px] font-semibold whitespace-nowrap text-[#1d1d1f] shadow-xs transition'
                  : darkMode
                  ? 'rounded-full px-4 py-1 text-[13px] font-medium whitespace-nowrap text-zinc-400 transition hover:text-white'
                  : 'rounded-full px-4 py-1 text-[13px] font-medium whitespace-nowrap text-zinc-500 transition hover:text-black'
              }
            >
              드라이버
            </button>
            <button
              type="button"
              onClick={() => switchPage('guide')}
              className={
                activePage === 'guide'
                  ? darkMode
                    ? 'rounded-full bg-zinc-800 px-4 py-1 text-[13px] font-semibold whitespace-nowrap text-white shadow-xs transition'
                    : 'rounded-full bg-white px-4 py-1 text-[13px] font-semibold whitespace-nowrap text-[#1d1d1f] shadow-xs transition'
                  : darkMode
                  ? 'rounded-full px-4 py-1 text-[13px] font-medium whitespace-nowrap text-zinc-400 transition hover:text-white'
                  : 'rounded-full px-4 py-1 text-[13px] font-medium whitespace-nowrap text-zinc-500 transition hover:text-black'
              }
            >
              설치 가이드
            </button>
          </nav>

          {/* Right: Search + Submit App + Theme Toggle + Fixed-Width Copy CTA Slot */}
          <div className="flex items-center justify-end gap-2 justify-self-end sm:gap-3">
            {activePage === 'setup' && (
              <div className="relative hidden sm:block">
                <IconSearch className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="앱 · 설정 검색"
                  className={
                    darkMode
                      ? 'w-44 rounded-full bg-zinc-900 py-1.5 pr-11 pl-8 text-xs text-zinc-100 placeholder-zinc-500 outline-none ring-1 ring-zinc-800 transition focus:ring-[#0071e3]'
                      : 'w-44 rounded-full bg-[#f5f5f7] py-1.5 pr-11 pl-8 text-xs text-zinc-900 placeholder-zinc-400 outline-none transition focus:ring-2 focus:ring-[#0071e3]/40'
                  }
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="검색어 지우기"
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
                  >
                    <IconX className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <span
                    className={
                      darkMode
                        ? 'pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] font-medium text-zinc-400'
                        : 'pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 rounded bg-white px-1.5 py-0.5 text-[10px] font-medium text-zinc-400 shadow-xs'
                    }
                  >
                    ⌘K
                  </span>
                )}
              </div>
            )}

            <a
              href={CONFIG.issueRequestUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden shrink-0 text-xs font-semibold whitespace-nowrap text-[#0071e3] transition hover:underline lg:inline-block"
            >
              앱 추가 요청
            </a>

            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              aria-label="라이트/다크 모드 전환"
              className={
                darkMode
                  ? 'flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-zinc-300 transition hover:bg-zinc-800'
                  : 'flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f5f5f7] text-zinc-600 transition hover:bg-zinc-200/80'
              }
            >
              {darkMode ? <IconSun className="h-4 w-4" /> : <IconMoon className="h-4 w-4" />}
            </button>

            {/* Fixed-width reserved slot so header controls never shift on selection */}
            <div className="flex w-[124px] shrink-0 justify-end sm:w-[160px]">
              <button
                type="button"
                onClick={handleCopyCommand}
                disabled={totalSelectedCount === 0}
                aria-hidden={totalSelectedCount === 0}
                tabIndex={totalSelectedCount === 0 ? -1 : 0}
                className={`inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-full bg-[#0071e3] px-3 text-xs font-semibold whitespace-nowrap text-white shadow-sm transition-opacity duration-200 hover:bg-[#0077ed] ${
                  totalSelectedCount > 0
                    ? 'opacity-100'
                    : 'pointer-events-none select-none opacity-0'
                }`}
              >
                <IconCopy className="h-3.5 w-3.5 shrink-0" />
                <span className="tabular-nums">
                  <span className="hidden sm:inline">명령어 </span>복사 · {totalSelectedCount}개
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile 3-Page Switcher */}
        <div
          className={
            darkMode
              ? 'flex justify-center border-t border-zinc-800/70 px-4 py-2 md:hidden'
              : 'flex justify-center border-t border-zinc-200/60 px-4 py-2 md:hidden'
          }
        >
          <div
            className={
              darkMode
                ? 'inline-flex items-center gap-1 rounded-full bg-zinc-900 p-1'
                : 'inline-flex items-center gap-1 rounded-full bg-[#f5f5f7] p-1'
            }
          >
            <button
              type="button"
              onClick={() => switchPage('setup')}
              className={
                activePage === 'setup'
                  ? darkMode
                    ? 'rounded-full bg-zinc-800 px-3.5 py-1 text-xs font-semibold text-white'
                    : 'rounded-full bg-white px-3.5 py-1 text-xs font-semibold text-[#1d1d1f] shadow-xs'
                  : 'rounded-full px-3.5 py-1 text-xs font-medium text-zinc-400'
              }
            >
              세팅 도구
            </button>
            <button
              type="button"
              onClick={() => switchPage('drivers')}
              className={
                activePage === 'drivers'
                  ? darkMode
                    ? 'rounded-full bg-zinc-800 px-3.5 py-1 text-xs font-semibold text-white'
                    : 'rounded-full bg-white px-3.5 py-1 text-xs font-semibold text-[#1d1d1f] shadow-xs'
                  : 'rounded-full px-3.5 py-1 text-xs font-medium text-zinc-400'
              }
            >
              드라이버
            </button>
            <button
              type="button"
              onClick={() => switchPage('guide')}
              className={
                activePage === 'guide'
                  ? darkMode
                    ? 'rounded-full bg-zinc-800 px-3.5 py-1 text-xs font-semibold text-white'
                    : 'rounded-full bg-white px-3.5 py-1 text-xs font-semibold text-[#1d1d1f] shadow-xs'
                  : 'rounded-full px-3.5 py-1 text-xs font-medium text-zinc-400'
              }
            >
              설치 가이드
            </button>
          </div>
        </div>
      </header>

      {/* PAGE SWITCH */}
      {activePage === 'guide' ? (
        <InstallGuidePage
          darkMode={darkMode}
          onCopyText={handleCopyText}
          onGoToSetup={() => switchPage('setup')}
        />
      ) : activePage === 'drivers' ? (
        <DriversPage
          darkMode={darkMode}
          scannedSpecs={scannedSpecs}
          onApplySampleSpecs={handleApplySampleSpecs}
          onClearSpecs={handleClearSpecs}
          onCopyText={handleCopyText}
          onGoToSetup={() => switchPage('setup')}
        />
      ) : (
        <>
          {/* 2. SIGNATURE HERO SECTION */}
          <section className="mx-auto max-w-4xl px-4 pt-14 pb-10 text-center sm:px-6 sm:pt-20 sm:pb-12">
            <h1 className="flex flex-wrap items-center justify-center gap-x-3 gap-y-3 text-3xl leading-tight font-extrabold tracking-tight sm:text-5xl">
              <span>Install</span>

              {selectedAppList.length === 0 ? (
                <button
                  type="button"
                  onClick={() => scrollToSection('apps')}
                  className="inline-flex items-center gap-1.5 rounded-full border-2 border-dashed border-[#0071e3] bg-[#0071e3]/5 px-5 py-1.5 text-xl font-bold text-[#0071e3] transition hover:bg-[#0071e3]/10 sm:text-3xl"
                >
                  <IconPlus className="h-5 w-5 sm:h-6 sm:w-6" />
                  <span>앱 선택하기</span>
                </button>
              ) : (
                <>
                  {selectedAppList.slice(0, 5).map((app) => (
                    <span
                      key={app.id}
                      className={
                        darkMode
                          ? 'inline-flex items-center gap-2 rounded-full bg-zinc-800 py-1.5 pr-3 pl-2 text-lg font-bold text-white sm:text-2xl'
                          : 'inline-flex items-center gap-2 rounded-full bg-[#f5f5f7] py-1.5 pr-3 pl-2 text-lg font-bold text-[#1d1d1f] sm:text-2xl'
                      }
                    >
                      <AppIcon app={app} size="sm" />
                      <span>{app.name}</span>
                      <button
                        type="button"
                        onClick={() => toggleApp(app.id)}
                        aria-label={`${app.name} 선택 해제`}
                        className={
                          darkMode
                            ? 'ml-0.5 flex h-6 w-6 items-center justify-center rounded-full text-zinc-400 transition hover:bg-zinc-700 hover:text-white'
                            : 'ml-0.5 flex h-6 w-6 items-center justify-center rounded-full text-zinc-400 transition hover:bg-zinc-200 hover:text-zinc-800'
                        }
                      >
                        <IconX className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  ))}

                  {selectedAppList.length > 5 && (
                    <span
                      className={
                        darkMode
                          ? 'inline-flex items-center rounded-full bg-zinc-800 px-3.5 py-1.5 text-base font-bold text-zinc-300 sm:text-xl'
                          : 'inline-flex items-center rounded-full bg-[#f5f5f7] px-3.5 py-1.5 text-base font-bold text-zinc-600 sm:text-xl'
                      }
                    >
                      +{selectedAppList.length - 5}개 더
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => scrollToSection('apps')}
                    title="앱 추가하기"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-dashed border-[#0071e3] text-[#0071e3] transition hover:bg-[#0071e3]/10 sm:h-11 sm:w-11"
                  >
                    <IconPlus className="h-5 w-5" />
                  </button>
                </>
              )}

              <span>on your new Windows.</span>
            </h1>

            <p
              className={
                darkMode
                  ? 'mx-auto mt-5 max-w-xl text-sm text-zinc-400 sm:text-base'
                  : 'mx-auto mt-5 max-w-xl text-sm text-zinc-500 sm:text-base'
              }
            >
              엄선된 {APPS.length}개 앱과 {TWEAKS.length}개 윈도우 초기 설정을 골라보세요.
              <br />
              PowerShell 명령어를 자동으로 작성해 드립니다.
            </p>

            {/* Inline Command Pill + Blue Copy CTA + Compact .ps1 */}
            <div className="mt-7 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
              <div
                onClick={handleCopyCommand}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') handleCopyCommand();
                }}
                className={
                  darkMode
                    ? 'flex max-w-full cursor-pointer items-center gap-2 overflow-hidden rounded-full bg-zinc-900 px-5 py-3 font-mono text-xs ring-1 ring-zinc-800 transition hover:ring-zinc-700 sm:text-sm'
                    : 'flex max-w-full cursor-pointer items-center gap-2 overflow-hidden rounded-full bg-[#f5f5f7] px-5 py-3 font-mono text-xs transition hover:bg-[#eceef1] sm:text-sm'
                }
              >
                <span className="text-zinc-400">$</span>
                {compactPreviewArgs ? (
                  <>
                    <span className={darkMode ? 'text-zinc-200' : 'text-zinc-700'}>winget install</span>
                    <span className="truncate font-semibold text-[#0071e3]">{compactPreviewArgs}</span>
                  </>
                ) : (
                  <span className="truncate text-zinc-400">
                    아래에서 앱이나 프리셋을 선택하면 명령어가 생성됩니다
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyCommand}
                  className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#0071e3] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0077ed]"
                >
                  <IconCopy className="h-4 w-4" />
                  <span>명령어 복사</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPs1}
                  title="PowerShell 스크립트(.ps1) 저장"
                  className={
                    darkMode
                      ? 'inline-flex shrink-0 items-center gap-1.5 rounded-full bg-zinc-900 px-4 py-3 text-sm font-semibold text-zinc-200 ring-1 ring-zinc-800 transition hover:bg-zinc-800'
                      : 'inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#f5f5f7] px-4 py-3 text-sm font-semibold text-zinc-700 transition hover:bg-[#e5e5ea]'
                  }
                >
                  <IconDownload className="h-4 w-4" />
                  <span>.ps1</span>
                </button>
              </div>
            </div>

            {/* Helper Text */}
            <p className="mt-3.5 text-xs text-zinc-500">
              PowerShell (관리자) 에 붙여넣어 실행하세요.
            </p>

            {/* Directly Underneath Helper Text: Windows/Office Activation + Adobe GenP */}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={handleOpenActivation}
                className={
                  darkMode
                    ? 'inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900/90 px-3.5 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-zinc-700 hover:text-white'
                    : 'inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3.5 py-1.5 text-xs font-medium text-zinc-700 shadow-2xs transition hover:border-zinc-300 hover:bg-[#f5f5f7]'
                }
              >
                <IconKey className="h-3.5 w-3.5 text-[#0071e3]" />
                <span>윈도우 / 오피스 인증 실행</span>
              </button>

              <a
                href={CONFIG.genpUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={
                  darkMode
                    ? 'inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900/90 px-3.5 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-zinc-700 hover:text-white'
                    : 'inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3.5 py-1.5 text-xs font-medium text-zinc-700 shadow-2xs transition hover:border-zinc-300 hover:bg-[#f5f5f7]'
                }
              >
                <span>Adobe GenP 인증</span>
                <IconExternal className="h-3.5 w-3.5 text-zinc-400" />
              </a>
            </div>

            {/* Segmented Preset Switcher + Subtle Reset (Fixed Center Alignment) */}
            <div className="mt-7 inline-grid grid-cols-[1fr_auto_1fr] items-center gap-2">
              <div aria-hidden="true" />
              <div className="inline-flex flex-wrap items-center justify-center gap-1 rounded-full bg-[#f5f5f7] p-1 dark:bg-zinc-900">
                {PRESETS.map((preset) => {
                  const isActive = activePreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => applyPreset(preset)}
                      className={
                        isActive
                          ? darkMode
                            ? 'rounded-full bg-zinc-800 px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition sm:text-[13px]'
                            : 'rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#1d1d1f] shadow-sm transition sm:text-[13px]'
                          : darkMode
                          ? 'rounded-full px-4 py-1.5 text-xs font-medium text-zinc-400 transition hover:text-zinc-200 sm:text-[13px]'
                          : 'rounded-full px-4 py-1.5 text-xs font-medium text-zinc-500 transition hover:text-zinc-900 sm:text-[13px]'
                      }
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-start">
                <button
                  type="button"
                  onClick={clearAll}
                  disabled={totalSelectedCount === 0 && !includeActivation}
                  aria-hidden={totalSelectedCount === 0 && !includeActivation}
                  tabIndex={totalSelectedCount === 0 && !includeActivation ? -1 : 0}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap text-zinc-400 transition hover:text-zinc-700 dark:hover:text-zinc-200 ${
                    totalSelectedCount > 0 || includeActivation
                      ? 'opacity-100'
                      : 'pointer-events-none select-none opacity-0'
                  }`}
                >
                  초기화
                </button>
              </div>
            </div>

            {/* Category Pill Filter Bar (Directly below Presets) */}
            <div className="mx-auto mt-6 max-w-4xl">
              <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={() => setActiveCategory('all')}
                  className={
                    activeCategory === 'all'
                      ? 'inline-flex items-center gap-1.5 rounded-full bg-[#0071e3] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition'
                      : darkMode
                      ? 'inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-zinc-400 ring-1 ring-zinc-800 transition hover:bg-zinc-800 hover:text-zinc-200'
                      : 'inline-flex items-center gap-1.5 rounded-full bg-[#f5f5f7] px-3.5 py-1.5 text-xs font-medium text-zinc-600 transition hover:bg-[#e5e5ea] hover:text-zinc-900'
                  }
                >
                  <span>전체</span>
                  <span
                    className={
                      activeCategory === 'all'
                        ? 'text-[10px] font-semibold text-white/80'
                        : 'text-[10px] text-zinc-400'
                    }
                  >
                    {APPS.length + TWEAKS.length}
                  </span>
                </button>

                {PRE_SORTED_CATEGORIES.map((cat) => {
                  const isActive = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setActiveCategory(cat.id)}
                      className={
                        isActive
                          ? 'inline-flex items-center gap-1.5 rounded-full bg-[#0071e3] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition'
                          : darkMode
                          ? 'inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-zinc-400 ring-1 ring-zinc-800 transition hover:bg-zinc-800 hover:text-zinc-200'
                          : 'inline-flex items-center gap-1.5 rounded-full bg-[#f5f5f7] px-3.5 py-1.5 text-xs font-medium text-zinc-600 transition hover:bg-[#e5e5ea] hover:text-zinc-900'
                      }
                    >
                      <span>{cat.title}</span>
                      <span
                        className={
                          isActive
                            ? 'text-[10px] font-semibold text-white/80'
                            : 'text-[10px] text-zinc-400'
                        }
                      >
                        {cat.apps.length}
                      </span>
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => setActiveCategory('tweaks')}
                  className={
                    activeCategory === 'tweaks'
                      ? 'inline-flex items-center gap-1.5 rounded-full bg-[#0071e3] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition'
                      : darkMode
                      ? 'inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-zinc-400 ring-1 ring-zinc-800 transition hover:bg-zinc-800 hover:text-zinc-200'
                      : 'inline-flex items-center gap-1.5 rounded-full bg-[#f5f5f7] px-3.5 py-1.5 text-xs font-medium text-zinc-600 transition hover:bg-[#e5e5ea] hover:text-zinc-900'
                  }
                >
                  <span>윈도우 초기 설정</span>
                  <span
                    className={
                      activeCategory === 'tweaks'
                        ? 'text-[10px] font-semibold text-white/80'
                        : 'text-[10px] text-zinc-400'
                    }
                  >
                    {TWEAKS.length}
                  </span>
                </button>
              </div>
            </div>
          </section>

          {/* 3. "START FROM A SETUP" DARK TERMINAL PREVIEW BLOCK */}
          <section className="mx-auto max-w-3xl px-4 pb-16 sm:px-6">
            <p className="text-[11px] font-bold tracking-widest text-zinc-400 uppercase">
              START FROM A SETUP
            </p>
            <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
              {totalSelectedCount === 0
                ? '프리셋을 고르거나 아래에서 직접 선택해 보세요.'
                : `${selectedApps.size}개 앱 · ${selectedTweaks.size}개 초기 설정. ${
                    activePresetObj ? activePresetObj.tagline : '직접 구성한 나만의 세팅입니다.'
                  }`}
            </h2>

            <div className="mt-4 overflow-hidden rounded-2xl bg-[#111113] p-5 text-zinc-100 shadow-lg ring-1 ring-white/10">
              <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-white/10 pb-3.5">
                <span className="text-xs font-medium text-zinc-400">
                  Your command · {selectedApps.size}개 앱 · {selectedTweaks.size}개 트윅
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleShareLink}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-white/15"
                  >
                    <IconLink className="h-3.5 w-3.5" />
                    <span>링크 공유</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadPs1}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-white/15"
                  >
                    <IconDownload className="h-3.5 w-3.5" />
                    <span>.ps1 저장</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowFullTerminal((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-white/15"
                  >
                    <IconCode className="h-3.5 w-3.5" />
                    <span>{showFullTerminal ? '간략히' : '전체 보기'}</span>
                  </button>
                  {(totalSelectedCount > 0 || includeActivation) && (
                    <button
                      type="button"
                      onClick={clearAll}
                      title="선택 초기화"
                      aria-label="선택 초기화"
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-zinc-300 transition hover:bg-red-500/20 hover:text-red-400"
                    >
                      <IconX className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleCopyCommand}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-black transition hover:bg-zinc-200"
                  >
                    <IconCopy className="h-3.5 w-3.5" />
                    <span>명령어 복사</span>
                  </button>
                </div>
              </div>

              <pre
                className={
                  showFullTerminal
                    ? 'mt-4 max-h-96 overflow-auto font-mono text-xs leading-relaxed text-zinc-200'
                    : 'mt-4 max-h-36 overflow-auto font-mono text-xs leading-relaxed text-zinc-200'
                }
              >
                <code>{generatedScript}</code>
              </pre>
            </div>

            <p className="mt-2.5 text-xs text-zinc-400">
              PowerShell에 직접 붙여넣기 전까지는 PC에 아무것도 실행되지 않습니다.
            </p>
          </section>

          {/* Mobile Search Bar */}
          <div className="mx-auto mb-8 max-w-4xl px-4 sm:hidden">
            <div className="relative">
              <IconSearch className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="앱 이름 또는 윈도우 설정 검색..."
                className={
                  darkMode
                    ? 'w-full rounded-full bg-zinc-900 py-2.5 pr-9 pl-10 text-sm text-zinc-100 placeholder-zinc-500 outline-none ring-1 ring-zinc-800'
                    : 'w-full rounded-full bg-[#f5f5f7] py-2.5 pr-9 pl-10 text-sm text-zinc-900 placeholder-zinc-400 outline-none'
                }
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-zinc-400"
                >
                  <IconX className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* 4. FILTERED APP CATEGORIES & TWEAKS */}
          <main id="apps" className="mx-auto max-w-4xl space-y-14 px-4 sm:px-6">
            {filteredCategories.map((category) => (
              <section key={category.id}>
                <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
                      {category.title}
                    </h2>
                    <p
                      className={
                        darkMode ? 'mt-0.5 text-xs text-zinc-400 sm:text-sm' : 'mt-0.5 text-xs text-zinc-500 sm:text-sm'
                      }
                    >
                      {category.description}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-zinc-400">
                    {category.en} · {category.apps.length}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                  {category.apps.map((app) => (
                    <AppCard
                      key={app.id}
                      app={app}
                      isSelected={selectedApps.has(app.id)}
                      darkMode={darkMode}
                      onToggle={toggleApp}
                    />
                  ))}
                </div>
              </section>
            ))}

            {/* 5. WINDOWS INITIAL SETTINGS (#tweaks) */}
            {filteredTweaks.length > 0 && (
              <section id="tweaks" className={activeCategory === 'all' ? 'pt-4' : ''}>
                <div className="mb-4">
                  <h2 className="text-xl font-bold tracking-tight sm:text-2xl">윈도우 초기 설정</h2>
                  <p
                    className={
                      darkMode ? 'mt-0.5 text-xs text-zinc-400 sm:text-sm' : 'mt-0.5 text-xs text-zinc-500 sm:text-sm'
                    }
                  >
                    탐색기, 작업 표시줄, 전원 옵션, 게임 성능 등 번거로운 레지스트리 설정을 한 번에 적용합니다.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                  {filteredTweaks.map((tweak) => (
                    <TweakCard
                      key={tweak.id}
                      tweak={tweak}
                      isSelected={selectedTweaks.has(tweak.id)}
                      darkMode={darkMode}
                      onToggle={toggleTweak}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Empty Search / Filter State */}
            {filteredCategories.length === 0 && filteredTweaks.length === 0 && (
              <div
                className={
                  darkMode
                    ? 'rounded-2xl bg-zinc-900 p-12 text-center'
                    : 'rounded-2xl bg-[#f5f5f7] p-12 text-center'
                }
              >
                <p className="text-sm font-semibold">
                  조건에 해당하는 앱이나 윈도우 설정이 없습니다.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setActiveCategory('all');
                  }}
                  className="mt-4 rounded-full bg-[#0071e3] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#0077ed]"
                >
                  필터 · 검색어 초기화
                </button>
              </div>
            )}

            {/* 6. BOTTOM DEDICATED DOWNLOAD BANNERS */}
            <section className="space-y-3.5 pt-6">
              <h2 className="text-lg font-bold tracking-tight">추가 보안 · 정리 도구</h2>

              <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                <a
                  href={CONFIG.mzkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={
                    darkMode
                      ? 'group flex items-center justify-between gap-4 rounded-2xl bg-zinc-900 p-5 transition hover:bg-zinc-800/90'
                      : 'group flex items-center justify-between gap-4 rounded-2xl bg-[#f5f5f7] p-5 transition hover:bg-[#eceef1]'
                  }
                >
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-600 text-white shadow-sm">
                      <IconShield className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-[15px] font-semibold">Malware Zero Kit</h3>
                      <p className={darkMode ? 'mt-0.5 text-xs text-zinc-400' : 'mt-0.5 text-xs text-zinc-500'}>
                        무설치 악성코드·애드웨어 강력 제거 스크립트
                      </p>
                    </div>
                  </div>
                  <IconExternal className="h-4 w-4 shrink-0 text-zinc-400 transition group-hover:text-[#0071e3]" />
                </a>

                <a
                  href={CONFIG.guraUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={
                    darkMode
                      ? 'group flex items-center justify-between gap-4 rounded-2xl bg-zinc-900 p-5 transition hover:bg-zinc-800/90'
                      : 'group flex items-center justify-between gap-4 rounded-2xl bg-[#f5f5f7] p-5 transition hover:bg-[#eceef1]'
                  }
                >
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-600 text-white shadow-sm">
                      <IconShield className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-[15px] font-semibold">구라 제거기</h3>
                      <p className={darkMode ? 'mt-0.5 text-xs text-zinc-400' : 'mt-0.5 text-xs text-zinc-500'}>
                        국내 금융·관공서 불필요 보안 프로그램 일괄 제거
                      </p>
                    </div>
                  </div>
                  <IconExternal className="h-4 w-4 shrink-0 text-zinc-400 transition group-hover:text-[#0071e3]" />
                </a>
              </div>
            </section>

            {/* Minimal Footer */}
            <footer
              className={
                darkMode
                  ? 'border-t border-zinc-800/80 pt-8 pb-4 text-xs text-zinc-500'
                  : 'border-t border-zinc-200/80 pt-8 pb-4 text-xs text-zinc-400'
              }
            >
              <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
                <p className="font-medium">{CONFIG.siteName}</p>
                <a
                  href={CONFIG.issueRequestUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition hover:text-[#0071e3]"
                >
                  앱 추가 요청 (GitHub Issues)
                </a>
              </div>
            </footer>
          </main>
        </>
      )}

      {/* 7. FLOATING BOTTOM PILL BAR (ONLY VISIBLE WHEN >= 1 ITEM SELECTED) */}
      {(totalSelectedCount > 0 || includeActivation) && (
        <div className="fixed bottom-5 left-1/2 z-40 max-w-[94vw] -translate-x-1/2">
          <div
            className={
              darkMode
                ? 'flex items-center gap-2.5 rounded-full border border-zinc-700/80 bg-zinc-900/95 px-3 py-2 shadow-2xl backdrop-blur-xl'
                : 'flex items-center gap-2.5 rounded-full border border-zinc-200/80 bg-white/95 px-3 py-2 shadow-2xl backdrop-blur-xl'
            }
          >
            <div className="pl-2 text-xs font-semibold whitespace-nowrap">
              <span>{activePresetObj ? activePresetObj.label : '커스텀'}</span>
              <span className="mx-1.5 text-zinc-400">·</span>
              <span className={darkMode ? 'text-zinc-300' : 'text-zinc-600'}>
                {selectedApps.size}개 앱 · {selectedTweaks.size}개 트윅
              </span>
            </div>

            {selectedAppList.length > 0 && (
              <div className="hidden items-center -space-x-1.5 sm:flex">
                {selectedAppList.slice(0, 4).map((app) => (
                  <div
                    key={app.id}
                    title={app.name}
                    className={
                      darkMode
                        ? 'rounded-full ring-2 ring-zinc-900'
                        : 'rounded-full ring-2 ring-white'
                    }
                  >
                    <AppIcon app={app} size="xs" />
                  </div>
                ))}
              </div>
            )}

            <div className={darkMode ? 'h-4 w-px bg-zinc-700' : 'h-4 w-px bg-zinc-200'} />

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleShareLink}
                title="설정 링크 복사"
                className={
                  darkMode
                    ? 'flex h-8 w-8 items-center justify-center rounded-full text-zinc-300 transition hover:bg-zinc-800'
                    : 'flex h-8 w-8 items-center justify-center rounded-full text-zinc-600 transition hover:bg-[#f5f5f7]'
                }
              >
                <IconLink className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleDownloadPs1}
                title=".ps1 파일 저장"
                className={
                  darkMode
                    ? 'flex h-8 w-8 items-center justify-center rounded-full text-zinc-300 transition hover:bg-zinc-800'
                    : 'flex h-8 w-8 items-center justify-center rounded-full text-zinc-600 transition hover:bg-[#f5f5f7]'
                }
              >
                <IconDownload className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setShowScriptModal(true)}
                title="전체 스크립트 미리보기"
                className={
                  darkMode
                    ? 'flex h-8 w-8 items-center justify-center rounded-full text-zinc-300 transition hover:bg-zinc-800'
                    : 'flex h-8 w-8 items-center justify-center rounded-full text-zinc-600 transition hover:bg-[#f5f5f7]'
                }
              >
                <IconCode className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={clearAll}
                title="선택 초기화"
                aria-label="선택 초기화"
                className={
                  darkMode
                    ? 'flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 transition hover:bg-red-500/15 hover:text-red-400'
                    : 'flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 transition hover:bg-red-50 hover:text-red-600'
                }
              >
                <IconX className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleCopyCommand}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#0071e3] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#0077ed]"
            >
              <IconCopy className="h-3.5 w-3.5" />
              <span>명령어 복사</span>
            </button>
          </div>
        </div>
      )}

      {/* MODAL 1: 윈도우 / 오피스 인증 실행 */}
      {showActivationModal && (
        <div
          onClick={() => setShowActivationModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={
              darkMode
                ? 'w-full max-w-lg rounded-3xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl'
                : 'w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl'
            }
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold tracking-tight">윈도우 / 오피스 인증 실행</h3>
              <button
                type="button"
                onClick={() => setShowActivationModal(false)}
                className={
                  darkMode
                    ? 'flex h-8 w-8 items-center justify-center rounded-full bg-zinc-800 text-zinc-400 hover:text-white'
                    : 'flex h-8 w-8 items-center justify-center rounded-full bg-[#f5f5f7] text-zinc-500 hover:text-black'
                }
              >
                <IconX className="h-4 w-4" />
              </button>
            </div>

            <p className={darkMode ? 'mt-2 text-xs text-zinc-400' : 'mt-2 text-xs text-zinc-500'}>
              관리자 권한으로 PowerShell을 실행한 뒤 아래 명령어를 붙여넣고 Enter를 누르세요.
            </p>

            <div className="mt-4 flex items-center justify-between gap-2 rounded-2xl bg-[#111113] p-4 font-mono text-xs text-emerald-400">
              <code className="truncate">{CONFIG.activationCmd}</code>
              <button
                type="button"
                onClick={() => handleCopyText(CONFIG.activationCmd, '인증 명령어가 복사되었습니다.')}
                className="shrink-0 rounded-full bg-white px-3 py-1 text-xs font-semibold text-black hover:bg-zinc-200"
              >
                복사
              </button>
            </div>

            <label className="mt-4 flex cursor-pointer items-center gap-2.5 text-xs font-medium select-none">
              <input
                type="checkbox"
                checked={includeActivation}
                onChange={(e) => setIncludeActivation(e.target.checked)}
                className="h-4 w-4 rounded accent-[#0071e3]"
              />
              <span>생성되는 통합 PowerShell 스크립트 최상단에도 함께 포함</span>
            </label>
          </div>
        </div>
      )}

      {/* MODAL 2: 전체 PowerShell 스크립트 미리보기 */}
      {showScriptModal && (
        <div
          onClick={() => setShowScriptModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={
              darkMode
                ? 'w-full max-w-2xl rounded-3xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl'
                : 'w-full max-w-2xl rounded-3xl bg-white p-6 shadow-2xl'
            }
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold tracking-tight">생성된 PowerShell 스크립트</h3>
                <p className="text-xs text-zinc-400">
                  {selectedApps.size}개 앱 · {selectedTweaks.size}개 초기 설정
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowScriptModal(false)}
                className={
                  darkMode
                    ? 'flex h-8 w-8 items-center justify-center rounded-full bg-zinc-800 text-zinc-400 hover:text-white'
                    : 'flex h-8 w-8 items-center justify-center rounded-full bg-[#f5f5f7] text-zinc-500 hover:text-black'
                }
              >
                <IconX className="h-4 w-4" />
              </button>
            </div>

            <pre className="mt-4 max-h-96 overflow-auto rounded-2xl bg-[#111113] p-4 font-mono text-xs leading-relaxed text-zinc-200">
              <code>{generatedScript}</code>
            </pre>

            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={handleDownloadPs1}
                className={
                  darkMode
                    ? 'inline-flex items-center gap-1.5 rounded-full bg-zinc-800 px-4 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-700'
                    : 'inline-flex items-center gap-1.5 rounded-full bg-[#f5f5f7] px-4 py-2 text-xs font-semibold text-zinc-800 hover:bg-zinc-200'
                }
              >
                <IconDownload className="h-3.5 w-3.5" />
                <span>.ps1 저장</span>
              </button>
              <button
                type="button"
                onClick={handleCopyCommand}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0071e3] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0077ed]"
              >
                <IconCopy className="h-3.5 w-3.5" />
                <span>명령어 복사</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: .ps1 파일 실행 전 PowerShell 실행 정책 안내 */}
      {showPs1GuideModal && (
        <div
          onClick={() => setShowPs1GuideModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={
              darkMode
                ? 'w-full max-w-lg rounded-3xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl'
                : 'w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl'
            }
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <IconTerminal className="h-5 w-5 text-[#0071e3]" />
                <h3 className="text-lg font-bold tracking-tight">.ps1 스크립트 실행 안내</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowPs1GuideModal(false)}
                aria-label="안내 창 닫기"
                className={
                  darkMode
                    ? 'flex h-8 w-8 items-center justify-center rounded-full bg-zinc-800 text-zinc-400 hover:text-white'
                    : 'flex h-8 w-8 items-center justify-center rounded-full bg-[#f5f5f7] text-zinc-500 hover:text-black'
                }
              >
                <IconX className="h-4 w-4" />
              </button>
            </div>

            <p
              className={
                darkMode
                  ? 'mt-2.5 text-xs leading-relaxed text-zinc-400'
                  : 'mt-2.5 text-xs leading-relaxed text-zinc-500'
              }
            >
              Windows 기본 보안 정책으로 인해 <code className="font-mono font-semibold">.ps1</code> 파일을
              바로 실행하면 <span className="font-semibold text-rose-500">UnauthorizedAccess</span> 오류가
              발생할 수 있습니다. <strong>PowerShell (관리자 권한)</strong>에서 아래 순서대로 실행해 주세요.
            </p>

            <div className="mt-4 space-y-3">
              {/* Step 1 */}
              <div>
                <p className="mb-1.5 text-xs font-semibold">
                  1. 스크립트 실행 권한 허용 (최초 1회)
                </p>
                <div className="flex items-center justify-between gap-2 rounded-2xl bg-[#111113] p-3.5 font-mono text-xs text-emerald-400">
                  <code className="truncate">{CONFIG.ps1PolicyCmd}</code>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyText(CONFIG.ps1PolicyCmd, '실행 정책 허용 명령어가 복사되었습니다.')
                    }
                    className="shrink-0 rounded-full bg-white px-3 py-1 text-xs font-semibold text-black hover:bg-zinc-200"
                  >
                    복사
                  </button>
                </div>
              </div>

              {/* Step 2 */}
              <div>
                <p className="mb-1.5 text-xs font-semibold">
                  2. 다운로드한 스크립트 실행
                </p>
                <div className="flex items-center justify-between gap-2 rounded-2xl bg-[#111113] p-3.5 font-mono text-xs text-zinc-200">
                  <code className="truncate">
                    {'cd "$env:USERPROFILE\\Downloads"; .\\how-to-setting-my-windows.ps1'}
                  </code>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyText(
                        'cd "$env:USERPROFILE\\Downloads"; .\\how-to-setting-my-windows.ps1',
                        '스크립트 실행 명령어가 복사되었습니다.'
                      )
                    }
                    className="shrink-0 rounded-full bg-white px-3 py-1 text-xs font-semibold text-black hover:bg-zinc-200"
                  >
                    복사
                  </button>
                </div>
              </div>

              {/* One-time bypass tip */}
              <div
                className={
                  darkMode
                    ? 'rounded-2xl border border-zinc-800 bg-zinc-950/70 p-3.5'
                    : 'rounded-2xl border border-zinc-200/80 bg-[#f5f5f7] p-3.5'
                }
              >
                <p
                  className={
                    darkMode
                      ? 'mb-1.5 text-[11px] font-semibold text-zinc-300'
                      : 'mb-1.5 text-[11px] font-semibold text-zinc-700'
                  }
                >
                  팁: 실행 정책을 변경하지 않고 1회만 바로 실행하기
                </p>
                <div className="flex items-center justify-between gap-2 rounded-xl bg-[#111113] px-3 py-2.5 font-mono text-[11px] text-sky-400">
                  <code className="truncate">
                    {'powershell -ExecutionPolicy Bypass -File "$env:USERPROFILE\\Downloads\\how-to-setting-my-windows.ps1"'}
                  </code>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyText(
                        'powershell -ExecutionPolicy Bypass -File "$env:USERPROFILE\\Downloads\\how-to-setting-my-windows.ps1"',
                        '1회 우회 실행 명령어가 복사되었습니다.'
                      )
                    }
                    className="shrink-0 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-white/25"
                  >
                    복사
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setShowPs1GuideModal(false)}
                className="rounded-full bg-[#0071e3] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#0077ed]"
              >
                확인
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOAST NOTIFICATION */}
      {toast && (
        <div className="fixed top-16 left-1/2 z-50 -translate-x-1/2">
          <div className="flex items-center gap-2 rounded-full bg-[#1d1d1f] px-4 py-2 text-xs font-medium text-white shadow-xl dark:bg-white dark:text-black">
            <IconCheck className="h-3.5 w-3.5 text-[#0071e3]" />
            <span>{toast}</span>
          </div>
        </div>
      )}
    </div>
  );
}