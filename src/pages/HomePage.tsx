import { ArrowRight, Moon, Sun } from 'lucide-react';
import { motion } from 'motion/react';
import type { MergedProject, SyncMetadata } from '../types/portfolio.ts';
import { ProjectCard } from '../components/ProjectCard.tsx';

interface HomePageProps {
  projects: MergedProject[];
  syncMeta: SyncMetadata | null;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onNavigate: (path: string) => void;
  onOpenCaseStudy: (slug: string) => void;
  onRequestPrivateDemo: (projectTitle: string) => void;
}

const AUDIENCES = [
  {
    index: '01.',
    title: 'Empresas e Recrutadores',
    description:
      'Engenharia Full-Stack aplicada a produtos reais em produção: arquitetura limpa, integração de APIs, TypeScript, Node.js, React e entrega contínua.',
    cta: 'Ver histórico técnico',
    path: '/sobre',
  },
  {
    index: '02.',
    title: 'Agências Digitais e White Label',
    description:
      'Parceria técnica silenciosa ou dedicada para tirar sistemas sob medida, painéis administrativos, automações e integrações complexas do papel.',
    cta: 'Conhecer serviços',
    path: '/servicos',
  },
  {
    index: '03.',
    title: 'Clientes e Operações',
    description:
      'Desenvolvimento ponta a ponta de ERPs, CRMs, automações comerciais, agentes de IA e integrações com WhatsApp e marketplaces.',
    cta: 'Solicitar diagnóstico',
    path: '/contato',
  },
];

const CORE_CAPABILITIES = [
  {
    title: '01. Sistemas Empresariais, CRM e ERP',
    summary:
      'Plataformas modulares para gestão comercial, controle de estoque omnichannel, operação de equipes e escalas corporativas.',
  },
  {
    title: '02. Inteligência Artificial e Agentes',
    summary:
      'Aplicações com LLMs, assistentes especializados, fluxos com tomada de decisão e governança operacional orientada por IA.',
  },
  {
    title: '03. Automação, APIs e Marketplaces',
    summary:
      'Integrações oficiais com Mercado Livre, WhatsApp, raspagem e enriquecimento de dados comerciais, e pipelines automatizados.',
  },
];

