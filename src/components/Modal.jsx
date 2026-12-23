import React, { useEffect, useRef } from 'react';
import { IconX } from './Icons';

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  darkMode,
  maxWidth = 'max-w-lg',
  headerIcon,
  children,
  footer
}) {
  const dialogRef = useRef(null);
  const closeBtnRef = useRef(null);
  const prevFocusRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    prevFocusRef.current = document.activeElement;
    const timer = setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 0);

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
      if (prevFocusRef.current && typeof prevFocusRef.current.focus === 'function') {
        prevFocusRef.current.focus();
      }
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onClick={(e) => e.stopPropagation()}
        className={
          darkMode
            ? `w-full ${maxWidth} rounded-3xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl`
            : `w-full ${maxWidth} rounded-3xl bg-white p-6 shadow-2xl`
        }
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              {headerIcon}
              <h3 id="modal-title" className="text-lg font-bold tracking-tight">
                {title}
              </h3>
            </div>
            {subtitle && (
              <p className={darkMode ? 'mt-0.5 text-xs text-zinc-400' : 'mt-0.5 text-xs text-zinc-500'}>
                {subtitle}
              </p>
            )}
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="창 닫기"
            className={
              darkMode
                ? 'flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-800 text-zinc-300 transition hover:bg-zinc-700 hover:text-white focus:outline-none focus:ring-2 focus:ring-[#0071e3]'
                : 'flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f5f5f7] text-zinc-600 transition hover:bg-zinc-200 hover:text-black focus:outline-none focus:ring-2 focus:ring-[#0071e3]'
            }
          >
            <IconX className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4">{children}</div>
        {footer && <div className="mt-5 flex justify-end gap-2">{footer}</div>}
      </div>
    </div>
  );
}
