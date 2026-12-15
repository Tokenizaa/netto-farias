import fs from 'fs';
import path from 'path';
import type {
  ContactSubmission,
  EditorialProjectData,
  MergedProject,
  SiteContactSettings,
  SyncMetadata,
  VercelTechnicalData,
} from '../src/types/portfolio.ts';
import { VERIFIED_SEED_ENTRIES } from './seedCatalog.ts';

export interface AdminAuthRecord {
  passwordHash?: string;
  salt?: string;
  claimedAt?: string;
}

export interface StoreState {
  catalogVersion?: number;
  vercelCache: {
    projects: VercelTechnicalData[];
    mode: 'vercel_api' | 'verified_seed';
    lastSyncAt: string | null;
    lastSyncStatus: 'idle' | 'success' | 'error' | 'not_configured';
    lastSyncError: string | null;
    newProjectsDetected: number;
    removedProjectsDetected: number;
  };
  editorial: Record<string, EditorialProjectData>;
  siteSettings: SiteContactSettings & {
    autoSyncIntervalMinutes: number;
  };
  contactMessages: ContactSubmission[];
  adminAuth: AdminAuthRecord;
}

const CURRENT_CATALOG_VERSION = 4;
const EXCLUDED_PROJECT_NAMES = new Set(['defesai-shop', 'defesai_shop', 'defesaishop']);

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'portfolio-store.json');
const FALLBACK_TMP_PATH = '/tmp/nf-portfolio-store.json';

function createInitialState(): StoreState {
  const editorial: Record<string, EditorialProjectData> = {};
  const projects: VercelTechnicalData[] = [];

  for (const entry of VERIFIED_SEED_ENTRIES) {
    projects.push(entry.technical);
    editorial[entry.technical.key] = entry.editorial;
  }

  return {
    catalogVersion: CURRENT_CATALOG_VERSION,
    vercelCache: {
      projects,
      mode: 'verified_seed',
      lastSyncAt: null,
      lastSyncStatus: process.env.VERCEL_TOKEN ? 'idle' : 'not_configured',
      lastSyncError: null,
      newProjectsDetected: 0,
      removedProjectsDetected: 0,
    },
    editorial,
    siteSettings: {
      email: process.env.CONTACT_EMAIL || '',
      whatsapp: process.env.CONTACT_WHATSAPP || '',
      linkedin: process.env.CONTACT_LINKEDIN || '',
      github: process.env.CONTACT_GITHUB || '',
      availabilityNote:
        'Disponível para contratação independente em projetos específicos, demandas recorrentes, integrações e parceria técnica com agências e equipes de produto.',
      location: 'Brasil · Atendimento remoto nacional e internacional',
      autoSyncIntervalMinutes: 0,
    },
    contactMessages: [],
    adminAuth: {},
  };
}

let memoryState: StoreState | null = null;
let activeStoreFile = STORE_PATH;

function ensureDirWritable(dir: string): boolean {
  try {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.accessSync(dir, fs.constants.W_OK);
    return true;
  } catch {
    return false;
  }
}

export function isExcludedProjectName(name: string): boolean {
  const normalized = name.trim().toLowerCase();
  return EXCLUDED_PROJECT_NAMES.has(normalized) || normalized.includes('defesai-shop');
}

export function loadStore(): StoreState {
  if (memoryState) {
    return memoryState;
  }

  const candidatePaths = [STORE_PATH, FALLBACK_TMP_PATH];
  for (const p of candidatePaths) {
    try {
      if (fs.existsSync(p)) {
        const raw = fs.readFileSync(p, 'utf8');
        const parsed = JSON.parse(raw) as Partial<StoreState>;
        const base = createInitialState();

        const isOutdatedSeed =
          (parsed.catalogVersion ?? 0) < CURRENT_CATALOG_VERSION &&
          parsed.vercelCache?.mode !== 'vercel_api';

        if (isOutdatedSeed) {
          // Upgrade cleanly to the 13-project captured catalog while keeping user settings, messages, and admin auth
          memoryState = {
            ...base,
            siteSettings: {
              ...base.siteSettings,
              ...(parsed.siteSettings || {}),
            },
            contactMessages: Array.isArray(parsed.contactMessages)
              ? parsed.contactMessages
              : [],
            adminAuth: parsed.adminAuth || {},
          };
          activeStoreFile = p;
          saveStore(memoryState);
          return memoryState;
        }

        const vercelCache = parsed.vercelCache || base.vercelCache;
        vercelCache.projects = vercelCache.projects.filter(
          (proj) => !isExcludedProjectName(proj.name)
        );

        memoryState = {
          catalogVersion: CURRENT_CATALOG_VERSION,
          vercelCache,
          editorial: { ...base.editorial, ...(parsed.editorial || {}) },
          siteSettings: {
            ...base.siteSettings,
            ...(parsed.siteSettings || {}),
          },
          contactMessages: Array.isArray(parsed.contactMessages)
            ? parsed.contactMessages
            : [],
          adminAuth: parsed.adminAuth || {},
        };
        activeStoreFile = p;
        return memoryState;
      }
    } catch {
      // Ignore corrupt read and try next
    }
  }

  memoryState = createInitialState();
  saveStore(memoryState);
  return memoryState;
}

