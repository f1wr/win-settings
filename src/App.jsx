import React, { useState, useEffect, useMemo, useCallback, useRef, lazy, Suspense } from 'react';
import { CATEGORIES, RAW_APPS, RAW_TWEAKS, PRESETS } from './data/apps';
import { CONFIG } from './utils/config';
import { getAppAliases, getAppExtraMeta } from './utils/appMeta';
import { extractChosung, matchesSearch } from './utils/search';
import { buildSetupScript } from './utils/scriptGenerator';
import {
  IconTerminal,
  IconSearch,
  IconSun,
  IconMoon,
  IconCopy,
  IconCheck,
  IconPlus,
  IconX,
  IconLink,
  IconDownload,
  IconExternal,
  IconCode,
  IconShield,
  IconKey
} from './components/Icons';
import { AppIcon, AppCard, TweakCard } from './components/AppCards';
import { Modal } from './components/Modal';

const InstallGuidePage = lazy(() => import('./components/InstallGuidePage'));
const DriversPage = lazy(() => import('./components/DriversPage'));

// ============================================================================
// 모듈 로드 시 1회 사전 연산 (O(1) 조회 · 사전 정렬 · 검색/초성/별칭 키 캐싱)
// ============================================================================
const KO_COLLATOR = new Intl.Collator('ko-KR', { sensitivity: 'base', numeric: true });
const EN_COLLATOR = new Intl.Collator('en', { sensitivity: 'base', numeric: true });
const CATEGORY_TITLE_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.title]));

const APPS = RAW_APPS.map((app) => {
  const aliases = getAppAliases(app);
  const categoryTitle = CATEGORY_TITLE_MAP[app.category] || '';
  const searchBase = [app.name, app.description, app.wingetId || '', categoryTitle, ...aliases]
    .join(' ')
    .toLowerCase();
  return {
    ...app,
    categoryTitle,
    _extraMeta: getAppExtraMeta(app),
    _searchKey: searchBase,
    _chosungKey: extractChosung([app.name, ...aliases].join(' ')).replace(/\s+/g, '')
  };
});

const TWEAKS = RAW_TWEAKS.map((tweak) => ({
  ...tweak,
  _searchKey: `${tweak.title} ${tweak.description}`.toLowerCase(),
  _chosungKey: extractChosung(tweak.title).replace(/\s+/g, '')
}));

const APP_BY_ID = new Map(APPS.map((app) => [app.id, app]));
const TWEAK_BY_ID = new Map(TWEAKS.map((tweak) => [tweak.id, tweak]));

const isKoreanStart = (name) => /^[가-힣]/.test(name.trim());

// 게이밍/런타임 카테고리 전용 그룹 정렬:
// (0) 런처·게임·트래커 -> (1) VPN·핑 최적화 -> (2) 캡처·녹화·최적화 -> (3) 런타임
// 각 그룹 내부는 아래 기본 규칙(추천 -> 영문순 -> 한글순)으로 정렬됨
const GAMING_GROUP_MAP = {
  battlenet: 0,
  epic: 0,
  modrinth: 0,
  osu: 0,
  'riot-client': 0,
  steam: 0,
  'valorant-tracker': 0,
  exitlag: 1,
  gearup: 1,
  noping: 1,
  'nvidia-app': 2,
  outplayed: 2,
  vcredist: 3
};

