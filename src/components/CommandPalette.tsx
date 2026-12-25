import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CornerDownLeft,
  FolderGit2,
  LayoutGrid,
  Lock,
  Moon,
  NotebookPen,
  RefreshCw,
  RotateCcw,
  Search,
  Sun,
} from 'lucide-react';
import { NOTES_ENTRIES } from '../data/content';
import { AppId, RepoItem, ThemeMode, WorkspaceId } from '../types/desktop';
import { APP_LIST } from './AppRegistry';

interface CommandPaletteProps {
  isOpen: boolean;
  theme: ThemeMode;
  repos: RepoItem[];
  onClose: () => void;
  onOpenApp: (id: AppId) => void;
  onOpenRepo: (repoName: string) => void;
  onOpenNote: (slug: string) => void;
  onSwitchWorkspace: (ws: WorkspaceId) => void;
  onToggleTheme: () => void;
  onTileWindows: () => void;
  onResetLayout: () => void;
  onLock: () => void;
  onSyncGitHub: () => void;
}

interface PaletteItem {
  id: string;
  group: 'Apps' | 'Repositories' | 'Notes' | 'Actions';
  label: string;
  meta: string;
  icon: React.ComponentType<{ className?: string }>;
  run: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  theme,
  repos,
  onClose,
  onOpenApp,
  onOpenRepo,
  onOpenNote,
  onSwitchWorkspace,
  onToggleTheme,
  onTileWindows,
  onResetLayout,
  onLock,
  onSyncGitHub,
}) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  const allItems = useMemo<PaletteItem[]>(() => {
    const apps: PaletteItem[] = APP_LIST.map((app) => ({
      id: `app-${app.id}`,
      group: 'Apps',
      label: app.label,
      meta: `Workspace ${app.defaultWorkspace}`,
      icon: app.icon,
      run: () => onOpenApp(app.id),
    }));

    const repoItems: PaletteItem[] = repos.map((repo) => ({
      id: `repo-${repo.id}`,
      group: 'Repositories',
      label: repo.name,
      meta: repo.language,
      icon: FolderGit2,
      run: () => onOpenRepo(repo.name),
    }));

    const noteItems: PaletteItem[] = NOTES_ENTRIES.map((note) => ({
      id: `note-${note.slug}`,
      group: 'Notes',
      label: note.title,
      meta: note.topic,
      icon: NotebookPen,
      run: () => onOpenNote(note.slug),
    }));

    const actions: PaletteItem[] = [
      {
        id: 'act-theme',
        group: 'Actions',
        label: theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        meta: 'Theme',
        icon: theme === 'dark' ? Sun : Moon,
        run: onToggleTheme,
      },
      {
        id: 'act-tile',
        group: 'Actions',
        label: 'Tile Open Windows',
        meta: 'Layout',
        icon: LayoutGrid,
        run: onTileWindows,
      },
      {
        id: 'act-ws1',
        group: 'Actions',
        label: 'Switch to Workspace 1',
        meta: 'Alt+1',
        icon: LayoutGrid,
        run: () => onSwitchWorkspace(1),
      },
      {
        id: 'act-ws2',
        group: 'Actions',
        label: 'Switch to Workspace 2',
        meta: 'Alt+2',
        icon: LayoutGrid,
        run: () => onSwitchWorkspace(2),
      },
      {
        id: 'act-ws3',
        group: 'Actions',
        label: 'Switch to Workspace 3',
        meta: 'Alt+3',
        icon: LayoutGrid,
        run: () => onSwitchWorkspace(3),
      },
      {
        id: 'act-sync',
        group: 'Actions',
        label: 'Refresh GitHub Repositories & Activity',
        meta: 'Sync',
        icon: RefreshCw,
        run: onSyncGitHub,
      },
      {
        id: 'act-lock',
        group: 'Actions',
        label: 'Lock Desktop Screen',
        meta: 'Lock',
        icon: Lock,
        run: onLock,
      },
      {
        id: 'act-reset',
        group: 'Actions',
        label: 'Reset Window Layout',
        meta: 'Layout',
        icon: RotateCcw,
        run: onResetLayout,
      },
    ];

    return [...apps, ...actions, ...repoItems, ...noteItems];
  }, [
    onLock,
    onOpenApp,
    onOpenNote,
    onOpenRepo,
    onResetLayout,
    onSwitchWorkspace,
    onSyncGitHub,
    onTileWindows,
    onToggleTheme,
    repos,
    theme,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 14);
    return allItems
      .filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.meta.toLowerCase().includes(q) ||
          item.group.toLowerCase().includes(q)
      )
      .slice(0, 14);
  }, [allItems, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!isOpen) return null;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
      );
    } else if (e.key === 'Enter' && filtered[activeIndex]) {
      e.preventDefault();
      filtered[activeIndex].run();
      onClose();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command launcher"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="no-print fixed inset-0 z-[100] flex items-start justify-center bg-slate-950/35 px-4 pt-[12vh] backdrop-blur-[2px]"
    >
      <div className="animate-window-appear w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white/96 shadow-2xl backdrop-blur-xl dark:border-slate-700/90 dark:bg-[#131720]/96">
        {/* Search Input */}
        <div className="flex items-center gap-3 border-b border-slate-200/80 px-4 py-3.5 dark:border-slate-800/90">
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Open app, repository, note, or action..."
            className="min-w-0 flex-1 bg-transparent text-[14px] text-slate-900 outline-none placeholder:text-slate-400 dark:text-white dark:placeholder:text-slate-500"
          />
          <kbd className="hidden rounded border border-slate-200 px-1.5 py-0.5 font-mono text-[10px] text-slate-400 sm:inline dark:border-slate-700 dark:text-slate-500">
            ESC
          </kbd>
        </div>

        {/* Results */}
        <div className="desktop-scroll max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-[13px] text-slate-500 dark:text-slate-400">
              No matching apps, repositories, or actions.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => {
                    item.run();
                    onClose();
                  }}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                    isSelected
                      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0 opacity-80" />
                    <span className="truncate text-[13.5px] font-medium">{item.label}</span>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 text-[11.5px] opacity-70">
                    <span>{item.meta}</span>
                    {isSelected && <CornerDownLeft className="h-3 w-3" />}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
