import express from 'express';
import {
  claimInitialAdminPassword,
  createSessionToken,
  extractBearerToken,
  isEnvAdminConfigured,
  needsFirstRunSetup,
  requireAdminAuth,
  verifyAdminPassword,
  verifySessionToken,
} from './auth.ts';
import {
  findProjectBySlugOrAlias,
  getMergedProjects,
  getPublicSiteSettings,
  getSyncMetadata,
  loadStore,
  saveStore,
} from './store.ts';
import {
  configureAutoSyncScheduler,
  probePublicUrl,
  syncVercelProjects,
} from './vercelService.ts';
import type {
  EditorialStatus,
  ProductAccentTone,
  ProjectCategory,
  ProjectOrigin,
} from '../src/types/portfolio.ts';

const VALID_CATEGORIES = new Set<ProjectCategory>([
  'erp_sistemas',
  'crm_vendas',
  'ia_agentes',
  'automacao_integracoes',
  'ecommerce_marketplaces',
  'aplicacoes_web',
  'ferramentas_dados',
]);

const VALID_STATUSES = new Set<EditorialStatus>([
  'concluido',
  'em_desenvolvimento',
  'experimental',
  'arquivado',
  'privado',
]);

const VALID_ORIGINS = new Set<ProjectOrigin>([
  'proprio',
  'cliente',
  'experimento',
  'parceria',
]);

const VALID_ACCENTS = new Set<ProductAccentTone>([
  'blue',
  'indigo',
  'emerald',
  'amber',
  'cyan',
  'slate',
]);

