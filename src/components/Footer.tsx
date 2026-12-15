import { Moon, Sun } from 'lucide-react';
import type { SiteContactSettings } from '../types/portfolio.ts';
import { sanitizeExternalHref } from '../utils/projectHelpers.ts';

interface FooterProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onNavigate: (path: string) => void;
  contact: SiteContactSettings | null;
}

export function Footer({
  theme,
  onToggleTheme,
  onNavigate,
  contact,
}: FooterProps) {
  const linkedinHref = contact?.linkedin
    ? sanitizeExternalHref(contact.linkedin)
    : null;
  const githubHref = contact?.github
    ? sanitizeExternalHref(contact.github)
    : null;

  return (
    <footer className="border-t border-slate-200/80 bg-white dark:border-white/[0.08] dark:bg-[#06080D]">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <p className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Netto Farias
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Desenvolvedor Full-Stack · Soluções Digitais, IA e Automação
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-600 dark:text-slate-400">
          <a
            href="/projetos"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/projetos');
            }}
            className="transition-colors hover:text-slate-950 dark:hover:text-white whitespace-nowrap"
          >
            Catálogo de projetos
          </a>
          <a
            href="/servicos"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/servicos');
            }}
            className="transition-colors hover:text-slate-950 dark:hover:text-white whitespace-nowrap"
          >
            Serviços
          </a>
          {linkedinHref && (
            <a
              href={linkedinHref}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-slate-950 dark:hover:text-white whitespace-nowrap"
            >
              LinkedIn
            </a>
          )}
          {githubHref && (
            <a
              href={githubHref}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-slate-950 dark:hover:text-white whitespace-nowrap"
            >
              GitHub
            </a>
          )}
          <a
            href="/admin"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/admin');
            }}
            className="transition-colors hover:text-blue-600 dark:hover:text-blue-400 whitespace-nowrap"
          >
            Curadoria Admin
          </a>

          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5 whitespace-nowrap shrink-0"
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
      </div>
    </footer>
  );
}
