import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  DRIVER_INSTALL_ORDER,
  DRIVER_ESSENTIALS,
  MOTHERBOARD_VENDORS,
  DRIVER_UTILITIES,
  SAMPLE_SPECS
} from '../data/guides';
import { CONFIG } from '../utils/config';
import {
  IconCpu,
  IconCopy,
  IconExternal,
  IconStar,
  IconArrowRight,
  IconCode
} from './Icons';

function sanitizeWebGLGpu(raw) {
  if (!raw || typeof raw !== 'string') return '';
  const cleaned = raw.trim().replace(/,+$/, '').trim();
  if (cleaned.length < 4) return '';
  if (/^(google|microsoft|angle|unknown|generic|n\/a|none|webgl|swiftshader)$/i.test(cleaned)) {
    return '';
  }
  // 의미 있는 GPU 모델명 키워드나 숫자가 전혀 없으면 감지 실패 처리
  if (!/(geforce|rtx|gtx|radeon|rx\s*\d|intel|iris|uhd|arc|apple\s*m|quadro|vega|adreno|mali|\d{3,4})/i.test(cleaned)) {
    return '';
  }
  return cleaned;
}

function detectWebGLGpu() {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (!gl) return '';
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    if (!debugInfo) return '';
    const renderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
    if (!renderer || typeof renderer !== 'string') return '';
    const angleMatch = renderer.match(
      /ANGLE\s*\((?:[^,]+,\s*)?([^()]+?)(?:\s+Direct3D|\s+OpenGL|\s+Vulkan|\s+vs_|\))/i
    );
    return sanitizeWebGLGpu(angleMatch ? angleMatch[1] : renderer);
  } catch {
    return '';
  }
}

