import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  GitBranch,
  Globe,
  Lock,
} from 'lucide-react';
import {
  CATEGORY_LABELS,
  EDITORIAL_STATUS_LABELS,
  ORIGIN_LABELS,
  type MergedProject,
} from '../types/portfolio.ts';
import {
  formatPtBrDateTime,
  getAccentClasses,
  getAccessStatusLabel,
  getDeployStateLabel,
  getProjectDemoUrl,
  getProjectDisplaySummary,
  getProjectDisplayTitle,
  getProjectValueProposition,
  isDemoPubliclyAccessible,
} from '../utils/projectHelpers.ts';
import { ProductPreviewFrame } from '../components/ProductPreviewFrame.tsx';

interface CaseStudyPageProps {
  project: MergedProject | null;
  loading: boolean;
  onBack: () => void;
  onRequestPrivateDemo: (projectTitle: string) => void;
  onContactSimilar: (projectTitle: string) => void;
}

export function CaseStudyPage({
  project,
  loading,
  onBack,
  onRequestPrivateDemo,
  onContactSimilar,
}: CaseStudyPageProps) {
  if (loading) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#111827]" />
      </main>
    );
  }

  if (!project) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 dark:text-blue-400"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Voltar para projetos</span>
        </button>
        <div className="studio-card-shadow mt-8 rounded-2xl border border-slate-200 bg-white p-10 dark:border-white/[0.08] dark:bg-[#111827]">
          <h1 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
            Projeto não encontrado
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            A página de apresentação solicitada não está disponível ou foi ocultada na curadoria.
          </p>
        </div>
      </main>
    );
  }

  const title = getProjectDisplayTitle(project);
  const valueProposition = getProjectValueProposition(project);
  const summary = getProjectDisplaySummary(project);
  const demoAvailable = isDemoPubliclyAccessible(project);
  const safeDemoUrl = getProjectDemoUrl(project);
  const isProtected =
    project.technical.publicAccess === 'SSO_PROTECTED' ||
    project.technical.publicAccess === 'AUTH_REQUIRED';
  const accent = getAccentClasses(project.editorial.accentTone);
  const mediaItems = project.editorial.media || [];
  const features = project.editorial.implementedFeatures || [];
  const benefits = project.editorial.benefits || [];
  const technologies = project.editorial.technologies || [];

  return (
    <main>
      {/* 1. Product Hero Section */}
      <section className="border-b border-slate-200/80 bg-white dark:border-white/[0.08] dark:bg-[#0D131F]">
        <div className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6 lg:pb-20 lg:pt-12">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 transition-colors hover:text-slate-950 dark:text-slate-400 dark:hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Voltar para todos os projetos</span>
          </button>

          <div className="mt-8 grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                <span className={`font-semibold ${accent.kickerText}`}>
                  {CATEGORY_LABELS[project.editorial.category]}
                </span>
                <span aria-hidden="true">·</span>
                <span>{EDITORIAL_STATUS_LABELS[project.editorial.editorialStatus]}</span>
                <span aria-hidden="true">·</span>
                <span>{ORIGIN_LABELS[project.editorial.origin]}</span>
              </div>

              <h1 className="mt-3 font-display text-3xl font-bold leading-tight tracking-tight text-slate-950 dark:text-white [text-wrap:balance] sm:text-4xl lg:text-[2.6rem]">
                {title}
              </h1>

              <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                {valueProposition}
              </p>

              {project.technical.name !== project.slug && (
                <p className="mt-2.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                  Identificador técnico preservado: {project.technical.name}
                </p>
              )}

              <div className="mt-7 flex flex-wrap items-center gap-3">
                {demoAvailable && safeDemoUrl ? (
                  <a
                    href={safeDemoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${accent.primaryButton}`}
                  >
                    <span>Acessar aplicação</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                ) : isProtected ? (
                  <button
                    type="button"
                    onClick={() => onRequestPrivateDemo(title)}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-slate-950 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-600 dark:bg-white dark:text-slate-950 whitespace-nowrap"
                  >
                    <Lock className="h-3.5 w-3.5" />
                    <span>Solicitar demonstração privada</span>
                  </button>
                ) : (
                  <span className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-medium text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
                    <AlertCircle className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                    <span>Aplicação em validação técnica</span>
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => onContactSimilar(title)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-semibold text-slate-800 transition-colors hover:border-slate-300 hover:bg-slate-50 dark:border-white/15 dark:bg-white/[0.04] dark:text-slate-100 whitespace-nowrap"
                >
                  <span>Quero algo semelhante</span>
                </button>
              </div>

              {demoAvailable && project.editorial.requiresLogin && (
                <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                  Nota: o link de produção abre diretamente na tela de acesso do sistema. Confira abaixo os detalhes completos da solução.
                </p>
              )}

              {isProtected && (
                <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                  Projeto protegido por autenticação SSO na Vercel. O acesso direto requer autorização da equipe.
                </p>
              )}
            </div>

            <div className="lg:col-span-6">
              <div className={`studio-card-shadow rounded-2xl border p-2.5 ${accent.subtleBorder} ${accent.surfaceTint}`}>
                <ProductPreviewFrame
                  project={project}
                  aspectClass="aspect-[16/10]"
                  showCaption={true}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Landing Sections */}
      <div className="mx-auto max-w-6xl space-y-16 px-4 py-16 sm:px-6 lg:py-20">
        {project.editorial.needsEditorialDetails && (
          <section className="rounded-2xl border border-amber-200 bg-amber-50/70 p-6 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
            Este projeto foi importado automaticamente e está com apresentação editorial resumida. Apenas dados confirmados estão exibidos abaixo.
          </section>
        )}

        {/* 2 & 3. Problem & Solution */}
        <section className="grid gap-8 md:grid-cols-2">
          <article className="studio-card-shadow rounded-2xl border border-slate-200/85 bg-white p-7 dark:border-white/[0.08] dark:bg-[#111827] sm:p-8">
            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
              O problema que resolve
            </p>
            <h2 className="mt-2 font-display text-xl font-bold text-slate-950 dark:text-white">
              Contexto e desafio operacional
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {project.editorial.problem || summary}
            </p>
          </article>

          <article className="studio-card-shadow rounded-2xl border border-slate-200/85 bg-white p-7 dark:border-white/[0.08] dark:bg-[#111827] sm:p-8">
            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
              A solução desenvolvida
            </p>
            <h2 className="mt-2 font-display text-xl font-bold text-slate-950 dark:text-white">
              Produto digital construído
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {project.editorial.solution ||
                'Descrição detalhada da solução em processo de curadoria editorial.'}
            </p>
            {project.editorial.myRole && (
              <p className="mt-4 border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-white/[0.06] dark:text-slate-400">
                <strong className="font-semibold text-slate-800 dark:text-slate-200">
                  Minha atuação:
                </strong>{' '}
                {project.editorial.myRole}
              </p>
            )}
          </article>
        </section>

        {/* 4. Implemented Features */}
        <section>
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
              Recursos implementados
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold text-slate-950 dark:text-white">
              Principais funcionalidades identificadas
            </h2>
          </div>

          {features.length > 0 ? (
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {features.map((feat) => (
                <div
                  key={feat}
                  className="flex items-start gap-3 rounded-2xl border border-slate-200/85 bg-white p-5 dark:border-white/[0.08] dark:bg-[#111827]"
                >
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                    {feat}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 rounded-2xl border border-slate-200/80 bg-white p-6 text-sm text-slate-600 dark:border-white/[0.08] dark:bg-[#111827] dark:text-slate-300">
              Lista detalhada de funcionalidades ainda não publicada para este projeto protegido ou em curadoria.
            </p>
          )}
        </section>

        {/* 5. Practical Benefits */}
        <section className="rounded-3xl border border-slate-200/85 bg-white p-7 dark:border-white/[0.08] dark:bg-[#111827] sm:p-10">
          <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
            Valor para o negócio
          </p>
          <h2 className="mt-1.5 font-display text-2xl font-bold text-slate-950 dark:text-white">
            Benefícios práticos para a operação e usuários
          </h2>

          {benefits.length > 0 ? (
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {benefits.map((benefit, index) => (
                <div
                  key={benefit}
                  className="rounded-2xl border border-slate-200/70 bg-[#FAFBFD] p-5 dark:border-white/[0.06] dark:bg-[#0B0F17]"
                >
                  <span className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400">
                    0{index + 1}
                  </span>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                    {benefit}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
              Benefícios operacionais disponíveis mediante demonstração guiada do projeto.
            </p>
          )}
        </section>

        {/* 6. Visual Evidence / Captures */}
        <section>
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                Evidências visuais e capturas
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-bold text-slate-950 dark:text-white">
                Apresentação visual da solução
              </h2>
            </div>
            {project.editorial.resultsEvidence && (
              <p className="max-w-md text-xs text-slate-500 dark:text-slate-400">
                {project.editorial.resultsEvidence}
              </p>
            )}
          </div>

          {mediaItems.length > 0 || project.editorial.coverImage ? (
            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              {project.editorial.coverImage && (
                <figure className="studio-card-shadow overflow-hidden rounded-2xl border border-slate-200/85 bg-white dark:border-white/[0.08] dark:bg-[#111827] sm:col-span-2">
                  <img
                    src={project.editorial.coverImage}
                    alt={`Captura principal de ${title}`}
                    referrerPolicy="no-referrer"
                    className="aspect-[16/9] w-full object-cover object-top"
                  />
                  <figcaption className="px-5 py-3 text-xs text-slate-500 dark:text-slate-400">
                    Captura real do projeto {title}
                  </figcaption>
                </figure>
              )}

              {mediaItems.map((m, idx) => (
                <figure
                  key={`${m.url}-${idx}`}
                  className="studio-card-shadow overflow-hidden rounded-2xl border border-slate-200/85 bg-white dark:border-white/[0.08] dark:bg-[#111827]"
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
                      alt={m.caption || `Tela do projeto ${title}`}
                      referrerPolicy="no-referrer"
                      className="aspect-[4/3] w-full object-cover object-top"
                    />
                  )}
                  {m.caption && (
                    <figcaption className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                      {m.caption}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          ) : (
            <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200/85 bg-white p-4 dark:border-white/[0.08] dark:bg-[#111827]">
              <ProductPreviewFrame
                project={project}
                aspectClass="aspect-[16/7]"
                showCaption={true}
              />
              <p className="mt-3 px-1 text-xs text-slate-500 dark:text-slate-400">
                Composição visual ilustrativa. Capturas de tela reais e vídeos demonstrativos podem ser adicionados diretamente pela curadoria administrativa (/admin).
              </p>
            </div>
          )}
        </section>

        {/* 7. Technologies, Integrations & Technical Situation */}
        <section className="grid gap-8 lg:grid-cols-12">
          <div className="rounded-2xl border border-slate-200/85 bg-white p-7 dark:border-white/[0.08] dark:bg-[#111827] lg:col-span-7">
            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
              Tecnologias e arquitetura
            </p>
            <h2 className="mt-1.5 font-display text-xl font-bold text-slate-950 dark:text-white">
              Base técnica e integrações confirmadas
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {project.editorial.architecture ||
                `Aplicação hospedada na infraestrutura Vercel (${project.technical.framework || 'stack web moderna'}).`}
            </p>

            {technologies.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-slate-100 pt-4 font-mono text-xs text-slate-700 dark:border-white/[0.06] dark:text-slate-300">
                {technologies.map((tech) => (
                  <span key={tech}>{tech}</span>
                ))}
              </div>
            )}
          </div>

          <aside className="rounded-2xl border border-slate-200/85 bg-white p-7 dark:border-white/[0.08] dark:bg-[#111827] lg:col-span-5">
            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
              Situação em produção
            </p>
            <h2 className="mt-1.5 font-display text-lg font-bold text-slate-950 dark:text-white">
              Dados verificados da aplicação
            </h2>

            <dl className="mt-5 space-y-3.5 text-xs">
              <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-2.5 dark:border-white/[0.06]">
                <dt className="text-slate-500 dark:text-slate-400">Identificador</dt>
                <dd className="font-mono text-slate-900 dark:text-slate-100">
                  {project.technical.name}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-2.5 dark:border-white/[0.06]">
                <dt className="text-slate-500 dark:text-slate-400">Estado do deploy</dt>
                <dd className="font-mono text-slate-900 dark:text-slate-100">
                  {getDeployStateLabel(project.technical.latestDeployment?.state)}
                  {project.technical.latestDeployment?.createdAt
                    ? ` · ${formatPtBrDateTime(project.technical.latestDeployment.createdAt)}`
                    : ''}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-2.5 dark:border-white/[0.06]">
                <dt className="text-slate-500 dark:text-slate-400">Acesso</dt>
                <dd className="font-medium text-slate-900 dark:text-slate-100">
                  {getAccessStatusLabel(project.technical.publicAccess)}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Domínio</dt>
                <dd className="mt-1 space-y-1 font-mono text-[11px] text-slate-700 dark:text-slate-300">
                  {project.technical.domains.length > 0 ? (
                    project.technical.domains.map((dom) => (
                      <div key={dom} className="flex items-center gap-1.5 break-all">
                        <Globe className="h-3 w-3 shrink-0 text-slate-400" />
                        <span>{dom}</span>
                      </div>
                    ))
                  ) : (
                    <span>Nenhum domínio associado</span>
                  )}
                </dd>
              </div>
              {project.technical.gitRepo && (
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Repositório</dt>
                  <dd className="mt-1 flex items-center gap-1.5 font-mono text-[11px] text-slate-700 dark:text-slate-300">
                    <GitBranch className="h-3 w-3 shrink-0 text-slate-400" />
                    <span className="break-all">{project.technical.gitRepo.repo}</span>
                  </dd>
                </div>
              )}
            </dl>
          </aside>
        </section>

        {/* 8. Application Access Section */}
        <section className="rounded-2xl border border-slate-200/85 bg-[#FAFBFD] p-7 dark:border-white/[0.08] dark:bg-[#0D131F] sm:p-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                Acesso à aplicação
              </p>
              <h2 className="mt-1.5 font-display text-xl font-bold text-slate-950 dark:text-white">
                {demoAvailable
                  ? project.editorial.requiresLogin
                    ? 'Aplicação publicada com tela de acesso'
                    : 'Aplicação disponível para acesso online'
                  : 'Aplicação protegida por acesso restrito'}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {demoAvailable
                  ? project.editorial.requiresLogin
                    ? 'O endereço oficial abre diretamente no portal de autenticação do sistema. Caso queira uma apresentação guiada por dentro das telas, solicite uma demonstração.'
                    : 'Você pode acessar a aplicação publicada diretamente no navegador pelo botão ao lado.'
                  : 'Este projeto é protegido por Vercel SSO ou autenticação privada. Solicite uma demonstração acompanhada para conhecer a solução.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {demoAvailable && safeDemoUrl ? (
                <a
                  href={safeDemoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap"
                >
                  <span>Acessar aplicação</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => onRequestPrivateDemo(title)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-slate-950 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-600 dark:bg-white dark:text-slate-950 whitespace-nowrap"
                >
                  <Lock className="h-3.5 w-3.5" />
                  <span>Solicitar demonstração privada</span>
                </button>
              )}
            </div>
          </div>
        </section>

        {/* 9. Final Commercial CTA */}
        <section className="studio-card-shadow rounded-3xl border border-blue-200/80 bg-white p-8 dark:border-blue-500/20 dark:bg-[#111827] sm:p-12">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                Desenvolvimento sob medida
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white [text-wrap:balance] sm:text-3xl">
                Precisa de uma solução no nível do {title} para a sua empresa ou agência?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Podemos adaptar a arquitetura, integrar com suas ferramentas
                atuais ou construir um produto digital exclusivo para o seu
                fluxo de operação.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onContactSimilar(title)}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap"
              >
                <span>Vamos conversar</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
