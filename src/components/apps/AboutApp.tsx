import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, FolderKanban, Mail, RefreshCw, Terminal } from 'lucide-react';
import { AppId, GitHubActivityState, ProfileData } from '../../types/desktop';

interface AboutAppProps {
  profile: ProfileData;
  repoCount: number;
  activity: GitHubActivityState;
  onRefreshActivity: () => void;
  onOpenApp: (id: AppId) => void;
}

function buildHeatmapDays(weeks = 12): { date: string; label: string }[][] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const totalDays = weeks * 7;
  const start = new Date(today);
  start.setDate(today.getDate() - (totalDays - 1));

  // Align start back to Sunday for clean 7-row grid
  const offset = start.getDay();
  start.setDate(start.getDate() - offset);

  const columns: { date: string; label: string }[][] = [];
  const cursor = new Date(start);

  while (cursor <= today) {
    const col: { date: string; label: string }[] = [];
    for (let r = 0; r < 7; r += 1) {
      const iso = cursor.toISOString().slice(0, 10);
      const label = cursor.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
      col.push({ date: iso, label });
      cursor.setDate(cursor.getDate() + 1);
    }
    columns.push(col);
  }
  return columns;
}

function formatRelative(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const diffMs = Date.now() - date.getTime();
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  if (hours < 1) return 'just now';
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export const AboutApp: React.FC<AboutAppProps> = ({
  profile,
  repoCount,
  activity,
  onRefreshActivity,
  onOpenApp,
}) => {
  const [tab, setTab] = useState<'profile' | 'activity'>('profile');
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [profile.avatarUrl]);

  const initials = profile.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  const heatmapWeeks = useMemo(() => buildHeatmapDays(14), []);
  const totalRecent = useMemo(
    () => Object.values(activity.dailyCounts).reduce((sum, n) => sum + n, 0),
    [activity.dailyCounts]
  );

  const cellClass = (count: number): string => {
    if (count <= 0) return 'bg-slate-200/75 dark:bg-slate-800/80';
    if (count === 1) return 'bg-blue-200 dark:bg-blue-900/90';
    if (count <= 3) return 'bg-blue-400 dark:bg-blue-700';
    return 'bg-blue-600 dark:bg-blue-400';
  };

  return (
    <div className="p-6 sm:p-8">
      {/* Top Tabs */}
      <div className="mb-6 flex items-center justify-between gap-3 border-b border-slate-200/80 pb-4 dark:border-slate-800/80">
        <div
          role="tablist"
          aria-label="About sections"
          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-[#1a1f2a]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'profile'}
            onClick={() => setTab('profile')}
            className={`whitespace-nowrap rounded-md px-3 py-1 text-[12px] font-medium transition-colors ${
              tab === 'profile'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-[#0f131b] dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            Profile
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'activity'}
            onClick={() => setTab('activity')}
            className={`whitespace-nowrap rounded-md px-3 py-1 text-[12px] font-medium transition-colors ${
              tab === 'activity'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-[#0f131b] dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            Activity
          </button>
        </div>

        {tab === 'activity' && (
          <button
            type="button"
            onClick={onRefreshActivity}
            disabled={activity.isLoading}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 px-2.5 py-1 text-[12px] font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RefreshCw className={`h-3 w-3 ${activity.isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        )}
      </div>

      {tab === 'profile' ? (
        <>
          {/* Identity Header */}
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800">
              {!profile.useMonogram && profile.avatarUrl && !imgError ? (
                <img
                  src={profile.avatarUrl}
                  alt={`${profile.name} GitHub avatar`}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-slate-900 text-xl font-semibold text-white dark:bg-slate-100 dark:text-slate-900">
                  {initials || 'MP'}
                </div>
              )}
            </div>

            <div className="min-w-0">
              <h1 className="text-balance text-2xl font-semibold tracking-tight text-slate-900 sm:text-[26px] dark:text-white">
                {profile.name}
              </h1>
              <p className="mt-1 text-[13.5px] font-medium text-slate-600 dark:text-slate-300">
                {profile.role}
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-slate-500 tabular-nums dark:text-slate-400">
                <span className="font-mono">@{profile.handle}</span>
                <span aria-hidden="true">·</span>
                <span>{repoCount} repositories</span>
                {profile.stats.followers > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{profile.stats.followers} followers</span>
                  </>
                )}
                {profile.stats.following > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{profile.stats.following} following</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Primary Bio */}
          <p className="mt-6 text-[15px] leading-relaxed text-slate-800 dark:text-slate-200">
            {profile.bio}
          </p>

          {/* Primary Actions */}
          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onOpenApp('projects')}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-slate-900 px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
            >
              <FolderKanban className="h-3.5 w-3.5" />
              Browse Projects
            </button>

            <button
              type="button"
              onClick={() => onOpenApp('terminal')}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-4 py-2 text-[13px] font-medium text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-transparent dark:text-slate-200 dark:hover:bg-slate-800/70"
            >
              <Terminal className="h-3.5 w-3.5" />
              Open Terminal
            </button>

            <button
              type="button"
              onClick={() => onOpenApp('contact')}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-[13px] font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-white"
            >
              <Mail className="h-3.5 w-3.5" />
              Contact
            </button>
          </div>

          {/* Extended Bio */}
          <div className="mt-7 space-y-3 border-t border-slate-200/80 pt-6 text-[14px] leading-relaxed text-slate-600 dark:border-slate-800/80 dark:text-slate-300">
            {profile.extendedBio.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          {/* Focus Areas */}
          <div className="mt-6 border-t border-slate-200/80 pt-5 dark:border-slate-800/80">
            <h2 className="text-[12px] font-medium text-slate-500 dark:text-slate-400">
              Areas of Focus
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] font-medium text-slate-800 dark:text-slate-200">
              {profile.focusAreas.map((area, idx) => (
                <React.Fragment key={area}>
                  <span>{area}</span>
                  {idx < profile.focusAreas.length - 1 && (
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                      ·
                    </span>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Quiet Links Footer */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-5 text-[13px] dark:border-slate-800/80">
            <div className="flex flex-wrap items-center gap-4">
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-medium text-slate-800 transition-colors hover:text-blue-600 dark:text-slate-200 dark:hover:text-blue-400"
              >
                GitHub
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-medium text-slate-800 transition-colors hover:text-blue-600 dark:text-slate-200 dark:hover:text-blue-400"
              >
                LinkedIn
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <a
                href={`mailto:${profile.email}`}
                className="inline-flex items-center gap-1 font-medium text-slate-800 transition-colors hover:text-blue-600 dark:text-slate-200 dark:hover:text-blue-400"
              >
                Email
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>

            <button
              type="button"
              onClick={() => onOpenApp('resume')}
              className="text-[12px] font-medium text-slate-500 underline-offset-4 transition-colors hover:text-slate-900 hover:underline dark:text-slate-400 dark:hover:text-white"
            >
              View Resume
            </button>
          </div>
        </>
      ) : (
        <div className="space-y-6">
          {/* Contribution Heatmap */}
          <section>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-[15px] font-semibold text-slate-900 dark:text-white">
                Recent Public Activity
              </h2>
              <span className="text-[12px] text-slate-500 tabular-nums dark:text-slate-400">
                {totalRecent} public {totalRecent === 1 ? 'event' : 'events'} in GitHub history
              </span>
            </div>

            <div className="desktop-scroll mt-3 overflow-x-auto rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800/80 dark:bg-[#0f131b]">
              <div className="inline-flex gap-1.5">
                {heatmapWeeks.map((week, wIdx) => (
                  <div key={wIdx} className="flex flex-col gap-1.5">
                    {week.map((day) => {
                      const count = activity.dailyCounts[day.date] ?? 0;
                      return (
                        <div
                          key={day.date}
                          title={`${day.label}: ${count} ${count === 1 ? 'event' : 'events'}`}
                          className={`h-3 w-3 rounded-[3px] transition-colors ${cellClass(count)}`}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span>Past 14 weeks (GitHub public events)</span>
                <div className="flex items-center gap-1.5">
                  <span>Less</span>
                  <span className="h-2.5 w-2.5 rounded-[2px] bg-slate-200/75 dark:bg-slate-800/80" />
                  <span className="h-2.5 w-2.5 rounded-[2px] bg-blue-200 dark:bg-blue-900/90" />
                  <span className="h-2.5 w-2.5 rounded-[2px] bg-blue-400 dark:bg-blue-700" />
                  <span className="h-2.5 w-2.5 rounded-[2px] bg-blue-600 dark:bg-blue-400" />
                  <span>More</span>
                </div>
              </div>
            </div>

            {activity.errorMessage && (
              <p className="mt-2 text-[12px] text-slate-500 dark:text-slate-400">
                {activity.errorMessage}
              </p>
            )}
          </section>

          {/* Event Feed */}
          <section className="border-t border-slate-200/80 pt-5 dark:border-slate-800/80">
            <h3 className="text-[12px] font-medium text-slate-500 dark:text-slate-400">
              Latest Events
            </h3>

            {activity.events.length === 0 ? (
              <p className="mt-3 text-[13px] text-slate-500 dark:text-slate-400">
                No recent public events returned right now. Visit{' '}
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-blue-600 hover:underline dark:text-blue-400"
                >
                  github.com/{profile.handle}
                </a>{' '}
                to view full history.
              </p>
            ) : (
              <div className="mt-2 divide-y divide-slate-200/70 dark:divide-slate-800/80">
                {activity.events.slice(0, 10).map((ev) => (
                  <a
                    key={ev.id}
                    href={ev.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex flex-col justify-between gap-1 py-2.5 transition-colors hover:opacity-80 sm:flex-row sm:items-baseline"
                  >
                    <div className="min-w-0">
                      <span className="font-mono text-[12.5px] font-medium text-slate-900 dark:text-slate-100">
                        {ev.repoName.split('/')[1] || ev.repoName}
                      </span>
                      <span aria-hidden="true" className="mx-1.5 text-slate-300 dark:text-slate-700">
                        ·
                      </span>
                      <span className="text-[13px] text-slate-600 dark:text-slate-300">
                        {ev.summary}
                      </span>
                    </div>
                    <span className="shrink-0 text-[11.5px] text-slate-400 tabular-nums dark:text-slate-500">
                      {formatRelative(ev.createdAt)}
                    </span>
                  </a>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};
