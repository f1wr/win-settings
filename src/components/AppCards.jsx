import React, { useState, memo } from 'react';
import {
  FallbackGlyph,
  IconStar,
  IconExternal,
  IconCheck,
  IconPlus
} from './Icons';

export const AppIcon = memo(function AppIcon({ app, size = 'md' }) {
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

export const AppCard = memo(function AppCard({ app, isSelected, darkMode, onToggle }) {
  const isDirect = app.type === 'direct';
  const meta = app._extraMeta || {};

  return (
    <div
      className={
        isSelected
          ? darkMode
            ? 'flex h-full items-stretch rounded-2xl bg-[#0071e3]/15 ring-2 ring-[#0071e3] transition'
            : 'flex h-full items-stretch rounded-2xl bg-blue-50/60 ring-2 ring-[#0071e3] transition'
          : darkMode
          ? 'flex h-full items-stretch rounded-2xl bg-zinc-900 transition hover:bg-zinc-800/90'
          : 'flex h-full items-stretch rounded-2xl bg-[#f5f5f7] transition hover:bg-[#eceef1]'
      }
    >
      {/* 앱 정보 → (오른쪽 버튼 영역: 페이지 열기 → 추가/선택 완료) */}
      <button
        type="button"
        role="checkbox"
        aria-checked={isSelected}
        onClick={() => onToggle(app.id)}
        className="flex min-w-0 flex-1 cursor-pointer items-center gap-3.5 rounded-l-2xl p-4 pr-2 text-left select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071e3]"
      >
        <AppIcon app={app} size="md" />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
            <h3 className="line-clamp-2 break-words text-[15px] leading-snug font-semibold tracking-tight">
              {app.name}
            </h3>
            {app.recommended && (
              <span className="inline-flex shrink-0 items-center gap-0.5 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                <span>•</span>
                <IconStar className="h-3 w-3" />
                <span>추천</span>
              </span>
            )}
            {meta.isWebApp && (
              <span className="shrink-0 rounded-full bg-indigo-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-600 dark:text-indigo-300">
                웹 앱
              </span>
            )}
          </div>
          <p
            className={
              darkMode
                ? 'mt-0.5 line-clamp-2 text-xs leading-snug text-zinc-400'
                : 'mt-0.5 line-clamp-2 text-xs leading-snug text-zinc-600'
            }
          >
            {app.description}
          </p>
          <div
            className={
              darkMode
                ? 'mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-zinc-400'
                : 'mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-zinc-500'
            }
          >
            <span>{app.categoryTitle}</span>
            <span>·</span>
            <span>
              {meta.isWebApp
                ? '웹 앱 (페이지 열림)'
                : isDirect
                ? '직접 다운로드 (선택 요약에 별도 표시)'
                : app.wingetSource === 'msstore'
                ? 'msstore'
                : 'winget'}
            </span>
            {meta.priceLabel && (
              <>
                <span>·</span>
                <span className={darkMode ? 'text-emerald-400' : 'text-emerald-700'}>
                  {meta.priceLabel}
                </span>
              </>
            )}
            {meta.requiresAccount && (
              <>
                <span>·</span>
                <span>계정 필요</span>
              </>
            )}
            {app.wingetLocation && (
              <>
                <span>·</span>
                <span className={darkMode ? 'text-sky-400' : 'text-sky-700'}>경로 자동 지정</span>
              </>
            )}
            {app.noAdmin && (
              <>
                <span>·</span>
                <span className={darkMode ? 'text-amber-400' : 'text-amber-700'}>일반 권한</span>
              </>
            )}
            {(app.requiresSandbox || meta.requirement) && (
              <>
                <span>·</span>
                <span className={darkMode ? 'text-teal-400' : 'text-teal-700'}>
                  {meta.requirement || 'Sandbox 활성화 필요'}
                </span>
              </>
            )}
          </div>
        </div>
      </button>

      {/* 오른쪽 고정 정렬 영역: [페이지 열기(직접/웹)] → [추가/선택 완료] */}
      <div className="flex shrink-0 items-center gap-1 pr-3 pl-1">
        {isDirect ? (
          <a
            href={app.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={
              meta.isWebApp ? `${app.name} 웹 앱 열기` : `${app.name} 공식 다운로드 페이지 열기`
            }
            title={meta.isWebApp ? `${app.name} 웹 앱 열기` : `${app.name} 공식 다운로드`}
            className={
              darkMode
                ? 'flex h-9 w-9 items-center justify-center rounded-full text-zinc-400 transition hover:bg-zinc-700 hover:text-zinc-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071e3]'
                : 'flex h-9 w-9 items-center justify-center rounded-full text-zinc-500 transition hover:bg-white hover:text-zinc-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071e3]'
            }
          >
            <IconExternal className="h-4 w-4" />
          </a>
        ) : null}

        <button
          type="button"
          onClick={() => onToggle(app.id)}
          tabIndex={-1}
          aria-hidden="true"
          className={
            isSelected
              ? 'flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#0071e3] text-white transition'
              : darkMode
              ? 'flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-zinc-700 text-zinc-300 transition hover:border-zinc-500'
              : 'flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-zinc-300 bg-white/80 text-zinc-600 transition hover:border-zinc-400'
          }
        >
          {isSelected ? <IconCheck className="h-4 w-4" /> : <IconPlus className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
});

export const TweakCard = memo(function TweakCard({ tweak, isSelected, darkMode, onToggle }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={isSelected}
      onClick={() => onToggle(tweak.id)}
      className={
        isSelected
          ? darkMode
            ? 'group flex h-full w-full cursor-pointer items-center justify-between gap-3.5 rounded-2xl bg-[#0071e3]/15 p-4 text-left ring-2 ring-[#0071e3] transition select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071e3]'
            : 'group flex h-full w-full cursor-pointer items-center justify-between gap-3.5 rounded-2xl bg-blue-50/60 p-4 text-left ring-2 ring-[#0071e3] transition select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071e3]'
          : darkMode
          ? 'group flex h-full w-full cursor-pointer items-center justify-between gap-3.5 rounded-2xl bg-zinc-900 p-4 text-left transition select-none hover:bg-zinc-800/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071e3]'
          : 'group flex h-full w-full cursor-pointer items-center justify-between gap-3.5 rounded-2xl bg-[#f5f5f7] p-4 text-left transition select-none hover:bg-[#eceef1] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071e3]'
      }
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-[15px] font-semibold tracking-tight">{tweak.title}</h3>
          {tweak.riskLevel === 'high' && (
            <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-semibold text-rose-600 dark:text-rose-400">
              주의
            </span>
          )}
          {tweak.requiresReboot && (
            <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
              재부팅 필요
            </span>
          )}
          {tweak.explorerRestart && (
            <span
              className={
                darkMode
                  ? 'rounded-full bg-zinc-800 px-2 py-0.5 text-[10px] font-medium text-zinc-300'
                  : 'rounded-full bg-white px-2 py-0.5 text-[10px] font-medium text-zinc-600'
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
              : 'mt-1 text-xs leading-relaxed text-zinc-600'
          }
        >
          {tweak.description}
        </p>
      </div>

      <span
        aria-hidden="true"
        className={
          isSelected
            ? 'flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0071e3] text-white transition'
            : darkMode
            ? 'flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-zinc-700 text-zinc-300 transition group-hover:border-zinc-500 group-hover:text-white'
            : 'flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-zinc-300 bg-white/80 text-zinc-600 transition group-hover:border-zinc-400 group-hover:text-zinc-900'
        }
      >
        {isSelected ? <IconCheck className="h-4 w-4" /> : <IconPlus className="h-4 w-4" />}
      </span>
    </button>
  );
});
