import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Check, Copy, ImageOff } from 'lucide-react';
import { GITHUB_USERNAME } from '../data/profile';

interface ReadmeViewerProps {
  markdown: string;
  repoName: string;
  defaultBranch: string;
}

function isSafeScheme(url: string): boolean {
  const trimmed = url.trim().toLowerCase();
  if (
    trimmed.startsWith('javascript:') ||
    trimmed.startsWith('vbscript:') ||
    trimmed.startsWith('data:')
  ) {
    return false;
  }
  return true;
}

function normalizeRelativePath(raw: string): string {
  return raw
    .trim()
    .replace(/^\.\/+/, '')
    .replace(/^\/+/, '');
}

function resolveGitHubLink(rawUrl: string | undefined, repoName: string, branch: string): string {
  if (!rawUrl) return '#';
  const trimmed = rawUrl.trim();
  if (!trimmed || !isSafeScheme(trimmed)) return '#';
  if (trimmed.startsWith('#')) return trimmed;
  if (/^(https?:|mailto:)/i.test(trimmed)) return trimmed;
  if (trimmed.startsWith('//')) return `https:${trimmed}`;
  const cleanPath = normalizeRelativePath(trimmed);
  return `https://github.com/${GITHUB_USERNAME}/${repoName}/blob/${branch}/${cleanPath}`;
}

function resolveGitHubImage(rawSrc: string | undefined, repoName: string, branch: string): string {
  if (!rawSrc) return '';
  const trimmed = rawSrc.trim();
  if (!trimmed || !isSafeScheme(trimmed)) return '';
  if (/^https?:\/\//i.test(trimmed)) {
    // Convert github.com blob image links to raw URLs automatically
    const blobMatch = trimmed.match(/^https:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/(.+)$/i);
    if (blobMatch) {
      return `https://raw.githubusercontent.com/${blobMatch[1]}/${blobMatch[2]}/${blobMatch[3]}`;
    }
    return trimmed;
  }
  if (trimmed.startsWith('//')) return `https:${trimmed}`;
  const cleanPath = normalizeRelativePath(trimmed);
  return `https://raw.githubusercontent.com/${GITHUB_USERNAME}/${repoName}/${branch}/${cleanPath}`;
}

const SafeReadmeImage: React.FC<{
  src?: string;
  alt?: string;
  repoName: string;
  branch: string;
}> = ({ src, alt, repoName, branch }) => {
  const [failed, setFailed] = useState(false);
  const resolved = resolveGitHubImage(src, repoName, branch);

  if (!resolved || failed) {
    return (
      <span className="my-3 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[12px] text-slate-500 dark:border-slate-800 dark:bg-[#171b24] dark:text-slate-400">
        <ImageOff className="h-3.5 w-3.5 shrink-0" />
        <span>{alt?.trim() || 'Image unavailable'}</span>
      </span>
    );
  }

  return (
    <img
      src={resolved}
      alt={alt || ''}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="my-3 max-h-[420px] max-w-full rounded-lg border border-slate-200/70 bg-slate-50 object-contain dark:border-slate-800/80 dark:bg-[#11151d]"
    />
  );
};

const CodeBlock: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const [copied, setCopied] = useState(false);

  const extractText = (node: React.ReactNode): string => {
    if (typeof node === 'string' || typeof node === 'number') return String(node);
    if (Array.isArray(node)) return node.map(extractText).join('');
    if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
      return extractText(node.props.children);
    }
    return '';
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(extractText(children).replace(/\n$/, ''));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="group relative my-4 overflow-hidden rounded-xl border border-slate-200/80 bg-slate-50 dark:border-slate-800/90 dark:bg-[#0d1016]">
      <button
        type="button"
        onClick={handleCopy}
        aria-label="Copy code block"
        className="absolute right-2.5 top-2.5 inline-flex h-7 items-center gap-1 rounded-md border border-slate-200 bg-white/90 px-2 text-[11px] font-medium text-slate-600 opacity-0 transition-opacity hover:text-slate-900 focus-visible:opacity-100 group-hover:opacity-100 dark:border-slate-700 dark:bg-[#171b24]/90 dark:text-slate-300 dark:hover:text-white"
      >
        {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
        {copied ? 'Copied' : 'Copy'}
      </button>
      <pre className="desktop-scroll overflow-x-auto p-4 font-mono text-[12.5px] leading-relaxed text-slate-800 dark:text-slate-200">
        {children}
      </pre>
    </div>
  );
};

