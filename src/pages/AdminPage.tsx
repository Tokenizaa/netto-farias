import {
  Check,
  Eye,
  EyeOff,
  Globe,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  CATEGORY_LABELS,
  EDITORIAL_STATUS_LABELS,
  ORIGIN_LABELS,
  type ContactSubmission,
  type EditorialStatus,
  type MergedProject,
  type ProductAccentTone,
  type ProjectCategory,
  type ProjectMediaItem,
  type ProjectOrigin,
  type SiteContactSettings,
  type SyncMetadata,
} from '../types/portfolio.ts';
import {
  formatPtBrDateTime,
  getAccessStatusLabel,
  getDeployStateLabel,
  getProjectDisplayTitle,
} from '../utils/projectHelpers.ts';

interface AdminPageProps {
  onCatalogUpdated: () => void;
}

interface AuthStatus {
  authenticated: boolean;
  envPasswordConfigured: boolean;
  needsFirstRunSetup: boolean;
}

interface AdminCatalogResponse {
  projects: MergedProject[];
  syncMeta: SyncMetadata;
  siteSettings: SiteContactSettings & { autoSyncIntervalMinutes: number };
  contactMessages: ContactSubmission[];
  envStatus: {
    vercelToken: boolean;
    vercelTeamId: boolean;
    adminPasswordEnv: boolean;
  };
}

