import { ArrowRight, Mail, MessageSquare, Moon, Sun } from 'lucide-react';
import { motion } from 'motion/react';
import type {
  MergedProject,
  SiteContactSettings,
  SyncMetadata,
} from '../types/portfolio.ts';
import { CATEGORY_LABELS } from '../types/portfolio.ts';
import {
  getProjectDisplayTitle,
  sanitizeExternalHref,
} from '../utils/projectHelpers.ts';
import { ProjectCard } from '../components/ProjectCard.tsx';

interface HomePageProps {
  projects: MergedProject[];
  syncMeta: SyncMetadata | null;
  contact: SiteContactSettings | null;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onNavigate: (path: string) => void;
  onOpenCaseStudy: (slug: string) => void;
  onRequestPrivateDemo: (projectTitle: string) => void;
  onSelectService: (serviceName: string) => void;
}

const ENGINEERING_FRONTS = [
  {
    index: '01',
    title: 'Sistemas empresariais, CRM e ERP',
    description:
      'Plataformas de gestão comercial, estoque omnichannel, frentes de caixa, operação de equipes e rotinas corporativas adaptadas à regra real do negócio.',
  },
  {
    index: '02',
    title: 'IA, agentes e automações inteligentes',
    description:
      'Aplicações com inteligência artificial, assistentes especializados, triagem automatizada e ferramentas de apoio à decisão em operação.',
  },
  {
    index: '03',
    title: 'Integrações, APIs e marketplaces',
    description:
      'Conexões seguras com APIs oficiais como Mercado Livre, WhatsApp, serviços de dados externos, sincronização de catálogos e automações comerciais.',
  },
  {
    index: '04',
    title: 'Aplicações web e plataformas sob medida',
    description:
      'Produtos digitais completos, pensados para responder rápido no navegador, manter segurança nos dados e sustentar evolução contínua.',
  },
];

const AGENCY_PILLARS = [
  {
    title: 'Desenvolvimento white-label',
    description:
      'Atuação discreta sob a marca da sua agência para entregar sistemas personalizados com qualidade de estúdio.',
  },
  {
    title: 'Entrega sob demanda',
    description:
      'Amplie sua capacidade técnica em projetos de CRM, portais web, painéis ou MVPs sem aumentar custos fixos de folha.',
  },
  {
    title: 'Integrações e automações complexas',
    description:
      'Quando o projeto do cliente exige APIs externas, fluxos de IA ou webhooks além de sites institucionais.',
  },
  {
    title: 'Parceria técnica recorrente',
    description:
      'Acompanhamento próximo na especificação, arquitetura, publicação e sustentação após o lançamento.',
  },
];

const CLIENT_BENEFITS = [
  {
    title: 'Empresas e clientes diretos',
    description:
      'Substitua planilhas dispersas e processos manuais por sistemas web proprietários desenhados para a sua operação.',
  },
  {
    title: 'Equipes de produto e recrutadores',
    description:
      'Portfólio transparente com aplicações reais em produção, organização arquitetural e páginas individuais detalhando cada entrega.',
  },
];

