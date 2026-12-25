/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FolderKanban, Search, Terminal } from 'lucide-react';
import { APP_LIST, createInitialWindows } from './components/AppRegistry';
import { CommandPalette } from './components/CommandPalette';
import { ContextMenu } from './components/ContextMenu';
import { DesktopIcons } from './components/DesktopIcons';
import { DesktopWindow } from './components/DesktopWindow';
import { Dock } from './components/Dock';
import { LockScreen } from './components/LockScreen';
import { TopBar } from './components/TopBar';
import { AboutApp } from './components/apps/AboutApp';
import { ContactApp } from './components/apps/ContactApp';
import { FileManagerApp } from './components/apps/FileManagerApp';
import { NotesApp } from './components/apps/NotesApp';
import { ProjectsApp } from './components/apps/ProjectsApp';
import { ResumeApp } from './components/apps/ResumeApp';
import { RoboticsApp } from './components/apps/RoboticsApp';
import { SettingsApp } from './components/apps/SettingsApp';
import { SkillsApp } from './components/apps/SkillsApp';
import { TerminalApp } from './components/apps/TerminalApp';
import { ASSETS, DEFAULT_PROFILE, FALLBACK_REPOS } from './data/profile';
import {
  fetchGitHubActivity,
  fetchGitHubData,
  readCachedActivity,
  readCachedGitHub,
} from './services/github';
import {
  AppId,
  GitHubActivityState,
  GitHubSyncState,
  ProfileData,
  RepoItem,
  ThemeMode,
  WallpaperId,
  WindowState,
  WorkspaceId,
} from './types/desktop';

const WALLPAPER_STORAGE_KEY = 'desktop_wallpaper_v2';

function loadInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem('desktop_theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'dark';
  }
}

