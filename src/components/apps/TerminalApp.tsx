import React, { useEffect, useRef, useState } from 'react';
import { NOTES_ENTRIES } from '../../data/content';
import { SKILL_GROUPS } from '../../data/profile';
import { fetchRepoReadme } from '../../services/github';
import {
  AppId,
  GitHubSyncState,
  ProfileData,
  RepoItem,
  ThemeMode,
  WorkspaceId,
} from '../../types/desktop';

interface TerminalAppProps {
  profile: ProfileData;
  repos: RepoItem[];
  syncState: GitHubSyncState;
  theme: ThemeMode;
  onSetTheme: (theme: ThemeMode) => void;
  onOpenApp: (id: AppId) => void;
  onSwitchWorkspace: (ws: WorkspaceId) => void;
  onLock: () => void;
  onSyncGitHub: () => Promise<{ count: number; source: string; errorMessage: string | null }>;
}

interface LogEntry {
  id: number;
  command?: string;
  lines: string[];
  isError?: boolean;
}

const VALID_COMMANDS = [
  'help',
  'about',
  'whoami',
  'ls',
  'cat',
  'projects',
  'skills',
  'contact',
  'github',
  'neofetch',
  'sync',
  'ws',
  'lock',
  'theme',
  'open',
  'date',
  'uname',
  'echo',
  'clear',
];

const FILES: Record<string, (profile: ProfileData) => string[]> = {
  'README.md': (p) => [
    `# ${p.name} (@${p.handle})`,
    p.role,
    '',
    p.bio,
    '',
    'Try: projects, skills, sync, open projects, theme dark, or help.',
  ],
  'about.md': (p) => [p.name, p.role, p.location, '', ...p.extendedBio],
  'contact.txt': (p) => [
    `Email:    ${p.email}`,
    `GitHub:   ${p.githubUrl}`,
    `LinkedIn: ${p.linkedinUrl}`,
    `Website:  ${p.websiteUrl}`,
  ],
};

function buildNeofetch(
  profile: ProfileData,
  repoCount: number,
  source: string,
  theme: ThemeMode
): string[] {
  return [
    `${profile.handle}@github.io`,
    '-----------------------------',
    `Role:     ${profile.role}`,
    `Repos:    ${repoCount} public non-fork (${source})`,
    `Focus:    ${profile.focusAreas.join(', ')}`,
    `Theme:    ${theme === 'dark' ? 'Obsidian Dark' : 'Paper Light'}`,
    `GitHub:   github.com/${profile.handle}`,
    `Email:    ${profile.email}`,
  ];
}

