export const ABOUT_AUTOSHOW: 'first-visit' | 'every-session';

export interface AboutContent {
  photo: string;
  headline: { lead: string; emphasis: string; end: string };
  pages: { title?: string; paragraphs: string[] }[];
  desktopParagraphs: string[];
  primaryCta: { label: string; target: { app: 'files'; path: string } };
}

export const aboutContent: AboutContent;
export function hasSeenAbout(): boolean;
export function markAboutSeen(): void;
