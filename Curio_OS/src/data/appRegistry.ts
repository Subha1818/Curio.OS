import type { AppId } from '../types/os';

export interface AppRegistryEntry {
  id: string;
  appId?: AppId;
  title: string;
  windowTitle?: string;
  mobileLabel?: string;
  mobileHidden?: boolean;
  iconName: string;
  accentColor: string;
  accentGlow: string;
  badge?: string;
  targetFolder?: string;
  isShortcut?: boolean;
  defaultWidth?: number;
  defaultHeight?: number;
}

export const APP_REGISTRY: AppRegistryEntry[] = [
  {
    id: 'terminal',
    appId: 'terminal',
    title: 'Terminal',
    windowTitle: 'Curio Terminal',
    mobileLabel: 'Terminal',
    iconName: 'Terminal',
    accentColor: '#f472b6',
    accentGlow: 'rgba(244, 114, 182, 0.45)',
    defaultWidth: 720,
    defaultHeight: 480,
  },
  {
    id: 'socials',
    appId: 'socials',
    title: 'Socials',
    windowTitle: "Subbu's Socials",
    mobileLabel: 'Socials',
    iconName: 'Share2',
    accentColor: '#22d3ee',
    accentGlow: 'rgba(34, 211, 238, 0.45)',
    defaultWidth: 740,
    defaultHeight: 520,
  },
  {
    id: 'letterbox',
    appId: 'letterbox',
    title: 'LetterBox',
    windowTitle: 'LetterBox',
    mobileLabel: 'LetterBox',
    iconName: 'LetterBox',
    accentColor: '#c084fc',
    accentGlow: 'rgba(192, 132, 252, 0.5)',
    defaultWidth: 740,
    defaultHeight: 540,
  },
  {
    id: 'music',
    appId: 'music',
    title: 'Music Player',
    windowTitle: 'Curio Music Player',
    mobileLabel: 'Music',
    iconName: 'Music',
    accentColor: '#c084fc',
    accentGlow: 'rgba(192, 132, 252, 0.5)',
    defaultWidth: 600,
    defaultHeight: 540,
  },
  {
    id: 'settings',
    appId: 'settings',
    title: 'Settings',
    windowTitle: 'System Settings',
    mobileLabel: 'Settings',
    iconName: 'Settings',
    accentColor: '#38bdf8',
    accentGlow: 'rgba(56, 189, 248, 0.45)',
    defaultWidth: 660,
    defaultHeight: 540,
  },
  {
    id: 'void',
    appId: 'void',
    title: 'VOID.EXE',
    windowTitle: 'VOID.EXE',
    mobileLabel: 'VOID.EXE',
    iconName: 'Skull',
    accentColor: '#f43f5e',
    accentGlow: 'rgba(244, 63, 94, 0.55)',
    badge: 'DANGER',
    defaultWidth: 480,
    defaultHeight: 400,
  },
  {
    id: 'gmail',
    appId: 'gmail',
    title: "Let's Connect",
    windowTitle: "Let's Connect",
    mobileLabel: 'Connect',
    iconName: 'MessagesSquare',
    accentColor: '#4ade80',
    accentGlow: 'rgba(74, 222, 128, 0.45)',
    defaultWidth: 660,
    defaultHeight: 540,
  },
  {
    id: 'files',
    appId: 'files',
    title: 'File Explorer',
    windowTitle: 'File Explorer',
    mobileLabel: 'Files',
    iconName: 'Folder',
    accentColor: '#fbbf24',
    accentGlow: 'rgba(251, 191, 36, 0.45)',
    defaultWidth: 960,
    defaultHeight: 580,
  },
  {
    id: 'skills',
    appId: 'skills',
    title: 'Skills',
    windowTitle: "Subbu's Tech Stack",
    mobileLabel: 'Skills',
    iconName: 'Cpu',
    accentColor: '#34d399',
    accentGlow: 'rgba(52, 211, 153, 0.45)',
    defaultWidth: 780,
    defaultHeight: 560,
  },
  {
    id: 'resume-shortcut',
    title: 'Resume',
    mobileLabel: 'Resume',
    iconName: 'Briefcase',
    accentColor: '#fb7185',
    accentGlow: 'rgba(251, 113, 133, 0.45)',
    targetFolder: 'resume',
    isShortcut: true,
  },
  {
    id: 'projects-shortcut',
    title: 'Projects',
    mobileLabel: 'Projects',
    iconName: 'FolderCode',
    accentColor: '#22d3ee',
    accentGlow: 'rgba(34, 211, 238, 0.45)',
    targetFolder: 'projects',
    isShortcut: true,
  },
];

export const mobileLayout = {
  dock: ['files', 'projects-shortcut', 'resume-shortcut', 'gmail'] as string[],
  order: [
    'socials',
    'skills',
    'terminal',
    'letterbox',
    'music',
    'settings',
    'void',
  ] as string[],
};
