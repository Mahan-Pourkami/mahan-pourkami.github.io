export type AppId =
  | 'about'
  | 'projects'
  | 'files'
  | 'robotics'
  | 'notes'
  | 'terminal'
  | 'skills'
  | 'resume'
  | 'contact'
  | 'settings';

export type WorkspaceId = 1 | 2 | 3;

export type ThemeMode = 'light' | 'dark';

export type WallpaperId =
  | 'custom-signature'
  | 'auto'
  | 'light-wave'
  | 'dark-contour'
  | 'graphite-grid'
  | 'minimal-fog';

export interface WindowState {
  id: AppId;
  title: string;
  subtitle: string;
  workspace: WorkspaceId;
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  zIndex: number;
  x: number;
  y: number;
  width: number;
  height: number;
  minWidth: number;
  minHeight: number;
}

export interface RepoItem {
  id: number;
  name: string;
  description: string;
  htmlUrl: string;
  homepage?: string | null;
  language: string;
  topics: string[];
  stars: number;
  forks: number;
  updatedAt: string;
  pushedAt: string;
  defaultBranch: string;
  isFork: boolean;
  isPrivate: boolean;
}

export interface GitHubActivityItem {
  id: string;
  type: string;
  repoName: string;
  summary: string;
  createdAt: string;
  url: string;
}

export interface GitHubActivityState {
  events: GitHubActivityItem[];
  dailyCounts: Record<string, number>;
  source: SyncSource;
  isLoading: boolean;
  errorMessage: string | null;
}

export interface GitHubStats {
  publicRepos: number;
  followers: number;
  following: number;
}

export type SyncSource = 'live' | 'cache' | 'fallback';

export interface GitHubSyncState {
  source: SyncSource;
  isSyncing: boolean;
  lastSyncedAt: string | null;
  errorMessage: string | null;
}

export interface SkillGroup {
  category: string;
  summary: string;
  items: {
    name: string;
    detail: string;
  }[];
}

export interface ExperienceItem {
  role: string;
  organization: string;
  period: string;
  location: string;
  summary: string;
}

export interface RoboticsLogEntry {
  id: string;
  title: string;
  date: string;
  category: 'Robot Prototype' | 'Control Software' | 'Hardware Bench';
  status: 'Active' | 'Prototype' | 'Reference';
  summary: string;
  overview: string[];
  parts: {
    component: string;
    spec: string;
    qty: string;
  }[];
  notes: string[];
  repoName?: string;
}

export interface NoteEntry {
  slug: string;
  title: string;
  date: string;
  topic: string;
  summary: string;
  markdown: string;
}

export interface ProfileData {
  name: string;
  handle: string;
  role: string;
  location: string;
  email: string;
  githubUrl: string;
  linkedinUrl: string;
  websiteUrl: string;
  bio: string;
  extendedBio: string[];
  availability: string;
  avatarUrl: string;
  useMonogram: boolean;
  focusAreas: string[];
  stats: GitHubStats;
  dotfiles: {
    label: string;
    value: string;
  }[];
}
