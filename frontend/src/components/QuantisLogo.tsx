import React from "react";

interface QuantisLogoProps {
  compact?: boolean;
  className?: string;
}

export function QuantisLogo({ compact = false, className = "" }: QuantisLogoProps) {
  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width="32"
        height="32"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Quantis symbol"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="quantisGrad" x1="4" y1="4" x2="32" y2="32" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#22D3EE" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="32" height="32" rx="9" fill="#0F172A" stroke="url(#quantisGrad)" strokeWidth="1.5" />
        <circle cx="17" cy="17" r="7.5" stroke="url(#quantisGrad)" strokeWidth="2.2" />
        <path
          d="M21.5 21.5L27 27"
          stroke="#22D3EE"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M13.5 18.5L16 16L18 17.5L21 14"
          stroke="#10B981"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="text-lg font-semibold tracking-tight text-white">Quantis</span>
          <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-cyan-400/90">
            Financial AI
          </span>
        </div>
      )}
    </div>
  );
}
