import React, { useState } from 'react';
import {
  ChevronRight,
  Cpu,
  FileText,
  Folder,
  FolderGit2,
  Grid,
  Home,
  List,
  NotebookPen,
} from 'lucide-react';
import { NOTES_ENTRIES, ROBOTICS_LOGS } from '../../data/content';
import { AppId, RepoItem } from '../../types/desktop';

type FolderPath = '~' | '~/projects' | '~/notes' | '~/robotics';

interface FileManagerAppProps {
  repos: RepoItem[];
  onOpenApp: (id: AppId) => void;
  onOpenRepo: (repoName: string) => void;
  onOpenNote: (slug: string) => void;
  onOpenRobotics: (entryId: string) => void;
}

interface EntryItem {
  id: string;
  label: string;
  meta: string;
  kind: 'folder' | 'file' | 'repo' | 'note' | 'log';
  onOpen: () => void;
}

export const FileManagerApp: React.FC<FileManagerAppProps> = ({
  repos,
  onOpenApp,
  onOpenRepo,
  onOpenNote,
  onOpenRobotics,
}) => {
  const [path, setPath] = useState<FolderPath>('~');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');

  const getEntries = (): EntryItem[] => {
    if (path === '~/projects') {
      return repos.map((repo) => ({
        id: `repo-${repo.id}`,
        label: repo.name,
        meta: `${repo.language} · GitHub repo`,
        kind: 'repo',
        onOpen: () => onOpenRepo(repo.name),
      }));
    }

    if (path === '~/notes') {
      return NOTES_ENTRIES.map((note) => ({
        id: `note-${note.slug}`,
        label: `${note.slug}.md`,
        meta: `${note.topic} · ${note.date}`,
        kind: 'note',
        onOpen: () => onOpenNote(note.slug),
      }));
    }

    if (path === '~/robotics') {
      return ROBOTICS_LOGS.map((entry) => ({
        id: `log-${entry.id}`,
        label: `${entry.id}.md`,
        meta: `${entry.category} · ${entry.date}`,
        kind: 'log',
        onOpen: () => onOpenRobotics(entry.id),
      }));
    }

    return [
      {
        id: 'dir-projects',
        label: 'projects',
        meta: `${repos.length} repositories`,
        kind: 'folder',
        onOpen: () => setPath('~/projects'),
      },
      {
        id: 'dir-notes',
        label: 'notes',
        meta: `${NOTES_ENTRIES.length} markdown files`,
        kind: 'folder',
        onOpen: () => setPath('~/notes'),
      },
      {
        id: 'dir-robotics',
        label: 'robotics',
        meta: `${ROBOTICS_LOGS.length} build logs`,
        kind: 'folder',
        onOpen: () => setPath('~/robotics'),
      },
      {
        id: 'file-about',
        label: 'about.md',
        meta: 'Profile & activity',
        kind: 'file',
        onOpen: () => onOpenApp('about'),
      },
      {
        id: 'file-skills',
        label: 'skills.txt',
        meta: 'Stack & environment',
        kind: 'file',
        onOpen: () => onOpenApp('skills'),
      },
      {
        id: 'file-resume',
        label: 'resume.pdf',
        meta: 'Printable document',
        kind: 'file',
        onOpen: () => onOpenApp('resume'),
      },
      {
        id: 'file-contact',
        label: 'contact.txt',
        meta: 'Email & social links',
        kind: 'file',
        onOpen: () => onOpenApp('contact'),
      },
    ];
  };

  const renderIcon = (kind: EntryItem['kind']) => {
    switch (kind) {
      case 'folder':
        return <Folder className="h-4 w-4 text-blue-600 dark:text-blue-400" />;
      case 'repo':
        return <FolderGit2 className="h-4 w-4 text-slate-600 dark:text-slate-300" />;
      case 'note':
        return <NotebookPen className="h-4 w-4 text-slate-600 dark:text-slate-300" />;
      case 'log':
        return <Cpu className="h-4 w-4 text-slate-600 dark:text-slate-300" />;
      default:
        return <FileText className="h-4 w-4 text-slate-500 dark:text-slate-400" />;
    }
  };

  const entries = getEntries();
  const sidebarItems: { label: string; target: FolderPath; icon: React.ComponentType<{ className?: string }> }[] = [
    { label: 'Home', target: '~', icon: Home },
    { label: 'Projects', target: '~/projects', icon: FolderGit2 },
    { label: 'Notes', target: '~/notes', icon: NotebookPen },
    { label: 'Robotics', target: '~/robotics', icon: Cpu },
  ];

  const subFolder = path === '~' ? null : path.replace('~/', '');

  return (
    <div className="flex min-h-full flex-col sm:flex-row">
      {/* Sidebar Places */}
      <aside className="shrink-0 border-b border-slate-200/80 bg-slate-50/70 p-3 sm:w-44 sm:border-b-0 sm:border-r dark:border-slate-800/80 dark:bg-[#0f131b]">
        <div className="mb-2 hidden px-2 text-[11px] font-medium text-slate-400 sm:block dark:text-slate-500">
          Places
        </div>
        <div className="flex flex-wrap gap-1 sm:flex-col">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const active = path === item.target;
            return (
              <button
                key={item.target}
                type="button"
                onClick={() => setPath(item.target)}
                className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium transition-colors ${
                  active
                    ? 'bg-slate-200/80 text-slate-900 dark:bg-slate-800 dark:text-white'
                    : 'text-slate-600 hover:bg-slate-200/50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>
      </aside>

      {/* Main Directory Pane */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Path Breadcrumb Toolbar */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-200/80 px-4 py-2.5 dark:border-slate-800/80">
          <div className="flex min-w-0 items-center gap-1 font-mono text-[12px] text-slate-600 dark:text-slate-300">
            <button
              type="button"
              onClick={() => setPath('~')}
              className="rounded px-1.5 py-0.5 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              ~
            </button>
            {subFolder && (
              <>
                <ChevronRight className="h-3 w-3 shrink-0 text-slate-400" />
                <span className="truncate font-semibold text-slate-900 dark:text-white">
                  {subFolder}
                </span>
              </>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={`flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
                viewMode === 'list'
                  ? 'bg-slate-200/80 text-slate-900 dark:bg-slate-800 dark:text-white'
                  : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800/60'
              }`}
            >
              <List className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
                viewMode === 'grid'
                  ? 'bg-slate-200/80 text-slate-900 dark:bg-slate-800 dark:text-white'
                  : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800/60'
              }`}
            >
              <Grid className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Entries */}
        <div className="flex-1 p-4">
          {viewMode === 'list' ? (
            <div className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
              {entries.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={entry.onOpen}
                  className="flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2.5 text-left transition-colors hover:bg-slate-100/80 dark:hover:bg-slate-800/60"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    {renderIcon(entry.kind)}
                    <span className="truncate font-mono text-[13px] font-medium text-slate-900 dark:text-slate-100">
                      {entry.label}
                    </span>
                  </div>
                  <span className="shrink-0 text-[12px] text-slate-500 tabular-nums dark:text-slate-400">
                    {entry.meta}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {entries.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={entry.onOpen}
                  className="flex flex-col items-start gap-2 rounded-xl border border-slate-200/80 bg-white p-3.5 text-left transition-colors hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800/80 dark:bg-[#161a23] dark:hover:border-slate-700"
                >
                  {renderIcon(entry.kind)}
                  <span className="w-full truncate font-mono text-[12.5px] font-medium text-slate-900 dark:text-slate-100">
                    {entry.label}
                  </span>
                  <span className="w-full truncate text-[11.5px] text-slate-500 dark:text-slate-400">
                    {entry.meta}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
