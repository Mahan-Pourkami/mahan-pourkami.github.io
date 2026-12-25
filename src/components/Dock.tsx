import React from 'react';
import { AppId, WindowState } from '../types/desktop';
import { APP_LIST } from './AppRegistry';

interface DockProps {
  windows: Record<AppId, WindowState>;
  activeAppId: AppId | null;
  onSelectApp: (id: AppId) => void;
}

export const Dock: React.FC<DockProps> = ({ windows, activeAppId, onSelectApp }) => {
  return (
    <nav
      aria-label="Desktop dock"
      className="no-print fixed bottom-3 left-1/2 z-50 flex max-w-[calc(100vw-16px)] -translate-x-1/2 items-center gap-0.5 overflow-x-auto rounded-2xl border border-slate-900/10 bg-white/82 px-1.5 py-1.5 shadow-[0_12px_36px_-12px_rgba(15,23,42,0.22)] backdrop-blur-xl transition-colors duration-200 sm:gap-1 sm:px-2 dark:border-white/10 dark:bg-[#12151c]/82 dark:shadow-[0_16px_40px_-12px_rgba(0,0,0,0.6)]"
    >
      {APP_LIST.map((app) => {
        const Icon = app.icon;
        const win = windows[app.id];
        const isActive = activeAppId === app.id && win.isOpen && !win.isMinimized;
        const isOpen = win.isOpen;

        return (
          <button
            key={app.id}
            type="button"
            onClick={() => onSelectApp(app.id)}
            aria-label={app.label}
            className={`group relative flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-xl transition-all duration-150 sm:h-11 sm:w-11 ${
              isActive
                ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                : 'text-slate-600 hover:-translate-y-0.5 hover:bg-slate-900/7 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white'
            }`}
          >
            <Icon className="h-[17px] w-[17px] sm:h-[18px] sm:w-[18px]" />
            {/* Tooltip */}
            <span className="pointer-events-none absolute -top-9 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-800 opacity-0 shadow-sm transition-opacity duration-150 group-hover:opacity-100 sm:block dark:border-slate-700 dark:bg-[#181c25] dark:text-slate-100">
              {app.label}
            </span>
            {/* Subtle open-window indicator line */}
            <span
              aria-hidden="true"
              className={`absolute bottom-1 h-0.5 rounded-full transition-all duration-150 ${
                isActive
                  ? 'w-3.5 bg-white/80 dark:bg-slate-900/80'
                  : isOpen
                    ? 'w-2 bg-blue-600 dark:bg-blue-400'
                    : 'w-0 bg-transparent'
              }`}
            />
          </button>
        );
      })}
    </nav>
  );
};
