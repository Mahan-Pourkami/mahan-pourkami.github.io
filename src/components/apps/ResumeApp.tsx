import React, { useState } from 'react';
import { Check, Copy, Printer } from 'lucide-react';
import { EXPERIENCE, SKILL_GROUPS } from '../../data/profile';
import { ProfileData, RepoItem } from '../../types/desktop';

interface ResumeAppProps {
  profile: ProfileData;
  repos: RepoItem[];
}

export const ResumeApp: React.FC<ResumeAppProps> = ({ profile, repos }) => {
  const [copied, setCopied] = useState(false);
  const featuredRepos = repos.slice(0, 6);

  const buildMarkdown = () => {
    const expText = EXPERIENCE.map(
      (item) => `### ${item.role} — ${item.organization} (${item.period})\n${item.summary}`
    ).join('\n\n');
    const projText = featuredRepos
      .map((r) => `- **${r.name}** (${r.language}): ${r.description}`)
      .join('\n');
    return `# ${profile.name}\n${profile.role}\n${profile.email} · ${profile.githubUrl}\n\n## Summary\n${profile.bio}\n\n## Education & Experience\n${expText}\n\n## Public Repositories\n${projText}`;
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildMarkdown());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="p-6 sm:p-8">
      {/* Toolbar */}
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-4 dark:border-slate-800/80">
        <span className="font-mono text-[12px] text-slate-500 dark:text-slate-400">
          {profile.handle.toLowerCase()}-resume.pdf
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 px-3 py-1.5 text-[12px] font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800/70"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy Markdown'}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-slate-900 px-3 py-1.5 text-[12px] font-medium text-white transition-colors hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / Save PDF
          </button>
        </div>
      </div>

      {/* Document Body */}
      <article className="space-y-7 text-slate-800 dark:text-slate-200">
        <header>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
            {profile.name}
          </h1>
          <p className="mt-1 text-[14px] font-medium text-slate-600 dark:text-slate-300">
            {profile.role}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-slate-500 dark:text-slate-400">
            <span>{profile.email}</span>
            <span aria-hidden="true">·</span>
            <span>{profile.websiteUrl.replace(/^https?:\/\//, '')}</span>
            <span aria-hidden="true">·</span>
            <span>github.com/{profile.handle}</span>
          </div>
        </header>

        <section>
          <h2 className="border-b border-slate-200 pb-1.5 text-[12px] font-semibold text-slate-500 dark:border-slate-800 dark:text-slate-400">
            Overview
          </h2>
          <p className="mt-3 text-[13.5px] leading-relaxed text-slate-700 dark:text-slate-300">
            {profile.bio}
          </p>
        </section>

        <section>
          <h2 className="border-b border-slate-200 pb-1.5 text-[12px] font-semibold text-slate-500 dark:border-slate-800 dark:text-slate-400">
            Education & Experience
          </h2>
          <div className="mt-3 space-y-4">
            {EXPERIENCE.map((item) => (
              <div key={item.role}>
                <div className="flex flex-col justify-between gap-0.5 sm:flex-row sm:items-baseline">
                  <h3 className="text-[14px] font-semibold text-slate-900 dark:text-white">
                    {item.role}
                  </h3>
                  <span className="shrink-0 text-[12px] text-slate-500 tabular-nums dark:text-slate-400">
                    {item.period}
                  </span>
                </div>
                <p className="text-[12.5px] text-slate-500 dark:text-slate-400">
                  {item.organization} · {item.location}
                </p>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate-700 dark:text-slate-300">
                  {item.summary}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="border-b border-slate-200 pb-1.5 text-[12px] font-semibold text-slate-500 dark:border-slate-800 dark:text-slate-400">
            Public GitHub Repositories
          </h2>
          <div className="mt-3 space-y-3">
            {featuredRepos.map((repo) => {
              const year = new Date(repo.pushedAt).getFullYear();
              return (
                <div key={repo.id} className="flex flex-col gap-0.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-mono text-[13.5px] font-semibold text-slate-900 dark:text-white">
                      {repo.name}
                    </span>
                    <span className="shrink-0 text-[12px] text-slate-500 tabular-nums dark:text-slate-400">
                      {repo.language}
                      {!Number.isNaN(year) ? ` · ${year}` : ''}
                    </span>
                  </div>
                  <p className="text-[13px] text-slate-600 dark:text-slate-300">
                    {repo.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        <section>
          <h2 className="border-b border-slate-200 pb-1.5 text-[12px] font-semibold text-slate-500 dark:border-slate-800 dark:text-slate-400">
            Technical Skills
          </h2>
          <div className="mt-3 space-y-2 text-[13px]">
            {SKILL_GROUPS.map((group) => (
              <p key={group.category} className="text-slate-700 dark:text-slate-300">
                <span className="font-semibold text-slate-900 dark:text-white">
                  {group.category}:{' '}
                </span>
                {group.items.map((i) => i.name).join(' · ')}
              </p>
            ))}
          </div>
        </section>
      </article>
    </div>
  );
};
