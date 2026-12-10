import authorsData from '../../data/authors.json';

export type SupportPlatform = 'afdian' | 'kofi' | 'other';

export interface AuthorItem {
  name: string;
  github: string;
  githubUsername: string;
  avatarUrl: string;
  initials: string;
  supportUrl: string | null;
  supportPlatform: SupportPlatform | null;
}

function normalizeUrl(url: string): string {
  return url.trim().replace(/\/+$/, '').toLowerCase();
}

function extractGithubUsername(githubUrl: string): string {
  const cleaned = githubUrl.trim().replace(/\/+$/, '');
  const lastSegment = cleaned.split('/').pop() ?? '';
  return lastSegment;
}

function extractInitials(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) {
    return '?';
  }
  const chars = Array.from(trimmed);
  return chars.slice(0, 2).join('').toUpperCase();
}

function detectSupportPlatform(url: string): SupportPlatform {
  const lower = url.toLowerCase();
  if (lower.includes('afdian.com')) {
    return 'afdian';
  }
  if (lower.includes('ko-fi.com')) {
    return 'kofi';
  }
  return 'other';
}

export const AUTHORS_LIST: readonly AuthorItem[] = authorsData.authors.map((raw) => {
  const github = raw.github.trim();
  const githubUsername = extractGithubUsername(github);
  const rawSupport = raw.support?.trim() ?? '';
  const hasDistinctSupport =
    Boolean(rawSupport) && normalizeUrl(rawSupport) !== normalizeUrl(github);

  return {
    name: raw.name.trim(),
    github,
    githubUsername,
    avatarUrl: githubUsername ? `/api/avatar/${encodeURIComponent(githubUsername)}` : '',
    initials: extractInitials(raw.name),
    supportUrl: hasDistinctSupport ? rawSupport : null,
    supportPlatform: hasDistinctSupport ? detectSupportPlatform(rawSupport) : null
  };
});

export const AUTHORS_COUNT = AUTHORS_LIST.length;
export const AUTHORS_WITH_SUPPORT_COUNT = AUTHORS_LIST.filter((a) => Boolean(a.supportUrl)).length;