export function AdminPage({ onCatalogUpdated }: AdminPageProps) {
  // Session token kept strictly in JS memory (never localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<AuthStatus | null>(null);
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [catalog, setCatalog] = useState<AdminCatalogResponse | null>(null);
  const [loadingCatalog, setLoadingCatalog] = useState(false);
  const [activeTab, setActiveTab] = useState<'catalog' | 'settings' | 'deploy'>(
    'catalog'
  );

  // Sync states
  const [syncing, setSyncing] = useState(false);
  const [probeOnSync, setProbeOnSync] = useState(true);
  const [syncBanner, setSyncBanner] = useState<string | null>(null);

  // Catalog filters
  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState<
    'all' | 'hidden' | 'pending' | 'duplicates' | 'errors' | 'removed'
  >('all');

  // Selected project editor
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftSlug, setDraftSlug] = useState('');
  const [draftValueProposition, setDraftValueProposition] = useState('');
  const [draftSummary, setDraftSummary] = useState('');
  const [draftProblem, setDraftProblem] = useState('');
  const [draftSolution, setDraftSolution] = useState('');
  const [draftArchitecture, setDraftArchitecture] = useState('');
  const [draftFeatures, setDraftFeatures] = useState('');
  const [draftBenefits, setDraftBenefits] = useState('');
  const [draftTechnologies, setDraftTechnologies] = useState('');
  const [draftRole, setDraftRole] = useState('');
  const [draftResults, setDraftResults] = useState('');
  const [draftCategory, setDraftCategory] =
    useState<ProjectCategory>('aplicacoes_web');
  const [draftStatus, setDraftStatus] =
    useState<EditorialStatus>('em_desenvolvimento');
  const [draftOrigin, setDraftOrigin] = useState<ProjectOrigin>('proprio');
  const [draftAccentTone, setDraftAccentTone] =
    useState<ProductAccentTone>('blue');
  const [draftCoverImage, setDraftCoverImage] = useState('');
  const [draftDemoUrl, setDraftDemoUrl] = useState('');
  const [draftRequiresLogin, setDraftRequiresLogin] = useState(false);
  const [draftIsPublicDemo, setDraftIsPublicDemo] = useState(true);
  const [draftLandingPagePublished, setDraftLandingPagePublished] =
    useState(true);
  const [draftOrder, setDraftOrder] = useState(1);
  const [draftVisible, setDraftVisible] = useState(true);
  const [draftFeatured, setDraftFeatured] = useState(false);
  const [draftHasCaseStudy, setDraftHasCaseStudy] = useState(false);
  const [draftMedia, setDraftMedia] = useState<ProjectMediaItem[]>([]);
  const [savingEdit, setSavingEdit] = useState(false);
  const [probingUrl, setProbingUrl] = useState(false);

  // Site Settings draft
  const [siteDraft, setSiteDraft] = useState({
    email: '',
    whatsapp: '',
    linkedin: '',
    github: '',
    availabilityNote: '',
    location: '',
    autoSyncIntervalMinutes: 0,
  });
  const [savingSite, setSavingSite] = useState(false);

  const checkAuthStatus = useCallback(async (currentToken: string | null) => {
    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/auth/status', {
        headers: currentToken ? { Authorization: `Bearer ${currentToken}` } : {},
      });
      const data = (await res.json()) as AuthStatus;
      setAuthStatus(data);
    } catch {
      setAuthError('Falha ao verificar status de autenticação.');
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const fetchAdminCatalog = useCallback(
    async (bearer: string) => {
      setLoadingCatalog(true);
      try {
        const res = await fetch('/api/admin/catalog', {
          headers: { Authorization: `Bearer ${bearer}` },
        });
        if (res.status === 401) {
          setToken(null);
          await checkAuthStatus(null);
          return;
        }
        const data = (await res.json()) as AdminCatalogResponse;
        setCatalog(data);
        setSiteDraft({
          email: data.siteSettings.email || '',
          whatsapp: data.siteSettings.whatsapp || '',
          linkedin: data.siteSettings.linkedin || '',
          github: data.siteSettings.github || '',
          availabilityNote: data.siteSettings.availabilityNote || '',
          location: data.siteSettings.location || '',
          autoSyncIntervalMinutes: data.siteSettings.autoSyncIntervalMinutes || 0,
        });
      } finally {
        setLoadingCatalog(false);
      }
    },
    [checkAuthStatus]
  );

  useEffect(() => {
    void checkAuthStatus(token);
  }, [checkAuthStatus, token]);

  useEffect(() => {
    if (token) {
      void fetchAdminCatalog(token);
    }
  }, [token, fetchAdminCatalog]);

  async function handleClaimFirstPassword(e: FormEvent) {
    e.preventDefault();
    setAuthError(null);
    if (passwordInput.length < 8) {
      setAuthError('A senha inicial precisa ter no mínimo 8 caracteres.');
      return;
    }
    if (passwordInput !== confirmPasswordInput) {
      setAuthError('As senhas digitadas não conferem.');
      return;
    }
    try {
      const res = await fetch('/api/admin/auth/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Erro ao configurar senha inicial.');
        return;
      }
      setPasswordInput('');
      setConfirmPasswordInput('');
      setToken(data.token);
    } catch {
      setAuthError('Erro de conexão ao definir senha.');
    }
  }

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setAuthError(null);
    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Senha incorreta.');
        return;
      }
      setPasswordInput('');
      setToken(data.token);
    } catch {
      setAuthError('Erro de conexão ao autenticar.');
    }
  }

  async function handleSyncVercel() {
    if (!token) return;
    setSyncing(true);
    setSyncBanner(null);
    try {
      const res = await fetch('/api/admin/vercel/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ probePublicUrls: probeOnSync }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        totalProjects?: number;
        newProjectsDetected?: number;
        removedProjectsDetected?: number;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setSyncBanner(data.error || 'Falha na sincronização com a Vercel.');
      } else {
        setSyncBanner(
          `Sincronização concluída: ${data.totalProjects} projetos carregados (${data.newProjectsDetected} novos detectados, ${data.removedProjectsDetected} removidos preservados).`
        );
      }
      await fetchAdminCatalog(token);
      onCatalogUpdated();
    } catch {
      setSyncBanner('Erro de rede ao acionar sincronização com a Vercel.');
    } finally {
      setSyncing(false);
    }
  }

  function openEditor(proj: MergedProject) {
    setEditingKey(proj.key);
    setDraftTitle(proj.editorial.customTitle || proj.technical.detectedTitle || '');
    setDraftSlug(proj.editorial.slug);
    setDraftValueProposition(proj.editorial.valueProposition || '');
    setDraftSummary(
      proj.editorial.summary || proj.technical.detectedDescription || ''
    );
    setDraftProblem(proj.editorial.problem || '');
    setDraftSolution(proj.editorial.solution || '');
    setDraftArchitecture(proj.editorial.architecture || '');
    setDraftFeatures((proj.editorial.implementedFeatures || []).join('\n'));
    setDraftBenefits((proj.editorial.benefits || []).join('\n'));
    setDraftTechnologies((proj.editorial.technologies || []).join(', '));
    setDraftRole(proj.editorial.myRole || '');
    setDraftResults(proj.editorial.resultsEvidence || '');
    setDraftCategory(proj.editorial.category);
    setDraftStatus(proj.editorial.editorialStatus);
    setDraftOrigin(proj.editorial.origin);
    setDraftAccentTone(proj.editorial.accentTone || 'blue');
    setDraftCoverImage(proj.editorial.coverImage || '');
    setDraftDemoUrl(proj.editorial.demoUrl || proj.technical.primaryUrl || '');
    setDraftRequiresLogin(Boolean(proj.editorial.requiresLogin));
    setDraftIsPublicDemo(proj.editorial.isPublicDemo !== false);
    setDraftLandingPagePublished(proj.editorial.landingPagePublished !== false);
    setDraftOrder(proj.editorial.displayOrder ?? 1);
    setDraftVisible(proj.editorial.visible);
    setDraftFeatured(proj.editorial.featured);
    setDraftHasCaseStudy(proj.editorial.hasCaseStudy);
    setDraftMedia(proj.editorial.media || []);
  }

  async function saveEditor(e: FormEvent) {
    e.preventDefault();
    if (!token || !editingKey) return;
    setSavingEdit(true);

    try {
      const res = await fetch(
        `/api/admin/projects/${encodeURIComponent(editingKey)}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            customTitle: draftTitle,
            slug: draftSlug,
            valueProposition: draftValueProposition,
            summary: draftSummary,
            problem: draftProblem,
            solution: draftSolution,
            architecture: draftArchitecture,
            implementedFeatures: draftFeatures
              .split('\n')
              .map((s) => s.trim())
              .filter(Boolean),
            benefits: draftBenefits
              .split('\n')
              .map((s) => s.trim())
              .filter(Boolean),
            technologies: draftTechnologies
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean),
            myRole: draftRole,
            resultsEvidence: draftResults,
            category: draftCategory,
            editorialStatus: draftStatus,
            origin: draftOrigin,
            accentTone: draftAccentTone,
            coverImage: draftCoverImage,
            demoUrl: draftDemoUrl,
            requiresLogin: draftRequiresLogin,
            isPublicDemo: draftIsPublicDemo,
            landingPagePublished: draftLandingPagePublished,
            displayOrder: Number(draftOrder) || 0,
            visible: draftVisible,
            featured: draftFeatured,
            hasCaseStudy: draftHasCaseStudy,
            media: draftMedia,
            needsEditorialDetails: !draftSummary.trim(),
          }),
        }
      );

      if (res.ok) {
        await fetchAdminCatalog(token);
        onCatalogUpdated();
        setEditingKey(null);
      }
    } finally {
      setSavingEdit(false);
    }
  }

  async function quickPatchProject(
    key: string,
    patch: Partial<{ visible: boolean; featured: boolean }>
  ) {
    if (!token) return;
    const res = await fetch(`/api/admin/projects/${encodeURIComponent(key)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      await fetchAdminCatalog(token);
      onCatalogUpdated();
    }
  }

  async function handleProbeSingleUrl(key: string) {
    if (!token) return;
    setProbingUrl(true);
    try {
      await fetch(`/api/admin/vercel/probe/${encodeURIComponent(key)}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      await fetchAdminCatalog(token);
      onCatalogUpdated();
    } finally {
      setProbingUrl(false);
    }
  }

  async function handleSaveSiteSettings(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setSavingSite(true);
    try {
      await fetch('/api/admin/site', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(siteDraft),
      });
      await fetchAdminCatalog(token);
      onCatalogUpdated();
      setSyncBanner('Configurações de contato e agendamento salvas.');
    } finally {
      setSavingSite(false);
    }
  }

  async function handleDeleteMessage(id: string) {
    if (!token) return;
    await fetch(`/api/admin/messages/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    await fetchAdminCatalog(token);
  }

  const filteredProjects = useMemo(() => {
    const list = catalog?.projects || [];
    const q = search.trim().toLowerCase();
    return list.filter((p) => {
      if (filterMode === 'hidden' && p.editorial.visible) return false;
      if (filterMode === 'pending' && !p.editorial.needsEditorialDetails)
        return false;
      if (filterMode === 'duplicates' && !p.technical.duplicateGroup)
        return false;
      if (
        filterMode === 'errors' &&
        p.technical.latestDeployment?.state !== 'ERROR' &&
        p.technical.latestDeployment?.state !== 'CANCELED'
      ) {
        return false;
      }
      if (filterMode === 'removed' && !p.technical.removedFromVercel)
        return false;

      if (q) {
        const hay = [
          getProjectDisplayTitle(p),
          p.technical.name,
          p.technical.framework || '',
          ...p.technical.domains,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [catalog, search, filterMode]);

  const editingProject = useMemo(
    () => catalog?.projects.find((p) => p.key === editingKey) || null,
    [catalog, editingKey]
  );

  // Loading auth gate
  if (authLoading) {
    return (
      <main className="mx-auto max-w-md px-4 py-20">
        <div className="h-48 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#0B0F17]" />
      </main>
    );
  }

  // Unauthenticated gate (First-run Claim OR Login)
  if (!token) {
    return (
      <main className="mx-auto max-w-md px-4 py-16">
        <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-white/[0.08] dark:bg-[#0B0F17]">
          <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
            <Lock className="h-4 w-4" />
            <span className="text-xs font-semibold">Área Protegida</span>
          </div>

          {authStatus?.needsFirstRunSetup ? (
            <>
              <h1 className="mt-2 font-display text-2xl font-semibold text-slate-950 dark:text-white">
                Configurar senha inicial da curadoria
              </h1>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                A variável <code className="font-mono">ADMIN_PASSWORD</code> não
                está definida no ambiente. Defina uma senha inicial (mínimo 8
                caracteres) para proteger a curadoria. Você também pode definir{' '}
                <code className="font-mono">ADMIN_PASSWORD</code> nos segredos do
                servidor para sobrescrevê-la.
              </p>

              <form onSubmit={handleClaimFirstPassword} className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Nova senha administrativa
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-white/10 dark:bg-[#06080D] dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Confirmar senha
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={confirmPasswordInput}
                    onChange={(e) => setConfirmPasswordInput(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-white/10 dark:bg-[#06080D] dark:text-white"
                  />
                </div>

                {authError && (
                  <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  className="min-h-[44px] w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
                >
                  Salvar senha e acessar curadoria
                </button>
              </form>
            </>
          ) : (
            <>
              <h1 className="mt-2 font-display text-2xl font-semibold text-slate-950 dark:text-white">
                Curadoria Administrativa
              </h1>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                Informe sua senha para sincronizar projetos da Vercel, editar
                estudos de caso, controlar visibilidade e gerenciar contatos.
              </p>

              <form onSubmit={handleLogin} className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Senha administrativa
                  </label>
                  <input
                    type="password"
                    required
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-white/10 dark:bg-[#06080D] dark:text-white"
                  />
                </div>

                {authError && (
                  <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  className="min-h-[44px] w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
                >
                  Entrar na curadoria
                </button>
              </form>
            </>
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      {/* Admin Top Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-6 dark:border-white/[0.08] sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
            Estúdio de curadoria e sincronização Vercel
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-slate-950 dark:text-white sm:text-3xl">
            Catálogo Completo e Controle Editorial
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setToken(null)}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:bg-[#0B0F17] dark:text-slate-200 dark:hover:bg-white/[0.06] self-start sm:self-auto"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Encerrar sessão</span>
        </button>
      </div>

      {/* Vercel Sync Console */}
      <section className="mt-6 rounded-xl border border-slate-200/90 bg-white p-5 dark:border-white/[0.08] dark:bg-[#0B0F17]">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
              <span>
                VERCEL_TOKEN:{' '}
                <strong
                  className={
                    catalog?.envStatus.vercelToken
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-amber-600 dark:text-amber-400'
                  }
                >
                  {catalog?.envStatus.vercelToken
                    ? 'Configurado no servidor'
                    : 'Não configurado'}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                VERCEL_TEAM_ID:{' '}
                <strong>
                  {catalog?.envStatus.vercelTeamId ? 'Configurado' : 'Conta pessoal / padrão'}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                Total catalogado: {catalog?.syncMeta.totalProjects ?? 0}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Última sincronização:{' '}
              {formatPtBrDateTime(catalog?.syncMeta.lastSyncAt)} · Dados
              editoriais (descrições, categorias, imagens e visibilidade) são
              preservados separadamente.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
              <input
                type="checkbox"
                checked={probeOnSync}
                onChange={(e) => setProbeOnSync(e.target.checked)}
                className="rounded border-slate-300"
              />
              <span>Verificar acesso SSO/público</span>
            </label>

            <button
              type="button"
              onClick={handleSyncVercel}
              disabled={syncing}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-500 disabled:opacity-60 whitespace-nowrap"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
              <span>
                {syncing
                  ? 'Sincronizando todos os projetos...'
                  : 'Sincronizar projetos da Vercel'}
              </span>
            </button>
          </div>
        </div>

        {(syncBanner || catalog?.syncMeta.lastSyncError) && (
          <div className="mt-4 rounded-lg border border-blue-500/25 bg-blue-500/5 px-4 py-2.5 text-xs text-slate-700 dark:text-slate-200">
            {syncBanner || catalog?.syncMeta.lastSyncError}
          </div>
        )}
      </section>

      {/* Admin Tabs */}
      <div className="mt-6 flex flex-wrap gap-1.5 rounded-xl border border-slate-200/80 bg-white p-1.5 dark:border-white/[0.08] dark:bg-[#0B0F17]">
        <button
          type="button"
          onClick={() => setActiveTab('catalog')}
          className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
            activeTab === 'catalog'
              ? 'bg-blue-600 text-white'
              : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/[0.06]'
          }`}
        >
          Catálogo ({catalog?.projects.length ?? 0})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('settings')}
          className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
            activeTab === 'settings'
              ? 'bg-blue-600 text-white'
              : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/[0.06]'
          }`}
        >
          Contato, Mensagens ({catalog?.contactMessages.length ?? 0}) e Agendamento
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('deploy')}
          className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
            activeTab === 'deploy'
              ? 'bg-blue-600 text-white'
              : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/[0.06]'
          }`}
        >
          Guia de Publicação na Vercel
        </button>
      </div>

      {/* Tab 1: Catalog Management */}
      {activeTab === 'catalog' && (
        <section className="mt-6 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Pesquisar projeto por nome, domínio ou framework..."
                className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-white/10 dark:bg-[#0B0F17] dark:text-white"
              />
            </div>

            <select
              value={filterMode}
              onChange={(e) =>
                setFilterMode(
                  e.target.value as
                    | 'all'
                    | 'hidden'
                    | 'pending'
                    | 'duplicates'
                    | 'errors'
                    | 'removed'
                )
              }
              className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none dark:border-white/10 dark:bg-[#0B0F17] dark:text-white"
            >
              <option value="all">Todos os projetos</option>
              <option value="pending">Detalhes editoriais pendentes</option>
              <option value="hidden">Ocultos da vitrine pública</option>
              <option value="duplicates">Possíveis duplicados / versões</option>
              <option value="errors">Deploys com erro / cancelados</option>
              <option value="removed">Removidos da Vercel (preservados)</option>
            </select>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#0B0F17]">
            <table className="w-full min-w-[880px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 dark:border-white/[0.08] dark:text-slate-400">
                  <th className="px-4 py-3 font-medium">Ordem / Projeto</th>
                  <th className="px-4 py-3 font-medium">Categoria & Origem</th>
                  <th className="px-4 py-3 font-medium">Deploy & Acesso</th>
                  <th className="px-4 py-3 font-medium">Curadoria</th>
                  <th className="px-4 py-3 font-medium text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                {loadingCatalog ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                      Carregando catálogo administrativo...
                    </td>
                  </tr>
                ) : filteredProjects.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                      Nenhum projeto encontrado neste filtro.
                    </td>
                  </tr>
                ) : (
                  filteredProjects.map((proj) => (
                    <tr
                      key={proj.key}
                      className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02]"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                            #{proj.editorial.displayOrder}
                          </span>
                          <span className="font-display text-sm font-semibold text-slate-950 dark:text-white">
                            {getProjectDisplayTitle(proj)}
                          </span>
                        </div>
                        <div className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                          {proj.technical.name}
                          {proj.technical.duplicateGroup
                            ? ` · grupo: ${proj.technical.duplicateGroup}`
                            : ''}
                          {proj.technical.removedFromVercel
                            ? ' · removido da Vercel'
                            : ''}
                        </div>
                      </td>

                      <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                        <div>{CATEGORY_LABELS[proj.editorial.category]}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {ORIGIN_LABELS[proj.editorial.origin]} ·{' '}
                          {EDITORIAL_STATUS_LABELS[proj.editorial.editorialStatus]}
                        </div>
                      </td>

                      <td className="px-4 py-3 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                        <div>
                          {getDeployStateLabel(proj.technical.latestDeployment?.state)}{' '}
                          · {proj.technical.framework || 'N/D'}
                        </div>
                        <div className="text-slate-500 dark:text-slate-400">
                          {getAccessStatusLabel(proj.technical.publicAccess)}
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              quickPatchProject(proj.key, {
                                visible: !proj.editorial.visible,
                              })
                            }
                            title={
                              proj.editorial.visible
                                ? 'Visível na vitrine pública (clique para ocultar)'
                                : 'Oculto (clique para publicar)'
                            }
                            className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium ${
                              proj.editorial.visible
                                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                                : 'border-slate-200 text-slate-500 dark:border-white/10 dark:text-slate-400'
                            }`}
                          >
                            {proj.editorial.visible ? (
                              <>
                                <Eye className="h-3 w-3" />
                                <span>Público</span>
                              </>
                            ) : (
                              <>
                                <EyeOff className="h-3 w-3" />
                                <span>Oculto</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              quickPatchProject(proj.key, {
                                featured: !proj.editorial.featured,
                              })
                            }
                            title="Alternar destaque na página inicial"
                            className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium ${
                              proj.editorial.featured
                                ? 'border-blue-500/35 bg-blue-500/10 text-blue-600 dark:text-blue-400'
                                : 'border-slate-200 text-slate-500 dark:border-white/10 dark:text-slate-400'
                            }`}
                          >
                            <Star className="h-3 w-3" />
                            <span>Destaque</span>
                          </button>
                        </div>
                      </td>

                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => openEditor(proj)}
                          className="rounded-md bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-white/10 dark:hover:bg-white/20"
                        >
                          Editar curadoria
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Tab 2: Contact Settings & Messages */}
      {activeTab === 'settings' && (
        <section className="mt-6 grid gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleSaveSiteSettings}
            className="space-y-4 rounded-xl border border-slate-200/90 bg-white p-6 dark:border-white/[0.08] dark:bg-[#0B0F17] lg:col-span-6"
          >
            <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
              Canais de contato e sincronização programada
            </h2>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                WhatsApp (número com DDI ou link)
              </label>
              <input
                type="text"
                value={siteDraft.whatsapp}
                onChange={(e) =>
                  setSiteDraft({ ...siteDraft, whatsapp: e.target.value })
                }
                placeholder="Ex: +55 51 99999-9999"
                className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm dark:border-white/10 dark:bg-[#06080D] dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                E-mail comercial
              </label>
              <input
                type="email"
                value={siteDraft.email}
                onChange={(e) =>
                  setSiteDraft({ ...siteDraft, email: e.target.value })
                }
                placeholder="seu@email.com"
                className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm dark:border-white/10 dark:bg-[#06080D] dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                LinkedIn URL
              </label>
              <input
                type="url"
                value={siteDraft.linkedin}
                onChange={(e) =>
                  setSiteDraft({ ...siteDraft, linkedin: e.target.value })
                }
                placeholder="https://linkedin.com/in/..."
                className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm dark:border-white/10 dark:bg-[#06080D] dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                GitHub URL
              </label>
              <input
                type="url"
                value={siteDraft.github}
                onChange={(e) =>
                  setSiteDraft({ ...siteDraft, github: e.target.value })
                }
                placeholder="https://github.com/..."
                className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm dark:border-white/10 dark:bg-[#06080D] dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Nota de disponibilidade
              </label>
              <input
                type="text"
                value={siteDraft.availabilityNote}
                onChange={(e) =>
                  setSiteDraft({ ...siteDraft, availabilityNote: e.target.value })
                }
                className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm dark:border-white/10 dark:bg-[#06080D] dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Atualização programada da Vercel
              </label>
              <select
                value={siteDraft.autoSyncIntervalMinutes}
                onChange={(e) =>
                  setSiteDraft({
                    ...siteDraft,
                    autoSyncIntervalMinutes: Number(e.target.value),
                  })
                }
                className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm dark:border-white/10 dark:bg-[#06080D] dark:text-white"
              >
                <option value={0}>Somente manual</option>
                <option value={15}>A cada 15 minutos</option>
                <option value={60}>A cada 1 hora</option>
                <option value={360}>A cada 6 horas</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={savingSite}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
            >
              <Check className="h-3.5 w-3.5" />
              <span>{savingSite ? 'Salvando...' : 'Salvar configurações'}</span>
            </button>
          </form>

          <div className="rounded-xl border border-slate-200/90 bg-white p-6 dark:border-white/[0.08] dark:bg-[#0B0F17] lg:col-span-6">
            <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
              Mensagens recebidas ({catalog?.contactMessages.length ?? 0})
            </h2>

            {!catalog?.contactMessages.length ? (
              <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                Nenhuma mensagem registrada pelo formulário de contato ainda.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {catalog.contactMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className="rounded-lg border border-slate-200/80 p-4 text-xs dark:border-white/[0.08]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-slate-950 dark:text-white">
                          {msg.name} ·{' '}
                          <span className="font-normal text-blue-600 dark:text-blue-400">
                            {msg.audienceType === 'empresa' ? 'Empresa / Recrutamento' : msg.audienceType === 'agencia' ? 'Agência / Consultoria' : 'Cliente / Contratante'}
                          </span>
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                          {msg.contact} · {formatPtBrDateTime(msg.createdAt)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteMessage(msg.id)}
                        aria-label="Excluir mensagem"
                        className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-rose-600 dark:hover:bg-white/5"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="mt-2 font-medium text-blue-600 dark:text-blue-400">
                      Modalidade: {{
                        clt: 'Contratação CLT',
                        pj: 'Contratação PJ',
                        projeto_exclusivo: 'Projeto exclusivo',
                        freelancer: 'Freelancer / Projeto pontual',
                        parceria: 'Parceria técnica / White label',
                        nao_informado: 'Não informado (mensagem antiga)',
                      }[msg.opportunityType || 'nao_informado']}
                    </p>
                    {msg.serviceInterest && (
                      <p className="mt-2 font-medium text-slate-700 dark:text-slate-300">
                        Assunto: {msg.serviceInterest}
                      </p>
                    )}
                    <p className="mt-1.5 leading-relaxed text-slate-600 dark:text-slate-300">
                      {msg.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Tab 3: Vercel Production Deployment Guide */}
      {activeTab === 'deploy' && (
        <section className="mt-6 rounded-xl border border-slate-200/90 bg-white p-6 sm:p-8 dark:border-white/[0.08] dark:bg-[#0B0F17]">
          <h2 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
            Publicação do portfólio na Vercel
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Esta aplicação separa claramente o consumo de leitura da API da Vercel
            (para listar seus 59+ projetos) da publicação do próprio portfólio.
          </p>

          <ol className="mt-6 space-y-4 text-sm text-slate-700 dark:text-slate-300">
            <li>
              <strong>1. Conectar ao GitHub:</strong> Envie este repositório para o
              GitHub e importe-o na sua conta Vercel.
            </li>
            <li>
              <strong>2. Configurar variáveis secretas na Vercel:</strong> Em{' '}
              <em>Project Settings → Environment Variables</em>, defina{' '}
              <code className="font-mono">VERCEL_TOKEN</code> (token de leitura da
              conta), <code className="font-mono">VERCEL_TEAM_ID</code> (se os
              projetos pertencerem a um Team), e{' '}
              <code className="font-mono">ADMIN_PASSWORD</code> para proteger o
              acesso a <code className="font-mono">/admin</code>.
            </li>
            <li>
              <strong>3. Estrutura pronta para build e rotas:</strong> O arquivo{' '}
              <code className="font-mono">vercel.json</code> e a função{' '}
              <code className="font-mono">api/index.ts</code> roteiam{' '}
              <code className="font-mono">/api/*</code> para o backend Express
              enquanto o build estático Vite atende a SPA React.
            </li>
            <li>
              <strong>4. Persistência editorial em produção serverless:</strong>{' '}
              Como funções serverless na Vercel possuem sistema de arquivos
              efêmero, recomenda-se versionar alterações editoriais definitivas ou
              conectar armazenamento persistente caso edite dezenas de estudos de
              caso diretamente em produção.
            </li>
          </ol>
        </section>
      )}

      {/* Editorial Drawer / Modal */}
      {editingKey && editingProject && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-end bg-black/60 backdrop-blur-xs"
        >
          <div className="flex h-full w-full max-w-2xl flex-col overflow-y-auto border-l border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#0B0F17]">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4 dark:border-white/[0.08]">
              <div>
                <p className="font-mono text-xs text-blue-600 dark:text-blue-400">
                  {editingProject.technical.name}
                </p>
                <h2 className="mt-1 font-display text-xl font-semibold text-slate-950 dark:text-white">
                  Curadoria Editorial
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEditingKey(null)}
                aria-label="Fechar editor"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Technical Read-Only Summary */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200/80 bg-slate-50 p-3.5 text-xs dark:border-white/[0.08] dark:bg-[#06080D]">
              <div className="space-y-0.5 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                <div>
                  Domínio: {editingProject.technical.domains[0] || 'nenhum'}
                </div>
                <div>
                  Acesso: {getAccessStatusLabel(editingProject.technical.publicAccess)}{' '}
                  · Deploy:{' '}
                  {getDeployStateLabel(
                    editingProject.technical.latestDeployment?.state
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleProbeSingleUrl(editingKey)}
                disabled={probingUrl || !editingProject.technical.primaryUrl}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-100 disabled:opacity-50 dark:border-white/15 dark:bg-white/5 dark:text-white"
              >
                <Globe className="h-3.5 w-3.5" />
                <span>{probingUrl ? 'Verificando...' : 'Testar URL pública'}</span>
              </button>
            </div>

            <form onSubmit={saveEditor} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Título público
                  </label>
                  <input
                    type="text"
                    value={draftTitle}
                    onChange={(e) => setDraftTitle(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm dark:border-white/10 dark:bg-[#06080D] dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Slug da URL (/projetos/...)
                  </label>
                  <input
                    type="text"
                    value={draftSlug}
                    onChange={(e) => setDraftSlug(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 font-mono text-xs dark:border-white/10 dark:bg-[#06080D] dark:text-white"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Categoria
                  </label>
                  <select
                    value={draftCategory}
                    onChange={(e) =>
                      setDraftCategory(e.target.value as ProjectCategory)
                    }
                    className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs dark:border-white/10 dark:bg-[#06080D] dark:text-white"
                  >
                    {(Object.keys(CATEGORY_LABELS) as ProjectCategory[]).map(
                      (c) => (
                        <option key={c} value={c}>
                          {CATEGORY_LABELS[c]}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Status
                  </label>
                  <select
                    value={draftStatus}
                    onChange={(e) =>
                      setDraftStatus(e.target.value as EditorialStatus)
                    }
                    className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs dark:border-white/10 dark:bg-[#06080D] dark:text-white"
                  >
                    {(
                      Object.keys(EDITORIAL_STATUS_LABELS) as EditorialStatus[]
                    ).map((s) => (
                      <option key={s} value={s}>
                        {EDITORIAL_STATUS_LABELS[s]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Ordem
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={draftOrder}
                    onChange={(e) => setDraftOrder(Number(e.target.value))}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 font-mono text-xs dark:border-white/10 dark:bg-[#06080D] dark:text-white"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Origem do projeto
                  </label>
                  <select
                    value={draftOrigin}
                    onChange={(e) =>
                      setDraftOrigin(e.target.value as ProjectOrigin)
                    }
                    className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs dark:border-white/10 dark:bg-[#06080D] dark:text-white"
                  >
                    {(Object.keys(ORIGIN_LABELS) as ProjectOrigin[]).map((o) => (
                      <option key={o} value={o}>
                        {ORIGIN_LABELS[o]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Tom visual da landing page
                  </label>
                  <select
                    value={draftAccentTone}
                    onChange={(e) =>
                      setDraftAccentTone(e.target.value as ProductAccentTone)
                    }
                    className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs dark:border-white/10 dark:bg-[#06080D] dark:text-white"
                  >
                    <option value="blue">Azul estúdio</option>
                    <option value="indigo">Índigo técnico</option>
                    <option value="emerald">Esmeralda comercial</option>
                    <option value="amber">Âmbar marketplace</option>
                    <option value="cyan">Ciano dados</option>
                    <option value="slate">Grafite neutro</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-lg border border-slate-200/80 bg-slate-50/70 p-3 text-xs dark:border-white/[0.08] dark:bg-[#06080D]">
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={draftVisible}
                    onChange={(e) => setDraftVisible(e.target.checked)}
                  />
                  <span>Visível na vitrine</span>
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={draftFeatured}
                    onChange={(e) => setDraftFeatured(e.target.checked)}
                  />
                  <span>Destaque na Home</span>
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={draftLandingPagePublished}
                    onChange={(e) =>
                      setDraftLandingPagePublished(e.target.checked)
                    }
                  />
                  <span>Landing page publicada</span>
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={draftHasCaseStudy}
                    onChange={(e) => setDraftHasCaseStudy(e.target.checked)}
                  />
                  <span>Apresentação completa</span>
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={draftIsPublicDemo}
                    onChange={(e) => setDraftIsPublicDemo(e.target.checked)}
                  />
                  <span>Demonstração pública liberada</span>
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={draftRequiresLogin}
                    onChange={(e) => setDraftRequiresLogin(e.target.checked)}
                  />
                  <span>Abre na tela de login</span>
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    URL da imagem de capa real (opcional)
                  </label>
                  <input
                    type="text"
                    value={draftCoverImage}
                    onChange={(e) => setDraftCoverImage(e.target.value)}
                    placeholder="https://... ou /src/assets/..."
                    className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs dark:border-white/10 dark:bg-[#06080D] dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    URL da aplicação / demonstração
                  </label>
                  <input
                    type="text"
                    value={draftDemoUrl}
                    onChange={(e) => setDraftDemoUrl(e.target.value)}
                    placeholder="https://..."
                    className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 font-mono text-xs dark:border-white/10 dark:bg-[#06080D] dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Proposta de valor (Hero da landing page)
                </label>
                <textarea
                  rows={2}
                  value={draftValueProposition}
                  onChange={(e) => setDraftValueProposition(e.target.value)}
                  placeholder="Frase forte explicando o ganho comercial do produto."
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm dark:border-white/10 dark:bg-[#06080D] dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Resumo comercial do card
                </label>
                <textarea
                  rows={2}
                  value={draftSummary}
                  onChange={(e) => setDraftSummary(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm dark:border-white/10 dark:bg-[#06080D] dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  O problema que resolve
                </label>
                <textarea
                  rows={2}
                  value={draftProblem}
                  onChange={(e) => setDraftProblem(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm dark:border-white/10 dark:bg-[#06080D] dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  A solução desenvolvida
                </label>
                <textarea
                  rows={2}
                  value={draftSolution}
                  onChange={(e) => setDraftSolution(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm dark:border-white/10 dark:bg-[#06080D] dark:text-white"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Arquitetura e integrações
                  </label>
                  <textarea
                    rows={2}
                    value={draftArchitecture}
                    onChange={(e) => setDraftArchitecture(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs dark:border-white/10 dark:bg-[#06080D] dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Tecnologias confirmadas (separadas por vírgula)
                  </label>
                  <textarea
                    rows={2}
                    value={draftTechnologies}
                    onChange={(e) => setDraftTechnologies(e.target.value)}
                    placeholder="React, TypeScript, Node.js, Vercel"
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs dark:border-white/10 dark:bg-[#06080D] dark:text-white"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Funcionalidades implementadas (uma por linha)
                  </label>
                  <textarea
                    rows={3}
                    value={draftFeatures}
                    onChange={(e) => setDraftFeatures(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs dark:border-white/10 dark:bg-[#06080D] dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Benefícios práticos (um por linha)
                  </label>
                  <textarea
                    rows={3}
                    value={draftBenefits}
                    onChange={(e) => setDraftBenefits(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs dark:border-white/10 dark:bg-[#06080D] dark:text-white"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    5. Minha contribuição
                  </label>
                  <input
                    type="text"
                    value={draftRole}
                    onChange={(e) => setDraftRole(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs dark:border-white/10 dark:bg-[#06080D] dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    6. Evidências e resultados reais
                  </label>
                  <input
                    type="text"
                    value={draftResults}
                    onChange={(e) => setDraftResults(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs dark:border-white/10 dark:bg-[#06080D] dark:text-white"
                  />
                </div>
              </div>

              {/* Media Gallery Manager */}
              <div className="border-t border-slate-200 pt-4 dark:border-white/[0.08]">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Capturas de tela e vídeos
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setDraftMedia([
                        ...draftMedia,
                        { type: 'image', url: '', caption: '' },
                      ])
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Adicionar mídia</span>
                  </button>
                </div>

                <div className="mt-3 space-y-2">
                  {draftMedia.map((m, idx) => (
                    <div key={idx} className="grid gap-2 sm:grid-cols-12">
                      <select
                        value={m.type}
                        onChange={(e) => {
                          const copy = [...draftMedia];
                          copy[idx] = {
                            ...copy[idx],
                            type: e.target.value as 'image' | 'video',
                          };
                          setDraftMedia(copy);
                        }}
                        className="h-9 rounded border border-slate-200 bg-slate-50 px-2 text-xs dark:border-white/10 dark:bg-[#06080D] dark:text-white sm:col-span-2"
                      >
                        <option value="image">Imagem</option>
                        <option value="video">Vídeo</option>
                      </select>
                      <input
                        type="text"
                        placeholder="URL da imagem ou vídeo"
                        value={m.url}
                        onChange={(e) => {
                          const copy = [...draftMedia];
                          copy[idx] = { ...copy[idx], url: e.target.value };
                          setDraftMedia(copy);
                        }}
                        className="h-9 rounded border border-slate-200 bg-slate-50 px-2.5 text-xs dark:border-white/10 dark:bg-[#06080D] dark:text-white sm:col-span-5"
                      />
                      <input
                        type="text"
                        placeholder="Legenda opcional"
                        value={m.caption || ''}
                        onChange={(e) => {
                          const copy = [...draftMedia];
                          copy[idx] = { ...copy[idx], caption: e.target.value };
                          setDraftMedia(copy);
                        }}
                        className="h-9 rounded border border-slate-200 bg-slate-50 px-2.5 text-xs dark:border-white/10 dark:bg-[#06080D] dark:text-white sm:col-span-4"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setDraftMedia(draftMedia.filter((_, i) => i !== idx))
                        }
                        className="inline-flex h-9 items-center justify-center rounded border border-slate-200 text-slate-500 hover:text-rose-600 dark:border-white/10 sm:col-span-1"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4 dark:border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setEditingKey(null)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:text-slate-300"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="rounded-lg bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
                >
                  {savingEdit ? 'Salvando...' : 'Salvar alterações editoriais'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
