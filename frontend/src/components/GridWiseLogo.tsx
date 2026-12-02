import React from "react";

export function GridWiseLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width="32"
        height="32"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="64" height="64" rx="14" className="fill-[#111B24] dark:fill-[#172126]" />
        <path
          d="M14 32H26L31 18L37 46L42 32H50"
          stroke="#149E9A"
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="14" cy="32" r="3.5" fill="#E5A93D" />
        <circle cx="50" cy="32" r="3.5" fill="#DCEFE8" />
      </svg>
      {!compact && (
        <span className="font-display text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          Grid<span className="text-[#149E9A]">Wise</span>
        </span>
      )}
    </div>
  );
}
