import { ArrowUpRight, Lock } from 'lucide-react';
import {
  CATEGORY_LABELS,
  EDITORIAL_STATUS_LABELS,
  type MergedProject,
} from '../types/portfolio.ts';
import {
  getAccessStatusLabel,
  getProjectDemoUrl,
  getProjectDisplaySummary,
  getProjectDisplayTitle,
  isDemoPubliclyAccessible,
} from '../utils/projectHelpers.ts';
import { ProductPreviewFrame } from './ProductPreviewFrame.tsx';

interface ProjectCardProps {
  project: MergedProject;
  onOpenCaseStudy: (slug: string) => void;
  onRequestPrivateDemo: (projectTitle: string) => void;
}

export function ProjectCard({
  project,
  onOpenCaseStudy,
  onRequestPrivateDemo,
}: ProjectCardProps) {
  const title = getProjectDisplayTitle(project);
  const summary = getProjectDisplaySummary(project);
  const demoAvailable = isDemoPubliclyAccessible(project);
  const safeDemoUrl = getProjectDemoUrl(project);
  const isProtected =
    project.technical.publicAccess === 'SSO_PROTECTED' ||
    project.technical.publicAccess === 'AUTH_REQUIRED';

  return (
    <article className="studio-card-shadow group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/85 bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/45 dark:border-white/[0.08] dark:bg-[#111827] dark:hover:border-blue-400/40 sm:p-6">
      <div>
        <button
          type="button"
          onClick={() => onOpenCaseStudy(project.slug)}
          className="block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          aria-label={`Conhecer o projeto ${title}`}
        >
          <ProductPreviewFrame project={project} aspectClass="aspect-[16/10]" />
        </button>

        {/* Unboxed editorial metadata line */}
        <div className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-semibold text-blue-600 dark:text-blue-400">
            {CATEGORY_LABELS[project.editorial.category]}
          </span>
          <span aria-hidden="true">·</span>
          <span>{EDITORIAL_STATUS_LABELS[project.editorial.editorialStatus]}</span>
          {isProtected && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-slate-600 dark:text-slate-300">
                {getAccessStatusLabel(project.technical.publicAccess)}
              </span>
            </>
          )}
        </div>

        <h3 className="mt-2.5 font-display text-xl font-bold leading-snug tracking-tight text-slate-950 dark:text-white [text-wrap:balance]">
          <button
            type="button"
            onClick={() => onOpenCaseStudy(project.slug)}
            className="text-left transition-colors hover:text-blue-600 dark:hover:text-blue-400"
          >
            {title}
          </button>
        </h3>

        <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {summary}
        </p>

        {project.editorial.needsEditorialDetails && (
          <p className="mt-2.5 text-xs font-medium text-amber-700 dark:text-amber-400">
            Apresentação editorial em fase de detalhamento.
          </p>
        )}
      </div>

      <div className="mt-6 border-t border-slate-100 pt-5 dark:border-white/[0.06]">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onOpenCaseStudy(project.slug)}
            className="inline-flex min-h-[42px] items-center justify-center rounded-lg bg-slate-950 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-600 dark:bg-white dark:text-slate-950 dark:hover:bg-blue-400 dark:hover:text-slate-950 whitespace-nowrap shrink-0"
          >
            Conhecer projeto
          </button>

          {demoAvailable && safeDemoUrl ? (
            <a
              href={safeDemoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:border-blue-500/40 hover:text-blue-600 dark:border-white/15 dark:bg-white/[0.04] dark:text-slate-100 dark:hover:border-blue-400/50 dark:hover:text-blue-400 whitespace-nowrap shrink-0"
            >
              <span>Acessar aplicação</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          ) : isProtected ? (
            <button
              type="button"
              onClick={() => onRequestPrivateDemo(title)}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-500/40 hover:text-blue-600 dark:border-white/15 dark:bg-white/[0.03] dark:text-slate-300 dark:hover:text-blue-400 whitespace-nowrap shrink-0"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>Solicitar demonstração privada</span>
            </button>
          ) : null}
        </div>

        {demoAvailable && project.editorial.requiresLogin && (
          <p className="mt-2.5 text-[11px] text-slate-500 dark:text-slate-400">
            O endereço publicado abre na tela de acesso — veja os detalhes em Conhecer projeto.
          </p>
        )}
      </div>
    </article>
  );
}