function loadInitialWallpaper(): WallpaperId {
  try {
    const saved = localStorage.getItem(WALLPAPER_STORAGE_KEY) as WallpaperId | null;
    if (
      saved === 'custom-signature' ||
      saved === 'auto' ||
      saved === 'light-wave' ||
      saved === 'dark-contour' ||
      saved === 'graphite-grid' ||
      saved === 'minimal-fog'
    ) {
      return saved;
    }
    return 'custom-signature';
  } catch {
    return 'custom-signature';
  }
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(loadInitialTheme);
  const [wallpaper, setWallpaper] = useState<WallpaperId>(loadInitialWallpaper);
  const [activeWorkspace, setActiveWorkspace] = useState<WorkspaceId>(1);
  const [isLocked, setIsLocked] = useState(false);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [selectedRepoId, setSelectedRepoId] = useState<number | null>(null);
  const [selectedNoteSlug, setSelectedNoteSlug] = useState<string | null>(null);
  const [selectedRoboticsId, setSelectedRoboticsId] = useState<string | null>(null);

  const [showDesktopIcons, setShowDesktopIcons] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('desktop_show_icons');
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  // Seed GitHub data immediately from fresh/stale cache or verified fallback snapshot
  const [githubProfilePatch, setGithubProfilePatch] = useState<Partial<ProfileData>>(() => {
    const cached = readCachedGitHub();
    return cached ? cached.payload.profilePatch : {};
  });
  const [repos, setRepos] = useState<RepoItem[]>(() => {
    const cached = readCachedGitHub();
    return cached ? cached.payload.repos : FALLBACK_REPOS;
  });
  const [syncState, setSyncState] = useState<GitHubSyncState>(() => {
    const cached = readCachedGitHub();
    return {
      source: cached ? 'cache' : 'fallback',
      isSyncing: false,
      lastSyncedAt: cached ? cached.payload.fetchedAt : null,
      errorMessage: null,
    };
  });

  const [activity, setActivity] = useState<GitHubActivityState>(() => {
    const cached = readCachedActivity();
    return {
      events: cached ? cached.payload.events : [],
      dailyCounts: cached ? cached.payload.dailyCounts : {},
      source: cached ? 'cache' : 'fallback',
      isLoading: false,
      errorMessage: null,
    };
  });

  const profile = useMemo<ProfileData>(
    () => ({
      ...DEFAULT_PROFILE,
      ...githubProfilePatch,
      stats: githubProfilePatch.stats ?? DEFAULT_PROFILE.stats,
      avatarUrl: githubProfilePatch.avatarUrl ?? DEFAULT_PROFILE.avatarUrl,
      handle: githubProfilePatch.handle ?? DEFAULT_PROFILE.handle,
    }),
    [githubProfilePatch]
  );

  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  const [windows, setWindows] = useState<Record<AppId, WindowState>>(() => {
    const w = typeof window !== 'undefined' ? window.innerWidth : 1440;
    const h = typeof window !== 'undefined' ? window.innerHeight : 900;
    const initial = createInitialWindows(w, h);
    if (w < 768) {
      initial.terminal = { ...initial.terminal, isMinimized: true };
      initial.projects = { ...initial.projects, isMinimized: true };
    }
    return initial;
  });
  const zCounterRef = useRef<number>(20);
  const [selectedIcon, setSelectedIcon] = useState<AppId | null>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);
  const [wallpaperFailed, setWallpaperFailed] = useState(false);

  const syncActivity = useCallback(async (forceRefresh = false) => {
    setActivity((prev) => ({ ...prev, isLoading: true, errorMessage: null }));
    const res = await fetchGitHubActivity(forceRefresh);
    setActivity({
      events: res.payload.events,
      dailyCounts: res.payload.dailyCounts,
      source: res.source,
      isLoading: false,
      errorMessage: res.errorMessage,
    });
  }, []);

  const syncGitHub = useCallback(
    async (forceRefresh = false) => {
      setSyncState((prev) => ({ ...prev, isSyncing: true, errorMessage: null }));
      const result = await fetchGitHubData(forceRefresh);
      setGithubProfilePatch(result.payload.profilePatch);
      setRepos(result.payload.repos);
      setSyncState({
        source: result.source,
        isSyncing: false,
        lastSyncedAt: result.payload.fetchedAt,
        errorMessage: result.errorMessage,
      });
      void syncActivity(forceRefresh);
      return {
        count: result.payload.repos.length,
        source: result.source,
        errorMessage: result.errorMessage,
      };
    },
    [syncActivity]
  );

  // Hydrate live GitHub profile, repos, and activity on mount
  useEffect(() => {
    void syncGitHub(false);
  }, [syncGitHub]);

  // Sync Tailwind dark class and persist theme preference
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('desktop_theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(WALLPAPER_STORAGE_KEY, wallpaper);
    } catch {
      // ignore
    }
    setWallpaperFailed(false);
  }, [wallpaper]);

  useEffect(() => {
    try {
      localStorage.setItem('desktop_show_icons', String(showDesktopIcons));
    } catch {
      // ignore
    }
  }, [showDesktopIcons]);

  // Keep responsive viewport state in sync
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const focusWindow = useCallback((id: AppId) => {
    zCounterRef.current += 1;
    const nextZ = zCounterRef.current;
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], zIndex: nextZ, isMinimized: false, isOpen: true },
    }));
  }, []);

  const openApp = useCallback(
    (id: AppId) => {
      zCounterRef.current += 1;
      const nextZ = zCounterRef.current;
      setWindows((prev) => {
        if (isMobile) {
          const updated = { ...prev };
          (Object.keys(updated) as AppId[]).forEach((key) => {
            if (key === id) {
              updated[key] = { ...updated[key], isOpen: true, isMinimized: false, zIndex: nextZ };
            } else {
              updated[key] = { ...updated[key], isMinimized: true };
            }
          });
          return updated;
        }
        const targetWorkspace = prev[id].workspace;
        setActiveWorkspace(targetWorkspace);
        return {
          ...prev,
          [id]: { ...prev[id], isOpen: true, isMinimized: false, zIndex: nextZ },
        };
      });
    },
    [isMobile]
  );

  const openRepoByName = useCallback(
    (repoName: string) => {
      const match = repos.find((r) => r.name.toLowerCase() === repoName.toLowerCase());
      if (match) {
        setSelectedRepoId(match.id);
      }
      openApp('projects');
    },
    [openApp, repos]
  );

  const openNoteBySlug = useCallback(
    (slug: string) => {
      setSelectedNoteSlug(slug);
      openApp('notes');
    },
    [openApp]
  );

  const openRoboticsById = useCallback(
    (id: string) => {
      setSelectedRoboticsId(id);
      openApp('robotics');
    },
    [openApp]
  );

  // Visible windows in active workspace (mobile shows active app regardless of workspace)
  const workspaceCounts = useMemo<Record<WorkspaceId, number>>(() => {
    const counts: Record<WorkspaceId, number> = { 1: 0, 2: 0, 3: 0 };
    (Object.values(windows) as WindowState[]).forEach((win) => {
      if (win.isOpen && !win.isMinimized) {
        counts[win.workspace] += 1;
      }
    });
    return counts;
  }, [windows]);

  const activeAppId = useMemo<AppId | null>(() => {
    const openVisible = (Object.values(windows) as WindowState[]).filter(
      (w) => w.isOpen && !w.isMinimized && (isMobile || w.workspace === activeWorkspace)
    );
    if (openVisible.length === 0) return null;
    openVisible.sort((a, b) => b.zIndex - a.zIndex);
    return openVisible[0].id;
  }, [activeWorkspace, isMobile, windows]);

  const handleDockSelect = useCallback(
    (id: AppId) => {
      const target = windows[id];
      if (
        !isMobile &&
        target.isOpen &&
        !target.isMinimized &&
        target.workspace === activeWorkspace &&
        activeAppId === id
      ) {
        setWindows((prev) => ({
          ...prev,
          [id]: { ...prev[id], isMinimized: true },
        }));
      } else {
        openApp(id);
      }
    },
    [activeAppId, activeWorkspace, isMobile, openApp, windows]
  );

  const closeWindow = useCallback((id: AppId) => {
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], isOpen: false, isMinimized: false, isMaximized: false },
    }));
  }, []);

  const minimizeWindow = useCallback((id: AppId) => {
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], isMinimized: true },
    }));
  }, []);

  const toggleMaximize = useCallback((id: AppId) => {
    zCounterRef.current += 1;
    const nextZ = zCounterRef.current;
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], isMaximized: !prev[id].isMaximized, zIndex: nextZ },
    }));
  }, []);

  const moveWindow = useCallback((id: AppId, x: number, y: number) => {
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], x, y },
    }));
  }, []);

  const resizeWindow = useCallback((id: AppId, width: number, height: number) => {
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], width, height },
    }));
  }, []);

  const tileOpenWindows = useCallback(() => {
    if (isMobile) return;
    setWindows((prev) => {
      const openList = (Object.values(prev) as WindowState[]).filter(
        (w) => w.isOpen && !w.isMinimized && w.workspace === activeWorkspace
      );
      if (openList.length === 0) return prev;

      const leftMargin = showDesktopIcons && window.innerWidth >= 1024 ? 108 : 20;
      const rightMargin = 20;
      const topMargin = 54;
      const bottomMargin = 86;
      const gap = 14;

      const usableW = window.innerWidth - leftMargin - rightMargin;
      const usableH = window.innerHeight - topMargin - bottomMargin;
      const cols = openList.length === 1 ? 1 : 2;
      const rows = Math.ceil(openList.length / cols);

      const cellW = Math.floor((usableW - gap * (cols - 1)) / cols);
      const cellH = Math.floor((usableH - gap * (rows - 1)) / rows);

      const next = { ...prev };
      openList.forEach((win, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        next[win.id] = {
          ...win,
          isMaximized: false,
          x: leftMargin + col * (cellW + gap),
          y: topMargin + row * (cellH + gap),
          width: Math.max(win.minWidth, cellW),
          height: Math.max(win.minHeight, cellH),
        };
      });
      return next;
    });
  }, [activeWorkspace, isMobile, showDesktopIcons]);

  const resetLayout = useCallback(() => {
    setWindows(createInitialWindows(window.innerWidth, window.innerHeight));
    setActiveWorkspace(1);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  // Global keyboard shortcuts: Ctrl/Cmd+K (launcher), Alt+T (terminal), Alt+1/2/3 (workspaces)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsPaletteOpen((prev) => !prev);
      } else if (e.altKey && e.key.toLowerCase() === 't') {
        e.preventDefault();
        openApp('terminal');
      } else if (e.altKey && (e.key === '1' || e.key === '2' || e.key === '3')) {
        e.preventDefault();
        setActiveWorkspace(Number(e.key) as WorkspaceId);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [openApp]);

  const activeAppTitle = activeAppId ? windows[activeAppId].title : null;
  const anyVisibleWindow = activeAppId !== null;

  const activeWallpaperSrc = useMemo(() => {
    if (wallpaper === 'custom-signature') return ASSETS.wallpaperCustom;
    if (wallpaper === 'auto') {
      return theme === 'dark' ? ASSETS.wallpaperDark : ASSETS.wallpaperLight;
    }
    if (wallpaper === 'light-wave') return ASSETS.wallpaperLight;
    if (wallpaper === 'dark-contour') return ASSETS.wallpaperDark;
    return null;
  }, [theme, wallpaper]);

  const isDarkWallpaper =
    wallpaper === 'custom-signature' ||
    wallpaper === 'dark-contour' ||
    ((wallpaper === 'auto' || wallpaper === 'graphite-grid' || wallpaper === 'minimal-fog') &&
      theme === 'dark');

  const renderAppContent = (id: AppId) => {
    switch (id) {
      case 'about':
        return (
          <AboutApp
            profile={profile}
            repoCount={repos.length}
            activity={activity}
            onRefreshActivity={() => void syncActivity(true)}
            onOpenApp={openApp}
          />
        );
      case 'projects':
        return (
          <ProjectsApp
            repos={repos}
            syncState={syncState}
            selectedId={selectedRepoId}
            onSelectId={setSelectedRepoId}
            onRefresh={() => void syncGitHub(true)}
          />
        );
      case 'files':
        return (
          <FileManagerApp
            repos={repos}
            onOpenApp={openApp}
            onOpenRepo={openRepoByName}
            onOpenNote={openNoteBySlug}
            onOpenRobotics={openRoboticsById}
          />
        );
      case 'robotics':
        return (
          <RoboticsApp
            selectedId={selectedRoboticsId}
            onSelectId={setSelectedRoboticsId}
            onOpenRepo={openRepoByName}
          />
        );
      case 'notes':
        return (
          <NotesApp
            selectedSlug={selectedNoteSlug}
            onSelectSlug={setSelectedNoteSlug}
          />
        );
      case 'terminal':
        return (
          <TerminalApp
            profile={profile}
            repos={repos}
            syncState={syncState}
            theme={theme}
            onSetTheme={setTheme}
            onOpenApp={openApp}
            onSwitchWorkspace={setActiveWorkspace}
            onLock={() => setIsLocked(true)}
            onSyncGitHub={() => syncGitHub(true)}
          />
        );
      case 'skills':
        return <SkillsApp profile={profile} />;
      case 'resume':
        return <ResumeApp profile={profile} repos={repos} />;
      case 'contact':
        return <ContactApp profile={profile} />;
      case 'settings':
        return (
          <SettingsApp
            theme={theme}
            wallpaper={wallpaper}
            showDesktopIcons={showDesktopIcons}
            onSetTheme={setTheme}
            onSetWallpaper={setWallpaper}
            onSetShowDesktopIcons={setShowDesktopIcons}
            onResetLayout={resetLayout}
          />
        );
    }
  };

  return (
    <div
      onMouseDown={() => setSelectedIcon(null)}
      onContextMenu={(e) => {
        if (isMobile || isLocked) return;
        const target = e.target as HTMLElement;
        if (target.closest('[role="dialog"]') || target.closest('header') || target.closest('nav')) {
          return;
        }
        e.preventDefault();
        setContextMenu({ x: e.clientX, y: e.clientY });
      }}
      className="relative h-screen w-screen overflow-hidden bg-[#eef1f5] text-slate-900 transition-colors duration-300 dark:bg-[#0b0d11] dark:text-slate-100"
    >
      {/* Desktop Wallpaper Layer */}
      <div className="no-print pointer-events-none absolute inset-0 overflow-hidden">
        {activeWallpaperSrc && !wallpaperFailed ? (
          <img
            src={activeWallpaperSrc}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            onError={() => setWallpaperFailed(true)}
            className="h-full w-full object-cover transition-opacity duration-500"
          />
        ) : wallpaper === 'graphite-grid' ? (
          <div
            className="h-full w-full bg-[#f4f6f9] dark:bg-[#0b0e14]"
            style={{
              backgroundImage:
                theme === 'dark'
                  ? 'radial-gradient(rgba(148,163,184,0.16) 1px, transparent 1px)'
                  : 'radial-gradient(rgba(15,23,42,0.12) 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-[#eef1f6] via-[#e6eaf2] to-[#dfe5ef] dark:from-[#0b0e13] dark:via-[#10141d] dark:to-[#0c0f16]" />
        )}
      </div>

      {/* Top Panel */}
      <TopBar
        profileHandle={profile.handle.toLowerCase()}
        activeAppTitle={activeAppTitle}
        activeWorkspace={activeWorkspace}
        workspaceCounts={workspaceCounts}
        theme={theme}
        onSwitchWorkspace={setActiveWorkspace}
        onOpenPalette={() => setIsPaletteOpen(true)}
        onLock={() => setIsLocked(true)}
        onToggleTheme={toggleTheme}
        onOpenApp={openApp}
        onTileWindows={tileOpenWindows}
      />

      {/* Left Edge Desktop Shortcuts */}
      {showDesktopIcons && (
        <DesktopIcons
          selectedId={selectedIcon}
          isDarkWallpaper={isDarkWallpaper}
          onSelect={setSelectedIcon}
          onOpen={openApp}
        />
      )}

      {/* Empty Workspace / Desktop Fallback */}
      {!anyVisibleWindow && (
        <main className="no-print relative z-0 flex h-full flex-col items-center justify-center px-6 text-center">
          <div className="max-w-md rounded-2xl border border-slate-200/80 bg-white/82 p-7 shadow-sm backdrop-blur-xl dark:border-slate-800/80 dark:bg-[#12161f]/82">
            <div className="font-mono text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Workspace {activeWorkspace}
            </div>
            <h1 className="mt-1 text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
              {profile.name}
            </h1>
            <p className="mt-1 text-[13.5px] text-slate-600 dark:text-slate-300">
              {profile.role}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setIsPaletteOpen(true)}
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2 text-[12.5px] font-medium text-white transition-colors hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
              >
                <Search className="h-3.5 w-3.5" />
                Launcher
              </button>
              <button
                type="button"
                onClick={() => openApp('projects')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[12.5px] font-medium text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-transparent dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <FolderKanban className="h-3.5 w-3.5" />
                Projects
              </button>
              <button
                type="button"
                onClick={() => openApp('terminal')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[12.5px] font-medium text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-transparent dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Terminal className="h-3.5 w-3.5" />
                Terminal
              </button>
            </div>
          </div>
        </main>
      )}

      {/* Desktop Windows Layer (filtered by active workspace on desktop) */}
      {APP_LIST.map((app) => {
        const win = windows[app.id];
        if (!isMobile && win.workspace !== activeWorkspace) {
          return null;
        }
        return (
          <DesktopWindow
            key={app.id}
            win={win}
            isFocused={activeAppId === app.id}
            isMobile={isMobile}
            onFocus={focusWindow}
            onClose={closeWindow}
            onMinimize={minimizeWindow}
            onToggleMaximize={toggleMaximize}
            onMove={moveWindow}
            onResize={resizeWindow}
          >
            {renderAppContent(app.id)}
          </DesktopWindow>
        );
      })}

      {/* Bottom Dock */}
      <Dock
        windows={windows}
        activeAppId={activeAppId}
        onSelectApp={handleDockSelect}
      />

      {/* Right-Click Desktop Context Menu */}
      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          theme={theme}
          onClose={() => setContextMenu(null)}
          onOpenApp={openApp}
          onOpenPalette={() => setIsPaletteOpen(true)}
          onToggleTheme={toggleTheme}
          onTileWindows={tileOpenWindows}
          onLock={() => setIsLocked(true)}
          onResetLayout={resetLayout}
        />
      )}

      {/* Ctrl+K Command Launcher */}
      <CommandPalette
        isOpen={isPaletteOpen}
        theme={theme}
        repos={repos}
        onClose={() => setIsPaletteOpen(false)}
        onOpenApp={openApp}
        onOpenRepo={openRepoByName}
        onOpenNote={openNoteBySlug}
        onSwitchWorkspace={setActiveWorkspace}
        onToggleTheme={toggleTheme}
        onTileWindows={tileOpenWindows}
        onResetLayout={resetLayout}
        onLock={() => setIsLocked(true)}
        onSyncGitHub={() => void syncGitHub(true)}
      />

      {/* Optional Minimalist Lock Screen */}
      {isLocked && (
        <LockScreen
          profile={profile}
          wallpaperSrc={activeWallpaperSrc}
          onUnlock={() => setIsLocked(false)}
        />
      )}
    </div>
  );
}
