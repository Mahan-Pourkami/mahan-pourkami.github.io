import { DEFAULT_PROFILE, FALLBACK_REPOS, GITHUB_USERNAME } from '../data/profile';
import { GitHubStats, ProfileData, RepoItem, SyncSource } from '../types/desktop';

const CACHE_KEY = `github_desktop_cache_v1_${GITHUB_USERNAME.toLowerCase()}`;
const CACHE_TTL_MS = 1000 * 60 * 30; // 30 minutes

interface GitHubUserResponse {
  login: string;
  name: string | null;
  bio: string | null;
  avatar_url: string;
  location: string | null;
  company: string | null;
  blog: string | null;
  email: string | null;
  html_url: string;
  public_repos: number;
  followers: number;
  following: number;
}

interface GitHubRepoResponse {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  topics?: string[];
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
  pushed_at: string;
  default_branch: string;
  fork: boolean;
  private: boolean;
}

export interface GitHubPayload {
  profilePatch: Partial<ProfileData>;
  stats: GitHubStats;
  repos: RepoItem[];
  fetchedAt: string;
}

interface StoredCache {
  timestamp: number;
  payload: GitHubPayload;
}

export function readCachedGitHub(): { payload: GitHubPayload; isFresh: boolean } | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredCache;
    if (!parsed?.payload || !Array.isArray(parsed.payload.repos)) return null;
    const isFresh = Date.now() - parsed.timestamp < CACHE_TTL_MS;
    return { payload: parsed.payload, isFresh };
  } catch {
    return null;
  }
}

function writeCachedGitHub(payload: GitHubPayload): void {
  try {
    const entry: StoredCache = {
      timestamp: Date.now(),
      payload,
    };
    localStorage.setItem(CACHE_KEY, JSON.stringify(entry));
  } catch {
    // ignore quota/private mode errors
  }
}

function normalizeBlogUrl(blog: string | null): string | undefined {
  if (!blog || !blog.trim()) return undefined;
  const trimmed = blog.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export async function fetchGitHubData(forceRefresh = false): Promise<{
  payload: GitHubPayload;
  source: SyncSource;
  errorMessage: string | null;
}> {
  const cached = readCachedGitHub();
  if (!forceRefresh && cached && cached.isFresh) {
    return { payload: cached.payload, source: 'cache', errorMessage: null };
  }

  try {
    const headers: HeadersInit = {
      Accept: 'application/vnd.github+json',
    };

    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(GITHUB_USERNAME)}`, { headers }),
      fetch(
        `https://api.github.com/users/${encodeURIComponent(GITHUB_USERNAME)}/repos?per_page=100&sort=updated&type=owner`,
        { headers }
      ),
    ]);

    if (!userRes.ok || !reposRes.ok) {
      const status = !userRes.ok ? userRes.status : reposRes.status;
      throw new Error(
        status === 403
          ? 'GitHub API rate limit reached; showing saved data.'
          : `GitHub returned status ${status}; showing saved data.`
      );
    }

    const user = (await userRes.json()) as GitHubUserResponse;
    const rawRepos = (await reposRes.json()) as GitHubRepoResponse[];

    const repos: RepoItem[] = rawRepos
      .filter((r) => !r.fork && !r.private)
      .map((r) => ({
        id: r.id,
        name: r.name,
        description: r.description?.trim() || 'No description provided.',
        htmlUrl: r.html_url,
        homepage: normalizeBlogUrl(r.homepage) ?? null,
        language: r.language?.trim() || 'General',
        topics: Array.isArray(r.topics) ? r.topics : [],
        stars: r.stargazers_count ?? 0,
        forks: r.forks_count ?? 0,
        updatedAt: r.updated_at,
        pushedAt: r.pushed_at || r.updated_at,
        defaultBranch: r.default_branch || 'main',
        isFork: Boolean(r.fork),
        isPrivate: Boolean(r.private),
      }))
      .sort((a, b) => new Date(b.pushedAt).getTime() - new Date(a.pushedAt).getTime());

    const stats: GitHubStats = {
      publicRepos: repos.length || user.public_repos,
      followers: user.followers ?? 0,
      following: user.following ?? 0,
    };

    const profilePatch: Partial<ProfileData> = {
      name: user.name?.trim() || DEFAULT_PROFILE.name,
      handle: user.login || GITHUB_USERNAME,
      bio: user.bio?.trim() || DEFAULT_PROFILE.bio,
      avatarUrl: user.avatar_url || DEFAULT_PROFILE.avatarUrl,
      location: user.location?.trim() || DEFAULT_PROFILE.location,
      email: user.email?.trim() || DEFAULT_PROFILE.email,
      githubUrl: user.html_url || DEFAULT_PROFILE.githubUrl,
      websiteUrl: normalizeBlogUrl(user.blog) || DEFAULT_PROFILE.websiteUrl,
      stats,
    };

    const payload: GitHubPayload = {
      profilePatch,
      stats,
      repos,
      fetchedAt: new Date().toISOString(),
    };

    writeCachedGitHub(payload);
    return { payload, source: 'live', errorMessage: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to reach GitHub right now.';
    if (cached) {
      return { payload: cached.payload, source: 'cache', errorMessage: message };
    }
    return {
      payload: {
        profilePatch: {},
        stats: DEFAULT_PROFILE.stats,
        repos: FALLBACK_REPOS,
        fetchedAt: new Date().toISOString(),
      },
      source: 'fallback',
      errorMessage: message,
    };
  }
}

