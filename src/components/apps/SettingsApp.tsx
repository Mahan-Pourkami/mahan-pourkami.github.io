import React from 'react';
import { RotateCcw } from 'lucide-react';
import { WALLPAPER_OPTIONS } from '../../data/profile';
import { ThemeMode, WallpaperId } from '../../types/desktop';

interface SettingsAppProps {
  theme: ThemeMode;
  wallpaper: WallpaperId;
  showDesktopIcons: boolean;
  onSetTheme: (theme: ThemeMode) => void;
  onSetWallpaper: (wp: WallpaperId) => void;
  onSetShowDesktopIcons: (show: boolean) => void;
  onResetLayout: () => void;
}

export const SettingsApp: React.FC<SettingsAppProps> = ({
  theme,
  wallpaper,
  showDesktopIcons,
  onSetTheme,
  onSetWallpaper,
  onSetShowDesktopIcons,
  onResetLayout,
}) => {
  return (
    <div className="p-6 sm:p-8">
      <div className="border-b border-slate-200/80 pb-5 dark:border-slate-800/80">
        <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
          Appearance
        </h2>
        <p className="mt-0.5 text-[13px] text-slate-500 dark:text-slate-400">
          Customize your desktop theme, wallpaper, and layout preferences.
        </p>
      </div>

      <div className="mt-6 space-y-7">
        {/* Theme Mode */}
        <section>
          <h3 className="text-[13px] font-semibold text-slate-900 dark:text-white">
            Color Scheme
          </h3>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {(['light', 'dark'] as ThemeMode[]).map((mode) => {
              const active = theme === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onSetTheme(mode)}
                  className={`flex flex-col items-start rounded-xl border p-4 text-left transition-colors ${
                    active
                      ? 'border-blue-600 bg-blue-50/40 dark:border-blue-400 dark:bg-blue-500/10'
                      : 'border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
                  }`}
                >
                  <div
                    className={`mb-3 h-10 w-full rounded-md border ${
                      mode === 'light'
                        ? 'border-slate-200 bg-gradient-to-br from-slate-50 to-slate-200'
                        : 'border-slate-700 bg-gradient-to-br from-[#0e1117] to-[#1e2430]'
                    }`}
                  />
                  <span className="text-[13px] font-semibold capitalize text-slate-900 dark:text-white">
                    {mode} Mode
                  </span>
                  <span className="text-[12px] text-slate-500 dark:text-slate-400">
                    {mode === 'light' ? 'Soft architectural daylight' : 'Low-glare obsidian dark'}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Wallpaper */}
        <section className="border-t border-slate-200/80 pt-6 dark:border-slate-800/80">
          <h3 className="text-[13px] font-semibold text-slate-900 dark:text-white">
            Desktop Wallpaper
          </h3>
          <div className="mt-3 divide-y divide-slate-200/70 border-y border-slate-200/70 dark:divide-slate-800/80 dark:border-slate-800/80">
            {WALLPAPER_OPTIONS.map((opt) => {
              const active = wallpaper === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSetWallpaper(opt.id)}
                  className="flex w-full items-center justify-between gap-4 py-3 text-left transition-colors hover:opacity-85"
                >
                  <div>
                    <div className="text-[13.5px] font-medium text-slate-900 dark:text-white">
                      {opt.label}
                    </div>
                    <div className="text-[12px] text-slate-500 dark:text-slate-400">
                      {opt.description}
                    </div>
                  </div>
                  <span
                    className={`text-[12px] font-medium ${
                      active
                        ? 'text-blue-600 dark:text-blue-400'
                        : 'text-slate-400 dark:text-slate-600'
                    }`}
                  >
                    {active ? 'Active' : 'Select'}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Desktop Preferences */}
        <section className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200/80 pt-6 dark:border-slate-800/80">
          <div>
            <div className="text-[13.5px] font-medium text-slate-900 dark:text-white">
              Desktop shortcut icons
            </div>
            <div className="text-[12px] text-slate-500 dark:text-slate-400">
              Show the left-edge icon rail on large screens.
            </div>
          </div>
          <button
            type="button"
            onClick={() => onSetShowDesktopIcons(!showDesktopIcons)}
            className={`rounded-lg border px-3.5 py-1.5 text-[12px] font-medium transition-colors ${
              showDesktopIcons
                ? 'border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-900'
                : 'border-slate-300 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            {showDesktopIcons ? 'Shown' : 'Hidden'}
          </button>
        </section>

        <section className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200/80 pt-5 dark:border-slate-800/80">
          <span className="text-[12.5px] text-slate-500 dark:text-slate-400">
            Restore default window positions and sizes.
          </span>
          <button
            type="button"
            onClick={onResetLayout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-[12px] font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Layout
          </button>
        </section>
      </div>
    </div>
  );
};
