import React, { useEffect, useRef, useState } from 'react';
import { LayoutGrid, Lock, Moon, Search, SlidersHorizontal, Sun } from 'lucide-react';
import { AppId, ThemeMode, WorkspaceId } from '../types/desktop';

interface TopBarProps {
  profileHandle: string;
  activeAppTitle: string | null;
  activeWorkspace: WorkspaceId;
  workspaceCounts: Record<WorkspaceId, number>;
  theme: ThemeMode;
  onSwitchWorkspace: (ws: WorkspaceId) => void;
  onOpenPalette: () => void;
  onLock: () => void;
  onToggleTheme: () => void;
  onOpenApp: (id: AppId) => void;
  onTileWindows: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  profileHandle,
  activeAppTitle,
  activeWorkspace,
  workspaceCounts,
  theme,
  onSwitchWorkspace,
  onOpenPalette,
  onLock,
  onToggleTheme,
  onOpenApp,
  onTileWindows,
}) => {
  const [now, setNow] = useState<Date>(() => new Date());
  const [calendarOpen, setCalendarOpen] = useState(false);
  const calendarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000 * 30);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!calendarOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (calendarRef.current && !calendarRef.current.contains(e.target as Node)) {
        setCalendarOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCalendarOpen(false);
    };
    window.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [calendarOpen]);

  const dateLabel = now.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
  const timeLabel = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const year = now.getFullYear();
  const month = now.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthTitle = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const dayCells: (number | null)[] = [
    ...Array.from({ length: firstDay }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  return (
    <header className="no-print fixed inset-x-0 top-0 z-50 flex h-10 items-center justify-between gap-3 border-b border-slate-900/8 bg-white/80 px-3 text-[13px] text-slate-800 backdrop-blur-xl transition-colors duration-200 sm:px-4 dark:border-white/8 dark:bg-[#0e1117]/82 dark:text-slate-100">
      {/* Left Zone: Brand handle + Workspace switcher */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={() => onOpenApp('about')}
          className="shrink-0 whitespace-nowrap font-semibold tracking-tight text-slate-900 transition-opacity hover:opacity-75 dark:text-white"
        >
          {profileHandle}.github.io
        </button>

        {/* Virtual Workspaces 1 / 2 / 3 */}
        <div
          aria-label="Workspaces"
          className="hidden items-center gap-0.5 rounded-md bg-slate-900/5 p-0.5 md:flex dark:bg-white/6"
        >
          {([1, 2, 3] as WorkspaceId[]).map((ws) => {
            const isActive = activeWorkspace === ws;
            const hasApps = workspaceCounts[ws] > 0;
            return (
              <button
                key={ws}
                type="button"
                onClick={() => onSwitchWorkspace(ws)}
                title={`Workspace ${ws} (Alt+${ws})`}
                aria-label={`Workspace ${ws}`}
                aria-pressed={isActive}
                className={`flex h-5 w-6 items-center justify-center rounded font-mono text-[11px] font-medium tabular-nums transition-colors ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-200 dark:text-slate-900'
                    : hasApps
                      ? 'text-slate-700 hover:bg-slate-900/6 dark:text-slate-200 dark:hover:bg-white/10'
                      : 'text-slate-400 hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-200'
                }`}
              >
                {ws}
              </button>
            );
          })}
        </div>

        {activeAppTitle && (
          <span className="hidden truncate text-[12px] text-slate-500 lg:inline dark:text-slate-400">
            {activeAppTitle}
          </span>
        )}
      </div>

      {/* Center Zone: Live Clock & Date Popover */}
      <div className="relative flex shrink-0 items-center" ref={calendarRef}>
        <button
          type="button"
          onClick={() => setCalendarOpen((prev) => !prev)}
          aria-expanded={calendarOpen}
          className="flex items-center gap-2 whitespace-nowrap rounded-md px-2.5 py-1 font-medium text-slate-700 tabular-nums transition-colors hover:bg-slate-900/6 dark:text-slate-200 dark:hover:bg-white/8"
        >
          <span className="hidden sm:inline">{dateLabel}</span>
          <span aria-hidden="true" className="hidden text-slate-400 sm:inline dark:text-slate-600">
            ·
          </span>
          <span className="font-mono text-[12px]">{timeLabel}</span>
        </button>

        {calendarOpen && (
          <div className="animate-window-appear absolute left-1/2 top-10 w-64 -translate-x-1/2 rounded-xl border border-slate-200 bg-white/95 p-4 text-slate-800 shadow-lg backdrop-blur-xl dark:border-slate-800 dark:bg-[#141820]/95 dark:text-slate-100">
            <div className="mb-3 text-center text-sm font-semibold">{monthTitle}</div>
            <div className="mb-1 grid grid-cols-7 text-center text-[11px] font-medium text-slate-400 dark:text-slate-500">
              {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
                <div key={d} className="py-1">
                  {d}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-y-0.5 text-center text-[12px] tabular-nums">
              {dayCells.map((day, i) => {
                const isToday = day === now.getDate();
                return (
                  <div
                    key={`${i}-${day ?? 'empty'}`}
                    className={`flex h-7 items-center justify-center rounded-md ${
                      isToday
                        ? 'bg-blue-600 font-semibold text-white'
                        : day
                          ? 'text-slate-700 dark:text-slate-300'
                          : ''
                    }`}
                  >
                    {day ?? ''}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Right Zone: System Controls */}
      <div className="flex shrink-0 items-center gap-0.5">
        <button
          type="button"
          onClick={onOpenPalette}
          title="Command launcher (Ctrl+K)"
          aria-label="Open command launcher"
          className="flex h-7 items-center gap-1.5 rounded-md px-2 text-slate-600 transition-colors hover:bg-slate-900/6 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/8 dark:hover:text-white"
        >
          <Search className="h-3.5 w-3.5" />
          <span className="hidden font-mono text-[11px] opacity-75 xl:inline">Ctrl+K</span>
        </button>

        <button
          type="button"
          onClick={onTileWindows}
          title="Tile open windows"
          aria-label="Tile open windows"
          className="hidden h-7 w-7 items-center justify-center rounded-md text-slate-600 transition-colors hover:bg-slate-900/6 hover:text-slate-900 md:flex dark:text-slate-400 dark:hover:bg-white/8 dark:hover:text-white"
        >
          <LayoutGrid className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={() => onOpenApp('settings')}
          title="Appearance settings"
          aria-label="Open appearance settings"
          className="flex h-7 w-7 items-center justify-center rounded-md text-slate-600 transition-colors hover:bg-slate-900/6 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/8 dark:hover:text-white"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={onLock}
          title="Lock screen"
          aria-label="Lock desktop screen"
          className="flex h-7 w-7 items-center justify-center rounded-md text-slate-600 transition-colors hover:bg-slate-900/6 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/8 dark:hover:text-white"
        >
          <Lock className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="flex h-7 items-center gap-1.5 whitespace-nowrap rounded-md px-2 text-[12px] font-medium text-slate-700 transition-colors hover:bg-slate-900/6 hover:text-slate-900 dark:text-slate-200 dark:hover:bg-white/8 dark:hover:text-white"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Light</span>
            </>
          ) : (
            <>
              <Moon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Dark</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
};
