import type {
  EditorialProjectData,
  PublicAccessStatus,
  VercelDeployState,
  VercelDeploymentSummary,
  VercelTechnicalData,
} from '../src/types/portfolio.ts';
import { isExcludedProjectName, loadStore, saveStore } from './store.ts';

const VERCEL_API_BASE = 'https://api.vercel.com';

interface VercelApiProject {
  id: string;
  name: string;
  framework?: string | null;
  createdAt?: number;
  updatedAt?: number;
  link?: {
    type?: string;
    repo?: string;
    org?: string;
    productionBranch?: string;
  };
  targets?: {
    production?: {
      id?: string;
      url?: string;
      readyState?: string;
      createdAt?: number;
      alias?: string[];
    };
  };
  latestDeployments?: Array<{
    id?: string;
    uid?: string;
    url?: string;
    readyState?: string;
    state?: string;
    createdAt?: number;
    target?: string;
    alias?: string[];
  }>;
  alias?: Array<{ domain?: string }>;
}

interface VercelProjectsPage {
  projects: VercelApiProject[];
  pagination?: {
    count: number;
    next: number | null;
    prev: number | null;
  };
}

interface VercelDomainItem {
  name: string;
  verified?: boolean;
  redirect?: string | null;
}

interface VercelDeploymentItem {
  uid?: string;
  id?: string;
  url?: string;
  state?: string;
  readyState?: string;
  created?: number;
  createdAt?: number;
  target?: string;
  inspectorUrl?: string;
  errorCode?: string;
  errorMessage?: string;
}

function getVercelHeaders(): Record<string, string> {
  const token = process.env.VERCEL_TOKEN?.trim();
  if (!token) {
    throw new Error('VERCEL_TOKEN não configurado nas variáveis de ambiente.');
  }
  return {
    Authorization: `Bearer ${token}`,
    Accept: 'application/json',
  };
}

function buildVercelUrl(pathname: string, params: Record<string, string | number | undefined> = {}): string {
  const url = new URL(`${VERCEL_API_BASE}${pathname}`);
  const teamId = process.env.VERCEL_TEAM_ID?.trim();
  if (teamId) {
    url.searchParams.set('teamId', teamId);
  }
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== '') {
      url.searchParams.set(k, String(v));
    }
  }
  return url.toString();
}

async function vercelFetchJson<T>(url: string, attempt = 0): Promise<T> {
  const res = await fetch(url, {
    headers: getVercelHeaders(),
    signal: AbortSignal.timeout(10000),
  });

  if (res.status === 429 && attempt < 2) {
    const retryAfterSec = Number(res.headers.get('retry-after') || '2');
    const waitMs = Math.min(Math.max(retryAfterSec, 1), 5) * 1000;
    await new Promise((r) => setTimeout(r, waitMs));
    return vercelFetchJson<T>(url, attempt + 1);
  }

  if (res.status === 401 || res.status === 403) {
    throw new Error(
      `Falha de autenticação na API da Vercel (HTTP ${res.status}). Verifique VERCEL_TOKEN e VERCEL_TEAM_ID.`
    );
  }

  if (!res.ok) {
    let detail = '';
    try {
      const errBody = (await res.json()) as { error?: { message?: string } };
      detail = errBody?.error?.message ? `: ${errBody.error.message}` : '';
    } catch {
      // ignore parse error
    }
    throw new Error(`Erro na API da Vercel (HTTP ${res.status})${detail}`);
  }

  return (await res.json()) as T;
}

function normalizeDeployState(raw?: string): VercelDeployState {
  const upper = (raw || '').toUpperCase();
  if (
    upper === 'READY' ||
    upper === 'ERROR' ||
    upper === 'CANCELED' ||
    upper === 'BLOCKED' ||
    upper === 'BUILDING' ||
    upper === 'QUEUED' ||
    upper === 'INITIALIZING'
  ) {
    return upper;
  }
  return 'UNKNOWN';
}

function isSafeHttpsProbeUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      /^\d{1,3}(\.\d{1,3}){3}$/.test(host) ||
      host.includes(':')
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export async function probePublicUrl(rawUrl: string): Promise<{
  publicAccess: PublicAccessStatus;
  httpStatus: number | null;
  detectedTitle: string | null;
  detectedDescription: string | null;
  checkedAt: string;
}> {
  const checkedAt = new Date().toISOString();
  if (!isSafeHttpsProbeUrl(rawUrl)) {
    return {
      publicAccess: 'UNVERIFIED',
      httpStatus: null,
      detectedTitle: null,
      detectedDescription: null,
      checkedAt,
    };
  }

  try {
    const res = await fetch(rawUrl, {
      redirect: 'manual',
      signal: AbortSignal.timeout(5000),
      headers: {
        'User-Agent': 'NettoFariasPortfolioVerifier/1.0',
      },
    });

    const location = res.headers.get('location') || '';
    if (res.status >= 300 && res.status < 400) {
      if (
        location.includes('vercel.com/sso-api') ||
        location.includes('vercel.com/login')
      ) {
        return {
          publicAccess: 'SSO_PROTECTED',
          httpStatus: res.status,
          detectedTitle: null,
          detectedDescription: null,
          checkedAt,
        };
      }
      // Follow a single safe same-site/https redirect if not SSO
      if (location.startsWith('https://') && isSafeHttpsProbeUrl(location)) {
        const followRes = await fetch(location, {
          redirect: 'manual',
          signal: AbortSignal.timeout(5000),
        });
        if (followRes.status === 200) {
          const html = await followRes.text();
          return {
            publicAccess: 'PUBLIC',
            httpStatus: 200,
            ...extractHtmlMeta(html),
            checkedAt,
          };
        }
      }
      return {
        publicAccess: 'UNVERIFIED',
        httpStatus: res.status,
        detectedTitle: null,
        detectedDescription: null,
        checkedAt,
      };
    }

    if (res.status === 401 || res.status === 403) {
      return {
        publicAccess: 'AUTH_REQUIRED',
        httpStatus: res.status,
        detectedTitle: null,
        detectedDescription: null,
        checkedAt,
      };
    }

    if (res.status === 404 || res.status === 410 || res.status >= 500) {
      return {
        publicAccess: 'UNAVAILABLE',
        httpStatus: res.status,
        detectedTitle: null,
        detectedDescription: null,
        checkedAt,
      };
    }

    if (res.status === 200) {
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('text/html')) {
        const html = await res.text();
        return {
          publicAccess: 'PUBLIC',
          httpStatus: 200,
          ...extractHtmlMeta(html),
          checkedAt,
        };
      }
      return {
        publicAccess: 'PUBLIC',
        httpStatus: 200,
        detectedTitle: null,
        detectedDescription: null,
        checkedAt,
      };
    }

    return {
      publicAccess: 'UNVERIFIED',
      httpStatus: res.status,
      detectedTitle: null,
      detectedDescription: null,
      checkedAt,
    };
  } catch {
    return {
      publicAccess: 'UNAVAILABLE',
      httpStatus: null,
      detectedTitle: null,
      detectedDescription: null,
      checkedAt,
    };
  }
}

