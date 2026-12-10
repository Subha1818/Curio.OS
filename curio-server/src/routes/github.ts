import { Router, type Request, type Response } from 'express';

const router = Router();

export interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface GitHubActivityPayload {
  username: string;
  total: number;
  weeks: ContributionDay[][];
  streak: number;
  lastPushAt?: string;
  fetchedAt: string;
}

const CACHE_TTL_MS = 60 * 60 * 1000; // 60 minutes
let cachedPayload: GitHubActivityPayload | null = null;
let cachedAtMs = 0;

function mapGraphQLLevel(levelStr: string): 0 | 1 | 2 | 3 | 4 {
  switch (levelStr) {
    case 'FIRST_QUARTILE':
      return 1;
    case 'SECOND_QUARTILE':
      return 2;
    case 'THIRD_QUARTILE':
      return 3;
    case 'FOURTH_QUARTILE':
      return 4;
    default:
      return 0;
  }
}

function computeCurrentStreak(days: ContributionDay[]): number {
  if (days.length === 0) return 0;
  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date));
  let streak = 0;
  // Walk backwards; allow today (last entry) to be 0 if user hasn't pushed yet today
  let idx = sorted.length - 1;
  if (idx >= 0 && sorted[idx].count === 0) {
    idx -= 1;
  }
  while (idx >= 0 && sorted[idx].count > 0) {
    streak += 1;
    idx -= 1;
  }
  return streak;
}

async function fetchLastPushAt(username: string, token?: string): Promise<string | undefined> {
  try {
    const headers: Record<string, string> = {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'Curio-OS-Server',
    };
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}/events/public?per_page=10`, {
      headers,
    });
    if (!res.ok) return undefined;
    const events = (await res.json()) as Array<{ type?: string; created_at?: string }>;
    const pushEvent = events.find((ev) => ev.type === 'PushEvent' && ev.created_at);
    return pushEvent?.created_at;
  } catch {
    return undefined;
  }
}

async function fetchViaGraphQL(username: string, token: string): Promise<GitHubActivityPayload> {
  const query = `
    query($login: String!) {
      user(login: $login) {
        contributionsCollection {
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
                contributionLevel
              }
            }
          }
        }
      }
    }
  `;

  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      'User-Agent': 'Curio-OS-Server',
    },
    body: JSON.stringify({ query, variables: { login: username } }),
  });

  if (!res.ok) {
    throw new Error(`GitHub GraphQL error: ${res.status}`);
  }

  const json = (await res.json()) as {
    data?: {
      user?: {
        contributionsCollection?: {
          contributionCalendar?: {
            totalContributions: number;
            weeks: Array<{
              contributionDays: Array<{
                date: string;
                contributionCount: number;
                contributionLevel: string;
              }>;
            }>;
          };
        };
      };
    };
  };

  const calendar = json.data?.user?.contributionsCollection?.contributionCalendar;
  if (!calendar) {
    throw new Error('Missing contributionCalendar in GraphQL response');
  }

  const weeks: ContributionDay[][] = calendar.weeks.map((w) =>
    w.contributionDays.map((d) => ({
      date: d.date,
      count: d.contributionCount,
      level: mapGraphQLLevel(d.contributionLevel),
    }))
  );

  const flatDays = weeks.flat();
  const streak = computeCurrentStreak(flatDays);
  const lastPushAt = await fetchLastPushAt(username, token);

  return {
    username,
    total: calendar.totalContributions,
    weeks,
    streak,
    lastPushAt,
    fetchedAt: new Date().toISOString(),
  };
}

async function fetchViaPublicFallback(username: string): Promise<GitHubActivityPayload> {
  const res = await fetch(`https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`);
  if (!res.ok) {
    throw new Error(`Public contributions API error: ${res.status}`);
  }
  const json = (await res.json()) as {
    total?: { lastYear?: number };
    contributions?: Array<{ date: string; count: number; level: 0 | 1 | 2 | 3 | 4 }>;
  };

  const days: ContributionDay[] = (json.contributions || []).map((c) => ({
    date: c.date,
    count: c.count,
    level: c.level,
  }));

  const weeks: ContributionDay[][] = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }

  const total = json.total?.lastYear ?? days.reduce((acc, d) => acc + d.count, 0);
  const streak = computeCurrentStreak(days);
  const lastPushAt = await fetchLastPushAt(username);

  return {
    username,
    total,
    weeks,
    streak,
    lastPushAt,
    fetchedAt: new Date().toISOString(),
  };
}

router.get('/', async (_req: Request, res: Response) => {
  const now = Date.now();
  if (cachedPayload && now - cachedAtMs < CACHE_TTL_MS) {
    return res.json(cachedPayload);
  }

  const username = process.env.GH_USERNAME || 'Subha1818';
  const token = process.env.GH_TOKEN;

  try {
    const payload = token
      ? await fetchViaGraphQL(username, token)
      : await fetchViaPublicFallback(username);

    cachedPayload = payload;
    cachedAtMs = now;
    return res.json(payload);
  } catch (err) {
    console.warn('GitHub activity fetch failed:', (err as Error).message);
    if (cachedPayload) {
      return res.json(cachedPayload);
    }
    return res.status(502).json({ error: 'Unable to fetch GitHub contributions.' });
  }
});

export default router;
