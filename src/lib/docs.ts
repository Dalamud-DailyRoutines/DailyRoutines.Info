import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { getCollection, type CollectionEntry } from 'astro:content';
import {
  CATEGORY_CONFIGS,
  DEFAULT_LOCALE,
  type CategoryMeta,
  type SiteLocale
} from './i18n';

export type DocEntry = CollectionEntry<'docs'>;

export interface ArticleTranslation {
  localeKey: SiteLocale;
  title: string;
  description: string;
  date: string;
  lastUpdated: string;
  readingMinutes: number;
  entry: DocEntry;
}

export interface ArticleGroup {
  baseName: string;
  slug: string;
  categorySlug: string;
  date: string;
  lastUpdated: string;
  translations: Partial<Record<SiteLocale, ArticleTranslation>>;
}

export interface CategoryData extends CategoryMeta {
  articles: ArticleGroup[];
  articleCount: number;
  latestUpdate: string;
}

export interface SiteDocsIndex {
  categories: CategoryData[];
  latestUpdate: string;
}

const rootDir = process.cwd();
const docsBaseDir = path.join(rootDir, 'src', 'content', 'docs');
const gitDatesCache = new Map<string, { date: string; lastUpdated: string }>();
let gitDatesLoaded = false;
let docsIndexPromise: Promise<SiteDocsIndex> | null = null;

function toPosixPath(value: string): string {
  return value.replace(/\\/g, '/');
}

