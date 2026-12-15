import {
  AlertCircle,
  ArrowUpRight,
  LayoutGrid,
  List,
  Lock,
  Search,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  CATEGORY_LABELS,
  EDITORIAL_STATUS_LABELS,
  ORIGIN_LABELS,
  type EditorialStatus,
  type MergedProject,
  type ProjectCategory,
  type ProjectOrigin,
  type SyncMetadata,
} from '../types/portfolio.ts';
import { ProjectCard } from '../components/ProjectCard.tsx';
import {
  formatPtBrDate,
  formatPtBrDateTime,
  getDeployStateLabel,
  getProjectDisplayTitle,
  isDemoPubliclyAccessible,
  sanitizeExternalHref,
} from '../utils/projectHelpers.ts';

interface ProjectsPageProps {
  projects: MergedProject[];
  syncMeta: SyncMetadata | null;
  loading: boolean;
  onOpenCaseStudy: (slug: string) => void;
  onRequestPrivateDemo: (projectTitle: string) => void;
  onNavigate: (path: string) => void;
}

const ALL_CATEGORIES = Object.keys(CATEGORY_LABELS) as ProjectCategory[];
const ALL_STATUSES = Object.keys(EDITORIAL_STATUS_LABELS) as EditorialStatus[];
const ALL_ORIGINS = Object.keys(ORIGIN_LABELS) as ProjectOrigin[];

