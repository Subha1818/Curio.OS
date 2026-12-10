export const ABOUT_AUTOSHOW = 'first-visit'; // 'first-visit' | 'every-session'

export const aboutContent = {
  photo: '/assets/secret/secret-2.jpeg',
  headline: { lead: "hey, I'm ", emphasis: 'Subbu', end: '!' },
  // mobile: one entry per page (3 pages)
  pages: [
    {
      paragraphs: [
        "I'm Subhajit Patra, a full-stack developer from Kolkata.",
        'I turn ideas into interfaces, and I like building things that feel a little weird and a lot alive.',
      ],
    },
    {
      paragraphs: [
        "Right now I'm studying CSE at Techno Main Salt Lake, chasing hackathons, and probably changing the navbar again.",
        'Off the keyboard: movies, photography, video editing, and graphics.',
      ],
    },
    {
      paragraphs: [
        'Projects, my resume, and a few secrets are all in Files.',
        'Say hi in LetterBox on your way out.',
      ],
    },
  ],
  // desktop: a single short card (max ~3 short paragraphs)
  desktopParagraphs: [
    "I'm Subhajit Patra, a full-stack developer from Kolkata.",
    'I turn ideas into interfaces, and I like building things that feel a little weird and a lot alive.',
    'Projects, my resume, and a few secrets are in Files. Poke around.',
  ],
  primaryCta: { label: 'See my projects', target: { app: 'files', path: 'Projects' } },
};

const ABOUT_SEEN_KEY = 'dreamos_about_seen';

export function hasSeenAbout() {
  try {
    const storage = ABOUT_AUTOSHOW === 'every-session' ? sessionStorage : localStorage;
    return storage.getItem(ABOUT_SEEN_KEY) === 'true';
  } catch {
    return false;
  }
}

export function markAboutSeen() {
  try {
    const storage = ABOUT_AUTOSHOW === 'every-session' ? sessionStorage : localStorage;
    storage.setItem(ABOUT_SEEN_KEY, 'true');
  } catch {
    // ignore storage errors
  }
}
