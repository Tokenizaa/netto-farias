import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Mail,
  MessageSquare,
  Moon,
  Search,
  Sun,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useMemo, useState, type FormEvent } from 'react';
import { DemoVideoPlayer } from '../components/DemoVideoPlayer.tsx';
import type { SectionAnchor } from '../components/Navbar.tsx';
import type {
  MergedProject,
  SiteContactSettings,
} from '../types/portfolio.ts';
import {
  getProjectCategoryLabel,
  getProjectDemoUrl,
  getProjectDisplaySummary,
  getProjectDisplayTitle,
  sanitizeExternalHref,
} from '../utils/projectHelpers.ts';

interface OnePagePortfolioProps {
  projects: MergedProject[];
  loading: boolean;
  contact: SiteContactSettings | null;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onNavigateSection: (section: SectionAnchor) => void;
}

type PortfolioTrack =
  | 'all'
  | 'legal_gov'
  | 'ai_health'
  | 'fintech_data_ops'
  | 'training_business';

const TRACK_FILTERS: { id: PortfolioTrack; label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'legal_gov', label: 'GovTech & LegalTech' },
  { id: 'ai_health', label: 'IA, Saúde & Fitness' },
  { id: 'fintech_data_ops', label: 'FinTech, Dados & Operação' },
  { id: 'training_business', label: 'Capacitação & Negócios' },
];

function getProjectTrack(slug: string): Exclude<PortfolioTrack, 'all'> {
  if (
    slug === 'fiatlux' ||
    slug === 'juriscore' ||
    slug === 'adeus-multas' ||
    slug === 'adeus-multa-apresentacao'
  ) {
    return 'legal_gov';
  }
  if (
    slug === 'defesai-saude' ||
    slug === 'stella-tea' ||
    slug === 'personal-24h'
  ) {
    return 'ai_health';
  }
  if (
    slug === 'emprestmais' ||
    slug === 'apura-o-chi' ||
    slug === 'zaffari-5x2'
  ) {
    return 'fintech_data_ops';
  }
  return 'training_business';
}

const AUDIENCE_PILLARS = [
  {
    title: 'Agências digitais e de marketing',
    description:
      'Parceria técnica independente para ampliar capacidade de entrega, executar sistemas sob demanda e resolver demandas com IA e integrações.',
  },
  {
    title: 'Empresas, startups e consultorias',
    description:
      'Atuação direta na concepção, arquitetura, desenvolvimento e evolução de plataformas, sistemas internos e automações operacionais.',
  },
  {
    title: 'Recrutadores e lideranças técnicas',
    description:
      'Repertório documentado com projetos reais em produção, evidenciando capacidade de execução de ponta a ponta e visão sistêmica.',
  },
];

const PROFESSIONAL_SERVICES = [
  {
    index: '01',
    title: 'Desenvolvimento Full-Stack',
    description:
      'Desenvolvimento de aplicações web, plataformas, sistemas administrativos, painéis operacionais e produtos digitais.',
  },
  {
    index: '02',
    title: 'Arquitetura e Estruturação de Sistemas',
    description:
      'Definição de arquitetura, organização de módulos, modelagem de dados, regras de negócio e estrutura técnica de aplicações.',
  },
  {
    index: '03',
    title: 'Inteligência Artificial Aplicada',
    description:
      'Integração de modelos de IA em aplicações, construção de assistentes especializados, fluxos inteligentes e soluções baseadas em agentes.',
  },
  {
    index: '04',
    title: 'Automação e Integrações',
    description:
      'Integração de APIs, serviços externos, sistemas empresariais e automação de processos operacionais.',
  },
  {
    index: '05',
    title: 'Desenvolvimento de Produtos Digitais',
    description:
      'Transformação de requisitos e ideias em soluções funcionais, desde a concepção até a implementação e evolução.',
  },
  {
    index: '06',
    title: 'Parceria Técnica para Agências',
    description:
      'Atuação como desenvolvedor parceiro ou profissional independente para agências que precisam ampliar sua capacidade de entrega, executar projetos ou atender demandas técnicas especializadas.',
  },
];

const COMPETENCIES = [
  'Desenvolvimento Full-Stack',
  'Frontend e experiência de utilização',
  'Backend, APIs e regras de negócio',
  'Arquitetura de aplicações',
  'Modelagem e integração de dados',
  'Inteligência artificial aplicada',
  'Agentes e automação inteligente',
  'Integrações entre sistemas',
  'Desenvolvimento de produtos digitais',
  'Infraestrutura e publicação de aplicações',
];

