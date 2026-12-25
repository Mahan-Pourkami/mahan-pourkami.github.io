import React, { useState } from 'react';
import { ArrowUpRight, Check, Copy, Send } from 'lucide-react';
import { ProfileData } from '../../types/desktop';

interface ContactAppProps {
  profile: ProfileData;
}

export const ContactApp: React.FC<ContactAppProps> = ({ profile }) => {
  const [copied, setCopied] = useState(false);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleCompose = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (subject.trim()) params.set('subject', subject.trim());
    if (message.trim()) params.set('body', message.trim());
    const qs = params.toString();
    window.location.href = `mailto:${profile.email}${qs ? `?${qs}` : ''}`;
  };

  return (
    <div className="p-6 sm:p-8">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
          Get in Touch
        </h2>
        <p className="mt-1 text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-300">
          {profile.availability}.
        </p>
      </div>

      {/* Direct Email Copy Row */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-y border-slate-200/80 py-3.5 dark:border-slate-800/80">
        <div>
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Direct Email
          </div>
          <a
            href={`mailto:${profile.email}`}
            className="font-mono text-[13px] font-medium text-slate-900 hover:text-blue-600 dark:text-white dark:hover:text-blue-400"
          >
            {profile.email}
          </a>
        </div>
        <button
          type="button"
          onClick={handleCopyEmail}
          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 px-3 py-1.5 text-[12px] font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800/70"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied' : 'Copy Address'}
        </button>
      </div>

      {/* Quick Email Draft (opens user's mail client honestly via mailto:) */}
      <form onSubmit={handleCompose} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="contact-subject"
            className="mb-1.5 block text-[12px] font-medium text-slate-700 dark:text-slate-300"
          >
            Subject
          </label>
          <input
            id="contact-subject"
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Project inquiry or collaboration"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13.5px] text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-[#0e1118] dark:text-white dark:placeholder:text-slate-500"
          />
        </div>

        <div>
          <label
            htmlFor="contact-message"
            className="mb-1.5 block text-[12px] font-medium text-slate-700 dark:text-slate-300"
          >
            Message
          </label>
          <textarea
            id="contact-message"
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write a brief note..."
            className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-[13.5px] text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-[#0e1118] dark:text-white dark:placeholder:text-slate-500"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-[12px] text-slate-500 dark:text-slate-400">
            Opens in your default mail client.
          </span>
          <button
            type="submit"
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-slate-900 px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
          >
            <Send className="h-3.5 w-3.5" />
            Draft Email
          </button>
        </div>
      </form>

      {/* External Profiles */}
      <div className="mt-7 flex flex-wrap items-center gap-5 border-t border-slate-200/80 pt-5 text-[13px] dark:border-slate-800/80">
        <a
          href={profile.githubUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 font-medium text-slate-700 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400"
        >
          GitHub
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
        <a
          href={profile.linkedinUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 font-medium text-slate-700 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400"
        >
          LinkedIn
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
        <a
          href={profile.websiteUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 font-medium text-slate-700 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400"
        >
          {profile.handle}.github.io
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  );
};
