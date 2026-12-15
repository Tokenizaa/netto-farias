import { ArrowUpRight, Lock, AlertCircle, FileText } from 'lucide-react';
import {
  CATEGORY_LABELS,
  EDITORIAL_STATUS_LABELS,
  ORIGIN_LABELS,
  type MergedProject,
} from '../types/portfolio.ts';
import {
  formatPtBrDate,
  getAccessStatusLabel,
  getDeployStateLabel,
  getProjectDisplaySummary,
  getProjectDisplayTitle,
  isDemoPubliclyAccessible,
  sanitizeExternalHref,
} from '../utils/projectHelpers.ts';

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
  const safeDemoUrl = project.technical.primaryUrl
    ? sanitizeExternalHref(project.technical.primaryUrl)
    : null;
  const deployState = project.technical.latestDeployment?.state;
  const deployErrorOrUnavailable =
    deployState === 'ERROR' ||
    deployState === 'CANCELED' ||
    deployState === 'BLOCKED' ||
    project.technical.publicAccess === 'UNAVAILABLE';
  const isProtected =
    project.technical.publicAccess === 'SSO_PROTECTED' ||
    project.technical.publicAccess === 'AUTH_REQUIRED';

  return (
    <article className="group flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-6 transition-colors duration-200 hover:border-blue-500/40 dark:border-white/[0.08] dark:bg-[#0B0F17] dark:hover:border-blue-400/35">
      <div>
        {/* Unboxed editorial metadata row */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-medium text-blue-600 dark:text-blue-400">
            {CATEGORY_LABELS[project.editorial.category]}
          </span>
          <span aria-hidden="true">·</span>
          <span>{EDITORIAL_STATUS_LABELS[project.editorial.editorialStatus]}</span>
          <span aria-hidden="true">·</span>
          <span>{ORIGIN_LABELS[project.editorial.origin]}</span>
        </div>

        <h3 className="mt-3 font-display text-lg font-semibold leading-snug tracking-tight text-slate-950 dark:text-white [text-wrap:balance]">
          <button
            type="button"
            onClick={() => onOpenCaseStudy(project.slug)}
            className="text-left transition-colors hover:text-blue-600 dark:hover:text-blue-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
          >
            {title}
          </button>
        </h3>

        <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {summary}
        </p>

        {project.editorial.needsEditorialDetails && (
          <p className="mt-2 text-xs text-amber-700 dark:text-amber-400/90">
            Detalhes completos em catalogação editorial.
          </p>
        )}
      </div>

      <div className="mt-6">
        {/* Technical Vercel details row */}
        <div className="border-t border-slate-100 pt-4 dark:border-white/[0.06]">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
            <span className="truncate max-w-[180px]" title={project.technical.name}>
              {project.technical.framework
                ? `${project.technical.name} · ${project.technical.framework}`
                : project.technical.name}
            </span>
            <span>
              Deploy: {getDeployStateLabel(deployState)}
              {project.technical.updatedAt
                ? ` · ${formatPtBrDate(project.technical.updatedAt)}`
                : ''}
            </span>
          </div>

          {project.editorial.technologies &&
            project.editorial.technologies.length > 0 && (
              <p className="mt-2 truncate text-xs text-slate-500 dark:text-slate-400">
                {project.editorial.technologies.join(' · ')}
              </p>
            )}
        </div>

        {/* Actions */}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onOpenCaseStudy(project.slug)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:border-slate-300 hover:bg-slate-100 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-100 dark:hover:bg-white/[0.08] whitespace-nowrap shrink-0"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>{project.editorial.hasCaseStudy ? 'Estudo de caso' : 'Detalhes técnicos'}</span>
          </button>

          {demoAvailable && safeDemoUrl ? (
            <a
              href={safeDemoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-500 whitespace-nowrap shrink-0"
            >
              <span>Abrir demonstração</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          ) : isProtected ? (
            <button
              type="button"
              onClick={() => onRequestPrivateDemo(title)}
              title={getAccessStatusLabel(project.technical.publicAccess)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:border-blue-500/40 hover:text-blue-600 dark:border-white/10 dark:text-slate-400 dark:hover:text-blue-400 whitespace-nowrap shrink-0"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>Acesso SSO · Solicitar demo</span>
            </button>
          ) : deployErrorOrUnavailable ? (
            <span className="inline-flex min-h-[40px] items-center gap-1.5 px-2 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
              <AlertCircle className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
              <span>Deploy indisponível</span>
            </span>
          ) : (
            <span className="inline-flex min-h-[40px] items-center gap-1.5 px-2 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
              <span>{getAccessStatusLabel(project.technical.publicAccess)}</span>
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
