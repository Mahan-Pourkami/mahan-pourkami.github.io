import React, { useState } from 'react';
import { SKILL_GROUPS } from '../../data/profile';
import { ProfileData } from '../../types/desktop';

interface SkillsAppProps {
  profile: ProfileData;
}

export const SkillsApp: React.FC<SkillsAppProps> = ({ profile }) => {
  const [tab, setTab] = useState<'stack' | 'setup'>('stack');

  return (
    <div className="p-6 sm:p-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-5 sm:flex-row sm:items-center dark:border-slate-800/80">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
            {tab === 'stack' ? 'Technical Stack' : 'Tools & Environment'}
          </h2>
          <p className="mt-0.5 text-[13px] text-slate-500 dark:text-slate-400">
            {tab === 'stack'
              ? 'Languages, hardware boards, and focus areas from my GitHub profile.'
              : 'Operating system, hardware, and everyday engineering setup.'}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Skills view"
          className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-[#1a1f2a]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'stack'}
            onClick={() => setTab('stack')}
            className={`whitespace-nowrap rounded-md px-3 py-1 text-[12px] font-medium transition-colors ${
              tab === 'stack'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-[#0f131b] dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            Stack
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'setup'}
            onClick={() => setTab('setup')}
            className={`whitespace-nowrap rounded-md px-3 py-1 text-[12px] font-medium transition-colors ${
              tab === 'setup'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-[#0f131b] dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            Environment
          </button>
        </div>
      </div>

      {tab === 'stack' ? (
        <div className="mt-6 space-y-7">
          {SKILL_GROUPS.map((group) => (
            <section key={group.category}>
              <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between">
                <h3 className="text-[15px] font-semibold text-slate-900 dark:text-white">
                  {group.category}
                </h3>
                <p className="text-[12px] text-slate-500 dark:text-slate-400">{group.summary}</p>
              </div>
              <div className="mt-3 divide-y divide-slate-200/70 border-y border-slate-200/70 dark:divide-slate-800/80 dark:border-slate-800/80">
                {group.items.map((item) => (
                  <div
                    key={item.name}
                    className="flex flex-col justify-between gap-1 py-2.5 sm:flex-row sm:items-center"
                  >
                    <span className="text-[13.5px] font-medium text-slate-800 dark:text-slate-100">
                      {item.name}
                    </span>
                    <span className="text-[12.5px] text-slate-500 dark:text-slate-400">
                      {item.detail}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="mt-6">
          <div className="divide-y divide-slate-200/70 border-y border-slate-200/70 dark:divide-slate-800/80 dark:border-slate-800/80">
            {profile.dotfiles.map((entry) => (
              <div
                key={entry.label}
                className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center"
              >
                <span className="text-[13px] text-slate-500 dark:text-slate-400">
                  {entry.label}
                </span>
                <span className="font-mono text-[13px] font-medium text-slate-900 dark:text-slate-100">
                  {entry.value}
                </span>
              </div>
            ))}
          </div>

          <p className="mt-5 text-[13px] leading-relaxed text-slate-500 dark:text-slate-400">
            Focused on reliable low-level tooling, embedded hardware experimentation, and clean
            command-line workflows.
          </p>
        </div>
      )}
    </div>
  );
};
