export type VercelDeployState =
  | 'READY'
  | 'ERROR'
  | 'CANCELED'
  | 'BLOCKED'
  | 'BUILDING'
  | 'QUEUED'
  | 'INITIALIZING'
  | 'UNKNOWN';

export type PublicAccessStatus =
  | 'PUBLIC'
  | 'SSO_PROTECTED'
  | 'AUTH_REQUIRED'
  | 'UNAVAILABLE'
  | 'UNVERIFIED';

export type EditorialStatus =
  | 'concluido'
  | 'em_desenvolvimento'
  | 'experimental'
  | 'arquivado'
  | 'privado';

export type ProjectCategory =
  | 'erp_sistemas'
  | 'crm_vendas'
  | 'ia_agentes'
  | 'automacao_integracoes'
  | 'ecommerce_marketplaces'
  | 'aplicacoes_web'
  | 'ferramentas_dados';

export type ProjectOrigin = 'proprio' | 'cliente' | 'experimento' | 'parceria';

export type ProductAccentTone =
  | 'blue'
  | 'indigo'
  | 'emerald'
  | 'amber'
  | 'cyan'
  | 'slate';

export interface ProjectMediaItem {
  type: 'image' | 'video';
  url: string;
  caption?: string;
}

export interface ProjectDemoVideo {
  webmUrl: string;
  mp4Url: string;
  posterUrl: string;
  durationSec: number;
  captureWidth: number;
  captureHeight: number;
  mode: 'scroll' | 'walkthrough' | 'pan';
}

export interface VercelDeploymentSummary {
  id: string;
  url: string;
  state: VercelDeployState;
  readyState?: string;
  createdAt: number;
  target?: string;
  inspectorUrl?: string;
  errorCode?: string;
  errorMessage?: string;
}

export interface VercelTechnicalData {
  key: string;
  vercelId: string | null;
  name: string;
  framework: string | null;
  domains: string[];
  primaryUrl: string | null;
  gitRepo: {
    type: string;
    repo: string;
    branch?: string;
  } | null;
  createdAt: number | null;
  updatedAt: number | null;
  latestDeployment: VercelDeploymentSummary | null;
  recentDeploymentsCount: number;
  publicAccess: PublicAccessStatus;
  publicAccessCheckedAt: string | null;
  publicHttpStatus: number | null;
  detectedTitle: string | null;
  detectedDescription: string | null;
  removedFromVercel: boolean;
  duplicateGroup: string | null;
  dataSource: 'vercel_api' | 'verified_seed';
}

export interface EditorialProjectData {
  key: string;
  slug: string;
  aliases?: string[];
  customTitle?: string;
  categoryLabel?: string;
  valueProposition?: string;
  summary?: string;
  problem?: string;
  solution?: string;
  architecture?: string;
  implementedFeatures?: string[];
  benefits?: string[];
  technologies?: string[];
  myRole?: string;
  resultsEvidence?: string;
  category: ProjectCategory;
  editorialStatus: EditorialStatus;
  origin: ProjectOrigin;
  accentTone?: ProductAccentTone;
  coverImage?: string;
  showcaseVisual?: string;
  demoVideo?: ProjectDemoVideo;
  requiresLogin?: boolean;
  demoUrl?: string;
  isPublicDemo?: boolean;
  landingPagePublished?: boolean;
  visible: boolean;
  featured: boolean;
  hasCaseStudy: boolean;
  displayOrder: number;
  media: ProjectMediaItem[];
  needsEditorialDetails: boolean;
  updatedAt: string;
}

export interface MergedProject {
  key: string;
  slug: string;
  technical: VercelTechnicalData;
  editorial: EditorialProjectData;
}

export interface SyncMetadata {
  vercelConfigured: boolean;
  teamConfigured: boolean;
  mode: 'vercel_api' | 'verified_seed';
  lastSyncAt: string | null;
  lastSyncStatus: 'idle' | 'success' | 'error' | 'not_configured';
  lastSyncError: string | null;
  totalProjects: number;
  newProjectsDetected: number;
  removedProjectsDetected: number;
  autoSyncIntervalMinutes: number;
}

export interface SiteContactSettings {
  whatsapp: string;
  email: string;
  linkedin: string;
  github: string;
  availabilityNote: string;
  location: string;
}

export type OpportunityType =
  | 'clt'
  | 'pj'
  | 'projeto_exclusivo'
  | 'freelancer'
  | 'parceria'
  | 'nao_informado';

export interface ContactSubmission {
  id: string;
  name: string;
  contact: string;
  audienceType: 'empresa' | 'agencia' | 'cliente';
  opportunityType: OpportunityType;
  serviceInterest: string;
  message: string;
  createdAt: string;
}

export const CATEGORY_LABELS: Record<ProjectCategory, string> = {
  erp_sistemas: 'ERP e Gestão Empresarial',
  crm_vendas: 'CRM e Gestão Comercial',
  ia_agentes: 'Inteligência Artificial e Agentes',
  automacao_integracoes: 'Automação e Gestão Operacional',
  ecommerce_marketplaces: 'E-commerce e Marketplaces',
  aplicacoes_web: 'Aplicações Web e Plataformas',
  ferramentas_dados: 'Ferramentas de Dados e Inteligência',
};

export const EDITORIAL_STATUS_LABELS: Record<EditorialStatus, string> = {
  concluido: 'Concluído',
  em_desenvolvimento: 'Em desenvolvimento',
  experimental: 'Experimental',
  arquivado: 'Arquivado',
  privado: 'Demonstração privada',
};

export const ORIGIN_LABELS: Record<ProjectOrigin, string> = {
  proprio: 'Produto próprio',
  cliente: 'Projeto de cliente',
  experimento: 'Experimento / P&D',
  parceria: 'Parceria técnica',
};
