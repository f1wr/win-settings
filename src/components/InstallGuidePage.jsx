import React, { useState, useMemo } from 'react';
import {
  INSTALL_METHODS,
  VENTOY_MOK_STEPS,
  SETUP_COMMANDS,
  BIOS_SHORTCUTS,
  INSTALL_FAQS
} from '../data/guides';
import { CONFIG } from '../utils/config';
import {
  IconExternal,
  IconShield,
  IconZoomIn,
  IconCopy,
  IconChevronDown,
  IconArrowRight,
  IconCheck
} from './Icons';
import { Modal } from './Modal';

export default function InstallGuidePage({ darkMode, onCopyText, onGoToSetup, onGoToDrivers }) {
  const [activeMethod, setActiveMethod] = useState('all'); // 'all' | 'rufus' | 'ventoy' | 'microsoft'
  const [gifError, setGifError] = useState(false);
  const [showGifModal, setShowGifModal] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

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
          Windows 11 (권장) · Windows 10 클린 설치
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
            role="group"
            aria-label="설치 USB 제작 방식 필터"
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
                  aria-pressed={isActive}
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
        {/* Quick Jump TOC */}
        <nav
          aria-label="설치 가이드 목차"
          className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs"
        >
          {[
            { href: '#guide-checklist', label: '1. 사전 체크리스트' },
            { href: '#guide-methods', label: '2. USB 제작 방법' },
            { href: '#guide-bios', label: '3. BIOS · 부팅 키' },
            { href: '#guide-commands', label: '4. 유용한 명령어' },
            { href: '#guide-faq', label: '5. FAQ' }
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={
                darkMode
                  ? 'rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1 font-medium text-zinc-300 transition hover:border-[#0071e3] hover:text-white'
                  : 'rounded-full border border-zinc-200 bg-white px-3 py-1 font-medium text-zinc-600 transition hover:border-[#0071e3] hover:text-[#0071e3]'
              }
            >
              {item.label}
            </a>
          ))}
        </nav>
      </section>

      {/* Pre-install Checklist & Warnings */}
      <section
        id="guide-checklist"
        className={
          darkMode
            ? 'mt-10 scroll-mt-24 rounded-3xl border border-amber-500/30 bg-amber-950/20 p-5 sm:p-6'
            : 'mt-10 scroll-mt-24 rounded-3xl border border-amber-300/80 bg-amber-50/80 p-5 sm:p-6'
        }
      >
        <div className="flex items-start gap-2.5">
          <IconShield className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-bold tracking-tight sm:text-base">
              설치 시작 전 필수 확인 사항
            </h2>
            <p
              className={
                darkMode
                  ? 'mt-1 text-xs leading-relaxed text-zinc-300'
                  : 'mt-1 text-xs leading-relaxed text-zinc-700'
              }
            >
              지원 범위: 본 가이드는 <strong>Windows 11(권장)</strong>과 <strong>Windows 10</strong> 클린 설치를 기준으로 작성되었습니다. Windows 10은 보안 업데이트 지원 종료 일정을 확인한 뒤 설치를 권장합니다.
            </p>
            <ul
              className={
                darkMode
                  ? 'mt-3 grid grid-cols-1 gap-2 text-xs text-zinc-300 sm:grid-cols-2'
                  : 'mt-3 grid grid-cols-1 gap-2 text-xs text-zinc-700 sm:grid-cols-2'
              }
            >
              <li className="flex items-start gap-2">
                <IconCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                <span><strong>중요 데이터 백업:</strong> 포맷할 드라이브의 문서·사진·브라우저 북마크를 외장/클라우드에 백업하세요.</span>
              </li>
              <li className="flex items-start gap-2">
                <IconCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                <span><strong>BitLocker 복구 키 확인:</strong> 장치 암호화가 켜져 있다면 Microsoft 계정에서 복구 키를 미리 확인하세요.</span>
              </li>
              <li className="flex items-start gap-2">
                <IconCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                <span><strong>네트워크 드라이버 준비:</strong> 설치 후 인터넷이 안 될 수 있으니 랜/Wi-Fi 드라이버를 USB에 미리 담아두세요.</span>
              </li>
              <li className="flex items-start gap-2">
                <IconCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                <span><strong>USB 데이터 삭제 주의:</strong> 설치 USB를 만들면 해당 USB의 기존 파일이 모두 삭제됩니다.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 3 Structured Install Method Parts */}
      <div id="guide-methods" className="mt-8 scroll-mt-24 space-y-6">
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
                    {activeMethod === 'all'
                      ? index + 1
                      : INSTALL_METHODS.findIndex((m) => m.id === method.id) + 1}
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

            <div
              className={
                darkMode
                  ? 'mt-4 rounded-xl border border-rose-500/30 bg-rose-950/20 px-3.5 py-2.5 text-xs text-rose-300'
                  : 'mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700'
              }
            >
              <strong>주의:</strong> 이 과정에서 선택한 USB 메모리의 모든 데이터가 포맷·삭제됩니다. 반드시 빈 USB(8GB 이상)를 사용하세요.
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
      <section id="guide-bios" className="mt-14 scroll-mt-24">
        <h2 className="text-xl font-bold tracking-tight sm:text-2xl">제조사별 BIOS · 부팅 메뉴 단축키</h2>
        <p
          className={
            darkMode ? 'mt-1 text-xs text-zinc-400 sm:text-sm' : 'mt-1 text-xs text-zinc-500 sm:text-sm'
          }
        >
          PC 전원을 켠 직후 제조사 로고가 나올 때 아래 키를 연타해 USB 부팅 메뉴로 진입하세요. (※ 동일 제조사라도 노트북·메인보드 모델/연식에 따라 단축키가 다를 수 있습니다.)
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
      <section id="guide-commands" className="mt-14 scroll-mt-24">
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
      <section id="guide-faq" className="mt-14 scroll-mt-24">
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
            const panelId = `faq-panel-${idx}`;
            const buttonId = `faq-btn-${idx}`;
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
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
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
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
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
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          {onGoToDrivers && (
            <button
              type="button"
              onClick={onGoToDrivers}
              className={
                darkMode
                  ? 'inline-flex items-center gap-2 rounded-full bg-zinc-800 px-5 py-3 text-xs font-semibold text-zinc-100 transition hover:bg-zinc-700 sm:text-sm'
                  : 'inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-xs font-semibold text-zinc-800 shadow-xs transition hover:bg-zinc-100 sm:text-sm'
              }
            >
              <span>다음 단계: 드라이버 확인하기</span>
              <IconArrowRight className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onGoToSetup}
            className="inline-flex items-center gap-2 rounded-full bg-[#0071e3] px-6 py-3 text-xs font-semibold text-white shadow-sm transition hover:bg-[#0077ed] sm:text-sm"
          >
            <span>세팅 도구로 이동하여 필수 앱 설치하기</span>
            <IconArrowRight className="h-4 w-4" />
          </button>
        </div>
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
      <Modal
        open={showGifModal}
        onClose={() => setShowGifModal(false)}
        title="Ventoy Secure Boot Key Enroll (MOK Manager) 가이드"
        darkMode={darkMode}
        maxWidth="max-w-4xl"
        headerIcon={<IconShield className="h-4 w-4 text-[#0071e3]" />}
      >
        <div className="flex justify-center rounded-2xl bg-[#111113] p-3">
          <img
            src="https://www.ventoy.net/static/img/secure_key.gif"
            alt="Ventoy Secure Boot Key Enroll (MOK Manager) 가이드 확대 보기"
            className="max-h-[75vh] w-auto max-w-full rounded-xl object-contain"
          />
        </div>
      </Modal>
    </main>
  );
}
