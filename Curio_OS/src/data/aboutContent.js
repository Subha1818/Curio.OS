export const ABOUT_AUTOSHOW = 'first-visit'; // 'first-visit' | 'every-session'

export const aboutContent = {
  photo: '/assets/secret/secret-2.jpeg',
  headline: { lead: "hey, I'm ", emphasis: 'Subbu', end: ' !' },
  // mobile: one entry per page (3 pages)
  pages: [
    {
      paragraphs: [
        "I'm a developer from Kolkata who spends a lot of time building things for the web. I enjoy the frontend, care about the little details, and love seeing an idea slowly turn into something real.",
      ],
    },
    {
      title: 'A little about me',
      paragraphs: [
        'Currently studying CSE at Techno Main Salt Lake.',
        "You'll probably find me working on a side project, participating in a hackathon, or trying out something I haven't built before.",
        "When I'm not coding, I'm usually taking photos, editing videos, or playing around with graphics.",
      ],
    },
    {
      title: "Let's explore",
      paragraphs: [
        "Well, that's enough about me.",
        'My projects, resume, and other bits are waiting in Files.',
        "And if you feel like saying hello, there's a little something called LetterBox. :)",
      ],
    },
  ],
  // desktop: a single short card
  desktopParagraphs: [
    "I'm a developer from Kolkata who spends a lot of time building things for the web. I enjoy the frontend, care about the little details, and love seeing an idea slowly turn into something real.",
    "Currently studying CSE at Techno Main Salt Lake — you'll probably find me working on a side project, participating in a hackathon, or trying out something I haven't built before.",
    "My projects, resume, and other bits are waiting in Files. And if you feel like saying hello, there's a little something called LetterBox. :)",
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