export interface ReadmeFetchResult {
  status: 'ready' | 'missing' | 'error';
  content: string;
  source: 'live' | 'cache';
  branch: string;
  errorMessage: string | null;
}

interface StoredReadmeCache {
  timestamp: number;
  content: string;
  branch: string;
  notFound?: boolean;
}

function readmeCacheKey(repoName: string): string {
  return `github_readme_cache_v1_${GITHUB_USERNAME.toLowerCase()}_${repoName.toLowerCase()}`;
}

export async function fetchRepoReadme(
  repoName: string,
  defaultBranch = 'main',
  forceRefresh = false
): Promise<ReadmeFetchResult> {
  const key = readmeCacheKey(repoName);
  let staleCache: StoredReadmeCache | null = null;

  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw) as StoredReadmeCache;
      staleCache = parsed;
      const isFresh = Date.now() - parsed.timestamp < CACHE_TTL_MS;
      if (!forceRefresh && isFresh) {
        return {
          status: parsed.notFound ? 'missing' : 'ready',
          content: parsed.content,
          source: 'cache',
          branch: parsed.branch || defaultBranch,
          errorMessage: null,
        };
      }
    }
  } catch {
    // ignore storage errors
  }

  const saveCache = (entry: StoredReadmeCache) => {
    try {
      localStorage.setItem(key, JSON.stringify(entry));
    } catch {
      // ignore storage quota errors
    }
  };

  try {
    // 1. Try GitHub REST API raw endpoint (handles any README casing/extension)
    const apiRes = await fetch(
      `https://api.github.com/repos/${encodeURIComponent(GITHUB_USERNAME)}/${encodeURIComponent(repoName)}/readme`,
      {
        headers: {
          Accept: 'application/vnd.github.raw+json',
        },
      }
    );

    if (apiRes.ok) {
      const text = await apiRes.text();
      saveCache({ timestamp: Date.now(), content: text, branch: defaultBranch });
      return {
        status: 'ready',
        content: text,
        source: 'live',
        branch: defaultBranch,
        errorMessage: null,
      };
    }

    if (apiRes.status === 404) {
      saveCache({ timestamp: Date.now(), content: '', branch: defaultBranch, notFound: true });
      return {
        status: 'missing',
        content: '',
        source: 'live',
        branch: defaultBranch,
        errorMessage: null,
      };
    }

    // 2. Fallback to raw.githubusercontent.com (avoids REST API rate limits)
    const rawRes = await fetch(
      `https://raw.githubusercontent.com/${encodeURIComponent(GITHUB_USERNAME)}/${encodeURIComponent(repoName)}/${encodeURIComponent(defaultBranch)}/README.md`
    );

    if (rawRes.ok) {
      const text = await rawRes.text();
      saveCache({ timestamp: Date.now(), content: text, branch: defaultBranch });
      return {
        status: 'ready',
        content: text,
        source: 'live',
        branch: defaultBranch,
        errorMessage: null,
      };
    }

    if (rawRes.status === 404) {
      saveCache({ timestamp: Date.now(), content: '', branch: defaultBranch, notFound: true });
      return {
        status: 'missing',
        content: '',
        source: 'live',
        branch: defaultBranch,
        errorMessage: null,
      };
    }

    throw new Error(
      apiRes.status === 403
        ? 'GitHub API rate limit reached while loading README.'
        : `Unable to load README (HTTP ${apiRes.status}).`
    );
  } catch (err) {
    if (staleCache && !staleCache.notFound && staleCache.content) {
      return {
        status: 'ready',
        content: staleCache.content,
        source: 'cache',
        branch: staleCache.branch || defaultBranch,
        errorMessage: 'Showing cached README; live refresh failed.',
      };
    }
    return {
      status: 'error',
      content: '',
      source: 'live',
      branch: defaultBranch,
      errorMessage: err instanceof Error ? err.message : 'Unable to fetch README from GitHub.',
    };
  }
}

