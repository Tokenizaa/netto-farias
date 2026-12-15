import { Menu, X } from 'lucide-react';
import { useState } from 'react';

export type SectionAnchor =
  | 'inicio'
  | 'apresentacao'
  | 'servicos'
  | 'projetos'
  | 'competencias'
  | 'contato';

interface NavbarProps {
  currentPath: string;
  activeSection: SectionAnchor;
  onNavigateSection: (section: SectionAnchor) => void;
}

const NAV_ITEMS: { label: string; section: SectionAnchor }[] = [
  { label: 'Início', section: 'inicio' },
  { label: 'Sobre', section: 'apresentacao' },
  { label: 'Serviços', section: 'servicos' },
  { label: 'Projetos', section: 'projetos' },
  { label: 'Contato', section: 'contato' },
];

export function Navbar({
  currentPath,
  activeSection,
  onNavigateSection,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleAnchorClick = (section: SectionAnchor) => {
    setMobileOpen(false);
    onNavigateSection(section);
  };

  const isOnHome = currentPath !== '/admin';

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-white/[0.08] dark:bg-[#0B0F17]/90">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-4 sm:px-6">
        {/* Zone 1: Single-line Wordmark */}
        <a
          href="#inicio"
          onClick={(e) => {
            e.preventDefault();
            handleAnchorClick('inicio');
          }}
          className="font-display text-lg font-bold tracking-tight text-slate-950 transition-colors hover:text-blue-600 dark:text-white dark:hover:text-blue-400 whitespace-nowrap shrink-0"
        >
          Netto Farias
        </a>

        {/* Zone 2: 5 concise single-line section links */}
        <nav
          aria-label="Navegação principal"
          className="hidden items-center gap-8 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const active =
              isOnHome &&
              (activeSection === item.section ||
                (item.section === 'projetos' &&
                  activeSection === 'competencias'));
            return (
              <a
                key={item.section}
                href={`#${item.section}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleAnchorClick(item.section);
                }}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'text-slate-950 dark:text-white'
                    : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[17px] h-0.5 bg-blue-600 dark:bg-blue-400"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary CTA (desktop) + mobile menu toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleAnchorClick('contato')}
            className="hidden rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:inline-flex whitespace-nowrap shrink-0"
          >
            Conversar sobre um projeto
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 dark:border-white/[0.08] dark:bg-[#0B0F17] md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Navegação móvel">
            {NAV_ITEMS.map((item) => {
              const active =
                isOnHome &&
                (activeSection === item.section ||
                  (item.section === 'projetos' &&
                    activeSection === 'competencias'));
              return (
                <a
                  key={item.section}
                  href={`#${item.section}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleAnchorClick(item.section);
                  }}
                  className={`flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/5'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <button
              type="button"
              onClick={() => handleAnchorClick('contato')}
              className="mt-3 min-h-[44px] w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
            >
              Conversar sobre um projeto
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
