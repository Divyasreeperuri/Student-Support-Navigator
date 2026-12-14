import React from 'react';

interface LogoProps {
  compact?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ compact = false }) => {
  return (
    <div className="flex items-center gap-3 select-none">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F2942] shadow-sm ring-1 ring-slate-900/10">
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M4 12C4 7.58172 7.58172 4 12 4C16.4183 4 20 7.58172 20 12C20 16.4183 16.4183 20 12 20"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M8 15L11.5 9.5L16.5 12L13 17.5L8 15Z"
            fill="#10B981"
            stroke="#ECFDF5"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="1.4" fill="#0F2942" />
        </svg>
      </div>
      <div className="leading-tight shrink-0">
        <div className="text-sm sm:text-base font-bold tracking-tight text-[#0F2942] whitespace-nowrap">
          Student Support Navigator
        </div>
        {!compact && (
          <div className="text-[11px] font-medium text-slate-500 whitespace-nowrap">
            Student Triage &amp; Routing · Prototype
          </div>
        )}
      </div>
    </div>
  );
};
