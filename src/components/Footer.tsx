import type { SiteContactSettings } from '../types/portfolio.ts';
import { sanitizeExternalHref } from '../utils/projectHelpers.ts';
import type { SectionAnchor } from './Navbar.tsx';

interface FooterProps {
  onNavigateSection: (section: SectionAnchor) => void;
  onNavigatePath: (path: string) => void;
  contact: SiteContactSettings | null;
}

export function Footer({
  onNavigateSection,
  onNavigatePath,
  contact,
}: FooterProps) {
  const linkedinHref = contact?.linkedin
    ? sanitizeExternalHref(contact.linkedin)
    : null;
  const githubHref = contact?.github
    ? sanitizeExternalHref(contact.github)
    : null;

  return (
    <footer className="border-t border-slate-200/80 bg-white dark:border-white/[0.08] dark:bg-[#0B0F17]">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <p className="font-display text-sm font-bold text-slate-950 dark:text-white">
            Netto Farias
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Desenvolvedor Full-Stack | Inteligência Artificial | Automação e
            Arquitetura de Soluções Digitais
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-600 dark:text-slate-400">
          <a
            href="#inicio"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('inicio');
            }}
            className="transition-colors hover:text-slate-950 dark:hover:text-white whitespace-nowrap"
          >
            Início
          </a>
          <a
            href="#apresentacao"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('apresentacao');
            }}
            className="transition-colors hover:text-slate-950 dark:hover:text-white whitespace-nowrap"
          >
            Sobre
          </a>
          <a
            href="#projetos"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('projetos');
            }}
            className="transition-colors hover:text-slate-950 dark:hover:text-white whitespace-nowrap"
          >
            Projetos
          </a>
          <a
            href="#servicos"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('servicos');
            }}
            className="transition-colors hover:text-slate-950 dark:hover:text-white whitespace-nowrap"
          >
            Serviços
          </a>
          <a
            href="#competencias"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('competencias');
            }}
            className="transition-colors hover:text-slate-950 dark:hover:text-white whitespace-nowrap"
          >
            Competências
          </a>
          <a
            href="#contato"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('contato');
            }}
            className="transition-colors hover:text-slate-950 dark:hover:text-white whitespace-nowrap"
          >
            Contato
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
              onNavigatePath('/admin');
            }}
            className="transition-colors hover:text-blue-600 dark:hover:text-blue-400 whitespace-nowrap"
          >
            Curadoria
          </a>
        </div>
      </div>
    </footer>
  );
}