interface GitHubEventResponse {
  id: string;
  type: string;
  created_at: string;
  repo: {
    name: string;
  };
  payload?: {
    size?: number;
    commits?: { message?: string }[];
    ref?: string;
    ref_type?: string;
    action?: string;
  };
}

export interface GitHubActivityPayload {
  events: {
    id: string;
    type: string;
    repoName: string;
    summary: string;
    createdAt: string;
    url: string;
  }[];
  dailyCounts: Record<string, number>;
  fetchedAt: string;
}

const ACTIVITY_CACHE_KEY = `github_activity_cache_v1_${GITHUB_USERNAME.toLowerCase()}`;

function describeGitHubEvent(ev: GitHubEventResponse): string {
  const shortRepo = ev.repo.name.includes('/') ? ev.repo.name.split('/')[1] : ev.repo.name;
  switch (ev.type) {
    case 'PushEvent': {
      const count = ev.payload?.size ?? ev.payload?.commits?.length ?? 1;
      const firstMsg = ev.payload?.commits?.[0]?.message?.split('\n')[0];
      if (firstMsg) {
        return firstMsg.length > 64 ? `${firstMsg.slice(0, 61)}...` : firstMsg;
      }
      return `Pushed ${count} ${count === 1 ? 'commit' : 'commits'} to ${shortRepo}`;
    }
    case 'CreateEvent':
      return `Created ${ev.payload?.ref_type || 'item'}${ev.payload?.ref ? ` ${ev.payload.ref}` : ''}`;
    case 'PullRequestEvent':
      return `${ev.payload?.action || 'Updated'} a pull request`;
    case 'IssuesEvent':
      return `${ev.payload?.action || 'Updated'} an issue`;
    case 'WatchEvent':
      return `Starred ${shortRepo}`;
    case 'ForkEvent':
      return `Forked ${shortRepo}`;
    default:
      return ev.type.replace(/Event$/, '');
  }
}

export function readCachedActivity(): { payload: GitHubActivityPayload; isFresh: boolean } | null {
  try {
    const raw = localStorage.getItem(ACTIVITY_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { timestamp: number; payload: GitHubActivityPayload };
    if (!parsed?.payload || !Array.isArray(parsed.payload.events)) return null;
    return {
      payload: parsed.payload,
      isFresh: Date.now() - parsed.timestamp < CACHE_TTL_MS,
    };
  } catch {
    return null;
  }
}

export async function fetchGitHubActivity(forceRefresh = false): Promise<{
  payload: GitHubActivityPayload;
  source: SyncSource;
  errorMessage: string | null;
}> {
  const cached = readCachedActivity();
  if (!forceRefresh && cached && cached.isFresh) {
    return { payload: cached.payload, source: 'cache', errorMessage: null };
  }

  try {
    const res = await fetch(
      `https://api.github.com/users/${encodeURIComponent(GITHUB_USERNAME)}/events/public?per_page=100`,
      { headers: { Accept: 'application/vnd.github+json' } }
    );

    if (!res.ok) {
      throw new Error(
        res.status === 403
          ? 'GitHub API rate limit reached for activity feed.'
          : `Unable to load activity (HTTP ${res.status}).`
      );
    }

    const rawEvents = (await res.json()) as GitHubEventResponse[];
    const dailyCounts: Record<string, number> = {};

    rawEvents.forEach((ev) => {
      const dayKey = ev.created_at.slice(0, 10);
      dailyCounts[dayKey] = (dailyCounts[dayKey] ?? 0) + (ev.payload?.size || 1);
    });

    const events = rawEvents.slice(0, 20).map((ev) => ({
      id: ev.id,
      type: ev.type.replace(/Event$/, ''),
      repoName: ev.repo.name,
      summary: describeGitHubEvent(ev),
      createdAt: ev.created_at,
      url: `https://github.com/${ev.repo.name}`,
    }));

    const payload: GitHubActivityPayload = {
      events,
      dailyCounts,
      fetchedAt: new Date().toISOString(),
    };

    try {
      localStorage.setItem(
        ACTIVITY_CACHE_KEY,
        JSON.stringify({ timestamp: Date.now(), payload })
      );
    } catch {
      // ignore storage errors
    }

    return { payload, source: 'live', errorMessage: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to load GitHub activity.';
    if (cached) {
      return { payload: cached.payload, source: 'cache', errorMessage: message };
    }
    return {
      payload: {
        events: [],
        dailyCounts: {},
        fetchedAt: new Date().toISOString(),
      },
      source: 'fallback',
      errorMessage: message,
    };
  }
}