const VERIFIED_STACK = [
  'TypeScript',
  'React',
  'Node.js',
  'Express',
  'Tailwind CSS',
  'APIs REST e Webhooks',
  'Modelos de IA e Agentes',
  'Automação com Playwright',
  'PWA',
  'Deploy e operação em Vercel',
];

export function OnePagePortfolio({
  projects,
  loading,
  contact,
  theme,
  onToggleTheme,
  onNavigateSection,
}: OnePagePortfolioProps) {
  const [selectedTrack, setSelectedTrack] = useState<PortfolioTrack>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [heroShowcaseIndex, setHeroShowcaseIndex] = useState(0);

  // Contact form state
  const [name, setName] = useState('');
  const [replyContact, setReplyContact] = useState('');
  const [audienceType, setAudienceType] = useState<
    'empresa' | 'agencia' | 'cliente'
  >('agencia');
  const [serviceInterest, setServiceInterest] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const heroPreviewProjects = useMemo(() => projects.slice(0, 3), [projects]);
  const activeHeroProject =
    heroPreviewProjects[heroShowcaseIndex] || heroPreviewProjects[0] || null;

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((project) => {
      if (
        selectedTrack !== 'all' &&
        getProjectTrack(project.slug) !== selectedTrack
      ) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        getProjectDisplayTitle(project),
        getProjectCategoryLabel(project),
        getProjectDisplaySummary(project),
        ...(project.editorial.implementedFeatures || []),
        ...(project.technical.domains || []),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [projects, selectedTrack, searchQuery]);

  const trackCounts = useMemo(() => {
    const counts: Record<PortfolioTrack, number> = {
      all: projects.length,
      legal_gov: 0,
      ai_health: 0,
      fintech_data_ops: 0,
      training_business: 0,
    };
    for (const p of projects) {
      counts[getProjectTrack(p.slug)] += 1;
    }
    return counts;
  }, [projects]);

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
  const githubHref = contact?.github
    ? sanitizeExternalHref(contact.github)
    : null;

  function handleSelectServiceForContact(serviceTitle: string) {
    setServiceInterest(serviceTitle);
    setSubmitted(false);
    onNavigateSection('contato');
  }

  async function handleContactSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          contact: replyContact,
          audienceType,
          serviceInterest,
          message,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setFormError(data.error || 'Não foi possível enviar a mensagem.');
      } else {
        setSubmitted(true);
        setName('');
        setReplyContact('');
        setServiceInterest('');
        setMessage('');
      }
    } catch {
      setFormError('Falha de comunicação com o servidor. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main>
      {/* 1. HERO — POSICIONAMENTO PROFISSIONAL DE NETTO FARIAS */}
      <section
        id="inicio"
        className="relative overflow-hidden border-b border-slate-200/80 bg-white dark:border-white/[0.08] dark:bg-[#0D131F]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-44 h-[420px] bg-[radial-gradient(ellipse_at_top_right,rgba(37,99,235,0.08),transparent_65%)] dark:bg-[radial-gradient(ellipse_at_top_right,rgba(59,130,246,0.14),transparent_65%)]"
        />

        <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6 lg:pb-24 lg:pt-10">
          {/* Quiet utility strip */}
          <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4 dark:border-white/[0.06]">
            <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Netto Farias · Desenvolvedor Full-Stack | Inteligência Artificial |
              Automação e Arquitetura de Soluções Digitais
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
              transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
              className="min-w-0 lg:col-span-6"
            >
              <p className="text-xs font-semibold tracking-wide text-blue-600 dark:text-blue-400">
                Portfólio profissional e técnico
              </p>

              <h1 className="mt-3 font-display text-[clamp(2rem,3.5vw,3.1rem)] font-bold leading-[1.12] tracking-tight text-slate-950 dark:text-white [text-wrap:balance]">
                Transformo desafios de negócio em soluções digitais funcionais.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
                Sou{' '}
                <strong className="font-semibold text-slate-900 dark:text-white">
                  Netto Farias
                </strong>
                , desenvolvedor Full-Stack com atuação em arquitetura de
                aplicações, inteligência artificial, integrações e automação de
                processos.
              </p>

              <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Desenvolvo soluções digitais de ponta a ponta — da compreensão do
                problema e definição da arquitetura até a implementação,
                integração e evolução do produto. Atuo de forma independente e
                também como parceiro técnico de agências, empresas e equipes.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <a
                  href="#projetos"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateSection('projetos');
                  }}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap shrink-0"
                >
                  <span>Conhecer meu trabalho</span>
                  <ArrowDown className="h-4 w-4" />
                </a>

                <a
                  href="#contato"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateSection('contato');
                  }}
                  className="inline-flex min-h-[46px] items-center rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-900 transition-colors hover:border-slate-300 hover:bg-slate-50 dark:border-white/15 dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/[0.08] whitespace-nowrap shrink-0"
                >
                  Conversar sobre um projeto
                </a>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600 dark:text-slate-400">
                <a
                  href="#servicos"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateSection('servicos');
                  }}
                  className="inline-flex items-center gap-1.5 font-semibold text-blue-600 transition-colors hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                >
                  <span>Contratar serviços profissionais</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
                <span aria-hidden="true">·</span>
                <span>Atuação independente e parceria técnica B2B</span>
              </div>
            </motion.div>

            {/* Right column: Real live-captured engineering evidence */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.44, ease: [0.16, 1, 0.3, 1] }}
              className="min-w-0 lg:col-span-6"
            >
              {activeHeroProject ? (
                <div className="studio-card-shadow rounded-2xl border border-slate-200/90 bg-[#FAFBFD] p-3 dark:border-white/[0.08] dark:bg-[#0B0F17]">
                  <DemoVideoPlayer
                    key={activeHeroProject.slug}
                    title={getProjectDisplayTitle(activeHeroProject)}
                    domainLabel={
                      activeHeroProject.technical.domains[0] ||
                      activeHeroProject.slug
                    }
                    demoVideo={activeHeroProject.editorial.demoVideo}
                  />

                  <div className="mt-3 grid gap-2 sm:grid-cols-3">
                    {heroPreviewProjects.map((proj, idx) => {
                      const isSelected = idx === heroShowcaseIndex;
                      return (
                        <button
                          key={proj.key}
                          type="button"
                          onClick={() => setHeroShowcaseIndex(idx)}
                          className={`min-w-0 rounded-xl border p-3 text-left transition-colors ${
                            isSelected
                              ? 'border-blue-500/60 bg-white dark:border-blue-400/50 dark:bg-[#111827]'
                              : 'border-slate-200/80 bg-white/70 hover:border-slate-300 dark:border-white/[0.07] dark:bg-[#111827]/70 dark:hover:border-white/20'
                          }`}
                        >
                          <p className="truncate text-[11px] font-medium text-blue-600 dark:text-blue-400">
                            {getProjectCategoryLabel(proj)}
                          </p>
                          <p className="mt-0.5 truncate font-display text-xs font-bold text-slate-900 dark:text-white">
                            {getProjectDisplayTitle(proj)}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="aspect-[16/10] w-full animate-pulse rounded-2xl border border-slate-200/80 bg-slate-100 dark:border-white/[0.08] dark:bg-white/[0.04]" />
              )}
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. APRESENTAÇÃO PROFISSIONAL — SOBRE MINHA ATUAÇÃO */}
      <section
        id="apresentacao"
        className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24"
      >
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-4">
            <div className="studio-card-shadow overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-2.5 dark:border-white/[0.08] dark:bg-[#111827]">
              <img
                src="/src/assets/images/portrait_netto_farias_1796975218903.jpg"
                alt="Retrato profissional de Netto Farias, desenvolvedor Full-Stack"
                referrerPolicy="no-referrer"
                className="aspect-[4/5] w-full rounded-xl object-cover object-top"
              />
            </div>
          </div>

          <div className="min-w-0 lg:col-span-8">
            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
              Atuação profissional
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
              Sobre minha atuação
            </h2>

            <div className="mt-4 space-y-3.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
              <p>
                Minha atuação combina desenvolvimento de software, visão de
                produto e aplicação prática de inteligência artificial.
              </p>
              <p>
                Trabalho na construção de soluções digitais que exigem mais do
                que uma interface: envolvem regras de negócio, arquitetura,
                integração entre serviços, organização de dados, automação e
                experiência de utilização.
              </p>
              <p>
                Tenho interesse especial em transformar processos complexos em
                aplicações organizadas, funcionais e escaláveis, utilizando
                tecnologias modernas e inteligência artificial como parte da
                solução. Posso atuar desde a concepção técnica de um projeto até
                sua implementação, integração, manutenção e evolução.
              </p>
            </div>

            <div className="mt-8 grid gap-6 sm:grid-cols-3">
              {AUDIENCE_PILLARS.map((pillar) => (
                <div
                  key={pillar.title}
                  className="border-t border-slate-200 pt-4 dark:border-white/[0.1]"
                >
                  <h3 className="font-display text-sm font-bold text-slate-950 dark:text-white">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {pillar.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. SERVIÇOS PROFISSIONAIS B2B */}
      <section
        id="servicos"
        className="border-t border-slate-200/80 bg-white dark:border-white/[0.08] dark:bg-[#0D131F]"
      >
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
              Serviços e parcerias técnicas
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white [text-wrap:balance] sm:text-3xl">
              Como posso contribuir com sua empresa ou equipe
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Atuação profissional independente para contratação direta em
              projetos específicos, demandas recorrentes ou parceria técnica com
              agências, consultorias e equipes de tecnologia.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {PROFESSIONAL_SERVICES.map((service) => (
              <article
                key={service.index}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/85 bg-[#FAFBFD] p-6 dark:border-white/[0.08] dark:bg-[#111827]"
              >
                <div>
                  <span className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400">
                    {service.index}
                  </span>
                  <h3 className="mt-3 font-display text-lg font-bold leading-snug text-slate-950 dark:text-white">
                    {service.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {service.description}
                  </p>
                </div>

                <div className="mt-6 border-t border-slate-200/70 pt-4 dark:border-white/[0.06]">
                  <button
                    type="button"
                    onClick={() => handleSelectServiceForContact(service.title)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 transition-colors hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                  >
                    <span>Conversar sobre esta demanda</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. PROJETOS E EXPERIÊNCIAS DE DESENVOLVIMENTO (13 PROJETOS COM VÍDEOS REAIS) */}
      <section
        id="projetos"
        className="border-y border-slate-200/80 bg-[#FAFBFD] dark:border-white/[0.08] dark:bg-[#0B0F17]"
      >
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
          <div className="flex flex-col justify-between gap-6 border-b border-slate-200/80 pb-8 dark:border-white/[0.08] lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                Evidências práticas em produção
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
                Projetos e experiências de desenvolvimento
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Uma seleção de soluções digitais, plataformas e experiências que
                demonstram minha atuação em diferentes contextos de negócio e
                desafios tecnológicos, com demonstrações capturadas diretamente
                dos ambientes publicados.
              </p>
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar projeto ou capacidade..."
                aria-label="Buscar projeto ou capacidade"
                className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-white/10 dark:bg-[#111827] dark:text-white dark:placeholder:text-slate-500"
              />
            </div>
          </div>

          {/* Track Filter Bar */}
          <div
            role="tablist"
            aria-label="Filtrar experiências por área"
            className="mt-6 flex flex-wrap items-center gap-2"
          >
            {TRACK_FILTERS.map((track) => {
              const active = selectedTrack === track.id;
              return (
                <button
                  key={track.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedTrack(track.id)}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-white/10 dark:bg-[#111827] dark:text-slate-300 dark:hover:border-white/20'
                  }`}
                >
                  <span>{track.label}</span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      active ? 'text-blue-100' : 'text-slate-400'
                    }`}
                  >
                    ({trackCounts[track.id]})
                  </span>
                </button>
              );
            })}
          </div>

          {/* Spacious Showcase of All 13 Real Projects */}
          {loading ? (
            <div className="mt-10 space-y-10">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-96 animate-pulse rounded-3xl border border-slate-200/80 bg-white dark:border-white/[0.08] dark:bg-[#111827]"
                />
              ))}
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="mt-12 rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-white/10 dark:bg-[#111827]">
              <p className="font-display text-base font-bold text-slate-900 dark:text-white">
                Nenhum projeto encontrado para esse filtro.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedTrack('all');
                  setSearchQuery('');
                }}
                className="mt-4 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Exibir todos os {projects.length} projetos
              </button>
            </div>
          ) : (
            <div className="mt-10 space-y-10 lg:space-y-12">
              {filteredProjects.map((project, idx) => {
                const title = getProjectDisplayTitle(project);
                const categoryLabel = getProjectCategoryLabel(project);
                const summary = getProjectDisplaySummary(project);
                const demoUrl = getProjectDemoUrl(project);
                const domain =
                  project.technical.domains[0] ||
                  (demoUrl ? new URL(demoUrl).hostname : project.slug);
                const orderNum = String(
                  project.editorial.displayOrder || idx + 1
                ).padStart(2, '0');
                const features = (
                  project.editorial.implementedFeatures || []
                ).slice(0, 3);

                return (
                  <article
                    key={project.key}
                    id={`projeto-${project.slug}`}
                    className="studio-card-shadow rounded-3xl border border-slate-200/90 bg-white p-4 sm:p-6 lg:p-8 dark:border-white/[0.08] dark:bg-[#111827]"
                  >
                    <div className="grid items-center gap-8 lg:grid-cols-12">
                      {/* Large, Readable Real Video Demonstration */}
                      <div className="min-w-0 lg:col-span-7">
                        <DemoVideoPlayer
                          title={title}
                          domainLabel={domain}
                          demoVideo={project.editorial.demoVideo}
                        />
                      </div>

                      {/* Technical Evidence & Production Link */}
                      <div className="flex min-w-0 flex-col justify-between lg:col-span-5">
                        <div>
                          <div className="flex items-baseline gap-2.5">
                            <span className="font-mono text-xs font-semibold text-slate-400 tabular-nums">
                              {orderNum}
                            </span>
                            <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                              {categoryLabel}
                            </span>
                          </div>

                          <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
                            {title}
                          </h3>

                          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                            {summary}
                          </p>

                          {features.length > 0 && (
                            <div className="mt-5 border-t border-slate-200/80 pt-5 dark:border-white/[0.08]">
                              <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                Capacidades evidenciadas
                              </p>
                              <ul className="space-y-2.5">
                                {features.map((feat) => (
                                  <li
                                    key={feat}
                                    className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300"
                                  >
                                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" />
                                    <span>{feat}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {project.editorial.requiresLogin && (
                            <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                              Nota técnica: após a tela inicial de entrada, os
                              módulos internos exigem autenticação.
                            </p>
                          )}
                        </div>

                        <div className="mt-7 flex flex-wrap items-center gap-4">
                          {demoUrl && (
                            <a
                              href={demoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap"
                            >
                              <span>Ver projeto em produção</span>
                              <ArrowUpRight className="h-4 w-4" />
                            </a>
                          )}

                          <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                            {domain}
                          </span>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 5. COMPETÊNCIAS */}
      <section
        id="competencias"
        className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24"
      >
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-5">
            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
              Base técnica e engenharia
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white [text-wrap:balance] sm:text-3xl">
              Competências aplicadas em arquitetura, desenvolvimento e IA
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Capacidades técnicas sustentadas diretamente pelas soluções
              desenvolvidas e publicadas no portfólio, mantendo foco em clareza
              arquitetural e entrega funcional.
            </p>

            <div className="mt-8 border-t border-slate-200/80 pt-6 dark:border-white/[0.08]">
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Tecnologias comprovadas nos projetos documentados
              </p>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 font-mono text-xs text-slate-600 dark:text-slate-400">
                {VERIFIED_STACK.map((tech, idx) => (
                  <span key={tech}>
                    {tech}
                    {idx < VERIFIED_STACK.length - 1 ? ' ·' : ''}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-7">
            <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {COMPETENCIES.map((item, idx) => (
                <div
                  key={item}
                  className="flex items-start gap-3 border-b border-slate-200/75 pb-4 dark:border-white/[0.07]"
                >
                  <span className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. PARCERIAS E CONTRATAÇÃO — CONTATO */}
      <section
        id="contato"
        className="border-t border-slate-200/80 bg-white dark:border-white/[0.08] dark:bg-[#0D131F]"
      >
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
          <div className="border-b border-slate-200/80 pb-8 dark:border-white/[0.08]">
            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
              Parcerias e contratação
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
              Vamos conversar sobre seu próximo projeto?
            </h2>
            <div className="mt-3 max-w-3xl space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              <p>
                Se você representa uma agência, empresa ou equipe de tecnologia e
                procura um profissional para desenvolver uma solução, integrar
                sistemas, implementar inteligência artificial ou ampliar sua
                capacidade técnica de entrega, estou aberto a conversar.
              </p>
              <p>
                Posso contribuir em projetos específicos, demandas recorrentes,
                desenvolvimento de produtos digitais ou como parceiro técnico de
                equipes e agências.
              </p>
            </div>
          </div>

          <div className="mt-10 grid gap-10 lg:grid-cols-12">
            {/* Direct Channels */}
            <div className="min-w-0 space-y-4 lg:col-span-5">
              <h3 className="font-display text-base font-bold text-slate-950 dark:text-white">
                Canais diretos
              </h3>

              <div className="studio-card-shadow divide-y divide-slate-100 rounded-2xl border border-slate-200/85 bg-[#FAFBFD] dark:divide-white/[0.06] dark:border-white/[0.08] dark:bg-[#111827]">
                <div className="p-5">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    WhatsApp
                  </p>
                  {whatsappHref ? (
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400"
                    >
                      <MessageSquare className="h-4 w-4" />
                      <span>{contact?.whatsapp}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Canal configurável na curadoria administrativa (/admin).
                    </p>
                  )}
                </div>

                <div className="p-5">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    E-mail
                  </p>
                  {emailHref ? (
                    <a
                      href={emailHref}
                      className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400"
                    >
                      <Mail className="h-4 w-4" />
                      <span>{contact?.email}</span>
                    </a>
                  ) : (
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Canal configurável na curadoria administrativa (/admin).
                    </p>
                  )}
                </div>

                <div className="p-5">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    LinkedIn
                  </p>
                  {linkedinHref ? (
                    <a
                      href={linkedinHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400"
                    >
                      <span className="truncate">{contact?.linkedin}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                    </a>
                  ) : (
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Link configurável na curadoria administrativa (/admin).
                    </p>
                  )}
                </div>

                <div className="p-5">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    GitHub
                  </p>
                  {githubHref ? (
                    <a
                      href={githubHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400"
                    >
                      <span className="truncate">{contact?.github}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                    </a>
                  ) : (
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Link configurável na curadoria administrativa (/admin).
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div className="min-w-0 lg:col-span-7">
              <div className="studio-card-shadow rounded-2xl border border-slate-200/85 bg-[#FAFBFD] p-6 sm:p-8 dark:border-white/[0.08] dark:bg-[#111827]">
                <h3 className="font-display text-base font-bold text-slate-950 dark:text-white">
                  Falar sobre uma oportunidade ou projeto
                </h3>

                {submitted ? (
                  <div className="mt-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5 text-sm text-emerald-800 dark:text-emerald-300">
                    <div className="flex items-center gap-2 font-semibold">
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Mensagem registrada com sucesso</span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed">
                      Obrigado pelo contato. Sua solicitação ficou registrada
                      para retorno em breve.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="mt-4 text-xs font-semibold underline"
                    >
                      Enviar outra mensagem
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="mt-5 space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                        >
                          Seu nome
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Nome completo"
                          className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-white/10 dark:bg-[#0B0F17] dark:text-white"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="contact-reply"
                          className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                        >
                          E-mail ou WhatsApp para retorno
                        </label>
                        <input
                          id="contact-reply"
                          type="text"
                          required
                          value={replyContact}
                          onChange={(e) => setReplyContact(e.target.value)}
                          placeholder="email@empresa.com ou (11) 99999-9999"
                          className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-white/10 dark:bg-[#0B0F17] dark:text-white"
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-audience"
                          className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                        >
                          Perfil da contratação ou parceria
                        </label>
                        <select
                          id="contact-audience"
                          value={audienceType}
                          onChange={(e) =>
                            setAudienceType(
                              e.target.value as 'empresa' | 'agencia' | 'cliente'
                            )
                          }
                          className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-white/10 dark:bg-[#0B0F17] dark:text-white"
                        >
                          <option value="agencia">
                            Agência / Parceiro técnico
                          </option>
                          <option value="empresa">
                            Empresa / Recrutamento / Equipe de produto
                          </option>
                          <option value="cliente">
                            Projeto independente / Consultoria
                          </option>
                        </select>
                      </div>
                      <div>
                        <label
                          htmlFor="contact-subject"
                          className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                        >
                          Área de atuação ou demanda (opcional)
                        </label>
                        <input
                          id="contact-subject"
                          type="text"
                          value={serviceInterest}
                          onChange={(e) => setServiceInterest(e.target.value)}
                          placeholder="Ex: Desenvolvimento Full-Stack, IA, Integração"
                          className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-white/10 dark:bg-[#0B0F17] dark:text-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                      >
                        Contexto do projeto ou oportunidade
                      </label>
                      <textarea
                        id="contact-message"
                        required
                        rows={4}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Compartilhe o escopo, desafio técnico, modelo de colaboração ou oportunidade."
                        className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white p-3.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-white/10 dark:bg-[#0B0F17] dark:text-white"
                      />
                    </div>

                    {formError && (
                      <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                        {formError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60"
                    >
                      {submitting
                        ? 'Enviando...'
                        : 'Falar sobre uma oportunidade ou projeto'}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