export default function DriversPage({
  darkMode,
  scannedSpecs,
  isSampleSpecs,
  onApplySampleSpecs,
  onClearSpecs,
  onCopyText,
  onGoToSetup
}) {
  const [webglGpu, setWebglGpu] = useState('');
  const [hideWebglHint, setHideWebglHint] = useState(false);
  const [showFullScanCmd, setShowFullScanCmd] = useState(false);

  useEffect(() => {
    setWebglGpu(detectWebGLGpu());
  }, []);

  const hasScannedSpecs = Boolean(
    scannedSpecs &&
      (scannedSpecs.cpu || scannedSpecs.gpu || scannedSpecs.mb || scannedSpecs.net)
  );

  const effectiveWebgl = hideWebglHint ? '' : webglGpu;

  const activeSpecs = useMemo(
    () => ({
      cpu: scannedSpecs?.cpu || '',
      gpu: scannedSpecs?.gpu || effectiveWebgl || '',
      mb: scannedSpecs?.mb || '',
      net: scannedSpecs?.net || '',
      isWebglOnly: !hasScannedSpecs && Boolean(effectiveWebgl)
    }),
    [scannedSpecs, effectiveWebgl, hasScannedSpecs]
  );

  // 해시 프래그먼트(#tab=drivers&...)로 사양 전달 -> HTTP 서버 로그에 쿼리 문자열이 남지 않음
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
    return `$c=[string]((Get-CimInstance Win32_Processor|Select -First 1).Name);$g=[string]((Get-CimInstance Win32_VideoController).Name -join ', ');$b=Get-CimInstance Win32_BaseBoard;$m="$($b.Manufacturer) $($b.Product)".Trim();$n=[string]((Get-CimInstance Win32_NetworkAdapter -Filter 'PhysicalAdapter=True').Name -join ', ');$u="${baseUrl}/#tab=drivers&cpu=$([uri]::EscapeDataString($c))&gpu=$([uri]::EscapeDataString($g))&mb=$([uri]::EscapeDataString($m))&net=$([uri]::EscapeDataString($n))";Start-Process $u`;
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

  // 감지된 사양과 일치하는 드라이버를 상단에 정렬 (칩셋 > 외장 GPU > 내장/보조)
  const hasDedicatedNvidia = /nvidia|geforce|rtx|gtx/i.test(activeSpecs.gpu || '');
  const hasDedicatedAmd = /radeon\s*rx|amd\s*radeon\s*rx/i.test(activeSpecs.gpu || '');
  const isAmdCpu = /amd|ryzen/i.test(activeSpecs.cpu || '');
  const isIntelCpu = /intel|core/i.test(activeSpecs.cpu || '');

  const sortedEssentials = useMemo(() => {
    return DRIVER_ESSENTIALS.map((drv, idx) => {
      const isMatched = matchesSpec(drv.matchKeywords);
      const isChipset = /칩셋|chipset/i.test(`${drv.category} ${drv.name}`);
      const isAmdGpuOrAdrenalin = /adrenalin/i.test(drv.name);
      const isIntelGpu = /intel.*그래픽|arc/i.test(drv.name);
      const isOptionalIgpu =
        (isAmdGpuOrAdrenalin && hasDedicatedNvidia && isAmdCpu) ||
        (isIntelGpu && (hasDedicatedNvidia || hasDedicatedAmd) && isIntelCpu);

      let rank = 3;
      if (isMatched && isChipset) rank = 0;
      else if (isMatched && !isOptionalIgpu) rank = 1;
      else if (isMatched && isOptionalIgpu) rank = 2;

      return { drv, idx, isMatched, isOptionalIgpu, rank };
    }).sort((a, b) => {
      if (a.rank !== b.rank) return a.rank - b.rank;
      return a.idx - b.idx;
    });
  }, [matchesSpec, hasDedicatedNvidia, hasDedicatedAmd, isAmdCpu, isIntelCpu]);

  const matchedMbVendorId = useMemo(() => {
    if (!activeSpecs.mb) return null;
    const lower = activeSpecs.mb.toLowerCase();
    const found = MOTHERBOARD_VENDORS.find((v) =>
      v.keywords.some((k) => lower.includes(k))
    );
    return found ? found.id : null;
  }, [activeSpecs.mb]);

  const hasMediaTek = useMemo(() => {
    return /mediatek|mt79/i.test(activeSpecs.net || '');
  }, [activeSpecs.net]);

  const handleClearAllSpecs = () => {
    onClearSpecs();
    setHideWebglHint(true);
  };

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
              아래 명령어를 PowerShell에 붙여넣으면 CPU·GPU·메인보드·랜카드 정보를 URL 해시(<code className="font-mono">#</code>)로 전달해 브라우저에서만 읽고 주소창에서 즉시 지웁니다. (관리자 권한 불필요 · 외부 서버 전송 없음)
            </p>
          </div>
        </div>

        {/* 1-Line Scanner Command Box */}
        <div className="mt-4 rounded-2xl bg-[#111113] p-4 ring-1 ring-white/10">
          <div className="flex items-center justify-between gap-3">
            <code
              className={
                showFullScanCmd
                  ? 'break-all font-mono text-xs leading-relaxed text-emerald-400'
                  : 'truncate font-mono text-xs text-emerald-400'
              }
            >
              {scanCommand}
            </code>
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
          <div className="mt-2.5 flex justify-end">
            <button
              type="button"
              onClick={() => setShowFullScanCmd((prev) => !prev)}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-400 transition hover:text-zinc-200"
            >
              <IconCode className="h-3 w-3" />
              <span>{showFullScanCmd ? '명령어 접기' : '전체 명령어 확인하기'}</span>
            </button>
          </div>
        </div>

        {/* Demo / Quick Test Buttons (실제 스캔과 분리) */}
        <div
          className={
            darkMode
              ? 'mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-dashed border-zinc-700/80 bg-zinc-950/40 px-4 py-3'
              : 'mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-dashed border-zinc-300 bg-white/70 px-4 py-3'
          }
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-400">
              예시로 보기
            </span>
            {SAMPLE_SPECS.map((sample) => (
              <button
                key={sample.label}
                type="button"
                onClick={() => {
                  setHideWebglHint(false);
                  onApplySampleSpecs(sample);
                }}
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

          {(hasScannedSpecs || activeSpecs.isWebglOnly) && (
            <button
              type="button"
              onClick={handleClearAllSpecs}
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
              <div className="flex flex-wrap items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#0071e3]" />
                <span className="text-xs font-bold tracking-tight">
                  {hasScannedSpecs
                    ? '스캔된 내 PC 사양 (추천 드라이버가 상단에 정렬되었습니다)'
                    : '브라우저에서 감지된 GPU (전체 사양은 위 PowerShell 스캔을 이용하세요)'}
                </span>
                {isSampleSpecs && (
                  <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-400">
                    예시
                  </span>
                )}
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

            {hasMediaTek && (
              <p
                className={
                  darkMode
                    ? 'mt-3 rounded-xl border border-amber-500/30 bg-amber-950/20 px-3.5 py-2 text-xs text-amber-300'
                    : 'mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs text-amber-800'
                }
              >
                <strong>MediaTek Wi-Fi 안내:</strong> MediaTek 무선 랜카드는 별도 공식 통합 페이지 대신 아래 <strong>메인보드·노트북 제조사 지원 페이지</strong>에서 모델명을 검색해 받으시는 것이 가장 정확합니다.
              </p>
            )}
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

      {/* 3. 공식 드라이버 (GPU · 칩셋 · 자동 감지) */}
      <section className="mt-14">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
                필수 드라이버 (GPU · 칩셋)
              </h2>
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                공식 제조사
              </span>
            </div>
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
          {sortedEssentials.map(({ drv, isMatched, isOptionalIgpu }, orderIndex) => {
            const isTopPriority = isMatched && orderIndex === 0;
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
                    {isTopPriority && (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-white">
                        1순위
                      </span>
                    )}
                    {isMatched && !isTopPriority && !isOptionalIgpu && (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-[#0071e3] px-2 py-0.5 text-[10px] font-bold text-white">
                        <IconStar className="h-2.5 w-2.5" />
                        <span>내 PC 추천</span>
                      </span>
                    )}
                    {isMatched && isOptionalIgpu && (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-zinc-500/20 px-2 py-0.5 text-[10px] font-semibold text-zinc-600 dark:text-zinc-300">
                        내장 그래픽용 · 선택 사항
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
              BIOS 업데이트, 유선랜·Wi-Fi(MediaTek 포함)·블루투스·오디오 드라이버를 모델명으로 검색해 다운로드하세요.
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
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
              네트워크 · 드라이버 보조 도구
            </h2>
            <span className="rounded-full bg-zinc-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-600 dark:text-zinc-300">
              보조 도구
            </span>
          </div>
          <p
            className={
              darkMode ? 'mt-0.5 text-xs text-zinc-400 sm:text-sm' : 'mt-0.5 text-xs text-zinc-500 sm:text-sm'
            }
          >
            드라이버 완전 삭제(DDU), 경량화 설치 및 공용 랜카드 드라이버입니다. MediaTek·Qualcomm 등 목록에 없는 무선 랜카드는 제조사 지원 페이지 또는 Windows Update를 이용하세요.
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
                      ? 'group flex items-start justify-between gap-3.5 rounded-2xl border border-[#0071e3] bg-[#0071e3]/15 p-4 transition hover:bg-[#0071e3]/20'
                      : 'group flex items-start justify-between gap-3.5 rounded-2xl border border-[#0071e3] bg-blue-50/60 p-4 transition hover:bg-blue-50'
                    : darkMode
                    ? 'group flex items-start justify-between gap-3.5 rounded-2xl border border-dashed border-zinc-700 bg-zinc-900/70 p-4 transition hover:bg-zinc-800/80'
                    : 'group flex items-start justify-between gap-3.5 rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 p-4 transition hover:bg-zinc-100'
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
