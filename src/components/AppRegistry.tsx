import React from 'react';
import {
  Cpu,
  FileText,
  Folder,
  FolderKanban,
  Layers,
  Mail,
  NotebookPen,
  SlidersHorizontal,
  Terminal,
  User,
} from 'lucide-react';
import { AppId, WindowState, WorkspaceId } from '../types/desktop';

export interface AppDefinition {
  id: AppId;
  label: string;
  windowTitle: string;
  windowSubtitle: string;
  defaultWorkspace: WorkspaceId;
  icon: React.ComponentType<{ className?: string }>;
  defaultWidth: number;
  defaultHeight: number;
  minWidth: number;
  minHeight: number;
}

export const APP_LIST: AppDefinition[] = [
  {
    id: 'about',
    label: 'About',
    windowTitle: 'About',
    windowSubtitle: 'about.md',
    defaultWorkspace: 1,
    icon: User,
    defaultWidth: 590,
    defaultHeight: 560,
    minWidth: 380,
    minHeight: 380,
  },
  {
    id: 'projects',
    label: 'Projects',
    windowTitle: 'Projects',
    windowSubtitle: '~/projects',
    defaultWorkspace: 2,
    icon: FolderKanban,
    defaultWidth: 820,
    defaultHeight: 580,
    minWidth: 460,
    minHeight: 400,
  },
  {
    id: 'files',
    label: 'Files',
    windowTitle: 'Files',
    windowSubtitle: '~/',
    defaultWorkspace: 2,
    icon: Folder,
    defaultWidth: 720,
    defaultHeight: 480,
    minWidth: 420,
    minHeight: 340,
  },
  {
    id: 'robotics',
    label: 'Robotics',
    windowTitle: 'Robotics Log',
    windowSubtitle: '~/robotics',
    defaultWorkspace: 3,
    icon: Cpu,
    defaultWidth: 720,
    defaultHeight: 540,
    minWidth: 420,
    minHeight: 380,
  },
  {
    id: 'notes',
    label: 'Notes',
    windowTitle: 'Notes',
    windowSubtitle: '~/notes',
    defaultWorkspace: 3,
    icon: NotebookPen,
    defaultWidth: 720,
    defaultHeight: 540,
    minWidth: 420,
    minHeight: 380,
  },
  {
    id: 'terminal',
    label: 'Terminal',
    windowTitle: 'Terminal',
    windowSubtitle: 'bash',
    defaultWorkspace: 1,
    icon: Terminal,
    defaultWidth: 560,
    defaultHeight: 480,
    minWidth: 380,
    minHeight: 300,
  },
  {
    id: 'skills',
    label: 'Skills',
    windowTitle: 'Skills & Environment',
    windowSubtitle: 'stack',
    defaultWorkspace: 3,
    icon: Layers,
    defaultWidth: 680,
    defaultHeight: 520,
    minWidth: 420,
    minHeight: 360,
  },
  {
    id: 'resume',
    label: 'Resume',
    windowTitle: 'Resume',
    windowSubtitle: 'cv.pdf',
    defaultWorkspace: 3,
    icon: FileText,
    defaultWidth: 700,
    defaultHeight: 600,
    minWidth: 420,
    minHeight: 420,
  },
  {
    id: 'contact',
    label: 'Contact',
    windowTitle: 'Contact',
    windowSubtitle: 'mail',
    defaultWorkspace: 3,
    icon: Mail,
    defaultWidth: 560,
    defaultHeight: 500,
    minWidth: 360,
    minHeight: 360,
  },
  {
    id: 'settings',
    label: 'Appearance',
    windowTitle: 'Appearance',
    windowSubtitle: 'appearance',
    defaultWorkspace: 1,
    icon: SlidersHorizontal,
    defaultWidth: 620,
    defaultHeight: 540,
    minWidth: 400,
    minHeight: 400,
  },
];

export const APP_MAP: Record<AppId, AppDefinition> = APP_LIST.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<AppId, AppDefinition>
);

export function createInitialWindows(
  viewportWidth: number,
  viewportHeight: number
): Record<AppId, WindowState> {
  const topBarH = 40;
  const dockReserve = 82;
  const sidePad = viewportWidth >= 1280 ? 116 : 24;
  const gap = 20;

  const usableW = Math.max(640, viewportWidth - sidePad - 28);
  const usableH = Math.max(420, viewportHeight - topBarH - dockReserve - 24);

  const aboutW = Math.min(600, Math.round(usableW * 0.51));
  const termW = Math.min(560, Math.max(380, usableW - aboutW - gap));
  const totalRowW = aboutW + gap + termW;
  const startX = Math.max(
    sidePad,
    Math.round((viewportWidth - totalRowW + (viewportWidth >= 1280 ? 72 : 0)) / 2)
  );

  const sharedH = Math.min(560, usableH);
  const startY = topBarH + Math.max(18, Math.round((usableH - sharedH) / 2));

  const result = {} as Record<AppId, WindowState>;

  APP_LIST.forEach((app, idx) => {
    const isAbout = app.id === 'about';
    const isTerminal = app.id === 'terminal';
    const isProjects = app.id === 'projects';

    let x = Math.max(24, Math.round((viewportWidth - Math.min(app.defaultWidth, viewportWidth - 80)) / 2) + ((idx % 4) - 1) * 18);
    let y = Math.max(topBarH + 16, Math.round((viewportHeight - dockReserve - Math.min(app.defaultHeight, usableH)) / 2) + ((idx % 3) - 1) * 14);
    let width = Math.min(app.defaultWidth, viewportWidth - 80);
    let height = Math.min(app.defaultHeight, usableH);

    if (isAbout) {
      x = startX;
      y = startY;
      width = aboutW;
      height = sharedH;
    } else if (isTerminal) {
      x = startX + aboutW + gap;
      y = startY + Math.round((sharedH - Math.min(480, sharedH)) / 2);
      width = termW;
      height = Math.min(480, sharedH);
    } else if (isProjects) {
      width = Math.min(860, usableW);
      height = Math.min(580, usableH);
      x = Math.max(sidePad, Math.round((viewportWidth - width) / 2));
      y = Math.max(topBarH + 18, Math.round((viewportHeight - dockReserve - height) / 2));
    }

    result[app.id] = {
      id: app.id,
      title: app.windowTitle,
      subtitle: app.windowSubtitle,
      workspace: app.defaultWorkspace,
      isOpen: isAbout || isTerminal || isProjects,
      isMinimized: false,
      isMaximized: false,
      zIndex: isAbout ? 11 : isTerminal ? 12 : 10,
      x,
      y,
      width,
      height,
      minWidth: app.minWidth,
      minHeight: app.minHeight,
    };
  });

  return result;
}
