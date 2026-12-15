import { ArrowRight } from 'lucide-react';

interface ServicesPageProps {
  onSelectService: (serviceName: string) => void;
}

const SERVICES = [
  {
    index: '01',
    title: 'Desenvolvimento Full-Stack',
    audience: 'Empresas · Startups · Agências',
    description:
      'Construção ponta a ponta de aplicações web com frontend moderno em React/TypeScript, backend Node.js estruturado, banco de dados e publicação em produção.',
  },
  {
    index: '02',
    title: 'Aplicações Web e Sistemas Personalizados',
    audience: 'Operações com regras próprias',
    description:
      'Sistemas sob medida desenhados para fluxos que planilhas e softwares prontos não resolvem sem retrabalho ou perda de controle.',
  },
  {
    index: '03',
    title: 'CRM, ERP e Plataformas de Gestão',
    audience: 'Equipes comerciais e operacionais',
    description:
      'Plataformas modulares para gestão de projetos comerciais, estoque omnichannel, frentes de caixa (PDV), escalas operacionais e painéis gerenciais.',
  },
  {
    index: '04',
    title: 'Integração de APIs e Serviços',
    audience: 'Sistemas desconectados',
    description:
      'Conexão segura entre serviços REST/GraphQL, webhooks, autenticação OAuth, rotinas de sincronização e controle de consistência.',
  },
  {
    index: '05',
    title: 'Inteligência Artificial e Agentes',
    audience: 'Produtos orientados a IA',
    description:
      'Implementação de assistentes especializados, fluxos de triagem, enriquecimento de informações e governança operacional apoiada por modelos de linguagem.',
  },
  {
    index: '06',
    title: 'Automação de Processos',
    audience: 'Redução de trabalho manual',
    description:
      'Pipelines automatizados de coleta, padronização, enriquecimento e exportação de dados comerciais e operacionais com rastreabilidade.',
  },
  {
    index: '07',
    title: 'Integrações com WhatsApp e Marketplaces',
    audience: 'Varejo · E-commerce · Atendimento',
    description:
      'Integração com APIs oficiais como Mercado Livre (catálogo, anúncios, estoque, pedidos e perguntas) e fluxos comerciais automatizados.',
  },
  {
    index: '08',
    title: 'Manutenção, Evolução e Suporte Técnico',
    audience: 'Aplicações já em produção',
    description:
      'Diagnóstico de gargalos, refatoração progressiva, correção de falhas de deploy, segurança e evolução contínua de produtos existentes.',
  },
  {
    index: '09',
    title: 'Desenvolvimento White Label para Agências',
    audience: 'Agências digitais e consultorias',
    description:
      'Atuação como braço técnico sênior sob a marca da sua agência para entregar sistemas personalizados, integrações complexas e MVPs com previsibilidade.',
  },
];

export function ServicesPage({ onSelectService }: ServicesPageProps) {
  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
      <header className="border-b border-slate-200/80 pb-8 dark:border-white/[0.08]">
        <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
          Serviços e modelos de atuação
        </p>
        <h1 className="mt-2 max-w-3xl font-display text-3xl font-bold tracking-tight text-slate-950 dark:text-white [text-wrap:balance] sm:text-4xl">
          Soluções digitais sob medida para empresas, agências e operações.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Cada entrega combina arquitetura clara para manter, foco no resultado
          operacional e transparência técnica do escopo até a entrada em produção.
        </p>
      </header>

      <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {SERVICES.map((svc) => (
          <article
            key={svc.title}
            className="studio-card-shadow flex flex-col justify-between rounded-2xl border border-slate-200/85 bg-white p-6 transition-colors hover:border-blue-500/40 dark:border-white/[0.08] dark:bg-[#111827]"
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-slate-500 dark:text-slate-400">
                  {svc.audience}
                </span>
                <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">
                  {svc.index}
                </span>
              </div>
              <h2 className="mt-3 font-display text-lg font-bold leading-snug text-slate-950 dark:text-white">
                {svc.title}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {svc.description}
              </p>
            </div>

            <div className="mt-6 border-t border-slate-100 pt-4 dark:border-white/[0.06]">
              <button
                type="button"
                onClick={() => onSelectService(svc.title)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 transition-colors hover:text-blue-700 dark:text-blue-400"
              >
                <span>Conversar sobre este serviço</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Engagement Models */}
      <section className="studio-card-shadow mt-16 rounded-3xl border border-slate-200/85 bg-white p-8 dark:border-white/[0.08] dark:bg-[#111827] lg:p-10">
        <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
          Modelos de contratação
        </p>
        <h2 className="mt-1.5 font-display text-2xl font-bold text-slate-950 dark:text-white">
          Como podemos trabalhar juntos
        </h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200/75 bg-[#FAFBFD] p-6 dark:border-white/[0.06] dark:bg-[#0B0F17]">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Projeto com escopo definido
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Ideal para sistemas específicos, MVPs funcionais, painéis
              administrativos ou integrações com prazo e entregas claras.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200/75 bg-[#FAFBFD] p-6 dark:border-white/[0.06] dark:bg-[#0B0F17]">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Parceria White Label
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Execução técnica direta para agências digitais que precisam de
              desenvolvimento Full-Stack confiável para atender seus clientes.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200/75 bg-[#FAFBFD] p-6 dark:border-white/[0.06] dark:bg-[#0B0F17]">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Evolução contínua
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Acompanhamento recorrente para manter plataformas em produção,
              adicionar novas integrações e sustentar o crescimento da operação.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
