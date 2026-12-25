import {
  ExperienceItem,
  ProfileData,
  RepoItem,
  SkillGroup,
  WallpaperId,
} from '../types/desktop';

export const GITHUB_USERNAME = 'Mahan-Pourkami';

export const ASSETS = {
  wallpaperCustom: '/src/assets/images/mahan_custom_wallpaper_1798233227414.jpg',
  wallpaperLight: '/src/assets/images/wallpaper_light_1798231058734.jpg',
  wallpaperDark: '/src/assets/images/wallpaper_dark_1798231056754.jpg',
  avatarFallback: `https://avatars.githubusercontent.com/${GITHUB_USERNAME}`,
};

export const WALLPAPER_OPTIONS: {
  id: WallpaperId;
  label: string;
  description: string;
}[] = [
  {
    id: 'custom-signature',
    label: 'Signature Portrait',
    description: 'Custom plum sunburst wallpaper with your portrait texture',
  },
  { id: 'auto', label: 'Adaptive', description: 'Follows light or dark theme automatically' },
  { id: 'light-wave', label: 'Silk Horizon', description: 'Soft layered paper contours' },
  { id: 'dark-contour', label: 'Obsidian Ridge', description: 'Deep charcoal architectural folds' },
  { id: 'graphite-grid', label: 'Drafting Grid', description: 'Subtle monochrome dot matrix' },
  { id: 'minimal-fog', label: 'Quiet Slate', description: 'Solid low-contrast canvas' },
];

export const DEFAULT_PROFILE: ProfileData = {
  name: 'Mahan Pourkami',
  handle: GITHUB_USERNAME,
  role: 'Computer Engineering Student · Amirkabir University of Technology',
  location: 'Tehran / Remote',
  email: 'mahan.pourkami2006@gmail.com',
  githubUrl: `https://github.com/${GITHUB_USERNAME}`,
  linkedinUrl: 'https://linkedin.com/in/mahan-pourkami',
  websiteUrl: 'https://mahan-pourkami.github.io',
  bio: 'Computer Engineering student at Amirkabir University of Technology focused on Robotics and Software Programming.',
  extendedBio: [
    'I enjoy building reliable software and robotic systems where efficiency, clarity, and fundamentals matter — from C/C++ programs and Python tooling to embedded Arduino control.',
    'This desktop pulls live from my public GitHub profile and repositories. Open Projects to browse every public non-fork repo, use the Terminal to inspect or run sync, or switch light and dark themes from the top bar.',
  ],
  availability: 'Open to collaboration on robotics, open-source, and software programming projects',
  avatarUrl: ASSETS.avatarFallback,
  useMonogram: false,
  focusAreas: [
    'Robotics',
    'Software Programming',
  ],
  stats: {
    publicRepos: 3,
    followers: 0,
    following: 0,
  },
  dotfiles: [
    { label: 'Operating System', value: 'Linux' },
    { label: 'Languages', value: 'C · C++ · Python · Java' },
    { label: 'Hardware', value: 'Arduino & Robotics' },
    { label: 'Database', value: 'PostgreSQL' },
    { label: 'Shell & VCS', value: 'Bash / Zsh · Git · GitHub' },
    { label: 'Desktop Theme', value: 'Minimalist Light & Obsidian Dark' },
  ],
};

// Grounded static fallback snapshot verified from github.com/Mahan-Pourkami
export const FALLBACK_REPOS: RepoItem[] = [
  {
    id: 1001,
    name: 'Pacman-game',
    description: 'A simple implementation of the classic Pac-Man game written in C using the Raylib library.',
    htmlUrl: 'https://github.com/Mahan-Pourkami/Pacman-game',
    homepage: null,
    language: 'C',
    topics: ['c', 'raylib', 'game'],
    stars: 0,
    forks: 0,
    updatedAt: '2025-05-01T00:00:00Z',
    pushedAt: '2025-05-01T00:00:00Z',
    defaultBranch: 'main',
    isFork: false,
    isPrivate: false,
  },
  {
    id: 1002,
    name: 'Verilog-FPGA-Seven-segement-driver',
    description: 'Verilog hardware description and seven-segment display driver targeting Xilinx Spartan-3 FPGA boards.',
    htmlUrl: 'https://github.com/Mahan-Pourkami/Verilog-FPGA-Seven-segement-driver',
    homepage: null,
    language: 'Verilog',
    topics: ['verilog', 'fpga', 'spartan-3', 'digital-logic'],
    stars: 0,
    forks: 0,
    updatedAt: '2025-04-01T00:00:00Z',
    pushedAt: '2025-04-01T00:00:00Z',
    defaultBranch: 'main',
    isFork: false,
    isPrivate: false,
  },
  {
    id: 1003,
    name: 'Mahan-Pourkami',
    description: 'Profile README and configuration repository for Mahan Pourkami on GitHub.',
    htmlUrl: 'https://github.com/Mahan-Pourkami/Mahan-Pourkami',
    homepage: 'https://mahan-pourkami.github.io',
    language: 'Markdown',
    topics: ['github-profile', 'readme'],
    stars: 0,
    forks: 0,
    updatedAt: '2025-06-01T00:00:00Z',
    pushedAt: '2025-06-01T00:00:00Z',
    defaultBranch: 'main',
    isFork: false,
    isPrivate: false,
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: 'Programming Languages',
    summary: 'Core languages used across coursework and personal repositories.',
    items: [
      { name: 'C & C++', detail: 'Systems programming, data structures, Raylib graphics' },
      { name: 'Python', detail: 'Scripting, robotics tooling, automation' },
      { name: 'Java', detail: 'Object-oriented design and software engineering' },
    ],
  },
  {
    category: 'Robotics & Hardware',
    summary: 'Bridging software control with physical hardware boards and displays.',
    items: [
      { name: 'Arduino', detail: 'Microcontroller prototyping, sensors, actuators' },
      { name: 'Linux Environment', detail: 'Command-line workflows, builds, shell scripting' },
    ],
  },
  {
    category: 'Software & Data',
    summary: 'Core areas supporting robotics and general software development.',
    items: [
      { name: 'Robotics', detail: 'Hardware control, sensors, and embedded logic' },
      { name: 'Software Programming', detail: 'Algorithms, modular design, and systems tools' },
      { name: 'PostgreSQL', detail: 'Relational database modeling and SQL queries' },
    ],
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    role: 'B.Sc. Student, Computer Engineering',
    organization: 'Amirkabir University of Technology',
    period: 'Present',
    location: 'Tehran',
    summary:
      'Studying core computer engineering topics including digital logic, systems programming, software engineering, databases, and robotics.',
  },
  {
    role: 'Independent & Academic Projects',
    organization: 'GitHub (@Mahan-Pourkami)',
    period: 'Ongoing',
    location: 'Open Source',
    summary:
      'Building C/Raylib projects, robotics control prototypes, and software tools published publicly on GitHub.',
  },
];