export const TerminalApp: React.FC<TerminalAppProps> = ({
  profile,
  repos,
  syncState,
  theme,
  onSetTheme,
  onOpenApp,
  onSwitchWorkspace,
  onLock,
  onSyncGitHub,
}) => {
  const [entries, setEntries] = useState<LogEntry[]>(() => [
    {
      id: 1,
      command: 'neofetch',
      lines: buildNeofetch(profile, repos.length, syncState.source, theme),
    },
    {
      id: 2,
      lines: ['Type "help" to list commands or click a shortcut below.'],
    },
  ]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>(['neofetch']);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const counterRef = useRef(3);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [entries]);

  const runCommand = (raw: string) => {
    const trimmed = raw.trim();
    const id = counterRef.current++;

    if (!trimmed) {
      setEntries((prev) => [...prev, { id, command: '', lines: [] }]);
      return;
    }

    setHistory((prev) => [trimmed, ...prev.slice(0, 40)]);
    setHistoryIdx(-1);

    const parts = trimmed.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const arg = parts.slice(1).join(' ');

    if (cmd === 'clear') {
      setEntries([]);
      return;
    }

    if (cmd === 'sync') {
      setEntries((prev) => [
        ...prev,
        { id, command: trimmed, lines: [`Syncing github.com/${profile.handle}...`] },
      ]);
      onSyncGitHub().then((result) => {
        const resultId = counterRef.current++;
        setEntries((prev) => [
          ...prev,
          {
            id: resultId,
            lines: result.errorMessage
              ? [result.errorMessage, `Loaded ${result.count} repositories (${result.source}).`]
              : [`Synced ${result.count} public non-fork repositories (${result.source}).`],
            isError: Boolean(result.errorMessage),
          },
        ]);
      });
      return;
    }

    let lines: string[] = [];
    let isError = false;

    switch (cmd) {
      case 'help':
        lines = [
          'Available commands:',
          '  about          Show profile summary',
          '  projects       List all public non-fork repositories',
          '  skills         Show programming languages and focus areas',
          '  contact        Show email and links',
          '  sync           Refresh profile & repos from GitHub API',
          '  ls [dir]       List files in ~/, projects/, or notes/',
          '  cat <file>     Read README.md, notes/<slug>.md, or <repo>/README.md',
          '  open <app>     Open about, projects, files, robotics, notes, skills, resume, contact, settings',
          '  ws <1|2|3>     Switch virtual workspace',
          '  lock           Lock desktop screen',
          '  theme <mode>   Switch theme: light | dark | toggle',
          '  neofetch       Show GitHub & desktop summary',
          '  whoami         Print current handle',
          '  date           Print local date and time',
          '  uname          Print system info',
          '  clear          Clear terminal output',
        ];
        break;

      case 'whoami':
        lines = [`${profile.handle} (${profile.name})`];
        break;

      case 'about':
        lines = [profile.name, profile.role, '', profile.bio];
        break;

      case 'ls': {
        const cleaned = arg.replace(/\/+$/, '').toLowerCase();
        if (cleaned === 'projects') {
          lines = repos.map((r) => `${r.name}/`);
          lines.push('', 'Tip: run "cat <repo>/README.md" to view a repository README.');
        } else if (cleaned === 'notes') {
          lines = NOTES_ENTRIES.map((n) => `${n.slug}.md  —  ${n.title}`);
        } else {
          lines = ['README.md   about.md   contact.txt   projects/   notes/   robotics/'];
        }
        break;
      }

      case 'ws': {
        const num = Number(arg);
        if (num === 1 || num === 2 || num === 3) {
          onSwitchWorkspace(num);
          lines = [`Switched to workspace ${num}.`];
        } else {
          lines = ['usage: ws <1 | 2 | 3>'];
          isError = true;
        }
        break;
      }

      case 'lock':
        onLock();
        lines = ['Screen locked.'];
        break;

      case 'cat': {
        if (!arg) {
          lines = ['usage: cat <README.md | notes/<slug>.md | <repo>/README.md>'];
          isError = true;
        } else if (FILES[arg]) {
          lines = FILES[arg](profile);
        } else if (/^notes\//i.test(arg.trim())) {
          const slug = arg
            .trim()
            .replace(/^notes\//i, '')
            .replace(/\.md$/i, '')
            .toLowerCase();
          const note = NOTES_ENTRIES.find((n) => n.slug.toLowerCase() === slug);
          if (note) {
            lines = [note.markdown.trim()];
          } else {
            lines = [`cat: ${arg}: Note not found`];
            isError = true;
          }
        } else {
          // Match "<repo>/README.md", "projects/<repo>/README.md", "<repo>/readme", or "<repo>"
          const normalized = arg
            .trim()
            .replace(/^projects\//i, '')
            .replace(/\/readme(\.md)?$/i, '')
            .replace(/\/+$/, '');
          const matchedRepo = repos.find(
            (r) => r.name.toLowerCase() === normalized.toLowerCase()
          );

          if (matchedRepo) {
            setEntries((prev) => [
              ...prev,
              {
                id,
                command: trimmed,
                lines: [`Fetching ${matchedRepo.name}/README.md...`],
              },
            ]);
            fetchRepoReadme(matchedRepo.name, matchedRepo.defaultBranch, false).then((res) => {
              const resultId = counterRef.current++;
              if (res.status === 'ready') {
                setEntries((prev) => [
                  ...prev,
                  {
                    id: resultId,
                    lines: [res.content.trim()],
                  },
                ]);
              } else if (res.status === 'missing') {
                setEntries((prev) => [
                  ...prev,
                  {
                    id: resultId,
                    lines: [`cat: ${matchedRepo.name}/README.md: No README found`],
                    isError: true,
                  },
                ]);
              } else {
                setEntries((prev) => [
                  ...prev,
                  {
                    id: resultId,
                    lines: [res.errorMessage || 'Unable to load README from GitHub.'],
                    isError: true,
                  },
                ]);
              }
            });
            return;
          }

          lines = [`cat: ${arg}: No such file or repository`];
          isError = true;
        }
        break;
      }

      case 'projects':
        lines = repos.map((r) => {
          const year = new Date(r.pushedAt).getFullYear();
          const yearLabel = Number.isNaN(year) ? '----' : String(year);
          return `${r.name.padEnd(28)} ${r.language.padEnd(11)} ${yearLabel}  ${r.description}`;
        });
        lines.push('', 'Tip: run "open projects" to filter, sort, or inspect details.');
        break;

      case 'skills':
        lines = SKILL_GROUPS.flatMap((g) => [
          `${g.category}:`,
          `  ${g.items.map((item) => item.name).join(', ')}`,
        ]);
        break;

      case 'contact':
        lines = FILES['contact.txt'](profile);
        break;

      case 'github':
        lines = [
          `GitHub profile: ${profile.githubUrl}`,
          'Tip: open About or Contact for clickable profile links.',
        ];
        break;

      case 'neofetch':
        lines = buildNeofetch(profile, repos.length, syncState.source, theme);
        break;

      case 'theme': {
        const mode = arg.toLowerCase();
        if (mode === 'dark' || mode === 'light') {
          onSetTheme(mode);
          lines = [`Theme switched to ${mode} mode.`];
        } else if (mode === 'toggle' || !mode) {
          const next: ThemeMode = theme === 'dark' ? 'light' : 'dark';
          onSetTheme(next);
          lines = [`Theme switched to ${next} mode.`];
        } else {
          lines = ['usage: theme <light | dark | toggle>'];
          isError = true;
        }
        break;
      }

      case 'open': {
        const target = arg.toLowerCase() as AppId;
        const allowed: AppId[] = [
          'about',
          'projects',
          'files',
          'robotics',
          'notes',
          'terminal',
          'skills',
          'resume',
          'contact',
          'settings',
        ];
        if (allowed.includes(target)) {
          onOpenApp(target);
          lines = [`Opened ${target}.`];
        } else {
          lines = [`open: unknown app "${arg}". Try: ${allowed.join(', ')}`];
          isError = true;
        }
        break;
      }

      case 'date':
        lines = [new Date().toString()];
        break;

      case 'uname':
        lines = ['Linux mahan-pourkami.github.io x86_64 GNU/Linux'];
        break;

      case 'echo':
        lines = [arg];
        break;

      default:
        lines = [`bash: ${cmd}: command not found. Type "help" for available commands.`];
        isError = true;
    }

    setEntries((prev) => [...prev, { id, command: trimmed, lines, isError }]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runCommand(input);
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const next = Math.min(history.length - 1, historyIdx + 1);
      if (next >= 0 && history[next] !== undefined) {
        setHistoryIdx(next);
        setInput(history[next]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const next = historyIdx - 1;
      if (next >= 0) {
        setHistoryIdx(next);
        setInput(history[next]);
      } else {
        setHistoryIdx(-1);
        setInput('');
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const current = input.trim().toLowerCase();
      if (!current) return;
      const match = VALID_COMMANDS.find((c) => c.startsWith(current));
      if (match) setInput(match);
    }
  };

  const promptLabel = `${profile.handle.toLowerCase()}@web:~$`;

  return (
    <div
      onClick={() => inputRef.current?.focus()}
      className="flex min-h-full cursor-text flex-col justify-between bg-[#fbfcfd] p-4 font-mono text-[12.5px] leading-relaxed text-slate-800 dark:bg-[#0d1016] dark:text-slate-200"
    >
      <div className="space-y-3">
        {entries.map((entry) => (
          <div key={entry.id}>
            {entry.command !== undefined && (
              <div className="flex flex-wrap items-baseline gap-x-2">
                <span className="font-semibold text-blue-600 dark:text-blue-400">
                  {promptLabel}
                </span>
                <span className="text-slate-900 dark:text-white">{entry.command}</span>
              </div>
            )}
            {entry.lines.length > 0 && (
              <div
                className={`mt-1 whitespace-pre-wrap break-words ${
                  entry.isError
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {entry.lines.join('\n')}
              </div>
            )}
          </div>
        ))}

        {/* Active Prompt */}
        <form onSubmit={handleSubmit} className="flex items-center gap-2 pt-1">
          <span className="shrink-0 font-semibold text-blue-600 dark:text-blue-400">
            {promptLabel}
          </span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            spellCheck={false}
            autoCapitalize="none"
            autoComplete="off"
            aria-label="Terminal command input"
            placeholder="type help..."
            className="min-w-0 flex-1 bg-transparent text-slate-900 outline-none placeholder:text-slate-400 dark:text-white dark:placeholder:text-slate-600"
          />
        </form>
        <div ref={bottomRef} />
      </div>

      {/* Quick-command bar */}
      <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-slate-200/70 pt-3 text-[11px] text-slate-500 dark:border-slate-800/80 dark:text-slate-400">
        {['help', 'projects', 'skills', 'sync', 'theme toggle', 'clear'].map((cmd) => (
          <button
            key={cmd}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              runCommand(cmd);
              inputRef.current?.focus();
            }}
            className="whitespace-nowrap transition-colors hover:text-slate-900 dark:hover:text-white"
          >
            {cmd}
          </button>
        ))}
      </div>
    </div>
  );
};