function isSafeMediaUrl(url: string): boolean {
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function createApiApp(): express.Express {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  // Trigger initial sync silently on boot only if VERCEL_TOKEN is configured and cache is still seed
  const initialStore = loadStore();
  if (
    process.env.VERCEL_TOKEN?.trim() &&
    initialStore.vercelCache.mode === 'verified_seed'
  ) {
    void syncVercelProjects({ probePublicUrls: true });
  }
  configureAutoSyncScheduler();

  // Healthcheck
  app.get('/api/health', (_req, res) => {
    const syncMeta = getSyncMetadata();
    res.json({
      ok: true,
      vercelConfigured: syncMeta.vercelConfigured,
      mode: syncMeta.mode,
      totalProjects: syncMeta.totalProjects,
      lastSyncAt: syncMeta.lastSyncAt,
    });
  });

  // Public catalog
  app.get('/api/projects', (_req, res) => {
    const projects = getMergedProjects({ includeHidden: false });
    const syncMeta = getSyncMetadata();
    res.json({
      projects,
      syncMeta,
    });
  });

  // Public single case study / landing page by slug or alias
  app.get('/api/projects/:slug', (req, res) => {
    const slug = String(req.params.slug || '').trim();
    const projects = getMergedProjects({ includeHidden: false });
    const found = findProjectBySlugOrAlias(projects, slug);
    if (!found || found.editorial.landingPagePublished === false) {
      res.status(404).json({ error: 'Projeto não encontrado.' });
      return;
    }
    res.json({ project: found });
  });

  // Public site profile & configurable contact settings
  app.get('/api/site', (_req, res) => {
    res.json({
      contact: getPublicSiteSettings(),
    });
  });

  // Public contact form submission
  app.post('/api/contact', (req, res) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const contact = typeof body.contact === 'string' ? body.contact.trim() : '';
    const audienceType =
      body.audienceType === 'empresa' ||
      body.audienceType === 'agencia' ||
      body.audienceType === 'cliente'
        ? body.audienceType
        : 'cliente';
    const opportunityType =
      body.opportunityType === 'clt' ||
      body.opportunityType === 'pj' ||
      body.opportunityType === 'projeto_exclusivo' ||
      body.opportunityType === 'freelancer' ||
      body.opportunityType === 'parceria'
        ? body.opportunityType
        : 'nao_informado';
    const serviceInterest =
      typeof body.serviceInterest === 'string'
        ? body.serviceInterest.trim().slice(0, 120)
        : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (name.length < 2 || name.length > 120) {
      res.status(400).json({ error: 'Informe um nome válido.' });
      return;
    }
    if (contact.length < 4 || contact.length > 160) {
      res.status(400).json({ error: 'Informe seu e-mail ou WhatsApp para retorno.' });
      return;
    }
    if (message.length < 10 || message.length > 3000) {
      res.status(400).json({
        error: 'Descreva sua necessidade ou projeto com pelo menos 10 caracteres.',
      });
      return;
    }

    const store = loadStore();
    const submission = {
      id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name,
      contact,
      audienceType,
      opportunityType,
      serviceInterest,
      message,
      createdAt: new Date().toISOString(),
    } as const;

    store.contactMessages = [submission, ...store.contactMessages].slice(0, 100);
    saveStore(store);

    res.status(201).json({
      ok: true,
      id: submission.id,
      message: 'Mensagem registrada com sucesso.',
    });
  });

  // Admin auth status
  app.get('/api/admin/auth/status', (req, res) => {
    const token = extractBearerToken(req);
    res.json({
      authenticated: verifySessionToken(token),
      envPasswordConfigured: isEnvAdminConfigured(),
      needsFirstRunSetup: needsFirstRunSetup(),
    });
  });

  // One-time first-run password claim (only active when ADMIN_PASSWORD env is empty and no password claimed yet)
  app.post('/api/admin/auth/claim', (req, res) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const password = typeof body.password === 'string' ? body.password : '';
    const result = claimInitialAdminPassword(password);
    if (!result.ok) {
      res.status(400).json({ error: result.error });
      return;
    }
    const token = createSessionToken();
    res.json({
      ok: true,
      token,
    });
  });

  // Admin login
  app.post('/api/admin/auth/login', (req, res) => {
    if (needsFirstRunSetup()) {
      res.status(409).json({
        error: 'Defina a senha inicial de administração antes de fazer login.',
      });
      return;
    }
    const body = (req.body || {}) as Record<string, unknown>;
    const password = typeof body.password === 'string' ? body.password : '';
    if (!verifyAdminPassword(password)) {
      res.status(401).json({ error: 'Senha inválida.' });
      return;
    }
    const token = createSessionToken();
    res.json({
      ok: true,
      token,
    });
  });

  app.post('/api/admin/auth/logout', (_req, res) => {
    res.json({ ok: true });
  });

  // Protected Admin Catalog
  app.get('/api/admin/catalog', requireAdminAuth, (_req, res) => {
    const store = loadStore();
    const projects = getMergedProjects({ includeHidden: true });
    const syncMeta = getSyncMetadata();
    res.json({
      projects,
      syncMeta,
      siteSettings: store.siteSettings,
      contactMessages: store.contactMessages,
      envStatus: {
        vercelToken: Boolean(process.env.VERCEL_TOKEN?.trim()),
        vercelTeamId: Boolean(process.env.VERCEL_TEAM_ID?.trim()),
        adminPasswordEnv: isEnvAdminConfigured(),
      },
    });
  });

  // Trigger manual Vercel API full paginated sync
  app.post('/api/admin/vercel/sync', requireAdminAuth, async (req, res) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const probePublicUrls =
      typeof body.probePublicUrls === 'boolean' ? body.probePublicUrls : true;
    const result = await syncVercelProjects({ probePublicUrls });
    const projects = getMergedProjects({ includeHidden: true });
    const syncMeta = getSyncMetadata();

    if (!result.ok) {
      res.status(result.error?.includes('VERCEL_TOKEN') ? 400 : 502).json({
        ...result,
        projects,
        syncMeta,
      });
      return;
    }

    res.json({
      ...result,
      projects,
      syncMeta,
    });
  });

  // Probe public accessibility for a single project
  app.post('/api/admin/vercel/probe/:key', requireAdminAuth, async (req, res) => {
    const key = decodeURIComponent(String(req.params.key || ''));
    const store = loadStore();
    const tech = store.vercelCache.projects.find((p) => p.key === key);
    if (!tech) {
      res.status(404).json({ error: 'Projeto não encontrado.' });
      return;
    }
    if (!tech.primaryUrl) {
      res.status(400).json({ error: 'Projeto sem domínio associado.' });
      return;
    }

    const probe = await probePublicUrl(tech.primaryUrl);
    tech.publicAccess = probe.publicAccess;
    tech.publicAccessCheckedAt = probe.checkedAt;
    tech.publicHttpStatus = probe.httpStatus;
    if (probe.detectedTitle) tech.detectedTitle = probe.detectedTitle;
    if (probe.detectedDescription) tech.detectedDescription = probe.detectedDescription;
    saveStore(store);

    res.json({
      ok: true,
      technical: tech,
    });
  });

  // Update editorial curation for a project (never modifies technical Vercel fields)
  app.patch('/api/admin/projects/:key', requireAdminAuth, (req, res) => {
    const key = decodeURIComponent(String(req.params.key || ''));
    const store = loadStore();
    const tech = store.vercelCache.projects.find((p) => p.key === key);
    if (!tech) {
      res.status(404).json({ error: 'Projeto não encontrado no catálogo.' });
      return;
    }

    const body = (req.body || {}) as Record<string, unknown>;
    const existing = store.editorial[key] || {
      key,
      slug: tech.name.toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
      category: 'aplicacoes_web' as ProjectCategory,
      editorialStatus: 'em_desenvolvimento' as EditorialStatus,
      origin: 'proprio' as ProjectOrigin,
      visible: true,
      featured: false,
      hasCaseStudy: false,
      displayOrder: 999,
      media: [],
      needsEditorialDetails: true,
      updatedAt: new Date().toISOString(),
    };

    const next = { ...existing };

    if (typeof body.slug === 'string' && body.slug.trim()) {
      next.slug = body.slug
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/(^-|-$)/g, '');
    }
    if (typeof body.customTitle === 'string') {
      next.customTitle = body.customTitle.trim() || undefined;
    }
    if (typeof body.valueProposition === 'string') {
      next.valueProposition = body.valueProposition.trim() || undefined;
    }
    if (typeof body.summary === 'string') {
      next.summary = body.summary.trim() || undefined;
    }
    if (typeof body.problem === 'string') {
      next.problem = body.problem.trim() || undefined;
    }
    if (typeof body.solution === 'string') {
      next.solution = body.solution.trim() || undefined;
    }
    if (typeof body.architecture === 'string') {
      next.architecture = body.architecture.trim() || undefined;
    }
    if (typeof body.myRole === 'string') {
      next.myRole = body.myRole.trim() || undefined;
    }
    if (typeof body.resultsEvidence === 'string') {
      next.resultsEvidence = body.resultsEvidence.trim() || undefined;
    }
    if (Array.isArray(body.implementedFeatures)) {
      next.implementedFeatures = body.implementedFeatures
        .filter((x): x is string => typeof x === 'string')
        .map((x) => x.trim())
        .filter(Boolean);
    }
    if (Array.isArray(body.benefits)) {
      next.benefits = body.benefits
        .filter((x): x is string => typeof x === 'string')
        .map((x) => x.trim())
        .filter(Boolean);
    }
    if (Array.isArray(body.technologies)) {
      next.technologies = body.technologies
        .filter((x): x is string => typeof x === 'string')
        .map((x) => x.trim())
        .filter(Boolean);
    }
    if (
      typeof body.category === 'string' &&
      VALID_CATEGORIES.has(body.category as ProjectCategory)
    ) {
      next.category = body.category as ProjectCategory;
    }
    if (
      typeof body.editorialStatus === 'string' &&
      VALID_STATUSES.has(body.editorialStatus as EditorialStatus)
    ) {
      next.editorialStatus = body.editorialStatus as EditorialStatus;
    }
    if (
      typeof body.origin === 'string' &&
      VALID_ORIGINS.has(body.origin as ProjectOrigin)
    ) {
      next.origin = body.origin as ProjectOrigin;
    }
    if (
      typeof body.accentTone === 'string' &&
      VALID_ACCENTS.has(body.accentTone as ProductAccentTone)
    ) {
      next.accentTone = body.accentTone as ProductAccentTone;
    }
    if (typeof body.coverImage === 'string') {
      const trimmedCover = body.coverImage.trim();
      next.coverImage =
        trimmedCover && isSafeMediaUrl(trimmedCover) ? trimmedCover : undefined;
    }
    if (typeof body.demoUrl === 'string') {
      const trimmedDemo = body.demoUrl.trim();
      next.demoUrl =
        trimmedDemo && isSafeMediaUrl(trimmedDemo) ? trimmedDemo : undefined;
    }
    if (typeof body.requiresLogin === 'boolean') {
      next.requiresLogin = body.requiresLogin;
    }
    if (typeof body.isPublicDemo === 'boolean') {
      next.isPublicDemo = body.isPublicDemo;
    }
    if (typeof body.landingPagePublished === 'boolean') {
      next.landingPagePublished = body.landingPagePublished;
    }
    if (typeof body.visible === 'boolean') {
      next.visible = body.visible;
    }
    if (typeof body.featured === 'boolean') {
      next.featured = body.featured;
    }
    if (typeof body.hasCaseStudy === 'boolean') {
      next.hasCaseStudy = body.hasCaseStudy;
    }
    if (typeof body.displayOrder === 'number' && Number.isFinite(body.displayOrder)) {
      next.displayOrder = Math.max(0, Math.round(body.displayOrder));
    }
    if (Array.isArray(body.media)) {
      next.media = body.media
        .filter((m): m is Record<string, unknown> => Boolean(m && typeof m === 'object'))
        .filter((m) => typeof m.url === 'string' && isSafeMediaUrl(m.url))
        .map((m) => ({
          type: (m.type === 'video' ? 'video' : 'image') as 'image' | 'video',
          url: String(m.url).trim(),
          caption: typeof m.caption === 'string' ? m.caption.trim() : undefined,
        }));
    }
    if (typeof body.needsEditorialDetails === 'boolean') {
      next.needsEditorialDetails = body.needsEditorialDetails;
    } else {
      next.needsEditorialDetails = !next.summary;
    }

    next.updatedAt = new Date().toISOString();
    store.editorial[key] = next;
    saveStore(store);

    res.json({
      ok: true,
      editorial: next,
    });
  });

  // Update site contact settings & auto-sync schedule
  app.patch('/api/admin/site', requireAdminAuth, (req, res) => {
    const store = loadStore();
    const body = (req.body || {}) as Record<string, unknown>;

    if (typeof body.email === 'string') store.siteSettings.email = body.email.trim();
    if (typeof body.whatsapp === 'string')
      store.siteSettings.whatsapp = body.whatsapp.trim();
    if (typeof body.linkedin === 'string')
      store.siteSettings.linkedin = body.linkedin.trim();
    if (typeof body.github === 'string') store.siteSettings.github = body.github.trim();
    if (typeof body.availabilityNote === 'string') {
      store.siteSettings.availabilityNote = body.availabilityNote.trim();
    }
    if (typeof body.location === 'string') {
      store.siteSettings.location = body.location.trim();
    }
    if (
      typeof body.autoSyncIntervalMinutes === 'number' &&
      [0, 15, 60, 360].includes(body.autoSyncIntervalMinutes)
    ) {
      store.siteSettings.autoSyncIntervalMinutes = body.autoSyncIntervalMinutes;
    }

    saveStore(store);
    configureAutoSyncScheduler();

    res.json({
      ok: true,
      siteSettings: store.siteSettings,
    });
  });

  // Delete a contact submission
  app.delete('/api/admin/messages/:id', requireAdminAuth, (req, res) => {
    const id = String(req.params.id || '');
    const store = loadStore();
    store.contactMessages = store.contactMessages.filter((m) => m.id !== id);
    saveStore(store);
    res.json({ ok: true });
  });

  // Centralized API error handler
  app.use(
    (
      err: unknown,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction
    ) => {
      const msg = err instanceof Error ? err.message : 'Erro interno do servidor.';
      res.status(500).json({ error: msg });
    }
  );

  return app;
}
