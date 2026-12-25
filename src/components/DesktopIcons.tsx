import React from 'react';
import { AppId } from '../types/desktop';
import { APP_LIST } from './AppRegistry';

interface DesktopIconsProps {
  selectedId: AppId | null;
  isDarkWallpaper: boolean;
  onSelect: (id: AppId | null) => void;
  onOpen: (id: AppId) => void;
}

const DESKTOP_SHORTCUT_IDS: AppId[] = [
  'about',
  'projects',
  'files',
  'robotics',
  'notes',
  'terminal',
];

export const DesktopIcons: React.FC<DesktopIconsProps> = ({
  selectedId,
  isDarkWallpaper,
  onSelect,
  onOpen,
}) => {
  const shortcuts = APP_LIST.filter((app) => DESKTOP_SHORTCUT_IDS.includes(app.id));

  return (
    <div
      className="no-print fixed left-4 top-14 z-10 hidden flex-col gap-2 lg:flex"
      aria-label="Desktop shortcuts"
    >
      {shortcuts.map((app) => {
        const Icon = app.icon;
        const isSelected = selectedId === app.id;
        return (
          <button
            key={app.id}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(app.id);
            }}
            onDoubleClick={(e) => {
              e.stopPropagation();
              onOpen(app.id);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') onOpen(app.id);
            }}
            className={`flex w-[76px] flex-col items-center gap-1.5 rounded-xl p-2 transition-colors duration-150 ${
              isSelected
                ? isDarkWallpaper
                  ? 'bg-white/16 text-white'
                  : 'bg-slate-900/12 text-slate-900 dark:bg-white/14 dark:text-white'
                : isDarkWallpaper
                  ? 'text-white/95 hover:bg-white/10'
                  : 'text-slate-700 hover:bg-slate-900/6 dark:text-slate-200 dark:hover:bg-white/8'
            }`}
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-900/8 bg-white/82 text-slate-800 shadow-xs backdrop-blur-md dark:border-white/10 dark:bg-[#151922]/82 dark:text-slate-100">
              <Icon className="h-[18px] w-[18px]" />
            </span>
            <span
              className={`max-w-full truncate text-[11px] font-medium ${
                isDarkWallpaper
                  ? 'drop-shadow-[0_1px_3px_rgba(0,0,0,0.7)]'
                  : 'drop-shadow-[0_1px_2px_rgba(255,255,255,0.65)] dark:drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]'
              }`}
            >
              {app.label}
            </span>
          </button>
        );
      })}
    </div>
  );
};