export const ReadmeViewer: React.FC<ReadmeViewerProps> = ({
  markdown,
  repoName,
  defaultBranch,
}) => {
  return (
    <div className="text-[14px] leading-relaxed text-slate-700 dark:text-slate-300">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        urlTransform={(url) => (isSafeScheme(url) ? url : '')}
        components={{
          h1: ({ children }) => (
            <h1 className="mb-3 mt-6 border-b border-slate-200/80 pb-2 text-[22px] font-semibold tracking-tight text-slate-900 first:mt-0 dark:border-slate-800/80 dark:text-white">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="mb-2.5 mt-6 border-b border-slate-200/70 pb-1.5 text-[18px] font-semibold tracking-tight text-slate-900 first:mt-0 dark:border-slate-800/70 dark:text-white">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="mb-2 mt-5 text-[15px] font-semibold text-slate-900 dark:text-white">
              {children}
            </h3>
          ),
          h4: ({ children }) => (
            <h4 className="mb-1.5 mt-4 text-[14px] font-semibold text-slate-800 dark:text-slate-100">
              {children}
            </h4>
          ),
          p: ({ children }) => <p className="my-3 leading-relaxed">{children}</p>,
          a: ({ href, children }) => {
            const resolved = resolveGitHubLink(href, repoName, defaultBranch);
            const isAnchor = resolved.startsWith('#');
            return (
              <a
                href={resolved}
                target={isAnchor ? undefined : '_blank'}
                rel={isAnchor ? undefined : 'noreferrer'}
                className="font-medium text-blue-600 underline-offset-4 hover:underline dark:text-blue-400"
              >
                {children}
              </a>
            );
          },
          img: ({ src, alt }) => (
            <SafeReadmeImage
              src={typeof src === 'string' ? src : undefined}
              alt={alt}
              repoName={repoName}
              branch={defaultBranch}
            />
          ),
          ul: ({ children }) => <ul className="my-3 list-disc space-y-1.5 pl-5">{children}</ul>,
          ol: ({ children }) => <ol className="my-3 list-decimal space-y-1.5 pl-5">{children}</ol>,
          li: ({ children }) => <li className="leading-relaxed">{children}</li>,
          blockquote: ({ children }) => (
            <blockquote className="my-4 rounded-lg border border-slate-200/80 bg-slate-50/70 px-4 py-3 text-[13.5px] text-slate-600 dark:border-slate-800/80 dark:bg-[#161a23]/70 dark:text-slate-400">
              {children}
            </blockquote>
          ),
          hr: () => <hr className="my-6 border-slate-200/80 dark:border-slate-800/80" />,
          pre: ({ children }) => <CodeBlock>{children}</CodeBlock>,
          code: ({ className, children, ...props }) => {
            const isBlock = Boolean(className) || String(children).includes('\n');
            if (isBlock) {
              return (
                <code className={`font-mono text-[12.5px] ${className ?? ''}`} {...props}>
                  {children}
                </code>
              );
            }
            return (
              <code
                className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[12.5px] text-slate-800 dark:bg-[#1b202b] dark:text-slate-200"
                {...props}
              >
                {children}
              </code>
            );
          },
          table: ({ children }) => (
            <div className="desktop-scroll my-4 overflow-x-auto rounded-lg border border-slate-200/80 dark:border-slate-800/80">
              <table className="min-w-full divide-y divide-slate-200/80 text-left text-[13px] dark:divide-slate-800/80">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-slate-50/90 font-semibold text-slate-900 dark:bg-[#171b24] dark:text-white">
              {children}
            </thead>
          ),
          tbody: ({ children }) => (
            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
              {children}
            </tbody>
          ),
          th: ({ children }) => <th className="whitespace-nowrap px-3.5 py-2">{children}</th>,
          td: ({ children }) => <td className="px-3.5 py-2 align-top">{children}</td>,
          input: ({ type, checked }) => {
            if (type === 'checkbox') {
              return (
                <input
                  type="checkbox"
                  checked={Boolean(checked)}
                  readOnly
                  className="mr-2 rounded border-slate-300 align-middle dark:border-slate-600"
                />
              );
            }
            return null;
          },
        }}
      >
        {markdown}
      </ReactMarkdown>
    </div>
  );
};
