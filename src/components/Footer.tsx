import React from 'react';
import { ShieldCheck } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-start sm:items-center gap-2">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5 sm:mt-0" aria-hidden="true" />
          <span>
            <strong>Student Support Navigator</strong> · Track 01 (Student Triage &amp; Routing) Prototype for ServiceNow Virtual Co-Innovation Day.
          </span>
        </div>
        <div className="text-slate-400">
          Local deterministic triage · Fictional demo data · Stored only in browser LocalStorage
        </div>
      </div>
    </footer>
  );
};
