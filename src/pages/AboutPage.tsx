import { ArrowRight } from 'lucide-react';

interface AboutPageProps {
  totalProjects: number;
  onNavigate: (path: string) => void;
}

export function AboutPage({ totalProjects, onNavigate }: AboutPageProps) {
  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:py-16">
      <div className="grid items-start gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="studio-card-shadow overflow-hidden rounded-2xl border border-slate-200/85 bg-white dark:border-white/[0.08] dark:bg-[#111827]">
            <img
              src="/src/assets/images/portrait_netto_farias_1796975218903.jpg"
              alt="Retrato de Netto Farias, desenvolvedor Full-Stack"
              referrerPolicy="no-referrer"
              className="aspect-square w-full object-cover"
            />
            <div className="border-t border-slate-100 p-5 dark:border-white/[0.06]">
              <p className="font-display text-base font-bold text-slate-950 dark:text-white">
                Netto Farias
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Desenvolvedor Full-Stack · Soluções Digitais, IA e Automação
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-8 lg:col-span-7">
          <header className="border-b border-slate-200/80 pb-6 dark:border-white/[0.08]">
            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
              Trajetória e prática de engenharia
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950 dark:text-white [text-wrap:balance]">
              Experiência prática construindo sistemas reais, integrações e produtos digitais.
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Meu trabalho parte sempre do problema operacional antes da tecnologia:
              entender como empresas, equipes e clientes precisam operar no dia a
              dia e transformar isso em software claro, seguro e sustentável.
            </p>
          </header>

          <section className="space-y-6">
            <div className="rounded-2xl border border-slate-200/85 bg-white p-6 dark:border-white/[0.08] dark:bg-[#111827]">
              <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                01. Produtos e plataformas próprias
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Concepção e desenvolvimento de sistemas completos voltados a dores
                reais de operação — como gestão comercial por projetos
                (MaisVendas), ERP omnichannel com PDV e estoque (Sebo Omnichannel),
                inteligência comercial (MapScrape) e plataforma comunitária com IA
                (Rede de Apoio TEA).
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/85 bg-white p-6 dark:border-white/[0.08] dark:bg-[#111827]">
              <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                02. Projetos de clientes e demandas sob medida
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Construção de operações comerciais integradas às APIs oficiais do
                Mercado Livre (Mercado Livre OS / Paranhos), monitoramento de
                dados em tempo real (Monitor Carlos Búrigo) e ambientes privados sob
                controle de acesso SSO conforme exigência de cada cliente.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200/85 bg-white p-6 dark:border-white/[0.08] dark:bg-[#111827]">
              <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                03. Experimentos, P&D e parcerias white label
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Exploração contínua de agentes e automações orientadas por IA
                (TokenizAi V2), simuladores operacionais específicos (Zaffari 5x2) e
                parcerias técnicas com agências digitais — reunidos em transparência
                no catálogo conectado à Vercel ({totalProjects} projetos atualmente
                catalogados).
              </p>
            </div>
          </section>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('/projetos')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
            >
              <span>Explorar projetos</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/contato')}
              className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-semibold text-slate-900 transition-colors hover:bg-slate-50 dark:border-white/15 dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/[0.08]"
            >
              Vamos conversar
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