export function ProjectsPage({
  projects,
  syncMeta,
  loading,
  onOpenCaseStudy,
  onRequestPrivateDemo,
  onNavigate,
}: ProjectsPageProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'all' | ProjectCategory>('all');
  const [status, setStatus] = useState<'all' | EditorialStatus>('all');
  const [origin, setOrigin] = useState<'all' | ProjectOrigin>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (category !== 'all' && p.editorial.category !== category) return false;
      if (status !== 'all' && p.editorial.editorialStatus !== status) return false;
      if (origin !== 'all' && p.editorial.origin !== origin) return false;

      if (q) {
        const haystack = [
          getProjectDisplayTitle(p),
          p.technical.name,
          p.editorial.summary || '',
          p.technical.detectedDescription || '',
          p.technical.framework || '',
          p.technical.gitRepo?.repo || '',
          ...p.technical.domains,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [projects, search, category, status, origin]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
      {/* Header */}
      <div className="border-b border-slate-200/80 pb-8 dark:border-white/[0.08]">
        <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
          Catálogo completo e transparente
        </p>
        <div className="mt-2 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
              Projetos e Sistemas
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Visão transparente dos projetos em operação, ferramentas próprias,
              sistemas de clientes e experimentos — com status real de deploy e
              acessibilidade verificada.
            </p>
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1 dark:border-white/10 dark:bg-[#0B0F17] shrink-0 self-start md:self-auto">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                viewMode === 'grid'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>Grade</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                viewMode === 'table'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              <span>Tabela técnica</span>
            </button>
          </div>
        </div>

        {/* Sync Status Notice */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-200/90 bg-white px-4 py-3 text-xs dark:border-white/[0.08] dark:bg-[#0B0F17]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-600 dark:text-slate-300">
            <span>
              Modo:{' '}
              <strong className="font-semibold text-slate-950 dark:text-white">
                {syncMeta?.mode === 'vercel_api'
                  ? 'Sincronização integral via API da Vercel'
                  : 'Catálogo inicial verificado (12 referências)'}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              Total listado: {filtered.length} de {projects.length}
            </span>
            {syncMeta?.lastSyncAt && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  Última sincronização: {formatPtBrDateTime(syncMeta.lastSyncAt)}
                </span>
              </>
            )}
          </div>

          {!syncMeta?.vercelConfigured && (
            <button
              type="button"
              onClick={() => onNavigate('/admin')}
              className="font-semibold text-blue-600 transition-colors hover:text-blue-500 dark:text-blue-400 whitespace-nowrap"
            >
              Configurar VERCEL_TOKEN na curadoria →
            </button>
          )}
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="mt-6 space-y-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nome, domínio, framework, repositório ou descrição..."
              aria-label="Buscar projetos"
              className="h-11 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-white/10 dark:bg-[#0B0F17] dark:text-white"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as 'all' | EditorialStatus)}
              aria-label="Filtrar por status de desenvolvimento"
              className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-blue-500 focus:outline-none dark:border-white/10 dark:bg-[#0B0F17] dark:text-slate-100"
            >
              <option value="all">Todos os status</option>
              {ALL_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {EDITORIAL_STATUS_LABELS[st]}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={origin}
              onChange={(e) => setOrigin(e.target.value as 'all' | ProjectOrigin)}
              aria-label="Filtrar por origem do projeto"
              className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-blue-500 focus:outline-none dark:border-white/10 dark:bg-[#0B0F17] dark:text-slate-100"
            >
              <option value="all">Todas as origens</option>
              {ALL_ORIGINS.map((orig) => (
                <option key={orig} value={orig}>
                  {ORIGIN_LABELS[orig]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Interactive Category Tabs */}
        <div
          role="tablist"
          aria-label="Filtrar por categoria"
          className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200/80 bg-white p-1.5 dark:border-white/[0.08] dark:bg-[#0B0F17]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={category === 'all'}
            onClick={() => setCategory('all')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              category === 'all'
                ? 'bg-blue-600 text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white'
            }`}
          >
            Todas ({projects.length})
          </button>
          {ALL_CATEGORIES.map((cat) => {
            const count = projects.filter((p) => p.editorial.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={category === cat}
                onClick={() => setCategory(cat)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  category === cat
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white'
                }`}
              >
                {CATEGORY_LABELS[cat]} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Content Area */}
      {loading ? (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-64 animate-pulse rounded-xl border border-slate-200 bg-white p-6 dark:border-white/[0.08] dark:bg-[#0B0F17]"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-10 rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-white/[0.08] dark:bg-[#0B0F17]">
          <p className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Nenhum projeto encontrado com os filtros aplicados.
          </p>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Ajuste os termos de busca ou limpe os filtros de categoria e status.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCategory('all');
              setStatus('all');
              setOrigin('all');
            }}
            className="mt-4 inline-flex min-h-[40px] items-center rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
          >
            Limpar filtros
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((proj) => (
            <ProjectCard
              key={proj.key}
              project={proj}
              onOpenCaseStudy={onOpenCaseStudy}
              onRequestPrivateDemo={onRequestPrivateDemo}
            />
          ))}
        </div>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#0B0F17]">
          <table className="w-full min-w-[820px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 dark:border-white/[0.08] dark:text-slate-400">
                <th className="px-4 py-3 font-medium">Projeto / Origem</th>
                <th className="px-4 py-3 font-medium">Categoria</th>
                <th className="px-4 py-3 font-medium">Framework / Repo</th>
                <th className="px-4 py-3 font-medium">Deploy</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
              {filtered.map((proj) => {
                const demoOk = isDemoPubliclyAccessible(proj);
                const href = proj.technical.primaryUrl
                  ? sanitizeExternalHref(proj.technical.primaryUrl)
                  : null;
                const isSso =
                  proj.technical.publicAccess === 'SSO_PROTECTED' ||
                  proj.technical.publicAccess === 'AUTH_REQUIRED';

                return (
                  <tr
                    key={proj.key}
                    className="transition-colors hover:bg-slate-50/80 dark:hover:bg-white/[0.02]"
                  >
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => onOpenCaseStudy(proj.slug)}
                        className="font-display text-sm font-semibold text-slate-950 hover:text-blue-600 dark:text-white dark:hover:text-blue-400 text-left"
                      >
                        {getProjectDisplayTitle(proj)}
                      </button>
                      <div className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        {proj.technical.name} · {proj.technical.domains[0] || 'sem domínio'}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-700 dark:text-slate-300">
                      {CATEGORY_LABELS[proj.editorial.category]}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-slate-600 dark:text-slate-300">
                      <div>{proj.technical.framework || 'Não informado'}</div>
                      {proj.technical.gitRepo && (
                        <div className="text-[11px] text-slate-400">
                          {proj.technical.gitRepo.repo}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5 font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      <div>{getDeployStateLabel(proj.technical.latestDeployment?.state)}</div>
                      <div className="text-[11px] text-slate-400">
                        {formatPtBrDate(proj.technical.updatedAt)}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-700 dark:text-slate-300">
                      {EDITORIAL_STATUS_LABELS[proj.editorial.editorialStatus]}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenCaseStudy(proj.slug)}
                          className="rounded-md border border-slate-200 px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/5 whitespace-nowrap"
                        >
                          Estudo
                        </button>
                        {demoOk && href ? (
                          <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-2.5 py-1.5 font-medium text-white hover:bg-blue-500 whitespace-nowrap"
                          >
                            <span>Demo</span>
                            <ArrowUpRight className="h-3 w-3" />
                          </a>
                        ) : isSso ? (
                          <span
                            title="Protegido por Vercel SSO"
                            className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 whitespace-nowrap"
                          >
                            <Lock className="h-3 w-3" />
                            <span>SSO</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                            <AlertCircle className="h-3 w-3" />
                            <span>Indisp.</span>
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