const PRE_SORTED_CATEGORIES = CATEGORIES.map((cat) => ({
  ...cat,
  apps: APPS.filter((app) => app.category === cat.id).sort((a, b) => {
    if (cat.id === 'gaming') {
      const aGroup = GAMING_GROUP_MAP[a.id] ?? 99;
      const bGroup = GAMING_GROUP_MAP[b.id] ?? 99;
      if (aGroup !== bGroup) return aGroup - bGroup;
    }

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
// 유틸리티 헬퍼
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
    return (
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
    );
  } catch {
    return false;
  }
}

function getInitialSelection() {
  try {
    const params = new URLSearchParams(window.location.search);
    const presetParam = params.get('preset');
    const appsParam = params.get('apps');
    const tweaksParam = params.get('tweaks');
    const actParam = params.get('act');
    const logParam = params.get('log');
    const rpParam = params.get('rp');

    let droppedCount = 0;
    const apps = new Set();
    const tweaks = new Set();
    let preset = null;
    const includeActivation = actParam === '1';
    const enableTranscriptLog = logParam !== '0';
    const enableRestorePoint = rpParam !== '0';

    if (presetParam) {
      const matched = PRESETS.find((p) => p.id === presetParam.trim());
      if (matched) {
        preset = matched.id;
        matched.apps.filter((id) => APP_BY_ID.has(id)).forEach((id) => apps.add(id));
        matched.tweaks.filter((id) => TWEAK_BY_ID.has(id)).forEach((id) => tweaks.add(id));
      } else {
        droppedCount += 1;
      }
    }

    if (appsParam !== null || tweaksParam !== null) {
      const rawApps = appsParam ? appsParam.split(',').filter(Boolean) : [];
      const rawTweaks = tweaksParam ? tweaksParam.split(',').filter(Boolean) : [];
      const validApps = rawApps.filter((id) => APP_BY_ID.has(id));
      const validTweaks = rawTweaks.filter((id) => TWEAK_BY_ID.has(id));
      droppedCount +=
        rawApps.length - validApps.length + (rawTweaks.length - validTweaks.length);
      validApps.forEach((id) => apps.add(id));
      validTweaks.forEach((id) => tweaks.add(id));
      if (appsParam !== null || tweaksParam !== null) {
        preset = null;
      }
    }

    return {
      apps,
      tweaks,
      preset,
      includeActivation,
      enableTranscriptLog,
      enableRestorePoint,
      droppedCount
    };
  } catch {
    return {
      apps: new Set(),
      tweaks: new Set(),
      preset: null,
      includeActivation: false,
      enableTranscriptLog: true,
      enableRestorePoint: true,
      droppedCount: 0
    };
  }
}

function getInitialRouteAndSpecs() {
  try {
    const searchParams = new URLSearchParams(window.location.search);
    const rawHash = window.location.hash ? window.location.hash.replace(/^#/, '') : '';
    const hashParams = new URLSearchParams(rawHash);

    const tab = hashParams.get('tab') || searchParams.get('tab');
    const cpu = hashParams.get('cpu') || searchParams.get('cpu') || '';
    const gpu = hashParams.get('gpu') || searchParams.get('gpu') || '';
    const mb = hashParams.get('mb') || searchParams.get('mb') || '';
    const net = hashParams.get('net') || searchParams.get('net') || '';
    const hasSpecs = Boolean(cpu || gpu || mb || net);

    let page = 'setup';
    if (tab === 'drivers' || hasSpecs) page = 'drivers';
    else if (tab === 'guide') page = 'guide';

    return {
      page,
      specs: hasSpecs ? { cpu, gpu, mb, net } : null,
      shouldStripSpecsFromUrl: hasSpecs
    };
  } catch {
    return { page: 'setup', specs: null, shouldStripSpecsFromUrl: false };
  }
}

function formatSelectionBreakdown({ wingetCount, directCount, tweakCount, includeActivation }) {
  const parts = [];
  if (includeActivation) parts.push('인증');
  if (wingetCount > 0) parts.push(`winget 앱 ${wingetCount}개`);
  if (directCount > 0) parts.push(`직접 다운로드 ${directCount}개`);
  if (tweakCount > 0) parts.push(`트윅 ${tweakCount}개`);
  return parts.length > 0 ? parts.join(' · ') : '선택 없음';
}

// ============================================================================
// 메인 애플리케이션
// ============================================================================
export default function App() {
  const initial = useMemo(() => getInitialSelection(), []);
  const initialRoute = useMemo(() => getInitialRouteAndSpecs(), []);

  const [darkMode, setDarkMode] = useState(getInitialDarkMode);
  const [activePage, setActivePage] = useState(initialRoute.page); // 'setup' | 'drivers' | 'guide'
  const [scannedSpecs, setScannedSpecs] = useState(initialRoute.specs);
  const [isSampleSpecs, setIsSampleSpecs] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all'); // 'all' | categoryId | 'tweaks'

  const [selectedApps, setSelectedApps] = useState(initial.apps);
  const [selectedTweaks, setSelectedTweaks] = useState(initial.tweaks);
  const [activePreset, setActivePreset] = useState(initial.preset);
  const [presetSnapshot, setPresetSnapshot] = useState(null); // { apps, tweaks, preset, label }
  const [previewPresetId, setPreviewPresetId] = useState(null);
  const [presetPreviewExpanded, setPresetPreviewExpanded] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [showActivationModal, setShowActivationModal] = useState(false);
  const [includeActivation, setIncludeActivation] = useState(initial.includeActivation);
  const [showScriptModal, setShowScriptModal] = useState(false);
  const [showPs1GuideModal, setShowPs1GuideModal] = useState(false);
  const [showSelectionPanel, setShowSelectionPanel] = useState(false);
  const [showFullTerminal, setShowFullTerminal] = useState(false);
  const [enableRestorePoint, setEnableRestorePoint] = useState(initial.enableRestorePoint);
  const [enableTranscriptLog, setEnableTranscriptLog] = useState(initial.enableTranscriptLog);

  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const searchInputRef = useRef(null);
  const navBtnRefs = useRef({});
  const selectionConfirmBtnRef = useRef(null);
  const selectionListRef = useRef(null);

  const triggerToast = useCallback((message) => {
    setToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const handleCopyText = useCallback(
    async (text, successMsg = '클립보드에 복사되었습니다.') => {
      const ok = await copyToClipboard(text);
      if (ok) triggerToast(successMsg);
    },
    [triggerToast]
  );

  // 다크 모드: html.dark 클래스와 동기화 (사용자 토글 시에만 localStorage 저장)
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('hts-win-theme', next ? 'dark' : 'light');
      } catch {
        // 무시
      }
      return next;
    });
  }, []);

  // 잘못된 공유 URL 파라미터가 제외된 경우 토스트로 안내
  useEffect(() => {
    if (initial.droppedCount > 0) {
      triggerToast(`공유 링크에서 유효하지 않은 항목 ${initial.droppedCount}개를 제외했습니다.`);
    }
  }, [initial.droppedCount, triggerToast]);

  // URL에서 드라이버 사양 파라미터를 읽은 뒤 주소창에서 즉시 제거
  useEffect(() => {
    if (!initialRoute.shouldStripSpecsFromUrl) return;
    try {
      const url = new URL(window.location.href);
      ['cpu', 'gpu', 'mb', 'net'].forEach((k) => url.searchParams.delete(k));
      url.searchParams.set('tab', 'drivers');
      url.hash = '';
      window.history.replaceState({}, '', url.toString());
    } catch {
      // 무시
    }
  }, [initialRoute.shouldStripSpecsFromUrl]);

  // 탭 이동: history.pushState로 뒤로 가기 지원 + URL에 현재 탭 반영
  const switchPage = useCallback((page) => {
    setActivePage(page);
    try {
      const url = new URL(window.location.href);
      if (page === 'setup') url.searchParams.delete('tab');
      else url.searchParams.set('tab', page);
      window.history.pushState({ page }, '', url.toString());
    } catch {
      // 무시
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const tab = params.get('tab');
        const nextPage = tab === 'drivers' ? 'drivers' : tab === 'guide' ? 'guide' : 'setup';
        setActivePage(nextPage);
        setTimeout(() => {
          navBtnRefs.current[nextPage]?.focus();
        }, 0);
      } catch {
        // 무시
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // 선택 내역 URL 동기화
  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      if (activePage === 'setup') url.searchParams.delete('tab');
      else url.searchParams.set('tab', activePage);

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
      if (includeActivation) {
        url.searchParams.set('act', '1');
      } else {
        url.searchParams.delete('act');
      }
      if (!enableTranscriptLog) {
        url.searchParams.set('log', '0');
      } else {
        url.searchParams.delete('log');
      }
      if (!enableRestorePoint) {
        url.searchParams.set('rp', '0');
      } else {
        url.searchParams.delete('rp');
      }
      window.history.replaceState({}, '', url.toString());
    } catch {
      // 무시
    }
  }, [activePage, selectedApps, selectedTweaks, includeActivation, enableTranscriptLog, enableRestorePoint]);

  // 단축키: Ctrl+K / /, ESC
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
        if (activePage !== 'setup') switchPage('setup');
        setTimeout(() => searchInputRef.current?.focus(), 0);
        return;
      }
      if (e.key === '/' && !isInput && activePage === 'setup') {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }
      if (e.key === 'Escape' && document.activeElement === searchInputRef.current) {
        setSearchQuery('');
        searchInputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePage, switchPage]);

  const handleApplySampleSpecs = useCallback(
    (sample) => {
      setScannedSpecs({
        cpu: sample.cpu,
        gpu: sample.gpu,
        mb: sample.mb,
        net: sample.net
      });
      setIsSampleSpecs(true);
      triggerToast(`'${sample.label}' 예시 사양이 적용되었습니다.`);
    },
    [triggerToast]
  );

  const handleClearSpecs = useCallback(() => {
    setScannedSpecs(null);
    setIsSampleSpecs(false);
    try {
      const url = new URL(window.location.href);
      ['cpu', 'gpu', 'mb', 'net'].forEach((k) => url.searchParams.delete(k));
      url.hash = '';
      window.history.replaceState({}, '', url.toString());
    } catch {
      // 무시
    }
    triggerToast('스캔된 사양 정보가 초기화되었습니다.');
  }, [triggerToast]);

  const toggleApp = useCallback((id) => {
    setActivePreset(null);
    setPreviewPresetId(null);
    setPresetPreviewExpanded(false);
    setSelectedApps((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const toggleTweak = useCallback((id) => {
    setActivePreset(null);
    setPreviewPresetId(null);
    setPresetPreviewExpanded(false);
    setSelectedTweaks((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
        const tw = TWEAK_BY_ID.get(id);
        if (tw?.riskLevel === 'high') {
          triggerToast(
            `주의: '${tw.title}'은 시스템/보안 설정을 변경합니다.${tw.requiresReboot ? ' 적용 후 재부팅이 필요합니다.' : ''}`
          );
        }
      }
      return next;
    });
  }, [triggerToast]);

  const applyPreset = useCallback(
    (preset) => {
      if (activePreset === preset.id) {
        setActivePreset(null);
        setSelectedApps(new Set());
        setSelectedTweaks(new Set());
        setPreviewPresetId(null);
        setPresetPreviewExpanded(false);
        triggerToast(`'${preset.label}' 프리셋 선택이 해제되었습니다.`);
        return;
      }

      setPresetSnapshot({
        apps: new Set(selectedApps),
        tweaks: new Set(selectedTweaks),
        preset: activePreset,
        includeActivation,
        label: preset.label
      });
      setActivePreset(preset.id);
      setSelectedApps(new Set(preset.apps));
      setSelectedTweaks(new Set(preset.tweaks));
      setPreviewPresetId(preset.id);
      setPresetPreviewExpanded(false);
      triggerToast(`'${preset.label}' 프리셋이 적용되었습니다. 이전 선택으로 되돌릴 수 있습니다.`);
    },
    [activePreset, selectedApps, selectedTweaks, includeActivation, triggerToast]
  );

  const undoPreset = useCallback(() => {
    if (!presetSnapshot) return;
    setSelectedApps(presetSnapshot.apps);
    setSelectedTweaks(presetSnapshot.tweaks);
    setActivePreset(presetSnapshot.preset);
    if (typeof presetSnapshot.includeActivation === 'boolean') {
      setIncludeActivation(presetSnapshot.includeActivation);
    }
    if (typeof presetSnapshot.enableTranscriptLog === 'boolean') {
      setEnableTranscriptLog(presetSnapshot.enableTranscriptLog);
    }
    if (typeof presetSnapshot.enableRestorePoint === 'boolean') {
      setEnableRestorePoint(presetSnapshot.enableRestorePoint);
    }
    setPresetSnapshot(null);
    triggerToast('이전 선택 상태로 되돌렸습니다.');
  }, [presetSnapshot, triggerToast]);

  const clearAll = useCallback(() => {
    if (
      selectedApps.size > 0 ||
      selectedTweaks.size > 0 ||
      includeActivation ||
      !enableTranscriptLog ||
      !enableRestorePoint
    ) {
      setPresetSnapshot({
        apps: new Set(selectedApps),
        tweaks: new Set(selectedTweaks),
        preset: activePreset,
        includeActivation,
        enableTranscriptLog,
        enableRestorePoint,
        label: '전체 초기화'
      });
    }
    setActivePreset(null);
    setPreviewPresetId(null);
    setPresetPreviewExpanded(false);
    setSelectedApps(new Set());
    setSelectedTweaks(new Set());
    setIncludeActivation(false);
    setEnableTranscriptLog(true);
    setEnableRestorePoint(true);
    triggerToast('선택이 초기화되었습니다. 되돌리기(Undo)로 복원할 수 있습니다.');
  }, [
    selectedApps,
    selectedTweaks,
    activePreset,
    includeActivation,
    enableTranscriptLog,
    enableRestorePoint,
    triggerToast
  ]);

  const scrollToSection = useCallback((id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleSelectCategory = useCallback(
    (catId) => {
      setActiveCategory(catId);
      setTimeout(() => {
        if (catId === 'tweaks') scrollToSection('tweaks');
        else scrollToSection('apps');
      }, 40);
    },
    [scrollToSection]
  );

  const selectedAppList = useMemo(() => {
    const list = [];
    selectedApps.forEach((id) => {
      const app = APP_BY_ID.get(id);
      if (app) list.push(app);
    });
    return list;
  }, [selectedApps]);

  const selectedTweakList = useMemo(() => {
    const list = [];
    selectedTweaks.forEach((id) => {
      const tweak = TWEAK_BY_ID.get(id);
      if (tweak) list.push(tweak);
    });
    return list;
  }, [selectedTweaks]);

  const wingetAppList = useMemo(
    () => selectedAppList.filter((a) => a.type !== 'direct'),
    [selectedAppList]
  );

  const directAppList = useMemo(
    () => selectedAppList.filter((a) => a.type === 'direct'),
    [selectedAppList]
  );

  const totalSelectedCount = selectedApps.size + selectedTweaks.size;
  const hasAnythingSelected = totalSelectedCount > 0 || includeActivation;

  const selectionSummary = useMemo(
    () =>
      formatSelectionBreakdown({
        wingetCount: wingetAppList.length,
        directCount: directAppList.length,
        tweakCount: selectedTweaks.size,
        includeActivation
      }),
    [wingetAppList.length, directAppList.length, selectedTweaks.size, includeActivation]
  );

  // 비슷한 역할(같은 카테고리 다수 선택, 예: 웹 브라우저 2개 이상) 안내
  const duplicateRoleHints = useMemo(() => {
    const hints = [];
    const browsers = selectedAppList.filter((a) => a.category === 'browsers');
    if (browsers.length >= 2) {
      hints.push(
        `웹 브라우저가 ${browsers.length}개 선택되었습니다 (${browsers.map((b) => b.name).join(', ')}).`
      );
    }
    return hints;
  }, [selectedAppList]);

  const generatedScript = useMemo(
    () =>
      buildSetupScript({
        selectedApps,
        selectedTweaks,
        includeActivation,
        appById: APP_BY_ID,
        tweakById: TWEAK_BY_ID,
        enableRestorePoint,
        enableTranscriptLog
      }),
    [selectedApps, selectedTweaks, includeActivation, enableRestorePoint, enableTranscriptLog]
  );

  // 한 줄 실행 명령어 (irm "https://.../i?..." | iex)
  const oneLineCommand = useMemo(() => {
    if (!hasAnythingSelected) return '';
    const params = new URLSearchParams();
    if (activePreset) {
      params.set('preset', activePreset);
    } else {
      if (selectedApps.size > 0) params.set('apps', Array.from(selectedApps).join(','));
      if (selectedTweaks.size > 0) params.set('tweaks', Array.from(selectedTweaks).join(','));
    }
    if (includeActivation) params.set('act', '1');
    if (!enableTranscriptLog) params.set('log', '0');
    if (!enableRestorePoint) params.set('rp', '0');
    const queryStr = params.toString();
    return `irm "${CONFIG.siteUrl}/i${queryStr ? `?${queryStr}` : ''}" | iex`;
  }, [
    hasAnythingSelected,
    activePreset,
    selectedApps,
    selectedTweaks,
    includeActivation,
    enableTranscriptLog,
    enableRestorePoint
  ]);

  const handleCopyCommand = useCallback(async () => {
    if (!hasAnythingSelected) {
      triggerToast('먼저 앱이나 윈도우 초기 설정을 선택해 주세요.');
      return;
    }
    const ok = await copyToClipboard(oneLineCommand);
    if (ok) {
      triggerToast(`한 줄 명령어 복사 완료 (${selectionSummary}) — 관리자 PowerShell에 붙여넣어 실행하세요.`);
    }
  }, [oneLineCommand, hasAnythingSelected, selectionSummary, triggerToast]);

  const handleCopyFullScript = useCallback(async () => {
    if (!hasAnythingSelected) {
      triggerToast('먼저 앱이나 윈도우 초기 설정을 선택해 주세요.');
      return;
    }
    const ok = await copyToClipboard(generatedScript);
    if (ok) {
      triggerToast(`전체 스크립트 복사 완료 (${selectionSummary}) — 관리자 PowerShell에 붙여넣어 실행하세요.`);
    }
  }, [generatedScript, hasAnythingSelected, selectionSummary, triggerToast]);

  const handleDownloadPs1 = useCallback(() => {
    if (!hasAnythingSelected) {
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
  }, [generatedScript, hasAnythingSelected, triggerToast]);

  const handleShareLink = useCallback(async () => {
    const ok = await copyToClipboard(window.location.href);
    if (ok) triggerToast('현재 탭과 선택 내역이 담긴 링크가 복사되었습니다.');
  }, [triggerToast]);

  const handleOpenActivation = useCallback(async () => {
    await copyToClipboard(CONFIG.activationCmd);
    setShowActivationModal(true);
    triggerToast('인증 명령어가 클립보드에 복사되었습니다.');
  }, [triggerToast]);

  const normalizedQuery = searchQuery.trim();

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
        apps: cat.apps.filter((app) => matchesSearch(app, normalizedQuery))
      }))
      .filter((cat) => cat.apps.length > 0);
  }, [activeCategory, normalizedQuery]);

  const filteredTweaks = useMemo(() => {
    if (activeCategory !== 'all' && activeCategory !== 'tweaks') return [];
    if (!normalizedQuery) return TWEAKS;
    return TWEAKS.filter((tweak) => matchesSearch(tweak, normalizedQuery));
  }, [activeCategory, normalizedQuery]);

  const searchResultCount = useMemo(() => {
    const appCount = filteredCategories.reduce((acc, c) => acc + c.apps.length, 0);
    return appCount + filteredTweaks.length;
  }, [filteredCategories, filteredTweaks.length]);

  const searchCountByCategory = useMemo(() => {
    const map = {};
    PRE_SORTED_CATEGORIES.forEach((cat) => {
      map[cat.id] = normalizedQuery
        ? cat.apps.filter((app) => matchesSearch(app, normalizedQuery)).length
        : cat.apps.length;
    });
    map.tweaks = normalizedQuery
      ? TWEAKS.filter((tweak) => matchesSearch(tweak, normalizedQuery)).length
      : TWEAKS.length;
    map.all =
      PRE_SORTED_CATEGORIES.reduce((acc, cat) => acc + map[cat.id], 0) + map.tweaks;
    return map;
  }, [normalizedQuery]);

  const activePresetObj = PRESETS.find((p) => p.id === activePreset) || null;
  const previewPresetObj = PRESETS.find((p) => p.id === previewPresetId) || null;

  const removeFromSelectionModal = useCallback((kind, id, btnEl) => {
    const container = selectionListRef.current;
    const buttons = container ? Array.from(container.querySelectorAll('button[data-remove-btn="true"]')) : [];
    const idx = buttons.indexOf(btnEl);

    if (kind === 'app') toggleApp(id);
    else toggleTweak(id);

    setTimeout(() => {
      const updated = selectionListRef.current
        ? Array.from(selectionListRef.current.querySelectorAll('button[data-remove-btn="true"]'))
        : [];
      if (updated.length === 0) {
        selectionConfirmBtnRef.current?.focus();
      } else if (idx >= 0 && idx < updated.length) {
        updated[idx].focus();
      } else {
        updated[updated.length - 1].focus();
      }
    }, 0);
  }, [toggleApp, toggleTweak]);

  return (
    <div
      className={
        darkMode
          ? 'min-h-screen bg-[#0a0a0c] pb-36 text-zinc-100 antialiased transition-colors'
          : 'min-h-screen bg-white pb-36 text-[#1d1d1f] antialiased transition-colors'
      }
    >
      {/* 1. MINIMAL TOP NAVIGATION BAR */}
      <header
        className={
          darkMode
            ? 'sticky top-0 z-30 border-b border-zinc-800/80 bg-[#0a0a0c]/85 backdrop-blur-xl'
            : 'sticky top-0 z-30 border-b border-zinc-200/70 bg-white/85 backdrop-blur-xl'
        }
      >
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-3 px-4 py-3 sm:px-8 md:grid md:grid-cols-[1fr_auto_1fr]">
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

          <nav
            aria-label="페이지 전환"
            className={
              darkMode
                ? 'hidden items-center gap-1 justify-self-center rounded-full bg-zinc-900 p-1 ring-1 ring-zinc-800 md:flex'
                : 'hidden items-center gap-1 justify-self-center rounded-full bg-[#f5f5f7] p-1 md:flex'
            }
          >
            {[
              { id: 'setup', label: '세팅 도구' },
              { id: 'drivers', label: '드라이버' },
              { id: 'guide', label: '설치 가이드' }
            ].map((item) => {
              const isCurrent = activePage === item.id;
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    navBtnRefs.current[item.id] = el;
                  }}
                  type="button"
                  aria-current={isCurrent ? 'page' : undefined}
                  onClick={() => switchPage(item.id)}
                  className={
                    isCurrent
                      ? darkMode
                        ? 'rounded-full bg-zinc-800 px-4 py-1 text-[13px] font-semibold whitespace-nowrap text-white shadow-xs transition'
                        : 'rounded-full bg-white px-4 py-1 text-[13px] font-semibold whitespace-nowrap text-[#1d1d1f] shadow-xs transition'
                      : darkMode
                      ? 'rounded-full px-4 py-1 text-[13px] font-medium whitespace-nowrap text-zinc-400 transition hover:text-white'
                      : 'rounded-full px-4 py-1 text-[13px] font-medium whitespace-nowrap text-zinc-600 transition hover:text-black'
                  }
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center justify-end gap-2 justify-self-end sm:gap-3">
            {activePage === 'setup' && (
              <div className="relative hidden sm:block">
                <IconSearch className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="앱 · 설정 · 초성 검색"
                  aria-label="앱 및 윈도우 설정 검색"
                  className={
                    darkMode
                      ? 'w-48 rounded-full bg-zinc-900 py-1.5 pr-12 pl-8 text-xs text-zinc-100 placeholder-zinc-400 outline-none ring-1 ring-zinc-800 transition focus:ring-[#0071e3]'
                      : 'w-48 rounded-full bg-[#f5f5f7] py-1.5 pr-12 pl-8 text-xs text-zinc-900 placeholder-zinc-500 outline-none transition focus:ring-2 focus:ring-[#0071e3]/40'
                  }
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="검색어 지우기"
                    className="absolute top-1/2 right-2 -translate-y-1/2 flex h-6 w-6 items-center justify-center rounded-full text-zinc-400 hover:text-zinc-600"
                  >
                    <IconX className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <span
                    className={
                      darkMode
                        ? 'pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] font-medium text-zinc-300'
                        : 'pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 rounded bg-white px-1.5 py-0.5 text-[10px] font-medium text-zinc-500 shadow-xs'
                    }
                  >
                    Ctrl K
                  </span>
                )}
                {normalizedQuery && (
                  <span className="pointer-events-none absolute -bottom-5 left-2 text-[10px] font-semibold text-[#0071e3] tabular-nums">
                    검색 결과 {searchResultCount}개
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
              onClick={toggleDarkMode}
              aria-label={darkMode ? '라이트 모드로 전환' : '다크 모드로 전환'}
              className={
                darkMode
                  ? 'flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-zinc-200 transition hover:bg-zinc-800'
                  : 'flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f5f5f7] text-zinc-700 transition hover:bg-zinc-200/80'
              }
            >
              {darkMode ? <IconSun className="h-4 w-4" /> : <IconMoon className="h-4 w-4" />}
            </button>

            <div className="flex w-[124px] shrink-0 justify-end sm:w-[160px]">
              {activePage === 'setup' ? (
                <button
                  type="button"
                  onClick={handleCopyCommand}
                  disabled={!hasAnythingSelected}
                  aria-hidden={!hasAnythingSelected}
                  tabIndex={hasAnythingSelected ? 0 : -1}
                  className={`inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-full bg-[#0071e3] px-3 text-xs font-semibold whitespace-nowrap text-white shadow-sm transition-opacity duration-200 hover:bg-[#0077ed] ${
                    hasAnythingSelected
                      ? 'opacity-100'
                      : 'pointer-events-none select-none opacity-0'
                  }`}
                >
                  <IconCopy className="h-3.5 w-3.5 shrink-0" />
                  <span className="tabular-nums">
                    <span className="hidden sm:inline">복사 · </span>
                    {totalSelectedCount}개
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => switchPage('setup')}
                  className={
                    darkMode
                      ? 'inline-flex h-9 w-full items-center justify-center rounded-full bg-zinc-800 px-3 text-xs font-semibold whitespace-nowrap text-zinc-100 transition hover:bg-zinc-700'
                      : 'inline-flex h-9 w-full items-center justify-center rounded-full bg-[#f5f5f7] px-3 text-xs font-semibold whitespace-nowrap text-zinc-800 transition hover:bg-[#e5e5ea]'
                  }
                >
                  세팅 도구로
                </button>
              )}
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
            {[
              { id: 'setup', label: '세팅 도구' },
              { id: 'drivers', label: '드라이버' },
              { id: 'guide', label: '설치 가이드' }
            ].map((item) => {
              const isCurrent = activePage === item.id;
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    navBtnRefs.current[item.id] = el;
                  }}
                  type="button"
                  aria-current={isCurrent ? 'page' : undefined}
                  onClick={() => switchPage(item.id)}
                  className={
                    isCurrent
                      ? darkMode
                        ? 'rounded-full bg-zinc-800 px-3.5 py-1.5 text-xs font-semibold text-white'
                        : 'rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1d1d1f] shadow-xs'
                      : 'rounded-full px-3.5 py-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400'
                  }
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* PAGE SWITCH */}
      {activePage === 'guide' ? (
        <Suspense
          fallback={
            <div className="mx-auto max-w-4xl px-4 py-24 text-center">
              <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-[#0071e3] border-t-transparent" />
              <p className="mt-3 text-sm font-medium text-zinc-500 dark:text-zinc-400">
                설치 가이드를 불러오는 중...
              </p>
            </div>
          }
        >
          <InstallGuidePage
            darkMode={darkMode}
            onCopyText={handleCopyText}
            onGoToSetup={() => switchPage('setup')}
            onGoToDrivers={() => switchPage('drivers')}
          />
        </Suspense>
      ) : activePage === 'drivers' ? (
        <Suspense
          fallback={
            <div className="mx-auto max-w-4xl px-4 py-24 text-center">
              <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-[#0071e3] border-t-transparent" />
              <p className="mt-3 text-sm font-medium text-zinc-500 dark:text-zinc-400">
                드라이버 허브를 불러오는 중...
              </p>
            </div>
          }
        >
          <DriversPage
            darkMode={darkMode}
            scannedSpecs={scannedSpecs}
            isSampleSpecs={isSampleSpecs}
            onApplySampleSpecs={handleApplySampleSpecs}
            onClearSpecs={handleClearSpecs}
            onCopyText={handleCopyText}
            onGoToSetup={() => switchPage('setup')}
          />
        </Suspense>
      ) : (
        <>
          {/* 2. HERO SECTION */}
          <section className="mx-auto max-w-4xl px-4 pt-14 pb-10 text-center sm:px-6 sm:pt-20 sm:pb-12">
            <h1 className="sr-only">Install apps on your new Windows.</h1>
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-3 text-3xl leading-tight font-extrabold tracking-tight sm:text-5xl">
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
                    <button
                      type="button"
                      onClick={() => setShowSelectionPanel(true)}
                      className={
                        darkMode
                          ? 'inline-flex items-center rounded-full bg-zinc-800 px-3.5 py-1.5 text-base font-bold text-zinc-300 transition hover:bg-zinc-700 sm:text-xl'
                          : 'inline-flex items-center rounded-full bg-[#f5f5f7] px-3.5 py-1.5 text-base font-bold text-zinc-600 transition hover:bg-zinc-200 sm:text-xl'
                      }
                    >
                      +{selectedAppList.length - 5}개 더
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => scrollToSection('apps')}
                    title="앱 추가하기"
                    aria-label="앱 추가하기"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-dashed border-[#0071e3] text-[#0071e3] transition hover:bg-[#0071e3]/10 sm:h-11 sm:w-11"
                  >
                    <IconPlus className="h-5 w-5" />
                  </button>
                </>
              )}

              <span>on your new Windows.</span>
            </div>

            {/* 첫 방문 동선 3단계 안내 */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              <button
                type="button"
                onClick={() => switchPage('guide')}
                className="rounded-full px-2 py-0.5 transition hover:text-[#0071e3] hover:underline"
              >
                1. 설치 가이드 확인
              </button>
              <span aria-hidden="true">→</span>
              <button
                type="button"
                onClick={() => switchPage('drivers')}
                className="rounded-full px-2 py-0.5 transition hover:text-[#0071e3] hover:underline"
              >
                2. 드라이버 확인
              </button>
              <span aria-hidden="true">→</span>
              <button
                type="button"
                onClick={() => scrollToSection('apps')}
                className="rounded-full px-2 py-0.5 transition hover:text-[#0071e3] hover:underline"
              >
                3. 앱·트윅 선택 후 복사
              </button>
            </div>

            <p
              className={
                darkMode
                  ? 'mx-auto mt-4 max-w-xl text-sm text-zinc-400 sm:text-base'
                  : 'mx-auto mt-4 max-w-xl text-sm text-zinc-600 sm:text-base'
              }
            >
              엄선된 {APPS.length}개 앱과 {TWEAKS.length}개 윈도우 초기 설정을 골라보세요.
              <br />
              PowerShell 명령어를 자동으로 작성해 드립니다.
            </p>

            {/* Selection Scope Summary Badge */}
            {hasAnythingSelected && (
              <p className="mt-3 text-xs font-semibold text-[#0071e3] tabular-nums">
                현재 선택 범위: {selectionSummary} (총 {totalSelectedCount}개)
              </p>
            )}

            {/* Inline Command Pill + Copy CTA + .ps1 */}
            <div className="mt-5 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={handleCopyCommand}
                disabled={!hasAnythingSelected}
                className={
                  darkMode
                    ? 'flex max-w-full cursor-pointer items-center gap-2 overflow-hidden rounded-full bg-zinc-900 px-5 py-3 font-mono text-xs ring-1 ring-zinc-800 transition hover:ring-zinc-700 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm'
                    : 'flex max-w-full cursor-pointer items-center gap-2 overflow-hidden rounded-full bg-[#f5f5f7] px-5 py-3 font-mono text-xs transition hover:bg-[#eceef1] disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm'
                }
              >
                <span className="text-zinc-400">$</span>
                {oneLineCommand ? (
                  <span className="truncate font-semibold text-[#0071e3]">
                    {oneLineCommand}
                  </span>
                ) : (
                  <span className="truncate text-zinc-500 dark:text-zinc-400">
                    아래에서 앱이나 프리셋을 선택하면 한 줄 명령어가 생성됩니다
                  </span>
                )}
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyCommand}
                  disabled={!hasAnythingSelected}
                  className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#0071e3] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0077ed] disabled:cursor-not-allowed disabled:bg-zinc-300 disabled:text-zinc-600 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-500"
                >
                  <IconCopy className="h-4 w-4" />
                  <span className="tabular-nums">
                    {hasAnythingSelected ? `명령어 복사 (${totalSelectedCount})` : '명령어 복사'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPs1}
                  disabled={!hasAnythingSelected}
                  title="PowerShell 스크립트(.ps1) 저장"
                  className={
                    darkMode
                      ? 'inline-flex shrink-0 items-center gap-1.5 rounded-full bg-zinc-900 px-4 py-3 text-sm font-semibold text-zinc-200 ring-1 ring-zinc-800 transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-45'
                      : 'inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#f5f5f7] px-4 py-3 text-sm font-semibold text-zinc-700 transition hover:bg-[#e5e5ea] disabled:cursor-not-allowed disabled:opacity-45'
                  }
                >
                  <IconDownload className="h-4 w-4" />
                  <span>.ps1</span>
                </button>
              </div>
            </div>

            {/* Copy vs .ps1 Helper Text */}
            <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
              빠른 실행은 <strong>명령어 복사</strong>, 보관·재실행은 <strong>.ps1 저장</strong>을 권장합니다. 프로그램 설치·레지스트리 변경을 위해 <strong>PowerShell (관리자 권한)</strong>이 필요하며, 실행 정책 오류 시{' '}
              <button
                type="button"
                onClick={() => setShowPs1GuideModal(true)}
                className="font-semibold text-[#0071e3] hover:underline"
              >
                실행 안내 보기
              </button>
            </p>

            {/* Windows/Office Activation + Adobe GenP */}
            <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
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

            {/* Segmented Preset Switcher + Counts + Preview + Undo */}
            <div
              onMouseLeave={() => {
                if (!activePreset) setPreviewPresetId(null);
                else setPreviewPresetId(activePreset);
              }}
              className="mt-7 flex flex-col items-center gap-2.5"
            >
              <div className="inline-flex flex-wrap items-center justify-center gap-1 rounded-full bg-[#f5f5f7] p-1 dark:bg-zinc-900">
                {PRESETS.map((preset) => {
                  const isActive = activePreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={isActive}
                      onMouseEnter={() => setPreviewPresetId(preset.id)}
                      onFocus={() => setPreviewPresetId(preset.id)}
                      onClick={() => applyPreset(preset)}
                      className={
                        isActive
                          ? darkMode
                            ? 'rounded-full bg-zinc-800 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition sm:text-[13px]'
                            : 'rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1d1d1f] shadow-sm transition sm:text-[13px]'
                          : darkMode
                          ? 'rounded-full px-3.5 py-1.5 text-xs font-medium text-zinc-400 transition hover:text-zinc-200 sm:text-[13px]'
                          : 'rounded-full px-3.5 py-1.5 text-xs font-medium text-zinc-600 transition hover:text-zinc-900 sm:text-[13px]'
                      }
                    >
                      <span>{preset.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
                {presetSnapshot && (
                  <button
                    type="button"
                    onClick={undoPreset}
                    className="rounded-full bg-amber-500/15 px-3 py-1 font-semibold text-amber-700 transition hover:bg-amber-500/25 dark:text-amber-300"
                  >
                    되돌리기 (Undo)
                  </button>
                )}
                {hasAnythingSelected && (
                  <button
                    type="button"
                    onClick={clearAll}
                    className="rounded-full px-3 py-1 font-medium text-zinc-500 transition hover:text-rose-500 dark:text-zinc-400"
                  >
                    전체 초기화
                  </button>
                )}
                {PRESETS.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      if (previewPresetObj) {
                        setPresetPreviewExpanded((prev) => !prev);
                      } else {
                        setPreviewPresetId(activePreset || PRESETS[0].id);
                        setPresetPreviewExpanded(true);
                      }
                    }}
                    className="rounded-full px-3 py-1 font-medium text-[#0071e3] hover:underline sm:hidden"
                  >
                    {previewPresetObj && presetPreviewExpanded ? '구성 접기' : '구성 보기'}
                  </button>
                )}
              </div>

              {/* Preset Detail / Preview Area (최소 높이 예약 + 헤더 가림 방지) */}
              <div className="flex min-h-[3.5rem] w-full max-w-2xl scroll-mt-24 items-start justify-center pt-1">
                {previewPresetObj ? (
                  <div
                    className={
                      darkMode
                        ? 'w-full rounded-2xl border border-zinc-800 bg-zinc-900/90 px-4 py-2.5 text-left text-xs transition'
                        : 'w-full rounded-2xl border border-zinc-200 bg-[#f5f5f7] px-4 py-2.5 text-left text-xs transition'
                    }
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold">
                        {previewPresetObj.label} · 앱 {previewPresetObj.apps.length}개 · 트윅{' '}
                        {previewPresetObj.tweaks.length}개
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-amber-600 dark:text-amber-400">
                          {activePreset === previewPresetObj.id
                            ? '적용 중 (다시 누르면 해제)'
                            : '클릭 시 현재 선택 교체'}
                        </span>
                        {activePreset === previewPresetObj.id && (
                          <button
                            type="button"
                            onClick={() => setPresetPreviewExpanded((prev) => !prev)}
                            className="text-[11px] font-semibold text-[#0071e3] hover:underline"
                          >
                            {presetPreviewExpanded ? '접기' : '상세 보기'}
                          </button>
                        )}
                      </div>
                    </div>
                    {(activePreset !== previewPresetObj.id || presetPreviewExpanded) && (
                      <p className="mt-1 text-zinc-500 dark:text-zinc-400">
                        주요 포함:{' '}
                        {previewPresetObj.apps
                          .slice(0, 6)
                          .map((id) => APP_BY_ID.get(id)?.name || id)
                          .join(', ')}
                        {previewPresetObj.apps.length > 6
                          ? ` 외 ${previewPresetObj.apps.length - 6}개`
                          : ''}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="pt-2 text-[11px] text-zinc-400">
                    프리셋에 마우스를 올리면 포함 구성을 미리 볼 수 있습니다.
                  </p>
                )}
              </div>
            </div>

            {/* Duplicate Role Hints */}
            {duplicateRoleHints.length > 0 && (
              <div
                className={
                  darkMode
                    ? 'mx-auto mt-4 max-w-2xl rounded-xl border border-sky-500/30 bg-sky-950/20 px-4 py-2 text-xs text-sky-300'
                    : 'mx-auto mt-4 max-w-2xl rounded-xl border border-sky-200 bg-sky-50 px-4 py-2 text-xs text-sky-800'
                }
              >
                안내: {duplicateRoleHints.join(' ')}
              </div>
            )}

            {/* Category Pill Filter Bar */}
            <div className="mx-auto mt-6 max-w-4xl">
              <div
                role="group"
                aria-label="카테고리 필터"
                className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2"
              >
                <button
                  type="button"
                  aria-pressed={activeCategory === 'all'}
                  onClick={() => handleSelectCategory('all')}
                  className={
                    activeCategory === 'all'
                      ? 'inline-flex items-center gap-1.5 rounded-full bg-[#0071e3] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition'
                      : darkMode
                      ? 'inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-zinc-300 ring-1 ring-zinc-800 transition hover:bg-zinc-800'
                      : 'inline-flex items-center gap-1.5 rounded-full bg-[#f5f5f7] px-3.5 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-[#e5e5ea]'
                  }
                >
                  <span>전체</span>
                  <span className={activeCategory === 'all' ? 'text-[10px] text-white/80 tabular-nums' : 'text-[10px] text-zinc-400 tabular-nums'}>
                    {searchCountByCategory.all}
                  </span>
                </button>

                {PRE_SORTED_CATEGORIES.map((cat) => {
                  const isActive = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => handleSelectCategory(cat.id)}
                      className={
                        isActive
                          ? 'inline-flex items-center gap-1.5 rounded-full bg-[#0071e3] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition'
                          : darkMode
                          ? 'inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-zinc-300 ring-1 ring-zinc-800 transition hover:bg-zinc-800'
                          : 'inline-flex items-center gap-1.5 rounded-full bg-[#f5f5f7] px-3.5 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-[#e5e5ea]'
                      }
                    >
                      <span>{cat.title}</span>
                      <span className={isActive ? 'text-[10px] text-white/80 tabular-nums' : 'text-[10px] text-zinc-400 tabular-nums'}>
                        {searchCountByCategory[cat.id]}
                      </span>
                    </button>
                  );
                })}

                <button
                  type="button"
                  aria-pressed={activeCategory === 'tweaks'}
                  onClick={() => handleSelectCategory('tweaks')}
                  className={
                    activeCategory === 'tweaks'
                      ? 'inline-flex items-center gap-1.5 rounded-full bg-[#0071e3] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition'
                      : darkMode
                      ? 'inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-zinc-300 ring-1 ring-zinc-800 transition hover:bg-zinc-800'
                      : 'inline-flex items-center gap-1.5 rounded-full bg-[#f5f5f7] px-3.5 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-[#e5e5ea]'
                  }
                >
                  <span>윈도우 초기 설정</span>
                  <span className={activeCategory === 'tweaks' ? 'text-[10px] text-white/80 tabular-nums' : 'text-[10px] text-zinc-400 tabular-nums'}>
                    {searchCountByCategory.tweaks}
                  </span>
                </button>
              </div>
            </div>
          </section>

          {/* 3. DARK TERMINAL PREVIEW BLOCK */}
          <section className="mx-auto max-w-3xl px-4 pb-12 sm:px-6">
            <p className="text-[11px] font-bold tracking-widest text-zinc-400 uppercase">
              START FROM A SETUP
            </p>
            <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
              {!hasAnythingSelected
                ? '프리셋을 고르거나 아래에서 직접 선택해 보세요.'
                : `${selectionSummary}. ${
                    activePresetObj ? activePresetObj.tagline : '직접 구성한 나만의 세팅입니다.'
                  }`}
            </h2>

            <div className="mt-4 overflow-hidden rounded-2xl bg-[#111113] p-5 text-zinc-100 shadow-lg ring-1 ring-white/10">
              <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-white/10 pb-3.5">
                <span className="text-xs font-medium text-zinc-400 tabular-nums">
                  Your script · {selectionSummary} (총 {totalSelectedCount}개)
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleShareLink}
                    disabled={!hasAnythingSelected}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <IconLink className="h-3.5 w-3.5" />
                    <span>링크 공유</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowFullTerminal((prev) => !prev)}
                    disabled={!hasAnythingSelected}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <IconCode className="h-3.5 w-3.5" />
                    <span>{showFullTerminal ? '간략히' : '전체 보기'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyFullScript}
                    disabled={!hasAnythingSelected}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <IconCopy className="h-3.5 w-3.5" />
                    <span>전체 코드 복사</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadPs1}
                    disabled={!hasAnythingSelected}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <IconDownload className="h-3.5 w-3.5" />
                    <span>.ps1 저장</span>
                  </button>
                </div>
              </div>

              {/* One-line Command Preview Bar */}
              {oneLineCommand && (
                <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-black/40 px-3.5 py-2.5 font-mono text-[11px] ring-1 ring-white/10">
                  <code className="truncate text-emerald-400">{oneLineCommand}</code>
                  <button
                    type="button"
                    onClick={handleCopyCommand}
                    className="shrink-0 rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-black transition hover:bg-zinc-200"
                  >
                    한 줄 복사
                  </button>
                </div>
              )}

              {/* Script Safety Options */}
              <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] text-zinc-300">
                <label className="flex cursor-pointer items-center gap-1.5 select-none">
                  <input
                    type="checkbox"
                    checked={enableTranscriptLog}
                    onChange={(e) => setEnableTranscriptLog(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[#0071e3]"
                  />
                  <span>바탕화면에 실행 로그 자동 저장</span>
                </label>
                <label className="flex cursor-pointer items-center gap-1.5 select-none">
                  <input
                    type="checkbox"
                    checked={enableRestorePoint}
                    onChange={(e) => setEnableRestorePoint(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[#0071e3]"
                  />
                  <span>트윅 적용 전 시스템 복원 지점 생성 시도</span>
                </label>
              </div>

              <pre
                className={
                  showFullTerminal
                    ? 'mt-4 max-h-[60vh] overflow-auto rounded-xl bg-black/30 p-3 pb-10 font-mono text-xs leading-relaxed break-all whitespace-pre-wrap text-zinc-200'
                    : 'mt-4 max-h-36 overflow-auto font-mono text-xs leading-relaxed whitespace-pre-wrap break-all text-zinc-200'
                }
              >
                <code>{generatedScript}</code>
              </pre>
            </div>

            <p className="mt-2.5 text-xs text-zinc-500 dark:text-zinc-400">
              PowerShell에 직접 붙여넣기 전까지는 PC에 아무것도 실행되지 않습니다. 관리자 권한 여부와 성공·건너뜀·실패 건수가 스크립트 끝에 요약 표시됩니다.
            </p>
          </section>

          {/* Mobile Search Bar + Active Search Status */}
          <div className="mx-auto mb-6 max-w-4xl px-4 sm:px-6">
            <div className="relative sm:hidden">
              <IconSearch className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="앱 이름 · 한글 별칭 · 초성 검색..."
                className={
                  darkMode
                    ? 'w-full rounded-full bg-zinc-900 py-2.5 pr-9 pl-10 text-sm text-zinc-100 placeholder-zinc-400 outline-none ring-1 ring-zinc-800'
                    : 'w-full rounded-full bg-[#f5f5f7] py-2.5 pr-9 pl-10 text-sm text-zinc-900 placeholder-zinc-500 outline-none'
                }
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="검색어 지우기"
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-zinc-400"
                >
                  <IconX className="h-4 w-4" />
                </button>
              )}
            </div>

            {normalizedQuery && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                <span>
                  <strong className="text-[#0071e3]">&ldquo;{normalizedQuery}&rdquo;</strong> 검색 결과{' '}
                  <strong className="tabular-nums">{searchResultCount}개</strong>
                  {activeCategory !== 'all' ? ' (현재 카테고리 내)' : ''}
                </span>
                <div className="flex items-center gap-2">
                  {activeCategory !== 'all' && (
                    <button
                      type="button"
                      onClick={() => setActiveCategory('all')}
                      className="font-semibold text-[#0071e3] hover:underline"
                    >
                      전체 카테고리에서 검색
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="hover:underline"
                  >
                    검색 초기화
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* 4. FILTERED APP CATEGORIES & TWEAKS */}
          <main id="apps" className="mx-auto max-w-4xl scroll-mt-24 space-y-14 px-4 sm:px-6">
            {filteredCategories.map((category) => (
              <section key={category.id} id={`cat-${category.id}`} className="scroll-mt-24">
                <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
                      {category.title}
                    </h2>
                    <p
                      className={
                        darkMode
                          ? 'mt-0.5 text-xs text-zinc-400 sm:text-sm'
                          : 'mt-0.5 text-xs text-zinc-600 sm:text-sm'
                      }
                    >
                      {category.description}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-zinc-400">
                    {category.en} · {category.apps.length}
                  </span>
                </div>

                {category.id === 'hardware' && (
                  <div
                    className={
                      darkMode
                        ? 'mb-3.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#0071e3]/30 bg-[#0071e3]/10 px-4 py-2.5 text-xs text-zinc-200'
                        : 'mb-3.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#0071e3]/25 bg-blue-50/70 px-4 py-2.5 text-xs text-zinc-700'
                    }
                  >
                    <span>
                      칩셋 · 그래픽 · 랜카드 드라이버는 <strong>드라이버 탭</strong>에서 사양 스캔과 함께 확인할 수 있습니다.
                    </span>
                    <button
                      type="button"
                      onClick={() => switchPage('drivers')}
                      className="font-semibold text-[#0071e3] hover:underline"
                    >
                      드라이버 탭으로 이동 →
                    </button>
                  </div>
                )}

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
              <section
                id="tweaks"
                className={`scroll-mt-24 ${activeCategory === 'all' ? 'pt-4' : ''}`}
              >
                <div className="mb-4">
                  <h2 className="text-xl font-bold tracking-tight sm:text-2xl">윈도우 초기 설정</h2>
                  <p
                    className={
                      darkMode
                        ? 'mt-0.5 text-xs text-zinc-400 sm:text-sm'
                        : 'mt-0.5 text-xs text-zinc-600 sm:text-sm'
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
                  {normalizedQuery
                    ? `"${normalizedQuery}"에 해당하는 앱이나 윈도우 설정이 없습니다.`
                    : '조건에 해당하는 앱이나 윈도우 설정이 없습니다.'}
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {activeCategory !== 'all' && normalizedQuery && (
                    <button
                      type="button"
                      onClick={() => setActiveCategory('all')}
                      className="rounded-full border border-[#0071e3] px-4 py-2 text-xs font-semibold text-[#0071e3] transition hover:bg-[#0071e3]/10"
                    >
                      전체 앱에서 검색
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setActiveCategory('all');
                    }}
                    className="rounded-full bg-[#0071e3] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#0077ed]"
                  >
                    필터 · 검색어 초기화
                  </button>
                  <a
                    href={CONFIG.issueRequestUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={
                      darkMode
                        ? 'rounded-full border border-zinc-700 px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-zinc-800'
                        : 'rounded-full border border-zinc-300 bg-white px-4 py-2 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-100'
                    }
                  >
                    앱 추가 요청하기 ↗
                  </a>
                </div>
              </div>
            )}

            {/* 6. BOTTOM DEDICATED DOWNLOAD BANNERS (검색 결과 0개일 때 숨김) */}
            {searchResultCount > 0 && (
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
                      <p className={darkMode ? 'mt-0.5 text-xs text-zinc-400' : 'mt-0.5 text-xs text-zinc-600'}>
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
                      <p className={darkMode ? 'mt-0.5 text-xs text-zinc-400' : 'mt-0.5 text-xs text-zinc-600'}>
                        국내 금융·관공서 불필요 보안 프로그램 일괄 제거
                      </p>
                    </div>
                  </div>
                  <IconExternal className="h-4 w-4 shrink-0 text-zinc-400 transition group-hover:text-[#0071e3]" />
                </a>
              </div>
              </section>
            )}

            {/* Minimal Footer */}
            <footer
              className={
                darkMode
                  ? 'border-t border-zinc-800/80 pt-8 pb-4 text-xs text-zinc-400'
                  : 'border-t border-zinc-200/80 pt-8 pb-4 text-xs text-zinc-500'
              }
            >
              <div className="flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
                <div>
                  <p className="font-medium">{CONFIG.siteName}</p>
                  <p className="mt-1 text-[11px] opacity-80">
                    선택한 앱·설정 ID는 한 줄 명령어(/i) 실행 시 스크립트 생성에만 사용되며 서버에 저장되지 않습니다. · 데이터 기준일: {CONFIG.dataUpdatedAt}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <a
                    href={CONFIG.issueRequestUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition hover:text-[#0071e3]"
                  >
                    앱 추가 · 오류 문의 (GitHub Issues)
                  </a>
                </div>
              </div>
            </footer>
          </main>
        </>
      )}

      {/* 7. FLOATING BOTTOM PILL BAR (setup 탭에서만 표시) */}
      {activePage === 'setup' && hasAnythingSelected && (
        <div className="fixed bottom-5 left-1/2 z-40 max-w-[94vw] -translate-x-1/2">
          <div
            className={
              darkMode
                ? 'flex items-center gap-2 rounded-full border border-zinc-700/80 bg-zinc-900/95 px-3 py-2 shadow-2xl backdrop-blur-xl'
                : 'flex items-center gap-2 rounded-full border border-zinc-200/80 bg-white/95 px-3 py-2 shadow-2xl backdrop-blur-xl'
            }
          >
            <button
              type="button"
              onClick={() => setShowSelectionPanel(true)}
              className="pl-2 text-xs font-semibold whitespace-nowrap hover:text-[#0071e3]"
            >
              <span>{activePresetObj ? activePresetObj.label : '커스텀'}</span>
              <span className="mx-1.5 text-zinc-400">·</span>
              <span className={darkMode ? 'text-zinc-300' : 'text-zinc-700'}>
                {selectionSummary}
              </span>
            </button>

            <div className={darkMode ? 'h-4 w-px bg-zinc-700' : 'h-4 w-px bg-zinc-200'} />

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={handleShareLink}
                title="설정 링크 공유"
                aria-label="설정 링크 공유"
                className={
                  darkMode
                    ? 'inline-flex h-9 shrink-0 items-center gap-1 rounded-full px-2.5 text-[11px] font-medium whitespace-nowrap text-zinc-300 transition hover:bg-zinc-800'
                    : 'inline-flex h-9 shrink-0 items-center gap-1 rounded-full px-2.5 text-[11px] font-medium whitespace-nowrap text-zinc-600 transition hover:bg-[#f5f5f7]'
                }
              >
                <IconLink className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">공유</span>
              </button>
              <button
                type="button"
                onClick={() => setShowScriptModal(true)}
                title="전체 스크립트 미리보기"
                aria-label="전체 스크립트 미리보기"
                className={
                  darkMode
                    ? 'inline-flex h-9 shrink-0 items-center gap-1 rounded-full px-2.5 text-[11px] font-medium whitespace-nowrap text-zinc-300 transition hover:bg-zinc-800'
                    : 'inline-flex h-9 shrink-0 items-center gap-1 rounded-full px-2.5 text-[11px] font-medium whitespace-nowrap text-zinc-600 transition hover:bg-[#f5f5f7]'
                }
              >
                <IconCode className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">스크립트</span>
              </button>
              <button
                type="button"
                onClick={clearAll}
                title="선택 초기화"
                aria-label="선택 초기화"
                className={
                  darkMode
                    ? 'inline-flex h-9 shrink-0 items-center gap-1 rounded-full px-2.5 text-[11px] font-medium whitespace-nowrap text-zinc-400 transition hover:bg-red-500/15 hover:text-red-400'
                    : 'inline-flex h-9 shrink-0 items-center gap-1 rounded-full px-2.5 text-[11px] font-medium whitespace-nowrap text-zinc-500 transition hover:bg-red-50 hover:text-red-600'
                }
              >
                <IconX className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">초기화</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleCopyCommand}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#0071e3] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#0077ed]"
            >
              <IconCopy className="h-3.5 w-3.5" />
              <span className="tabular-nums">복사 ({totalSelectedCount})</span>
            </button>
          </div>
        </div>
      )}

      {/* MODAL: 선택 내역 확인 및 개별 해제 */}
      <Modal
        open={showSelectionPanel}
        onClose={() => setShowSelectionPanel(false)}
        title="선택 내역 확인"
        subtitle={`${selectionSummary} (총 ${totalSelectedCount}개)`}
        darkMode={darkMode}
        maxWidth="max-w-xl"
        footer={
          <>
            <button
              type="button"
              onClick={clearAll}
              className="rounded-full px-4 py-2 text-xs font-semibold text-rose-500 hover:bg-rose-500/10"
            >
              전체 해제
            </button>
            <button
              ref={selectionConfirmBtnRef}
              type="button"
              onClick={() => setShowSelectionPanel(false)}
              className="rounded-full bg-[#0071e3] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0077ed]"
            >
              확인
            </button>
          </>
        }
      >
        <div ref={selectionListRef} className="max-h-96 space-y-4 overflow-y-auto pr-1 text-xs">
          {includeActivation && (
            <div>
              <h4 className="mb-2 font-bold text-indigo-600 dark:text-indigo-400">
                Windows / Office 정품 인증 (MAS)
              </h4>
              <span
                className={
                  darkMode
                    ? 'inline-flex items-center gap-1.5 rounded-full bg-indigo-950/40 px-2.5 py-1 text-indigo-200 ring-1 ring-indigo-500/30'
                    : 'inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-1 text-indigo-900 ring-1 ring-indigo-200'
                }
              >
                <span># [0] 인증 명령어 포함됨</span>
                <button
                  type="button"
                  data-remove-btn="true"
                  aria-label="정품 인증 포함 해제"
                  onClick={() => setIncludeActivation(false)}
                  className="text-indigo-500 hover:text-rose-500"
                >
                  <IconX className="h-3 w-3" />
                </button>
              </span>
            </div>
          )}
          {wingetAppList.length > 0 && (
            <div>
              <h4 className="mb-2 font-bold text-[#0071e3]">
                winget 자동 설치 ({wingetAppList.length}개)
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {wingetAppList.map((app) => (
                  <span
                    key={app.id}
                    className={
                      darkMode
                        ? 'inline-flex items-center gap-1.5 rounded-full bg-zinc-800 px-2.5 py-1 text-zinc-200'
                        : 'inline-flex items-center gap-1.5 rounded-full bg-[#f5f5f7] px-2.5 py-1 text-zinc-800'
                    }
                  >
                    <span>{app.name}</span>
                    <button
                      type="button"
                      data-remove-btn="true"
                      aria-label={`${app.name} 해제`}
                      onClick={(e) => removeFromSelectionModal('app', app.id, e.currentTarget)}
                      className="text-zinc-400 hover:text-rose-500"
                    >
                      <IconX className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}

          {directAppList.length > 0 && (
            <div>
              <h4 className="mb-1 font-bold text-amber-600 dark:text-amber-400">
                직접 다운로드 ({directAppList.length}개)
              </h4>
              <p className="mb-2 text-[11px] text-zinc-500 dark:text-zinc-400">
                스크립트 실행 시 각 공식 다운로드 페이지가 브라우저에서 자동으로 열립니다.
              </p>
              <div className="flex flex-wrap gap-1.5">
                {directAppList.map((app) => (
                  <span
                    key={app.id}
                    className={
                      darkMode
                        ? 'inline-flex items-center gap-1.5 rounded-full bg-amber-950/40 px-2.5 py-1 text-amber-200 ring-1 ring-amber-500/30'
                        : 'inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-amber-900 ring-1 ring-amber-200'
                    }
                  >
                    <span>{app.name}</span>
                    <button
                      type="button"
                      data-remove-btn="true"
                      aria-label={`${app.name} 해제`}
                      onClick={(e) => removeFromSelectionModal('app', app.id, e.currentTarget)}
                      className="text-amber-500 hover:text-rose-500"
                    >
                      <IconX className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}

          {selectedTweakList.length > 0 && (
            <div>
              <h4 className="mb-2 font-bold text-emerald-600 dark:text-emerald-400">
                윈도우 초기 설정 ({selectedTweakList.length}개)
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {selectedTweakList.map((tweak) => (
                  <span
                    key={tweak.id}
                    className={
                      darkMode
                        ? 'inline-flex items-center gap-1.5 rounded-full bg-zinc-800 px-2.5 py-1 text-zinc-200'
                        : 'inline-flex items-center gap-1.5 rounded-full bg-[#f5f5f7] px-2.5 py-1 text-zinc-800'
                    }
                  >
                    <span>{tweak.title}</span>
                    <button
                      type="button"
                      data-remove-btn="true"
                      aria-label={`${tweak.title} 해제`}
                      onClick={(e) => removeFromSelectionModal('tweak', tweak.id, e.currentTarget)}
                      className="text-zinc-400 hover:text-rose-500"
                    >
                      <IconX className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}

          {!hasAnythingSelected && (
            <p className="py-6 text-center text-zinc-400">선택된 항목이 없습니다.</p>
          )}
        </div>
      </Modal>

      {/* MODAL: 윈도우 / 오피스 인증 실행 */}
      <Modal
        open={showActivationModal}
        onClose={() => setShowActivationModal(false)}
        title="윈도우 / 오피스 인증 실행"
        darkMode={darkMode}
      >
        <p className={darkMode ? 'text-xs text-zinc-400' : 'text-xs text-zinc-600'}>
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
            onChange={(e) => {
              const checked = e.target.checked;
              setIncludeActivation(checked);
              triggerToast(
                checked
                  ? '통합 PowerShell 스크립트와 한 줄 명령어(?act=1)에 인증 단계가 포함되었습니다.'
                  : '통합 PowerShell 스크립트에서 인증 단계가 제외되었습니다.'
              );
            }}
            className="h-4 w-4 rounded accent-[#0071e3]"
          />
          <span>통합 PowerShell 스크립트(한 줄 명령어 포함)의 첫 작업([0])으로 함께 포함</span>
        </label>

        {includeActivation && (
          <div
            className={
              darkMode
                ? 'mt-3 rounded-xl border border-emerald-500/30 bg-emerald-950/20 px-3.5 py-2.5 text-[11px] text-emerald-300'
                : 'mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-[11px] text-emerald-800'
            }
          >
            <p className="font-semibold">포함됨 · 한 줄 명령어와 전체 스크립트에 모두 반영되었습니다.</p>
            <code className="mt-1 block truncate font-mono opacity-90">{oneLineCommand}</code>
            <p className="mt-1 opacity-80">
              ※ 스크립트 안의 <code>irm https://get.activated.win | iex</code>는 대화형 메뉴이므로, 메뉴를 마친 뒤 다음 앱 설치·트윅이 진행됩니다.
            </p>
          </div>
        )}
      </Modal>

      {/* MODAL: 전체 PowerShell 스크립트 미리보기 */}
      <Modal
        open={showScriptModal}
        onClose={() => setShowScriptModal(false)}
        title="생성된 PowerShell 스크립트"
        subtitle={`${selectionSummary} (총 ${totalSelectedCount}개)`}
        darkMode={darkMode}
        maxWidth="max-w-2xl"
        footer={
          <>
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
              onClick={handleCopyFullScript}
              className={
                darkMode
                  ? 'inline-flex items-center gap-1.5 rounded-full bg-zinc-800 px-4 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-700'
                  : 'inline-flex items-center gap-1.5 rounded-full bg-[#f5f5f7] px-4 py-2 text-xs font-semibold text-zinc-800 hover:bg-zinc-200'
              }
            >
              <IconCopy className="h-3.5 w-3.5" />
              <span>전체 코드 복사</span>
            </button>
            <button
              type="button"
              onClick={handleCopyCommand}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0071e3] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0077ed]"
            >
              <IconCopy className="h-3.5 w-3.5" />
              <span>한 줄 복사</span>
            </button>
          </>
        }
      >
        <pre className="max-h-[60vh] overflow-auto rounded-2xl bg-[#111113] p-4 pb-8 font-mono text-xs leading-relaxed break-all whitespace-pre-wrap text-zinc-200">
          <code>{generatedScript}</code>
        </pre>
      </Modal>

      {/* MODAL: .ps1 파일 실행 안내 */}
      <Modal
        open={showPs1GuideModal}
        onClose={() => setShowPs1GuideModal(false)}
        title=".ps1 스크립트 실행 안내"
        darkMode={darkMode}
        headerIcon={<IconTerminal className="h-5 w-5 text-[#0071e3]" />}
        footer={
          <button
            type="button"
            onClick={() => setShowPs1GuideModal(false)}
            className="rounded-full bg-[#0071e3] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#0077ed]"
          >
            확인
          </button>
        }
      >
        <p className={darkMode ? 'text-xs leading-relaxed text-zinc-400' : 'text-xs leading-relaxed text-zinc-600'}>
          Windows 기본 보안 정책으로 인해 <code className="font-mono font-semibold">.ps1</code> 파일을
          바로 실행하면 <span className="font-semibold text-rose-500">UnauthorizedAccess</span> 오류가
          발생할 수 있습니다. <strong>PowerShell (관리자 권한)</strong>에서 아래 순서대로 실행해 주세요.
        </p>

        <div className="mt-4 space-y-3">
          <div>
            <p className="mb-1.5 text-xs font-semibold">1. 스크립트 실행 권한 허용 (최초 1회)</p>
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

          <div>
            <p className="mb-1.5 text-xs font-semibold">2. 다운로드한 스크립트 실행</p>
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

          <div
            className={
              darkMode
                ? 'rounded-2xl border border-zinc-800 bg-zinc-950/70 p-3.5'
                : 'rounded-2xl border border-zinc-200/80 bg-[#f5f5f7] p-3.5'
            }
          >
            <p className={darkMode ? 'mb-1.5 text-[11px] font-semibold text-zinc-300' : 'mb-1.5 text-[11px] font-semibold text-zinc-700'}>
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
      </Modal>

      {/* TOAST NOTIFICATION (live region) */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed top-16 left-1/2 z-50 -translate-x-1/2"
      >
        {toast && (
          <div className="flex items-center gap-2 rounded-full bg-[#1d1d1f] px-4 py-2 text-xs font-medium text-white shadow-xl dark:bg-white dark:text-black">
            <IconCheck className="h-3.5 w-3.5 text-[#0071e3]" />
            <span>{toast}</span>
          </div>
        )}
      </div>
    </div>
  );
}
