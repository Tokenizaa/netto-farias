import type {
  MergedProject,
  PublicAccessStatus,
  VercelDeployState,
} from '../types/portfolio.ts';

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
    'Detalhes editoriais ainda precisam ser preenchidos na curadoria. Metadados técnicos sincronizados diretamente da Vercel.'
  );
}

export function isDemoPubliclyAccessible(project: MergedProject): boolean {
  const { publicAccess, primaryUrl, latestDeployment, removedFromVercel } =
    project.technical;
  if (removedFromVercel || !primaryUrl) return false;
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
  if (cat === 'ia_agentes' || cat === 'automacao_integracoes' || cat === 'ferramentas_dados') {
    return '/src/assets/images/case_study_ai_automation_1796975218988.jpg';
  }
  return '/src/assets/images/case_study_commerce_os_1796975217135.jpg';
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