function normalizeGitArticleKey(filePath: string): string {
  return toPosixPath(filePath)
    .replace(/^src\/content\/docs\//i, '')
    .replace(/^articles\//i, '');
}

function loadGitDatesCache(): void {
  if (gitDatesLoaded) {
    return;
  }

  gitDatesLoaded = true;

  try {
    const output = execFileSync(
      'git',
      ['log', '--name-only', '--pretty=format:__DR_COMMIT__%aI', '--', 'src/content/docs', 'articles'],
      {
        cwd: rootDir,
        encoding: 'utf8',
        maxBuffer: 1024 * 1024 * 64
      }
    );

    let currentCommitDate = '';
    for (const rawLine of output.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line) {
        continue;
      }

      if (line.startsWith('__DR_COMMIT__')) {
        currentCommitDate = line.slice('__DR_COMMIT__'.length).trim();
        continue;
      }

      if (!currentCommitDate || !line.endsWith('.md')) {
        continue;
      }

      const key = normalizeGitArticleKey(line);
      const currentEntry = gitDatesCache.get(key);
      if (!currentEntry) {
        gitDatesCache.set(key, {
          date: currentCommitDate.slice(0, 10),
          lastUpdated: currentCommitDate
        });
        continue;
      }

      currentEntry.date = currentCommitDate.slice(0, 10);
    }
  } catch {
    // git 不可用时退回到文件时间
  }
}

function getFileFallbackDates(fullPath: string): { date: string; lastUpdated: string } {
  try {
    const stat = fs.statSync(fullPath);
    const iso = new Date(stat.mtimeMs).toISOString();
    return {
      date: iso.slice(0, 10),
      lastUpdated: iso
    };
  } catch {
    const fallback = new Date().toISOString();
    return {
      date: fallback.slice(0, 10),
      lastUpdated: fallback
    };
  }
}

function getArticleDates(relativeKey: string): { date: string; lastUpdated: string } {
  loadGitDatesCache();
  const fromGit = gitDatesCache.get(relativeKey);
  if (fromGit) {
    return fromGit;
  }

  const fullPath = path.join(docsBaseDir, relativeKey);
  const fallback = getFileFallbackDates(fullPath);
  gitDatesCache.set(relativeKey, fallback);
  return fallback;
}

function detectLocaleFromFilename(filename: string): SiteLocale {
  const match = filename.match(/\.([a-z]{2})\.md$/i);
  if (!match) {
    return DEFAULT_LOCALE;
  }

  const code = match[1].toLowerCase();
  return code === 'ja' || code === 'ko' ? code : DEFAULT_LOCALE;
}

function stripLanguageSuffix(filename: string): string {
  return filename.replace(/\.(ja|ko)\.md$/i, '.md').replace(/\.md$/i, '');
}

function stripMarkdown(markdown: string): string {
  return markdown
    .replace(/^\s{0,3}>\s*\[![^\]]+\]\s*$/gim, ' ')
    .replace(/^:::[^\n]*$/gm, ' ')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]+`/g, ' ')
    .replace(/!\[[^\]]*]\([^)]+\)/g, ' ')
    .replace(/\[([^\]]+)]\([^)]+\)/g, '$1')
    .replace(/^>\s?/gm, '')
    .replace(/^#+\s+/gm, '')
    .replace(/[*_~]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildExcerpt(markdown: string): string {
  const paragraphs = markdown
    .replace(/^\s{0,3}>\s*\[![^\]]+\]\s*$/gim, '')
    .split(/\n{2,}/)
    .map((section) => stripMarkdown(section))
    .filter(Boolean);

  return (paragraphs[0] ?? '').slice(0, 140);
}

function estimateReadingMinutes(markdown: string): number {
  const plain = stripMarkdown(markdown);
  if (!plain) {
    return 1;
  }

  const cjkMatches = plain.match(/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af]/g);
  const cjkCount = cjkMatches ? cjkMatches.length : 0;
  const nonCjk = plain.replace(/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af]/g, ' ');
  const wordCount = nonCjk.split(/\s+/).filter(Boolean).length;
  const minutes = cjkCount / 350 + wordCount / 200;

  return Math.max(1, Math.ceil(minutes));
}

function compareVersionLabels(left: string, right: string): number {
  const normalize = (value: string) =>
    value.replace(/^[vV]/, '').split(/[^\d]+/).filter(Boolean).map(Number);
  const leftParts = normalize(left);
  const rightParts = normalize(right);
  const maxLength = Math.max(leftParts.length, rightParts.length);

  for (let index = 0; index < maxLength; index += 1) {
    const diff = (rightParts[index] ?? 0) - (leftParts[index] ?? 0);
    if (diff !== 0) {
      return diff;
    }
  }

  return left.localeCompare(right, 'en');
}

function compareArticles(categorySlug: string, left: ArticleGroup, right: ArticleGroup): number {
  if (categorySlug === 'changelog') {
    return compareVersionLabels(left.baseName, right.baseName);
  }

  return left.baseName.localeCompare(right.baseName, 'zh-Hans-CN', { numeric: true });
}

export function buildHomeLink(locale: SiteLocale): string {
  return locale === 'root' ? '/' : `/${locale}/`;
}

export function buildAuthorsLink(locale: SiteLocale): string {
  return locale === 'root' ? '/authors/' : `/${locale}/authors/`;
}

export function buildSoilLink(): string {
  return '/soil/';
}

export function buildDocsHomeLink(locale: SiteLocale): string {
  return locale === 'root' ? '/docs/' : `/${locale}/docs/`;
}

export function buildCategoryLink(locale: SiteLocale, categorySlug: string): string {
  return locale === 'root'
    ? `/docs/${categorySlug}/`
    : `/${locale}/docs/${categorySlug}/`;
}

export function buildArticleLink(locale: SiteLocale, categorySlug: string, articleSlug: string): string {
  const encodedSlug = encodeURIComponent(articleSlug).replace(/%2F/gi, '/');
  return locale === 'root'
    ? `/docs/${categorySlug}/${encodedSlug}/`
    : `/${locale}/docs/${categorySlug}/${encodedSlug}/`;
}

export function getVisibleArticles(articles: ArticleGroup[], locale: SiteLocale): ArticleGroup[] {
  if (locale === DEFAULT_LOCALE) {
    return articles;
  }

  return articles.filter((article) => Boolean(article.translations[locale]));
}

export function getLocalizedText(values: Record<SiteLocale, string>, locale: SiteLocale): string {
  return values[locale] ?? values[DEFAULT_LOCALE] ?? '';
}

export async function getSiteDocsIndex(): Promise<SiteDocsIndex> {
  if (docsIndexPromise) {
    return docsIndexPromise;
  }

  docsIndexPromise = (async () => {
    const entries = await getCollection('docs');
    const categoryMap = new Map<string, Map<string, ArticleGroup>>();

    for (const category of CATEGORY_CONFIGS) {
      categoryMap.set(category.sourceDir.toLowerCase(), new Map());
    }

    for (const entry of entries) {
      const relativeKey = normalizeGitArticleKey(entry.filePath ?? `${entry.id}.md`);
      const parts = relativeKey.split('/');
      const dirName = parts[0] ?? '';
      const filename = parts.slice(1).join('/');
      const categoryConfig = CATEGORY_CONFIGS.find(
        (item) => item.sourceDir.toLowerCase() === dirName.toLowerCase()
      );

      if (!categoryConfig || !filename) {
        continue;
      }

      const groupedArticles = categoryMap.get(categoryConfig.sourceDir.toLowerCase())!;
      const localeKey = detectLocaleFromFilename(filename);
      const baseName = stripLanguageSuffix(filename);
      const { date, lastUpdated } = getArticleDates(relativeKey);
      const entryDate = entry.data.date ? entry.data.date.toISOString().slice(0, 10) : date;

      if (!groupedArticles.has(baseName)) {
        groupedArticles.set(baseName, {
          baseName,
          slug: baseName,
          categorySlug: categoryConfig.slug,
          date: entryDate,
          lastUpdated,
          translations: {}
        });
      }

      const articleGroup = groupedArticles.get(baseName)!;
      articleGroup.date = articleGroup.date || entryDate;
      if (new Date(lastUpdated).getTime() > new Date(articleGroup.lastUpdated).getTime()) {
        articleGroup.lastUpdated = lastUpdated;
      }

      articleGroup.translations[localeKey] = {
        localeKey,
        title: entry.data.title?.trim() || baseName,
        description: entry.data.description?.trim() || buildExcerpt(entry.body ?? ''),
        date: entryDate,
        lastUpdated,
        readingMinutes: estimateReadingMinutes(entry.body ?? ''),
        entry
      };
    }

    const categories: CategoryData[] = CATEGORY_CONFIGS
      .map((config) => {
        const grouped = categoryMap.get(config.sourceDir.toLowerCase())!;
        const articles = Array.from(grouped.values()).sort((left, right) =>
          compareArticles(config.slug, left, right)
        );
        const latestUpdate = articles.reduce((latest, article) => {
          return new Date(article.lastUpdated).getTime() > new Date(latest).getTime()
            ? article.lastUpdated
            : latest;
        }, new Date().toISOString());

        return {
          ...config,
          articles,
          articleCount: articles.length,
          latestUpdate
        };
      })
      .sort((left, right) => right.order - left.order);

    const latestUpdate = categories.reduce((latest, category) => {
      return new Date(category.latestUpdate).getTime() > new Date(latest).getTime()
        ? category.latestUpdate
        : latest;
    }, new Date().toISOString());

    return {
      categories,
      latestUpdate
    };
  })();

  return docsIndexPromise;
}
