import React, { useEffect, useRef } from 'react';
import { AppId, ThemeMode } from '../types/desktop';

interface ContextMenuProps {
  x: number;
  y: number;
  theme: ThemeMode;
  onClose: () => void;
  onOpenApp: (id: AppId) => void;
  onOpenPalette: () => void;
  onToggleTheme: () => void;
  onTileWindows: () => void;
  onLock: () => void;
  onResetLayout: () => void;
}

export const ContextMenu: React.FC<ContextMenuProps> = ({
  x,
  y,
  theme,
  onClose,
  onOpenApp,
  onOpenPalette,
  onToggleTheme,
  onTileWindows,
  onLock,
  onResetLayout,
}) => {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [onClose]);

  const clampedX = Math.min(x, window.innerWidth - 216);
  const clampedY = Math.min(y, window.innerHeight - 310);

  const items: { label: string; action: () => void; divider?: boolean }[] = [
    { label: 'Command Launcher (Ctrl+K)', action: onOpenPalette, divider: true },
    { label: 'Open Terminal', action: () => onOpenApp('terminal') },
    { label: 'Open Files', action: () => onOpenApp('files') },
    { label: 'Open Projects', action: () => onOpenApp('projects') },
    { label: 'Open Robotics Log', action: () => onOpenApp('robotics'), divider: true },
    {
      label: theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode',
      action: onToggleTheme,
    },
    { label: 'Change Wallpaper', action: () => onOpenApp('settings'), divider: true },
    { label: 'Tile Open Windows', action: onTileWindows },
    { label: 'Lock Screen', action: onLock },
    { label: 'Reset Desktop Layout', action: onResetLayout },
  ];

  return (
    <div
      ref={menuRef}
      role="menu"
      style={{ top: clampedY, left: clampedX }}
      className="animate-window-appear fixed z-[90] w-56 rounded-xl border border-slate-200 bg-white/95 p-1.5 text-[13px] text-slate-800 shadow-lg backdrop-blur-xl dark:border-slate-800 dark:bg-[#141821]/95 dark:text-slate-100"
    >
      {items.map((item) => (
        <React.Fragment key={item.label}>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              item.action();
              onClose();
            }}
            className="flex w-full items-center rounded-lg px-3 py-1.5 text-left transition-colors hover:bg-slate-900/6 dark:hover:bg-white/8"
          >
            {item.label}
          </button>
          {item.divider && (
            <div className="my-1 border-t border-slate-200/80 dark:border-slate-800/80" />
          )}
        </React.Fragment>
      ))}
    </div>
  );
};
