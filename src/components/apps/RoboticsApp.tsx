import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { ROBOTICS_LOGS } from '../../data/content';
import { RoboticsLogEntry } from '../../types/desktop';

interface RoboticsAppProps {
  selectedId: string | null;
  onSelectId: (id: string | null) => void;
  onOpenRepo: (repoName: string) => void;
}

type CategoryFilter = 'All' | 'Control Software' | 'Robot Prototype' | 'Hardware Bench';

export const RoboticsApp: React.FC<RoboticsAppProps> = ({
  selectedId,
  onSelectId,
  onOpenRepo,
}) => {
  const [filter, setFilter] = useState<CategoryFilter>('All');

  const visibleEntries = useMemo(() => {
    if (filter === 'All') return ROBOTICS_LOGS;
    return ROBOTICS_LOGS.filter((e) => e.category === filter);
  }, [filter]);

  const selectedEntry: RoboticsLogEntry | undefined = selectedId
    ? ROBOTICS_LOGS.find((e) => e.id === selectedId)
    : undefined;

  if (selectedEntry) {
    return (
      <div className="p-6 sm:p-8">
        <button
          type="button"
          onClick={() => onSelectId(null)}
          className="mb-5 inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-600 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Build Logs
        </button>

        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200/80 pb-5 dark:border-slate-800/80">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
              {selectedEntry.title}
            </h2>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[12px] text-slate-500 tabular-nums dark:text-slate-400">
              <span>{selectedEntry.category}</span>
              <span aria-hidden="true">·</span>
              <span>{selectedEntry.status}</span>
              <span aria-hidden="true">·</span>
              <span>{selectedEntry.date}</span>
            </div>
          </div>

          {selectedEntry.repoName && (
            <button
              type="button"
              onClick={() => onOpenRepo(selectedEntry.repoName!)}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-slate-900 px-3.5 py-2 text-[12px] font-medium text-white transition-colors hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
            >
              Open Repository
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="mt-6 space-y-3 text-[14px] leading-relaxed text-slate-700 dark:text-slate-300">
          {selectedEntry.overview.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>

        {/* Parts / Stack Table */}
        <section className="mt-7">
          <h3 className="text-[12px] font-semibold text-slate-500 dark:text-slate-400">
            Parts &amp; Toolchain
          </h3>
          <div className="desktop-scroll mt-3 overflow-x-auto rounded-xl border border-slate-200/80 dark:border-slate-800/80">
            <table className="min-w-full divide-y divide-slate-200/70 text-left text-[13px] dark:divide-slate-800/80">
              <thead className="bg-slate-50/90 font-semibold text-slate-900 dark:bg-[#171b24] dark:text-white">
                <tr>
                  <th className="px-4 py-2.5">Item</th>
                  <th className="px-4 py-2.5">Specification</th>
                  <th className="px-4 py-2.5 text-right tabular-nums">Qty</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/70">
                {selectedEntry.parts.map((part) => (
                  <tr key={part.component} className="text-slate-700 dark:text-slate-300">
                    <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-slate-100">
                      {part.component}
                    </td>
                    <td className="px-4 py-2.5">{part.spec}</td>
                    <td className="px-4 py-2.5 text-right font-mono text-[12px] tabular-nums">
                      {part.qty}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Engineering Notes */}
        <section className="mt-7 border-t border-slate-200/80 pt-5 dark:border-slate-800/80">
          <h3 className="text-[12px] font-semibold text-slate-500 dark:text-slate-400">
            Engineering Notes
          </h3>
          <ul className="mt-3 space-y-2 text-[13.5px] text-slate-700 dark:text-slate-300">
            {selectedEntry.notes.map((note) => (
              <li key={note} className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-2 h-1 w-1 shrink-0 rounded-full bg-slate-400 dark:bg-slate-500"
                />
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    );
  }

  return (
    <div className="p-6 sm:p-7">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-5 sm:flex-row sm:items-center dark:border-slate-800/80">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
            Robotics &amp; Build Log
          </h2>
          <p className="mt-0.5 text-[13px] text-slate-500 dark:text-slate-400">
            Control patterns, hardware checklists, and bench prototypes.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter build logs"
          className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-[#1a1f2a]"
        >
          {(['All', 'Control Software', 'Hardware Bench'] as CategoryFilter[]).map((cat) => {
            const active = filter === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(cat)}
                className={`whitespace-nowrap rounded-md px-2.5 py-1 text-[12px] font-medium transition-colors ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-[#0f131b] dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-5 divide-y divide-slate-200/80 border-b border-slate-200/80 dark:divide-slate-800/80 dark:border-slate-800/80">
        {visibleEntries.map((entry) => (
          <button
            key={entry.id}
            type="button"
            onClick={() => onSelectId(entry.id)}
            className="group flex w-full flex-col gap-1.5 py-4 text-left transition-colors hover:opacity-85 sm:flex-row sm:items-baseline sm:justify-between"
          >
            <div className="min-w-0 pr-4">
              <h3 className="text-[15px] font-semibold text-slate-900 transition-colors group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
                {entry.title}
              </h3>
              <p className="mt-1 text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">
                {entry.summary}
              </p>
            </div>
            <div className="shrink-0 whitespace-nowrap text-[12px] text-slate-500 tabular-nums dark:text-slate-400">
              {entry.category} · {entry.date}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
