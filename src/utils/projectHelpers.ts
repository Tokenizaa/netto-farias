import {
  CATEGORY_LABELS,
  type MergedProject,
  type ProductAccentTone,
  type PublicAccessStatus,
  type VercelDeployState,
} from '../types/portfolio.ts';

export function getProjectCategoryLabel(project: MergedProject): string {
  return (
    project.editorial.categoryLabel ||
    CATEGORY_LABELS[project.editorial.category]
  );
}

export function getProjectDisplayTitle(project: MergedProject): string {
  return (
    project.editorial.customTitle ||
    project.technical.detectedTitle ||
    project.technical.name
  );
}

export function getProjectDisplaySummary(project: MergedProject): string {
  return (
    project.editorial.summary ||
    project.technical.detectedDescription ||
    'Apresentação comercial em fase de curadoria. Metadados técnicos e domínio sincronizados via Vercel.'
  );
}

export function getProjectValueProposition(project: MergedProject): string {
  return (
    project.editorial.valueProposition ||
    project.editorial.summary ||
    project.technical.detectedDescription ||
    'Aplicação web desenvolvida sob medida e integrada à infraestrutura da Vercel.'
  );
}

export function getProjectDemoUrl(project: MergedProject): string | null {
  const raw = project.editorial.demoUrl || project.technical.primaryUrl || '';
  return raw ? sanitizeExternalHref(raw) : null;
}

export function isDemoPubliclyAccessible(project: MergedProject): boolean {
  const { publicAccess, latestDeployment, removedFromVercel } = project.technical;
  const demoUrl = getProjectDemoUrl(project);
  if (removedFromVercel || !demoUrl) return false;
  if (project.editorial.isPublicDemo === false) return false;
  if (publicAccess !== 'PUBLIC') return false;
  if (
    latestDeployment?.state === 'ERROR' ||
    latestDeployment?.state === 'CANCELED' ||
    latestDeployment?.state === 'BLOCKED'
  ) {
    return false;
  }
  return true;
}

export function getProjectVisualAsset(project: MergedProject): {
  src: string;
  isRealEvidence: boolean;
  caption?: string;
} {
  if (project.editorial.demoVideo?.posterUrl) {
    return {
      src: project.editorial.demoVideo.posterUrl,
      isRealEvidence: true,
      caption: 'Captura real do site publicado',
    };
  }
  if (project.editorial.coverImage) {
    return {
      src: project.editorial.coverImage,
      isRealEvidence: true,
      caption: 'Captura real do produto',
    };
  }
  const firstImage = (project.editorial.media || []).find(
    (m) => m.type === 'image' && m.url
  );
  if (firstImage) {
    return {
      src: firstImage.url,
      isRealEvidence: true,
      caption: firstImage.caption || 'Captura real do produto',
    };
  }
  return {
    src:
      project.editorial.showcaseVisual ||
      getFallbackVisualForProject(project),
    isRealEvidence: false,
    caption: 'Composição ilustrativa do produto',
  };
}

export function getAccessStatusLabel(status: PublicAccessStatus): string {
  switch (status) {
    case 'PUBLIC':
      return 'Demonstração pública';
    case 'SSO_PROTECTED':
      return 'Protegido por Vercel SSO';
    case 'AUTH_REQUIRED':
      return 'Acesso autenticado';
    case 'UNAVAILABLE':
      return 'Deploy indisponível';
    default:
      return 'Acesso não verificado';
  }
}

export function getDeployStateLabel(state?: VercelDeployState | null): string {
  switch (state) {
    case 'READY':
      return 'READY';
    case 'BUILDING':
    case 'INITIALIZING':
    case 'QUEUED':
      return state;
    case 'ERROR':
      return 'ERROR';
    case 'CANCELED':
      return 'CANCELED';
    case 'BLOCKED':
      return 'BLOCKED';
    default:
      return 'N/D';
  }
}

export function formatPtBrDate(input: number | string | null | undefined): string {
  if (!input) return '—';
  const d = new Date(input);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

export function formatPtBrDateTime(input: number | string | null | undefined): string {
  if (!input) return 'Nunca sincronizado';
  const d = new Date(input);
  if (Number.isNaN(d.getTime())) return '—';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

export function getFallbackVisualForProject(project: MergedProject): string {
  const cat = project.editorial.category;
  if (cat === 'ia_agentes' || cat === 'automacao_integracoes') {
    return '/src/assets/images/visual_ai_agents_1797302433792.jpg';
  }
  if (cat === 'ferramentas_dados') {
    return '/src/assets/images/visual_data_analytics_1797302434668.jpg';
  }
  return '/src/assets/images/visual_erp_commerce_1797302435156.jpg';
}

export function getAccentClasses(tone?: ProductAccentTone): {
  kickerText: string;
  surfaceTint: string;
  primaryButton: string;
  subtleBorder: string;
} {
  switch (tone) {
    case 'emerald':
      return {
        kickerText: 'text-emerald-700 dark:text-emerald-400',
        surfaceTint: 'bg-emerald-50/70 dark:bg-emerald-500/10',
        primaryButton: 'bg-emerald-600 hover:bg-emerald-700 text-white',
        subtleBorder: 'border-emerald-200/80 dark:border-emerald-500/25',
      };
    case 'amber':
      return {
        kickerText: 'text-amber-700 dark:text-amber-400',
        surfaceTint: 'bg-amber-50/80 dark:bg-amber-500/10',
        primaryButton: 'bg-blue-600 hover:bg-blue-700 text-white',
        subtleBorder: 'border-amber-200/80 dark:border-amber-500/25',
      };
    case 'indigo':
      return {
        kickerText: 'text-indigo-700 dark:text-indigo-400',
        surfaceTint: 'bg-indigo-50/70 dark:bg-indigo-500/10',
        primaryButton: 'bg-indigo-600 hover:bg-indigo-700 text-white',
        subtleBorder: 'border-indigo-200/80 dark:border-indigo-500/25',
      };
    case 'cyan':
      return {
        kickerText: 'text-sky-700 dark:text-sky-400',
        surfaceTint: 'bg-sky-50/75 dark:bg-sky-500/10',
        primaryButton: 'bg-blue-600 hover:bg-blue-700 text-white',
        subtleBorder: 'border-sky-200/80 dark:border-sky-500/25',
      };
    case 'slate':
      return {
        kickerText: 'text-slate-700 dark:text-slate-300',
        surfaceTint: 'bg-slate-100/80 dark:bg-white/[0.04]',
        primaryButton: 'bg-blue-600 hover:bg-blue-700 text-white',
        subtleBorder: 'border-slate-200 dark:border-white/10',
      };
    default:
      return {
        kickerText: 'text-blue-700 dark:text-blue-400',
        surfaceTint: 'bg-blue-50/70 dark:bg-blue-500/10',
        primaryButton: 'bg-blue-600 hover:bg-blue-700 text-white',
        subtleBorder: 'border-blue-200/80 dark:border-blue-500/25',
      };
  }
}

export function sanitizeExternalHref(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('mailto:') || trimmed.startsWith('tel:')) {
    return trimmed;
  }
  try {
    const parsed = new URL(
      trimmed.startsWith('http://') || trimmed.startsWith('https://')
        ? trimmed
        : `https://${trimmed}`
    );
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}