export function saveStore(state: StoreState): void {
  memoryState = state;
  const serialized = JSON.stringify(state, null, 2);

  if (ensureDirWritable(DATA_DIR)) {
    activeStoreFile = STORE_PATH;
  } else {
    activeStoreFile = FALLBACK_TMP_PATH;
  }

  try {
    const tmpFile = `${activeStoreFile}.tmp`;
    fs.writeFileSync(tmpFile, serialized, 'utf8');
    fs.renameSync(tmpFile, activeStoreFile);
  } catch {
    // Keep memory state even if disk persistence is restricted
  }
}

export function getMergedProjects(options?: {
  includeHidden?: boolean;
}): MergedProject[] {
  const store = loadStore();
  const includeHidden = options?.includeHidden ?? false;

  const merged: MergedProject[] = store.vercelCache.projects
    .filter((tech) => !isExcludedProjectName(tech.name))
    .map((tech) => {
      const ed = store.editorial[tech.key];
      if (ed) {
        return {
          key: tech.key,
          slug: ed.slug,
          technical: tech,
          editorial: {
            landingPagePublished: true,
            isPublicDemo: tech.publicAccess === 'PUBLIC',
            demoUrl: ed.demoUrl || tech.primaryUrl || undefined,
            ...ed,
          },
        };
      }

      const fallbackSlug = tech.name
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/(^-|-$)/g, '');

      const defaultEd: EditorialProjectData = {
        key: tech.key,
        slug: fallbackSlug || tech.key,
        category: 'aplicacoes_web',
        editorialStatus:
          tech.publicAccess === 'SSO_PROTECTED' || tech.publicAccess === 'AUTH_REQUIRED'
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
        displayOrder: 999,
        media: [],
        needsEditorialDetails: true,
        updatedAt: new Date().toISOString(),
      };

      return {
        key: tech.key,
        slug: defaultEd.slug,
        technical: tech,
        editorial: defaultEd,
      };
    });

  const filtered = includeHidden
    ? merged
    : merged.filter((item) => item.editorial.visible);

  return filtered.sort((a, b) => {
    if (a.editorial.displayOrder !== b.editorial.displayOrder) {
      return a.editorial.displayOrder - b.editorial.displayOrder;
    }
    const aTime = a.technical.updatedAt ?? 0;
    const bTime = b.technical.updatedAt ?? 0;
    return bTime - aTime;
  });
}

export function findProjectBySlugOrAlias(
  projects: MergedProject[],
  slugOrName: string
): MergedProject | null {
  const target = slugOrName.trim().toLowerCase();
  if (!target) return null;
  return (
    projects.find(
      (p) =>
        p.slug.toLowerCase() === target ||
        p.technical.name.toLowerCase() === target ||
        (p.editorial.aliases || []).some((a) => a.toLowerCase() === target)
    ) || null
  );
}

export function getSyncMetadata(): SyncMetadata {
  const store = loadStore();
  return {
    vercelConfigured: Boolean(process.env.VERCEL_TOKEN?.trim()),
    teamConfigured: Boolean(process.env.VERCEL_TEAM_ID?.trim()),
    mode: store.vercelCache.mode,
    lastSyncAt: store.vercelCache.lastSyncAt,
    lastSyncStatus: store.vercelCache.lastSyncStatus,
    lastSyncError: store.vercelCache.lastSyncError,
    totalProjects: store.vercelCache.projects.length,
    newProjectsDetected: store.vercelCache.newProjectsDetected,
    removedProjectsDetected: store.vercelCache.removedProjectsDetected,
    autoSyncIntervalMinutes: store.siteSettings.autoSyncIntervalMinutes,
  };
}

export function getPublicSiteSettings(): SiteContactSettings {
  const store = loadStore();
  return {
    email: process.env.CONTACT_EMAIL?.trim() || store.siteSettings.email || '',
    whatsapp: process.env.CONTACT_WHATSAPP?.trim() || store.siteSettings.whatsapp || '',
    linkedin: process.env.CONTACT_LINKEDIN?.trim() || store.siteSettings.linkedin || '',
    github: process.env.CONTACT_GITHUB?.trim() || store.siteSettings.github || '',
    availabilityNote: store.siteSettings.availabilityNote,
    location: store.siteSettings.location,
  };
}
