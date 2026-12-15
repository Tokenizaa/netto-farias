import { ArrowLeft, ArrowUpRight, Lock, AlertCircle, Globe, GitBranch } from 'lucide-react';
import {
  CATEGORY_LABELS,
  EDITORIAL_STATUS_LABELS,
  ORIGIN_LABELS,
  type MergedProject,
} from '../types/portfolio.ts';
import {
  formatPtBrDateTime,
  getAccessStatusLabel,
  getDeployStateLabel,
  getFallbackVisualForProject,
  getProjectDisplaySummary,
  getProjectDisplayTitle,
  isDemoPubliclyAccessible,
  sanitizeExternalHref,
} from '../utils/projectHelpers.ts';

interface CaseStudyPageProps {
  project: MergedProject | null;
  loading: boolean;
  onBack: () => void;
  onRequestPrivateDemo: (projectTitle: string) => void;
}

export function CaseStudyPage({
  project,
  loading,
  onBack,
  onRequestPrivateDemo,
}: CaseStudyPageProps) {
  if (loading) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
        <div className="h-80 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#0B0F17]" />
      </main>
    );
  }

  if (!project) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Voltar para projetos</span>
        </button>
        <div className="mt-8 rounded-xl border border-slate-200 bg-white p-10 dark:border-white/[0.08] dark:bg-[#0B0F17]">
          <h1 className="font-display text-2xl font-semibold text-slate-950 dark:text-white">
            Projeto não encontrado
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            O estudo de caso solicitado não está disponível ou foi ocultado na curadoria.
          </p>
        </div>
      </main>
    );
  }

  const title = getProjectDisplayTitle(project);
  const summary = getProjectDisplaySummary(project);
  const demoAvailable = isDemoPubliclyAccessible(project);
  const safeDemoUrl = project.technical.primaryUrl
    ? sanitizeExternalHref(project.technical.primaryUrl)
    : null;
  const isProtected =
    project.technical.publicAccess === 'SSO_PROTECTED' ||
    project.technical.publicAccess === 'AUTH_REQUIRED';

  const mediaItems = project.editorial.media || [];
  const fallbackImage = getFallbackVisualForProject(project);

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:py-16">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-slate-950 dark:text-slate-400 dark:hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Voltar ao catálogo</span>
      </button>

      {/* Header */}
      <header className="mt-6 border-b border-slate-200/80 pb-8 dark:border-white/[0.08]">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-semibold text-blue-600 dark:text-blue-400">
            {CATEGORY_LABELS[project.editorial.category]}
          </span>
          <span aria-hidden="true">·</span>
          <span>{EDITORIAL_STATUS_LABELS[project.editorial.editorialStatus]}</span>
          <span aria-hidden="true">·</span>
          <span>{ORIGIN_LABELS[project.editorial.origin]}</span>
          <span aria-hidden="true">·</span>
          <span>{getAccessStatusLabel(project.technical.publicAccess)}</span>
        </div>

        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-slate-950 dark:text-white [text-wrap:balance] sm:text-4xl">
          {title}
        </h1>

        <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
          {summary}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          {demoAvailable && safeDemoUrl ? (
            <a
              href={safeDemoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-500 whitespace-nowrap"
            >
              <span>Abrir aplicação em produção</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
          ) : isProtected ? (
            <button
              type="button"
              onClick={() => onRequestPrivateDemo(title)}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-500 whitespace-nowrap"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>Solicitar demonstração privada (SSO protegido)</span>
            </button>
          ) : (
            <span className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-600 dark:border-white/10 dark:bg-[#0B0F17] dark:text-slate-300">
              <AlertCircle className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
              <span>Demonstração pública indisponível no momento</span>
            </span>
          )}
        </div>
      </header>

      {/* 7-Section Case Study Layout */}
      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <div className="space-y-10 lg:col-span-8">
          <section>
            <h2 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
              1. Contexto e problema
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {project.editorial.problem ||
                'Contexto e problema detalhados ainda não cadastrados na curadoria editorial para este projeto.'}
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
              2. Solução desenvolvida
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {project.editorial.solution ||
                'Descrição aprofundada da solução em fase de documentação editorial.'}
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
              3. Arquitetura e tecnologias
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {project.editorial.architecture ||
                `Aplicação identificada na conta Vercel (${project.technical.framework || 'framework não especificado nos metadados atuais'}).`}
            </p>
            {project.editorial.technologies &&
              project.editorial.technologies.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-t border-slate-200/80 pt-3 font-mono text-xs text-slate-700 dark:border-white/[0.06] dark:text-slate-300">
                  {project.editorial.technologies.map((tech) => (
                    <span key={tech}>{tech}</span>
                  ))}
                </div>
              )}
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
              4. Funcionalidades efetivamente implementadas
            </h2>
            {project.editorial.implementedFeatures &&
            project.editorial.implementedFeatures.length > 0 ? (
              <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                {project.editorial.implementedFeatures.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-blue-500 shrink-0" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
                Lista de funcionalidades em documentação editorial.
              </p>
            )}
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
              5. Minha contribuição
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {project.editorial.myRole ||
                'Participação técnica em processo de detalhamento na curadoria.'}
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
              6. Evidências visuais e resultados comprovados
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {project.editorial.resultsEvidence ||
                'Sem métricas adicionais publicadas até o momento. Apenas evidências reais e verificáveis são exibidas.'}
            </p>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {mediaItems.length > 0 ? (
                mediaItems.map((m, idx) => (
                  <figure
                    key={`${m.url}-${idx}`}
                    className="overflow-hidden rounded-xl border border-slate-200/80 bg-white dark:border-white/[0.08] dark:bg-[#0B0F17]"
                  >
                    {m.type === 'video' ? (
                      <video
                        src={m.url}
                        controls
                        className="aspect-video w-full object-cover"
                      />
                    ) : (
                      <img
                        src={m.url}
                        alt={m.caption || title}
                        referrerPolicy="no-referrer"
                        className="aspect-[4/3] w-full object-cover"
                      />
                    )}
                    {m.caption && (
                      <figcaption className="px-3.5 py-2.5 text-xs text-slate-600 dark:text-slate-400">
                        {m.caption}
                      </figcaption>
                    )}
                  </figure>
                ))
              ) : (
                <figure className="overflow-hidden rounded-xl border border-slate-200/80 bg-white dark:border-white/[0.08] dark:bg-[#0B0F17] sm:col-span-2">
                  <img
                    src={fallbackImage}
                    alt={`Representação arquitetural de ${title}`}
                    referrerPolicy="no-referrer"
                    className="aspect-[16/7] w-full object-cover"
                  />
                  <figcaption className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                    Capturas de tela e vídeos demonstrativos podem ser anexados via
                    curadoria administrativa.
                  </figcaption>
                </figure>
              )}
            </div>
          </section>
        </div>

        {/* 7. Situação atual do projeto (Vercel Technical Sidebar) */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-xl border border-slate-200/90 bg-white p-6 dark:border-white/[0.08] dark:bg-[#0B0F17]">
            <h2 className="font-display text-base font-semibold text-slate-950 dark:text-white">
              7. Situação atual do projeto
            </h2>

            <dl className="mt-5 space-y-4 text-xs">
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Nome na Vercel</dt>
                <dd className="mt-1 font-mono text-slate-900 dark:text-slate-100">
                  {project.technical.name}
                </dd>
              </div>

              <div>
                <dt className="text-slate-500 dark:text-slate-400">
                  Estado do último deploy
                </dt>
                <dd className="mt-1 font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {getDeployStateLabel(project.technical.latestDeployment?.state)}
                  {project.technical.latestDeployment?.createdAt
                    ? ` · ${formatPtBrDateTime(project.technical.latestDeployment.createdAt)}`
                    : ''}
                </dd>
              </div>

              <div>
                <dt className="text-slate-500 dark:text-slate-400">
                  Acessibilidade pública
                </dt>
                <dd className="mt-1 font-medium text-slate-900 dark:text-slate-100">
                  {getAccessStatusLabel(project.technical.publicAccess)}
                  {project.technical.publicHttpStatus
                    ? ` (HTTP ${project.technical.publicHttpStatus})`
                    : ''}
                </dd>
              </div>

              <div>
                <dt className="text-slate-500 dark:text-slate-400">Framework</dt>
                <dd className="mt-1 font-mono text-slate-900 dark:text-slate-100">
                  {project.technical.framework || 'Não especificado'}
                </dd>
              </div>

              <div>
                <dt className="text-slate-500 dark:text-slate-400">
                  Domínios associados
                </dt>
                <dd className="mt-1.5 space-y-1 font-mono text-[11px] text-slate-700 dark:text-slate-300">
                  {project.technical.domains.length > 0 ? (
                    project.technical.domains.map((dom) => (
                      <div key={dom} className="flex items-center gap-1.5 break-all">
                        <Globe className="h-3 w-3 shrink-0 text-slate-400" />
                        <span>{dom}</span>
                      </div>
                    ))
                  ) : (
                    <span>Nenhum domínio registrado</span>
                  )}
                </dd>
              </div>

              {project.technical.gitRepo && (
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">
                    Repositório Git
                  </dt>
                  <dd className="mt-1 flex items-center gap-1.5 font-mono text-[11px] text-slate-800 dark:text-slate-200">
                    <GitBranch className="h-3 w-3 shrink-0 text-slate-400" />
                    <span className="break-all">{project.technical.gitRepo.repo}</span>
                  </dd>
                </div>
              )}

              <div>
                <dt className="text-slate-500 dark:text-slate-400">
                  Fonte dos dados técnicos
                </dt>
                <dd className="mt-1 text-slate-700 dark:text-slate-300">
                  {project.technical.dataSource === 'vercel_api'
                    ? 'Sincronizado da API oficial da Vercel'
                    : 'Catálogo inicial verificado'}
                </dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </main>
  );
}