export function HomePage({
  projects,
  syncMeta,
  theme,
  onToggleTheme,
  onNavigate,
  onOpenCaseStudy,
  onRequestPrivateDemo,
}: HomePageProps) {
  const featuredProjects = projects
    .filter((p) => p.editorial.featured)
    .slice(0, 6);
  const displayProjects =
    featuredProjects.length > 0 ? featuredProjects : projects.slice(0, 6);

  return (
    <main>
      {/* Split Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/80 dark:border-white/[0.08]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-40 h-96 bg-[radial-gradient(ellipse_at_top,rgba(37,99,235,0.14),transparent_70%)] dark:bg-[radial-gradient(ellipse_at_top,rgba(59,130,246,0.16),transparent_68%)]"
        />

        <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
          {/* Subtle top utility bar inside Hero (keeps Top Bar strictly 3 zones) */}
          <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/70 pb-4 dark:border-white/[0.06]">
            <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Desenvolvedor Full-Stack · Soluções Digitais, IA e Automação
            </p>
            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08] whitespace-nowrap shrink-0"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-3.5 w-3.5" />
                  <span>Alternar para claro</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5" />
                  <span>Alternar para escuro</span>
                </>
              )}
            </button>
          </div>

          <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col justify-between lg:col-span-7"
            >
              <div>
                <h1 className="font-display text-[clamp(2rem,3.6vw,3.25rem)] font-semibold leading-[1.12] tracking-tight text-slate-950 dark:text-white [text-wrap:balance]">
                  Transformo necessidades de negócios em aplicações, sistemas e
                  experiências digitais funcionais.
                </h1>

                <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
                  Construo plataformas web completas, sistemas de gestão,
                  integrações entre APIs, automações operacionais e aplicações
                  com inteligência artificial — do desenho da arquitetura até a
                  operação em produção.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => onNavigate('/projetos')}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500 whitespace-nowrap shrink-0"
                  >
                    <span>Explorar projetos ({projects.length})</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate('/contato')}
                    className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-100 dark:border-white/15 dark:bg-white/[0.03] dark:text-white dark:hover:bg-white/[0.08] whitespace-nowrap shrink-0"
                  >
                    Entrar em contato
                  </button>
                </div>
              </div>

              <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-slate-200/80 pt-5 text-xs text-slate-500 dark:border-white/[0.06] dark:text-slate-400">
                <span>
                  Catálogo sincronizado:{' '}
                  <strong className="font-mono font-medium text-slate-800 dark:text-slate-200 tabular-nums">
                    {syncMeta?.totalProjects ?? projects.length} projetos
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Fonte técnica:{' '}
                  <strong className="font-medium text-slate-800 dark:text-slate-200">
                    {syncMeta?.mode === 'vercel_api'
                      ? 'API Oficial da Vercel'
                      : 'Catálogo inicial verificado'}
                  </strong>
                </span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5"
            >
              <div className="luminous-edge relative h-full min-h-[280px] overflow-hidden rounded-xl border border-slate-200/80 bg-[#0A0E17] dark:border-white/[0.08]">
                <img
                  src="/src/assets/images/hero_architecture_visual_1796975216520.jpg"
                  alt="Arquitetura modular em camadas representando engenharia de sistemas digitais"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover lg:h-full"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#06080D]/85 via-[#06080D]/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <p className="text-xs font-medium text-blue-300">
                    Engenharia orientada a produto
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-100">
                    Sistemas em operação, integrações reais e curadoria transparente.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* 3-Column Audience Strip below Hero Split */}
          <div className="mt-14 grid gap-6 border-t border-slate-200/80 pt-10 dark:border-white/[0.08] md:grid-cols-3">
            {AUDIENCES.map((aud) => (
              <div key={aud.title} className="flex flex-col justify-between space-y-3">
                <div>
                  <h2 className="font-display text-base font-semibold text-slate-950 dark:text-white">
                    {aud.index} {aud.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {aud.description}
                  </p>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => onNavigate(aud.path)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 transition-colors hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
                  >
                    <span>{aud.cta}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Projects Section */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-6 dark:border-white/[0.08] sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
              Seleção editorial e sistemas em operação
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
              Projetos em destaque
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('/projetos')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-800 transition-colors hover:text-blue-600 dark:text-slate-200 dark:hover:text-blue-400 whitespace-nowrap shrink-0"
          >
            <span>Ver catálogo completo ({projects.length})</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {displayProjects.map((proj) => (
            <ProjectCard
              key={proj.key}
              project={proj}
              onOpenCaseStudy={onOpenCaseStudy}
              onRequestPrivateDemo={onRequestPrivateDemo}
            />
          ))}
        </div>
      </section>

      {/* Capabilities Summary + Commercial CTA */}
      <section className="border-t border-slate-200/80 bg-white dark:border-white/[0.08] dark:bg-[#090D14]">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
                Frentes de atuação
              </p>
              <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-slate-950 dark:text-white [text-wrap:balance] sm:text-3xl">
                Engenharia Full-Stack do levantamento à operação contínua.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Atuo na criação de produtos próprios, desenvolvimento sob demanda
                para empresas e parceria técnica white label para agências digitais.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('/servicos')}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-900 transition-colors hover:bg-slate-100 dark:border-white/15 dark:text-white dark:hover:bg-white/[0.06] whitespace-nowrap"
                >
                  <span>Todos os serviços</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="divide-y divide-slate-200/80 dark:divide-white/[0.08] lg:col-span-7">
              {CORE_CAPABILITIES.map((cap) => (
                <div key={cap.title} className="py-5 first:pt-0 last:pb-0">
                  <h3 className="font-display text-base font-semibold text-slate-950 dark:text-white">
                    {cap.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {cap.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
