import authorsData from '../data/authors.json';

interface Env {
  ASSETS: Fetcher;
}

interface PluginMasterItem {
  Name?: string;
  InternalName?: string;
  AssemblyVersion?: string;
  TestingAssemblyVersion?: string;
  DalamudApiLevel?: number | string;
  LastUpdate?: number | string;
  DownloadCount?: number;
}

interface GitHubAsset {
  name?: string;
  size?: number;
  browser_download_url?: string;
  content_type?: string;
}

interface GitHubRelease {
  tag_name?: string;
  name?: string;
  published_at?: string;
  html_url?: string;
  body?: string;
  assets?: GitHubAsset[];
}

const DR_PLUGINMASTER_URL = 'https://plugins.atmoomen.top/pluginmaster.json';
const SOIL_LATEST_RELEASE_API = 'https://api.github.com/repos/AtmoOmen/FFXIVQuickLauncher/releases/latest';
const SOIL_RELEASES_FALLBACK_URL = 'https://github.com/AtmoOmen/FFXIVQuickLauncher/releases/latest';
const WORKER_USER_AGENT = 'dailyroutines-info-worker';

const ALLOWED_GITHUB_USERNAMES = new Set(
  authorsData.authors
    .map((item) => item.github.trim().replace(/\/+$/, '').split('/').pop()?.toLowerCase() ?? '')
    .filter(Boolean)
);

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

function jsonResponse(data: unknown, status = 200, cacheControl = 'no-store'): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': cacheControl,
      ...CORS_HEADERS
    }
  });
}

function selectPrimarySoilAsset(assets: GitHubAsset[]): GitHubAsset | null {
  const validAssets = assets.filter((asset) => {
    const name = asset.name?.toLowerCase() ?? '';
    return (
      Boolean(asset.browser_download_url) &&
      !name.endsWith('.sha256') &&
      !name.endsWith('.txt') &&
      !name.endsWith('.sig')
    );
  });

  return (
    validAssets.find((asset) => asset.name?.toLowerCase().endsWith('setup.exe')) ??
    validAssets.find((asset) => asset.name?.toLowerCase().endsWith('.exe')) ??
    validAssets.find((asset) => asset.name?.toLowerCase().endsWith('.zip')) ??
    validAssets[0] ??
    null
  );
}

async function fetchLatestSoilRelease(): Promise<{
  tagName: string;
  name: string;
  publishedAt: string;
  htmlUrl: string;
  body: string;
  asset: {
    name: string;
    size: number;
    downloadUrl: string;
    proxyDownloadUrl: string;
  } | null;
}> {
  const response = await fetch(SOIL_LATEST_RELEASE_API, {
    headers: {
      'User-Agent': WORKER_USER_AGENT,
      Accept: 'application/vnd.github+json'
    },
    cf: {
      cacheTtl: 300,
      cacheEverything: true
    }
  });

  if (!response.ok) {
    throw new Error(`GitHub API responded with ${response.status}`);
  }

  const release = (await response.json()) as GitHubRelease;
  const primary = selectPrimarySoilAsset(release.assets ?? []);

  return {
    tagName: release.tag_name ?? '',
    name: release.name ?? release.tag_name ?? 'Latest',
    publishedAt: release.published_at ?? '',
    htmlUrl: release.html_url ?? SOIL_RELEASES_FALLBACK_URL,
    body: release.body ?? '',
    asset:
      primary && primary.browser_download_url && primary.name
        ? {
            name: primary.name,
            size: primary.size ?? 0,
            downloadUrl: primary.browser_download_url,
            proxyDownloadUrl: '/api/soil/download'
          }
        : null
  };
}

async function handleDrMeta(): Promise<Response> {
  try {
    const response = await fetch(DR_PLUGINMASTER_URL, {
      headers: {
        'User-Agent': WORKER_USER_AGENT,
        Accept: 'application/json'
      },
      cf: {
        cacheTtl: 300,
        cacheEverything: true
      }
    });

    if (!response.ok) {
      return jsonResponse({ ok: false, error: 'Upstream unavailable' }, 502);
    }

    const list = (await response.json()) as PluginMasterItem[];
    if (!Array.isArray(list) || list.length === 0) {
      return jsonResponse({ ok: false, error: 'Upstream unavailable' }, 502);
    }

    const target =
      list.find((item) => item.InternalName === 'DailyRoutines') ?? list[0];

    return jsonResponse(
      {
        ok: true,
        name: target.Name ?? 'Daily Routines',
        internalName: target.InternalName ?? 'DailyRoutines',
        assemblyVersion: target.AssemblyVersion ?? '',
        testingAssemblyVersion: target.TestingAssemblyVersion ?? '',
        dalamudApiLevel: target.DalamudApiLevel ?? '',
        lastUpdate: target.LastUpdate ?? '',
        downloadCount: target.DownloadCount ?? 0,
        repoUrl: DR_PLUGINMASTER_URL
      },
      200,
      'public, max-age=300, stale-while-revalidate=600'
    );
  } catch {
    return jsonResponse({ ok: false, error: 'Upstream unavailable' }, 502);
  }
}

