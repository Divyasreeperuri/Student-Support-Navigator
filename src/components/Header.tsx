import React, { useState } from 'react';
import {
  Bell,
  BookOpen,
  LayoutList,
  MapPin,
  Menu,
  Sparkles,
  X,
} from 'lucide-react';
import type { AppPage } from '../types/triage';
import { Logo } from './Logo';

interface HeaderProps {
  currentPage: AppPage;
  historyCount: number;
  unreadNotificationCount: number;
  onNavigate: (page: AppPage) => void;
  onOpenDemos: () => void;
  onOpenNotifications: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentPage,
  historyCount,
  unreadNotificationCount,
  onNavigate,
  onOpenDemos,
  onOpenNotifications,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navButtonClass = (active: boolean) =>
    `inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors lg:px-3 lg:text-sm ${
      active
        ? 'bg-[#0F2942]/10 text-[#0F2942]'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            onNavigate('landing');
          }}
          className="text-left focus-visible:rounded-xl"
          aria-label="Go to Student Support Navigator home"
        >
          <Logo />
        </button>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary navigation">
          <button
            type="button"
            onClick={() => onNavigate('submit')}
            className={navButtonClass(
              currentPage === 'submit' ||
                currentPage === 'clarify' ||
                currentPage === 'recommend' ||
                currentPage === 'result'
            )}
          >
            Get Support
          </button>

          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className={navButtonClass(currentPage === 'dashboard')}
          >
            <LayoutList className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>My Requests</span>
            {historyCount > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#0F2942] px-1.5 text-[11px] font-semibold text-white">
                {historyCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('tracking')}
            className={navButtonClass(currentPage === 'tracking')}
          >
            <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
            Track ID
          </button>

          <button
            type="button"
            onClick={onOpenDemos}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-50 px-2.5 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 transition-colors lg:px-3 lg:text-sm"
          >
            <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
            Demo Scenarios
          </button>

          <button
            type="button"
            onClick={() => onNavigate('rules')}
            className={navButtonClass(currentPage === 'rules')}
          >
            <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
            Catalog
          </button>

          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label={`Open notifications (${unreadNotificationCount} unread)`}
            className="relative inline-flex items-center justify-center rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
          >
            <Bell className="h-5 w-5" aria-hidden="true" />
            {unreadNotificationCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-emerald-600 px-1 text-[10px] font-bold text-white">
                {unreadNotificationCount}
              </span>
            )}
          </button>
        </nav>

        {/* Mobile actions: notification bell + hamburger */}
        <div className="flex items-center gap-1 md:hidden">
          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label={`Open notifications (${unreadNotificationCount} unread)`}
            className="relative inline-flex items-center justify-center rounded-lg p-2 text-slate-600 hover:bg-slate-100"
          >
            <Bell className="h-5 w-5" aria-hidden="true" />
            {unreadNotificationCount > 0 && (
              <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-emerald-600 px-1 text-[10px] font-bold text-white">
                {unreadNotificationCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-lg p-2 text-slate-600 hover:bg-slate-100"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigate('submit');
              }}
              className={`${navButtonClass(currentPage === 'submit')} justify-start text-sm`}
            >
              Get Support
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigate('dashboard');
              }}
              className="inline-flex items-center justify-between rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              <span className="inline-flex items-center gap-2">
                <LayoutList className="h-4 w-4" aria-hidden="true" />
                My Requests
              </span>
              {historyCount > 0 && (
                <span className="rounded-full bg-[#0F2942] px-2 py-0.5 text-xs font-semibold text-white">
                  {historyCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigate('tracking');
              }}
              className={`${navButtonClass(currentPage === 'tracking')} justify-start text-sm`}
            >
              <MapPin className="h-4 w-4" aria-hidden="true" />
              Track Request ID
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenDemos();
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Demo Scenarios
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigate('rules');
              }}
              className={`${navButtonClass(currentPage === 'rules')} justify-start text-sm`}
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              Routing Catalog
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
