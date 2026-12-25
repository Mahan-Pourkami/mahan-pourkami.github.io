import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowUpRight, FileText, GitFork, RefreshCw, Star } from 'lucide-react';
import { fetchRepoReadme, ReadmeFetchResult } from '../../services/github';
import { GitHubSyncState, RepoItem } from '../../types/desktop';
import { ReadmeViewer } from '../ReadmeViewer';

type SortOption = 'updated' | 'stars' | 'name';

interface ProjectsAppProps {
  repos: RepoItem[];
  syncState: GitHubSyncState;
  selectedId: number | null;
  onSelectId: (id: number | null) => void;
  onRefresh: () => void;
}

function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export const ProjectsApp: React.FC<ProjectsAppProps> = ({
  repos,
  syncState,
  selectedId,
  onSelectId,
  onRefresh,
}) => {
  const [languageFilter, setLanguageFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<SortOption>('updated');
  const [readmeState, setReadmeState] = useState<{
    repoId: number | null;
    loading: boolean;
    result: ReadmeFetchResult | null;
  }>({ repoId: null, loading: false, result: null });

  const languages = useMemo(() => {
    const unique = Array.from(new Set(repos.map((r) => r.language).filter(Boolean)));
    unique.sort((a, b) => a.localeCompare(b));
    return ['All', ...unique];
  }, [repos]);

  const effectiveFilter = languages.includes(languageFilter) ? languageFilter : 'All';

  const visibleRepos = useMemo(() => {
    const filtered =
      effectiveFilter === 'All'
        ? repos
        : repos.filter((r) => r.language === effectiveFilter);
    const list = [...filtered];
    if (sortBy === 'stars') {
      list.sort((a, b) => b.stars - a.stars || a.name.localeCompare(b.name));
    } else if (sortBy === 'name') {
      list.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      list.sort((a, b) => new Date(b.pushedAt).getTime() - new Date(a.pushedAt).getTime());
    }
    return list;
  }, [effectiveFilter, repos, sortBy]);

  const selectedRepo = selectedId !== null ? repos.find((r) => r.id === selectedId) : undefined;

  const loadReadme = useCallback(async (repo: RepoItem, forceRefresh = false) => {
    setReadmeState({ repoId: repo.id, loading: true, result: null });
    const result = await fetchRepoReadme(repo.name, repo.defaultBranch, forceRefresh);
    setReadmeState((prev) =>
      prev.repoId === repo.id ? { repoId: repo.id, loading: false, result } : prev
    );
  }, []);

  useEffect(() => {
    if (!selectedRepo) {
      setReadmeState({ repoId: null, loading: false, result: null });
      return;
    }
    void loadReadme(selectedRepo, false);
  }, [loadReadme, selectedRepo]);

  if (selectedRepo) {
    const currentReadme =
      readmeState.repoId === selectedRepo.id ? readmeState : { loading: true, result: null };

    return (
      <div className="p-6 sm:p-8">
        <button
          type="button"
          onClick={() => onSelectId(null)}
          className="mb-5 inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-600 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Repositories
        </button>

        {/* Repository Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200/80 pb-5 dark:border-slate-800/80">
          <div className="min-w-0">
            <h2 className="break-words font-mono text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
              {selectedRepo.name}
            </h2>
            <p className="mt-2 max-w-[68ch] text-[14px] leading-relaxed text-slate-600 dark:text-slate-300">
              {selectedRepo.description}
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-slate-500 tabular-nums dark:text-slate-400">
              <span>{selectedRepo.language}</span>
              <span aria-hidden="true">·</span>
              <span>Updated {formatShortDate(selectedRepo.pushedAt)}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{selectedRepo.defaultBranch}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Star className="h-3 w-3" />
                {selectedRepo.stars}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <GitFork className="h-3 w-3" />
                {selectedRepo.forks}
              </span>
            </div>
            {selectedRepo.topics.length > 0 && (
              <p className="mt-2 text-[12px] text-slate-500 dark:text-slate-400">
                {selectedRepo.topics.join(' · ')}
              </p>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <a
              href={selectedRepo.htmlUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-slate-900 px-3.5 py-2 text-[12px] font-medium text-white transition-colors hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
            >
              View on GitHub
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            {selectedRepo.homepage && (
              <a
                href={selectedRepo.homepage}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 px-3.5 py-2 text-[12px] font-medium text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800/70"
              >
                Website
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>

        {/* Inline README.md Section */}
        <section className="mt-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[12.5px] font-medium text-slate-700 dark:text-slate-300">
              <FileText className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
              <span className="font-mono">README.md</span>
              {currentReadme.result?.source === 'cache' && (
                <>
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                    ·
                  </span>
                  <span className="text-[11.5px] font-normal text-slate-500 dark:text-slate-400">
                    cached
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-3 text-[12px]">
              <button
                type="button"
                onClick={() => void loadReadme(selectedRepo, true)}
                disabled={currentReadme.loading}
                className="inline-flex items-center gap-1 font-medium text-slate-500 transition-colors hover:text-slate-900 disabled:opacity-50 dark:text-slate-400 dark:hover:text-white"
              >
                <RefreshCw
                  className={`h-3 w-3 ${currentReadme.loading ? 'animate-spin' : ''}`}
                />
                Refresh
              </button>
              <a
                href={`${selectedRepo.htmlUrl}#readme`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-medium text-slate-500 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              >
                Open on GitHub
                <ArrowUpRight className="h-3 w-3" />
              </a>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/85 bg-white p-5 sm:p-6 dark:border-slate-800/90 dark:bg-[#11151d]/80">
            {currentReadme.loading ? (
              <div className="space-y-3 py-2" aria-label="Loading README">
                <div className="h-5 w-2/5 rounded bg-slate-100 dark:bg-slate-800/80" />
                <div className="h-3.5 w-full rounded bg-slate-100 dark:bg-slate-800/70" />
                <div className="h-3.5 w-5/6 rounded bg-slate-100 dark:bg-slate-800/70" />
                <div className="h-3.5 w-3/4 rounded bg-slate-100 dark:bg-slate-800/70" />
              </div>
            ) : currentReadme.result?.status === 'ready' ? (
              <>
                {currentReadme.result.errorMessage && (
                  <p className="mb-4 text-[12px] text-slate-500 dark:text-slate-400">
                    {currentReadme.result.errorMessage}
                  </p>
                )}
                <ReadmeViewer
                  markdown={currentReadme.result.content}
                  repoName={selectedRepo.name}
                  defaultBranch={currentReadme.result.branch}
                />
              </>
            ) : currentReadme.result?.status === 'missing' ? (
              <p className="text-[13.5px] text-slate-500 dark:text-slate-400">
                No README.md file was found in this repository. Use the GitHub button above to
                browse the source files directly.
              </p>
            ) : (
              <div className="space-y-2 text-[13.5px] text-slate-500 dark:text-slate-400">
                <p>
                  {currentReadme.result?.errorMessage ||
                    'Could not load README.md right now.'}
                </p>
                <a
                  href={`${selectedRepo.htmlUrl}#readme`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-blue-600 hover:underline dark:text-blue-400"
                >
                  Open README directly on GitHub
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            )}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="p-6 sm:p-7">
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-5 sm:flex-row sm:items-start dark:border-slate-800/80">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
            Public Repositories
          </h2>
          <p className="mt-0.5 text-[12.5px] text-slate-500 tabular-nums dark:text-slate-400">
            {repos.length} non-fork {repos.length === 1 ? 'repository' : 'repositories'}
            <span aria-hidden="true"> · </span>
            {syncState.source === 'live'
              ? 'Synced from GitHub'
              : syncState.source === 'cache'
                ? 'Loaded from recent cache'
                : 'Showing offline snapshot'}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <select
            aria-label="Sort repositories"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[12px] font-medium text-slate-700 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-[#161a23] dark:text-slate-200"
          >
            <option value="updated">Recently Updated</option>
            <option value="stars">Most Stars</option>
            <option value="name">Name (A–Z)</option>
          </select>

          <button
            type="button"
            onClick={onRefresh}
            disabled={syncState.isSyncing}
            title="Refresh repositories from GitHub"
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[12px] font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-[#161a23] dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${syncState.isSyncing ? 'animate-spin' : ''}`} />
            {syncState.isSyncing ? 'Syncing' : 'Refresh'}
          </button>
        </div>
      </div>

      {syncState.errorMessage && (
        <p className="mt-3 text-[12px] text-slate-500 dark:text-slate-400">
          {syncState.errorMessage}
        </p>
      )}

      {/* Dynamic Language Filter Tabs */}
      {languages.length > 2 && (
        <div
          role="tablist"
          aria-label="Filter repositories by language"
          className="mt-4 flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-[#1a1f2a]"
        >
          {languages.map((lang) => {
            const active = effectiveFilter === lang;
            return (
              <button
                key={lang}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setLanguageFilter(lang)}
                className={`whitespace-nowrap rounded-md px-2.5 py-1 text-[12px] font-medium transition-colors ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-[#0f131b] dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {lang}
              </button>
            );
          })}
        </div>
      )}

      {/* Repository Grid */}
      {visibleRepos.length === 0 ? (
        <div className="py-12 text-center text-[13px] text-slate-500 dark:text-slate-400">
          No repositories match this filter.
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {visibleRepos.map((repo) => (
            <button
              key={repo.id}
              type="button"
              onClick={() => onSelectId(repo.id)}
              className="group flex flex-col rounded-xl border border-slate-200/85 bg-white p-4 text-left transition-all duration-150 hover:border-slate-300 hover:bg-slate-50/70 dark:border-slate-800/90 dark:bg-[#171b24]/70 dark:hover:border-slate-700 dark:hover:bg-[#1b202b]"
            >
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="truncate font-mono text-[13.5px] font-semibold text-slate-900 transition-colors group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
                  {repo.name}
                </h3>
                <span className="shrink-0 text-[11.5px] text-slate-400 tabular-nums dark:text-slate-500">
                  {formatShortDate(repo.pushedAt)}
                </span>
              </div>

              <p className="mt-2 line-clamp-2 flex-1 text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">
                {repo.description}
              </p>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 text-[12px] text-slate-500 tabular-nums dark:border-slate-800/70 dark:text-slate-400">
                <span className="truncate">{repo.language}</span>
                <span className="flex shrink-0 items-center gap-3">
                  <span className="inline-flex items-center gap-1">
                    <Star className="h-3 w-3" />
                    {repo.stars}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <GitFork className="h-3 w-3" />
                    {repo.forks}
                  </span>
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