async function handleSoilLatest(): Promise<Response> {
  try {
    const data = await fetchLatestSoilRelease();
    return jsonResponse(
      {
        ok: true,
        ...data
      },
      200,
      'public, max-age=300, stale-while-revalidate=600'
    );
  } catch {
    return jsonResponse({ ok: false, error: 'Upstream unavailable' }, 502);
  }
}

async function handleSoilDownload(method: string): Promise<Response> {
  try {
    const data = await fetchLatestSoilRelease();
    if (!data.asset) {
      return Response.redirect(data.htmlUrl || SOIL_RELEASES_FALLBACK_URL, 302);
    }

    const upstream = await fetch(data.asset.downloadUrl, {
      method: method === 'HEAD' ? 'HEAD' : 'GET',
      redirect: 'follow',
      headers: {
        'User-Agent': WORKER_USER_AGENT
      }
    });

    if (!upstream.ok) {
      return Response.redirect(data.htmlUrl || SOIL_RELEASES_FALLBACK_URL, 302);
    }

    const headers = new Headers();
    headers.set(
      'Content-Type',
      upstream.headers.get('Content-Type') ?? 'application/octet-stream'
    );
    const contentLength = upstream.headers.get('Content-Length');
    if (contentLength) {
      headers.set('Content-Length', contentLength);
    }
    const safeFilename = data.asset.name.replace(/["\\\r\n]/g, '_');
    headers.set('Content-Disposition', `attachment; filename="${safeFilename}"`);
    headers.set('Cache-Control', 'public, max-age=300');
    Object.entries(CORS_HEADERS).forEach(([key, value]) => headers.set(key, value));

    return new Response(method === 'HEAD' ? null : upstream.body, {
      status: 200,
      headers
    });
  } catch {
    return Response.redirect(SOIL_RELEASES_FALLBACK_URL, 302);
  }
}

async function handleAvatarProxy(username: string, size: 96 | 160): Promise<Response> {
  if (!/^[a-zA-Z0-9-]{1,39}$/.test(username)) {
    return jsonResponse({ error: 'Not Found' }, 404);
  }

  if (!ALLOWED_GITHUB_USERNAMES.has(username.toLowerCase())) {
    return jsonResponse({ error: 'Not Found' }, 404);
  }

  try {
    const upstream = await fetch(`https://avatars.githubusercontent.com/${encodeURIComponent(username)}?s=${size}`, {
      redirect: 'follow',
      headers: {
        'User-Agent': WORKER_USER_AGENT
      },
      cf: {
        cacheTtl: 86400,
        cacheEverything: true
      }
    });

    if (!upstream.ok || !upstream.body) {
      return jsonResponse({ error: 'Not Found' }, 404);
    }

    const headers = new Headers();
    headers.set('Content-Type', upstream.headers.get('Content-Type') ?? 'image/png');
    headers.set('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
    Object.entries(CORS_HEADERS).forEach(([key, value]) => headers.set(key, value));

    return new Response(upstream.body, {
      status: 200,
      headers
    });
  } catch {
    return jsonResponse({ error: 'Avatar unavailable' }, 502);
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname.startsWith('/api/')) {
      if (request.method === 'OPTIONS') {
        return new Response(null, { status: 204, headers: CORS_HEADERS });
      }

      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return jsonResponse({ error: 'Method Not Allowed' }, 405);
      }

      if (url.pathname === '/api/health') {
        return jsonResponse({
          ok: true,
          service: 'dailyroutines-info',
          timestamp: new Date().toISOString()
        });
      }

      if (url.pathname === '/api/authors') {
        return jsonResponse(
          authorsData,
          200,
          'public, max-age=300, stale-while-revalidate=600'
        );
      }

      if (url.pathname === '/api/dr/meta') {
        return handleDrMeta();
      }

      if (url.pathname === '/api/soil/latest') {
        return handleSoilLatest();
      }

      if (url.pathname === '/api/soil/download') {
        return handleSoilDownload(request.method);
      }

      if (url.pathname.startsWith('/api/avatar/')) {
        const username = url.pathname.slice('/api/avatar/'.length).replace(/\/+$/, '');
        return handleAvatarProxy(username, url.searchParams.get('s') === '96' ? 96 : 160);
      }

      return jsonResponse({ error: 'Not Found' }, 404);
    }

    return env.ASSETS.fetch(request);
  }
};