export function HomePage({
  projects,
  syncMeta,
  contact,
  theme,
  onToggleTheme,
  onNavigate,
  onOpenCaseStudy,
  onRequestPrivateDemo,
  onSelectService,
}: HomePageProps) {
  const featuredProjects = projects
    .filter((p) => p.editorial.featured)
    .slice(0, 6);
  const displayProjects =
    featuredProjects.length > 0 ? featuredProjects : projects.slice(0, 6);

  const heroQuickLinks = displayProjects.slice(0, 3);

  const whatsappHref = contact?.whatsapp
    ? sanitizeExternalHref(
        contact.whatsapp.startsWith('http')
          ? contact.whatsapp
          : `https://wa.me/${contact.whatsapp.replace(/\D/g, '')}`
      )
    : null;
  const emailHref = contact?.email ? `mailto:${contact.email}` : null;
  const linkedinHref = contact?.linkedin
    ? sanitizeExternalHref(contact.linkedin)
    : null;

  return (
    <main>
      {/* Commercial Light-First Hero */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-white dark:border-white/[0.08] dark:bg-[#0D131F]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-44 h-[420px] bg-[radial-gradient(ellipse_at_top_right,rgba(37,99,235,0.09),transparent_65%)] dark:bg-[radial-gradient(ellipse_at_top_right,rgba(59,130,246,0.14),transparent_65%)]"
        />

        <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6 lg:pb-24 lg:pt-12">
          {/* Top quiet utility strip */}
          <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4 dark:border-white/[0.06]">
            <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Netto Farias · Desenvolvedor Full-Stack, IA e Automação
            </p>
            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08] whitespace-nowrap shrink-0"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-3.5 w-3.5" />
                  <span>Tema claro</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5" />
                  <span>Tema escuro</span>
                </>
              )}
            </button>
          </div>

          <div className="grid items-center gap-12 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6"
            >
              <p className="text-xs font-semibold tracking-wide text-blue-600 dark:text-blue-400">
                Engenharia de software para negócios reais
              </p>

              <h1 className="mt-3 font-display text-[clamp(2rem,3.6vw,3.15rem)] font-bold leading-[1.12] tracking-tight text-slate-950 dark:text-white [text-wrap:balance]">
                Transformo ideias e desafios de negócio em sistemas, aplicações e
                soluções inteligentes.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
                Desenvolvimento Full-Stack, inteligência artificial, automações e
                integrações para empresas que precisam transformar operações em
                produtos digitais.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onNavigate('/projetos')}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap shrink-0"
                >
                  <span>Explorar projetos</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('/contato')}
                  className="inline-flex min-h-[46px] items-center rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-900 transition-colors hover:border-slate-300 hover:bg-slate-50 dark:border-white/15 dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/[0.08] whitespace-nowrap shrink-0"
                >
                  Vamos conversar
                </button>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
                <span>
                  <strong className="font-semibold text-slate-800 dark:text-slate-200">
                    {syncMeta?.totalProjects ?? projects.length} projetos
                  </strong>{' '}
                  catalogados
                </span>
                <span aria-hidden="true">·</span>
                <span>Contratação direta ou parceria white-label</span>
              </div>
            </motion.div>

            {/* Right-column Light Studio Composition referencing real products */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6"
            >
              <div className="studio-card-shadow overflow-hidden rounded-2xl border border-slate-200/90 bg-[#FAFBFD] p-3 dark:border-white/[0.08] dark:bg-[#0B0F17]">
                <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white dark:border-white/[0.06] dark:bg-[#111827]">
                  <img
                    src="/src/assets/images/hero_studio_workspace_1797302433410.jpg"
                    alt="Ambiente de estúdio digital com aplicações empresariais, dashboards comerciais e integrações"
                    referrerPolicy="no-referrer"
                    className="aspect-[16/10] w-full object-cover"
                  />
                </div>

                {/* Quick entry strip into featured real products */}
                {heroQuickLinks.length > 0 && (
                  <div className="mt-3 grid gap-2 sm:grid-cols-3">
                    {heroQuickLinks.map((proj) => (
                      <button
                        key={proj.key}
                        type="button"
                        onClick={() => onOpenCaseStudy(proj.slug)}
                        className="group rounded-xl border border-slate-200/80 bg-white p-3 text-left transition-colors hover:border-blue-500/40 dark:border-white/[0.08] dark:bg-[#111827] dark:hover:border-blue-400/40"
                      >
                        <p className="truncate text-[11px] font-medium text-blue-600 dark:text-blue-400">
                          {CATEGORY_LABELS[proj.editorial.category]}
                        </p>
                        <p className="mt-0.5 truncate font-display text-xs font-bold text-slate-900 group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
                          {getProjectDisplayTitle(proj)}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Featured Projects Showcase */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-6 dark:border-white/[0.08] sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
              Vitrine de soluções
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
              Projetos em destaque
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
              Cada card leva para uma página comercial dedicada explicando o
              problema resolvido, as funcionalidades e o acesso à aplicação.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('/projetos')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 transition-colors hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 whitespace-nowrap shrink-0"
          >
            <span>Explorar todos os projetos ({projects.length})</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-10 grid gap-8 md:grid-cols-2">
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

      {/* 4 Core Competency Fronts */}
      <section className="border-y border-slate-200/80 bg-white dark:border-white/[0.08] dark:bg-[#0D131F]">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
              O que eu desenvolvo
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white [text-wrap:balance] sm:text-3xl">
              Quatro frentes de engenharia orientadas a resultado comercial e operacional.
            </h2>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {ENGINEERING_FRONTS.map((front) => (
              <article
                key={front.index}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-[#FAFBFD] p-6 dark:border-white/[0.08] dark:bg-[#111827]"
              >
                <div>
                  <span className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400">
                    {front.index}
                  </span>
                  <h3 className="mt-3 font-display text-lg font-bold leading-snug text-slate-950 dark:text-white">
                    {front.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {front.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Dedicated Section for Digital Agencies */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="studio-card-shadow overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-8 dark:border-white/[0.08] dark:bg-[#111827] lg:p-12">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                Para agências digitais e consultorias
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold leading-tight tracking-tight text-slate-950 dark:text-white [text-wrap:balance] sm:text-3xl">
                Seu time cuida da estratégia e do cliente. Eu cuido da engenharia.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Quando um cliente pede um sistema personalizado, painel
                administrativo, fluxo de automação ou integração com ERP e
                marketplaces, sua agência não precisa recusar a demanda.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() =>
                    onSelectService('Parceria técnica White Label para Agência')
                  }
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap"
                >
                  <span>Conversar sobre parceria</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/servicos')}
                  className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/[0.06] whitespace-nowrap"
                >
                  Ver serviços
                </button>
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:col-span-7">
              {AGENCY_PILLARS.map((pillar) => (
                <div
                  key={pillar.title}
                  className="rounded-2xl border border-slate-200/75 bg-[#FAFBFD] p-5 dark:border-white/[0.06] dark:bg-[#0B0F17]"
                >
                  <h3 className="font-display text-base font-bold text-slate-950 dark:text-white">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {pillar.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Dedicated Section for Companies, Clients & Recruiters */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:pb-24">
        <div className="grid gap-6 md:grid-cols-2">
          {CLIENT_BENEFITS.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200/85 bg-white p-8 dark:border-white/[0.08] dark:bg-[#111827]"
            >
              <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
                {item.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {item.description}
              </p>
              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => onNavigate('/sobre')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 transition-colors hover:text-blue-700 dark:text-blue-400"
                >
                  <span>Conhecer trajetória e experiência</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Commercial Contact Callout */}
      <section className="border-t border-slate-200/80 bg-white dark:border-white/[0.08] dark:bg-[#0D131F]">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-8 px-4 py-16 sm:px-6 lg:flex-row lg:items-center lg:py-20">
          <div className="max-w-xl">
            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
              Pronto para começar
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white [text-wrap:balance] sm:text-3xl">
              Tem um sistema para tirar do papel ou uma operação para automatizar?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {contact?.availabilityNote ||
                'Disponível para novos projetos sob medida, integrações e parcerias técnicas.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/contato')}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap"
            >
              <span>Enviar mensagem</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            {whatsappHref && (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 dark:border-white/15 dark:bg-white/[0.04] dark:text-slate-200 whitespace-nowrap"
              >
                <MessageSquare className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <span>WhatsApp</span>
              </a>
            )}

            {emailHref && (
              <a
                href={emailHref}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 dark:border-white/15 dark:bg-white/[0.04] dark:text-slate-200 whitespace-nowrap"
              >
                <Mail className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <span>E-mail</span>
              </a>
            )}

            {linkedinHref && (
              <a
                href={linkedinHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] items-center rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 dark:border-white/15 dark:bg-white/[0.04] dark:text-slate-200 whitespace-nowrap"
              >
                LinkedIn
              </a>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