function extractHtmlMeta(html: string): {
  detectedTitle: string | null;
  detectedDescription: string | null;
} {
  const titleMatch = html.match(/<title[^>]*>([^<]{1,200})<\/title>/i);
  const descMatch =
    html.match(
      /<meta[^>]*name=["']description["'][^>]*content=["']([^"']{1,400})["']/i
    ) ||
    html.match(
      /<meta[^>]*content=["']([^"']{1,400})["'][^>]*name=["']description["']/i
    );

  return {
    detectedTitle: titleMatch ? decodeBasicHtmlEntities(titleMatch[1].trim()) : null,
    detectedDescription: descMatch ? decodeBasicHtmlEntities(descMatch[1].trim()) : null,
  };
}

function decodeBasicHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&bull;/g, '•')
    .replace(/&mdash;/g, '—')
    .replace(/&ndash;/g, '–')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function computeStem(name: string): string {
  return name
    .toLowerCase()
    .replace(/-v\d+(-\d+)?/g, '')
    .replace(/-(eta|lovat|chi|red|three|two|one|alpha|beta|test|old|new|backup)$/g, '')
    .replace(/[^a-z0-9]/g, '');
}

async function runWithConcurrency<T, R>(
  items: T[],
  concurrency: number,
  worker: (item: T) => Promise<R>
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let index = 0;

  async function next(): Promise<void> {
    while (index < items.length) {
      const current = index++;
      results[current] = await worker(items[current]);
    }
  }

  const runners = Array.from({ length: Math.min(concurrency, items.length) }, () =>
    next()
  );
  await Promise.all(runners);
  return results;
}

async function fetchAllProjectsPaginated(): Promise<VercelApiProject[]> {
  const all: VercelApiProject[] = [];
  let until: number | undefined;
  let pages = 0;

  while (pages < 50) {
    pages += 1;
    const url = buildVercelUrl('/v9/projects', {
      limit: 100,
      until,
    });
    const page = await vercelFetchJson<VercelProjectsPage>(url);
    if (Array.isArray(page.projects) && page.projects.length > 0) {
      all.push(...page.projects);
    }
    if (!page.pagination?.next) {
      break;
    }
    until = page.pagination.next;
  }

  return all;
}

async function enrichVercelProject(
  baseProj: VercelApiProject,
  probePublic: boolean
): Promise<VercelTechnicalData> {
  // 1. Project details (GET /v9/projects/{idOrName})
  let details: VercelApiProject = baseProj;
  try {
    details = await vercelFetchJson<VercelApiProject>(
      buildVercelUrl(`/v9/projects/${encodeURIComponent(baseProj.id)}`)
    );
  } catch {
    // Keep baseProj if detail call fails transiently
  }

  // 2. Project domains (GET /v9/projects/{idOrName}/domains)
  const domainSet = new Set<string>();
  try {
    const domainsRes = await vercelFetchJson<{ domains?: VercelDomainItem[] }>(
      buildVercelUrl(`/v9/projects/${encodeURIComponent(baseProj.id)}/domains`)
    );
    for (const d of domainsRes.domains || []) {
      if (d.name) domainSet.add(d.name);
    }
  } catch {
    // Fallback to targets/alias
  }

  for (const a of details.alias || []) {
    if (a.domain) domainSet.add(a.domain);
  }
  for (const a of details.targets?.production?.alias || []) {
    if (a) domainSet.add(a);
  }
  if (domainSet.size === 0 && details.targets?.production?.url) {
    domainSet.add(details.targets.production.url);
  }

  const domains = Array.from(domainSet);
  const preferredDomain =
    domains.find((d) => !d.endsWith('.vercel.app')) ||
    domains.find((d) => d.endsWith('.vercel.app')) ||
    `${details.name}.vercel.app`;
  const primaryUrl = preferredDomain ? `https://${preferredDomain}` : null;

  // 3. Deployment history (GET /v6/deployments)
  let latestDeployment: VercelDeploymentSummary | null = null;
  let recentDeploymentsCount = 0;

  try {
    const depRes = await vercelFetchJson<{ deployments?: VercelDeploymentItem[] }>(
      buildVercelUrl('/v6/deployments', {
        projectId: baseProj.id,
        limit: 5,
      })
    );
    const deps = depRes.deployments || [];
    recentDeploymentsCount = deps.length;
    const latest = deps[0];
    if (latest) {
      const depId = latest.uid || latest.id || '';
      let depDetail: VercelDeploymentItem = latest;
      if (depId) {
        try {
          depDetail = await vercelFetchJson<VercelDeploymentItem>(
            buildVercelUrl(`/v13/deployments/${encodeURIComponent(depId)}`)
          );
        } catch {
          // Keep summary item
        }
      }
      latestDeployment = {
        id: depId,
        url: depDetail.url || latest.url || preferredDomain,
        state: normalizeDeployState(
          depDetail.readyState || depDetail.state || latest.readyState || latest.state
        ),
        readyState: depDetail.readyState || latest.readyState,
        createdAt: depDetail.createdAt || latest.created || Date.now(),
        target: depDetail.target || latest.target,
        inspectorUrl: depDetail.inspectorUrl,
        errorCode: depDetail.errorCode,
        errorMessage: depDetail.errorMessage,
      };
    }
  } catch {
    const fallbackLatest = details.latestDeployments?.[0];
    if (fallbackLatest) {
      latestDeployment = {
        id: fallbackLatest.id || fallbackLatest.uid || '',
        url: fallbackLatest.url || preferredDomain,
        state: normalizeDeployState(fallbackLatest.readyState || fallbackLatest.state),
        readyState: fallbackLatest.readyState,
        createdAt: fallbackLatest.createdAt || Date.now(),
        target: fallbackLatest.target,
      };
      recentDeploymentsCount = details.latestDeployments?.length || 1;
    }
  }

  // 4. Optional public URL accessibility probe (does NOT bypass SSO)
  let publicAccess: PublicAccessStatus = 'UNVERIFIED';
  let publicAccessCheckedAt: string | null = null;
  let publicHttpStatus: number | null = null;
  let detectedTitle: string | null = null;
  let detectedDescription: string | null = null;

  if (latestDeployment?.state === 'ERROR' || latestDeployment?.state === 'CANCELED') {
    publicAccess = 'UNAVAILABLE';
  } else if (probePublic && primaryUrl) {
    const probe = await probePublicUrl(primaryUrl);
    publicAccess = probe.publicAccess;
    publicAccessCheckedAt = probe.checkedAt;
    publicHttpStatus = probe.httpStatus;
    detectedTitle = probe.detectedTitle;
    detectedDescription = probe.detectedDescription;
  }

  const gitRepo = details.link?.repo
    ? {
        type: details.link.type || 'git',
        repo: details.link.org
          ? `${details.link.org}/${details.link.repo}`
          : details.link.repo,
        branch: details.link.productionBranch,
      }
    : null;

  return {
    key: `vercel:${details.id}`,
    vercelId: details.id,
    name: details.name,
    framework: details.framework || null,
    domains,
    primaryUrl,
    gitRepo,
    createdAt: details.createdAt || null,
    updatedAt: details.updatedAt || null,
    latestDeployment,
    recentDeploymentsCount,
    publicAccess,
    publicAccessCheckedAt,
    publicHttpStatus,
    detectedTitle,
    detectedDescription,
    removedFromVercel: false,
    duplicateGroup: null,
    dataSource: 'vercel_api',
  };
}

export interface SyncResult {
  ok: boolean;
  totalProjects: number;
  newProjectsDetected: number;
  removedProjectsDetected: number;
  error?: string;
}

let syncInFlight: Promise<SyncResult> | null = null;

export async function syncVercelProjects(options?: {
  probePublicUrls?: boolean;
}): Promise<SyncResult> {
  if (syncInFlight) {
    return syncInFlight;
  }
  syncInFlight = syncVercelProjectsInternal(options).finally(() => {
    syncInFlight = null;
  });
  return syncInFlight;
}

async function syncVercelProjectsInternal(options?: {
  probePublicUrls?: boolean;
}): Promise<SyncResult> {
  const probePublic = options?.probePublicUrls ?? true;
  const store = loadStore();

  if (!process.env.VERCEL_TOKEN?.trim()) {
    store.vercelCache.lastSyncStatus = 'not_configured';
    store.vercelCache.lastSyncError =
      'VERCEL_TOKEN não configurado nas variáveis de ambiente do servidor.';
    saveStore(store);
    return {
      ok: false,
      totalProjects: store.vercelCache.projects.length,
      newProjectsDetected: 0,
      removedProjectsDetected: 0,
      error: store.vercelCache.lastSyncError,
    };
  }

  try {
    const rawProjects = (await fetchAllProjectsPaginated()).filter(
      (proj) => !isExcludedProjectName(proj.name)
    );
    const enriched = await runWithConcurrency(rawProjects, 5, (proj) =>
      enrichVercelProject(proj, probePublic)
    );

    // Detect duplicate / versioned stems without deleting anything
    const stemCounts = new Map<string, number>();
    for (const p of enriched) {
      const stem = computeStem(p.name);
      if (stem.length >= 3) {
        stemCounts.set(stem, (stemCounts.get(stem) || 0) + 1);
      }
    }
    for (const p of enriched) {
      const stem = computeStem(p.name);
      if ((stemCounts.get(stem) || 0) > 1) {
        p.duplicateGroup = stem;
      }
    }

    // Preserve and migrate editorial curation by vercelId, matching name, or matching domain
    const previousTechByKey = new Map(
      store.vercelCache.projects.map((p) => [p.key, p])
    );
    const seedEditorialList = Object.values(store.editorial);

    let newCount = 0;
    const syncedKeys = new Set<string>();
    const nextOrderStart =
      Object.values(store.editorial).reduce(
        (max, ed) => Math.max(max, ed.displayOrder || 0),
        0
      ) + 1;
    let nextOrder = nextOrderStart;

    for (const tech of enriched) {
      syncedKeys.add(tech.key);

      if (!store.editorial[tech.key]) {
        // Check if an existing editorial record (e.g. from verified seed) matches by name or domain
        const matchedSeed = seedEditorialList.find((ed) => {
          const prevTech = previousTechByKey.get(ed.key);
          if (!prevTech) return false;
          if (prevTech.name.toLowerCase() === tech.name.toLowerCase()) return true;
          return prevTech.domains.some((d) => tech.domains.includes(d));
        });

        if (matchedSeed) {
          const cloned: EditorialProjectData = {
            ...matchedSeed,
            key: tech.key,
          };
          store.editorial[tech.key] = cloned;
          if (matchedSeed.key.startsWith('seed:')) {
            delete store.editorial[matchedSeed.key];
          }
        } else {
          newCount += 1;
          const cleanSlug = tech.name
            .toLowerCase()
            .replace(/[^a-z0-9-]+/g, '-')
            .replace(/(^-|-$)/g, '');
          store.editorial[tech.key] = {
            key: tech.key,
            slug: cleanSlug || tech.key,
            customTitle: tech.detectedTitle || undefined,
            summary: tech.detectedDescription || undefined,
            category: 'aplicacoes_web',
            editorialStatus:
              tech.publicAccess === 'SSO_PROTECTED' ||
              tech.publicAccess === 'AUTH_REQUIRED'
                ? 'privado'
                : 'em_desenvolvimento',
            origin: 'proprio',
            accentTone: 'blue',
            demoUrl: tech.primaryUrl || undefined,
            isPublicDemo: tech.publicAccess === 'PUBLIC',
            landingPagePublished: true,
            visible: true,
            featured: false,
            hasCaseStudy: false,
            displayOrder: nextOrder++,
            media: [],
            needsEditorialDetails: !tech.detectedDescription,
            updatedAt: new Date().toISOString(),
          };
        }
      } else if (
        !probePublic &&
        previousTechByKey.has(tech.key)
      ) {
        // Preserve previous probe info when fast-syncing without probing
        const prev = previousTechByKey.get(tech.key)!;
        tech.publicAccess = prev.publicAccess;
        tech.publicAccessCheckedAt = prev.publicAccessCheckedAt;
        tech.publicHttpStatus = prev.publicHttpStatus;
        tech.detectedTitle = prev.detectedTitle;
        tech.detectedDescription = prev.detectedDescription;
      }
    }

    // Retain projects removed from Vercel if they have editorial records, marking removedFromVercel = true
    let removedCount = 0;
    const retainedRemoved: VercelTechnicalData[] = [];
    for (const prev of store.vercelCache.projects) {
      if (prev.dataSource === 'vercel_api' && !syncedKeys.has(prev.key)) {
        removedCount += 1;
        retainedRemoved.push({
          ...prev,
          removedFromVercel: true,
        });
      }
    }

    store.vercelCache = {
      projects: [...enriched, ...retainedRemoved],
      mode: 'vercel_api',
      lastSyncAt: new Date().toISOString(),
      lastSyncStatus: 'success',
      lastSyncError: null,
      newProjectsDetected: newCount,
      removedProjectsDetected: removedCount,
    };

    saveStore(store);

    return {
      ok: true,
      totalProjects: store.vercelCache.projects.length,
      newProjectsDetected: newCount,
      removedProjectsDetected: removedCount,
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Erro desconhecido ao sincronizar Vercel.';
    store.vercelCache.lastSyncStatus = 'error';
    store.vercelCache.lastSyncError = message;
    saveStore(store);
    return {
      ok: false,
      totalProjects: store.vercelCache.projects.length,
      newProjectsDetected: 0,
      removedProjectsDetected: 0,
      error: message,
    };
  }
}

let schedulerTimer: ReturnType<typeof setInterval> | null = null;

export function configureAutoSyncScheduler(): void {
  if (schedulerTimer) {
    clearInterval(schedulerTimer);
    schedulerTimer = null;
  }
  const store = loadStore();
  const mins = store.siteSettings.autoSyncIntervalMinutes;
  if (mins > 0 && process.env.VERCEL_TOKEN?.trim()) {
    schedulerTimer = setInterval(() => {
      void syncVercelProjects({ probePublicUrls: false });
    }, mins * 60 * 1000);
  }
}
