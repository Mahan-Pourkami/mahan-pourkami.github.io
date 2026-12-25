import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { NOTES_ENTRIES } from '../../data/content';
import { ReadmeViewer } from '../ReadmeViewer';

interface NotesAppProps {
  selectedSlug: string | null;
  onSelectSlug: (slug: string | null) => void;
}

export const NotesApp: React.FC<NotesAppProps> = ({ selectedSlug, onSelectSlug }) => {
  const activeNote = selectedSlug
    ? NOTES_ENTRIES.find((n) => n.slug === selectedSlug)
    : undefined;

  if (activeNote) {
    return (
      <div className="p-6 sm:p-8">
        <button
          type="button"
          onClick={() => onSelectSlug(null)}
          className="mb-5 inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-600 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Notes
        </button>

        <div className="mb-6 flex flex-wrap items-center gap-2 border-b border-slate-200/80 pb-4 text-[12px] text-slate-500 tabular-nums dark:border-slate-800/80 dark:text-slate-400">
          <span className="font-mono">{activeNote.slug}.md</span>
          <span aria-hidden="true">·</span>
          <span>{activeNote.topic}</span>
          <span aria-hidden="true">·</span>
          <span>{activeNote.date}</span>
        </div>

        <ReadmeViewer
          markdown={activeNote.markdown}
          repoName="Mahan-Pourkami"
          defaultBranch="main"
        />
      </div>
    );
  }

  return (
    <div className="p-6 sm:p-8">
      <div className="border-b border-slate-200/80 pb-5 dark:border-slate-800/80">
        <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
          Engineering Notes
        </h2>
        <p className="mt-0.5 text-[13px] text-slate-500 dark:text-slate-400">
          Short write-ups on robotics, C/C++ programming, and minimalist Linux workflows.
        </p>
      </div>

      <div className="mt-4 divide-y divide-slate-200/80 border-b border-slate-200/80 dark:divide-slate-800/80 dark:border-slate-800/80">
        {NOTES_ENTRIES.map((note) => (
          <button
            key={note.slug}
            type="button"
            onClick={() => onSelectSlug(note.slug)}
            className="group flex w-full flex-col gap-1 py-4 text-left transition-colors hover:opacity-85 sm:flex-row sm:items-baseline sm:justify-between"
          >
            <div className="min-w-0 pr-4">
              <h3 className="text-[15px] font-semibold text-slate-900 transition-colors group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
                {note.title}
              </h3>
              <p className="mt-1 text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">
                {note.summary}
              </p>
            </div>
            <div className="shrink-0 whitespace-nowrap text-[12px] text-slate-500 tabular-nums dark:text-slate-400">
              {note.topic} · {note.date}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
