import { useState } from 'react';
import { CATEGORY_LABELS, type MergedProject } from '../types/portfolio.ts';
import {
  getProjectDisplayTitle,
  getProjectVisualAsset,
} from '../utils/projectHelpers.ts';

interface ProductPreviewFrameProps {
  project: MergedProject;
  aspectClass?: string;
  showCaption?: boolean;
}

export function ProductPreviewFrame({
  project,
  aspectClass = 'aspect-[16/10]',
  showCaption = true,
}: ProductPreviewFrameProps) {
  const [imgError, setImgError] = useState(false);
  const visual = getProjectVisualAsset(project);
  const title = getProjectDisplayTitle(project);
  const category = CATEGORY_LABELS[project.editorial.category];

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-slate-100 dark:border-white/10 dark:bg-[#111827]">
      {visual.isRealEvidence && !imgError ? (
        <div className={`relative w-full ${aspectClass} overflow-hidden bg-slate-100 dark:bg-slate-900`}>
          <img
            src={visual.src}
            alt={`Captura do projeto ${title}`}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
          />
          {showCaption && (
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/75 via-slate-950/25 to-transparent px-4 py-3">
              <p className="text-[11px] font-medium text-white">
                {visual.caption || 'Captura real da aplicação'}
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className={`relative w-full ${aspectClass} overflow-hidden bg-slate-50 dark:bg-[#0F1624]`}>
          {!imgError && (
            <img
              src={visual.src}
              alt={`Composição ilustrativa representando ${title}`}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover opacity-90 transition-transform duration-300 group-hover:scale-[1.02]"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-white/95 via-white/40 to-white/10 dark:from-[#0B0F17]/95 dark:via-[#0B0F17]/50 dark:to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {category} · Composição ilustrativa
            </p>
            <p className="mt-0.5 font-display text-sm font-semibold text-slate-900 dark:text-white truncate">
              {title}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
