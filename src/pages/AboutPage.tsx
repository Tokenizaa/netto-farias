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
          <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white dark:border-white/[0.08] dark:bg-[#0B0F17]">
            <img
              src="/src/assets/images/portrait_netto_farias_1796975218903.jpg"
              alt="Retrato de Netto Farias, desenvolvedor Full-Stack"
              referrerPolicy="no-referrer"
              className="aspect-square w-full object-cover"
            />
            <div className="border-t border-slate-200/80 p-5 dark:border-white/[0.08]">
              <p className="font-display text-base font-semibold text-slate-950 dark:text-white">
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
            <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
              Trajetória e prática de engenharia
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-slate-950 dark:text-white [text-wrap:balance]">
              Experiência prática construindo sistemas reais, integrações e produtos digitais.
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Meu trabalho parte sempre do problema operacional antes da tecnologia:
              entender como empresas, equipes e clientes precisam operar no dia a
              dia e transformar isso em software claro, seguro e sustentável.
            </p>
          </header>

          <section className="space-y-6">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                01. Produtos e projetos próprios
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Desenvolvimento independente de plataformas e ferramentas voltadas a
                dores reais de mercado — como gestão comercial multi-projeto
                (MaisVendas), gestão omnichannel para acervo físico e digital (Sebo
                Omnichannel), ferramentas de coleta e enriquecimento comercial
                (MapScrape) e plataformas comunitárias com IA (Rede de Apoio TEA).
              </p>
            </div>

            <div className="border-t border-slate-200/80 pt-6 dark:border-white/[0.08]">
              <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                02. Projetos de clientes e demandas sob medida
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Construção de operações comerciais integradas às APIs oficiais do
                Mercado Livre (Mercado Livre OS / Paranhos), painéis de
                acompanhamento em tempo real (Monitor Carlos Búrigo) e ambientes
                privados sob controle de acesso SSO conforme exigência de cada
                operação.
              </p>
            </div>

            <div className="border-t border-slate-200/80 pt-6 dark:border-white/[0.08]">
              <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                03. Experimentos, P&D e parcerias técnicas
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Exploração contínua de arquiteturas orientadas a IA (TokenizAi),
                simuladores operacionais específicos (Zaffari 5x2) e protótipos
                mantidos em transparência total no catálogo integrado à Vercel (
                {totalProjects} projetos atualmente catalogados).
              </p>
            </div>
          </section>

          <div className="flex flex-wrap gap-3 border-t border-slate-200/80 pt-6 dark:border-white/[0.08]">
            <button
              type="button"
              onClick={() => onNavigate('/projetos')}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-500"
            >
              <span>Explorar catálogo completo</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/contato')}
              className="inline-flex min-h-[42px] items-center rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-900 transition-colors hover:bg-slate-100 dark:border-white/15 dark:text-white dark:hover:bg-white/[0.06]"
            >
              Falar sobre colaboração
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
