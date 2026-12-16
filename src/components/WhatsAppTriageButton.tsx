import {
  ArrowLeft,
  ArrowUpRight,
  Briefcase,
  FolderCode,
  Handshake,
  Building2,
  BriefcaseBusiness,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

type TriageIntent = 'clt' | 'pj' | 'projeto_exclusivo' | 'freelancer' | 'parceria';

const WHATSAPP_NUMBER = '5551994096322';

const TRIAGE_OPTIONS: {
  id: TriageIntent;
  title: string;
  helper: string;
  icon: typeof Briefcase;
}[] = [
  {
    id: 'clt',
    title: 'Contratação CLT',
    helper: 'Quero conversar sobre uma oportunidade em regime CLT.',
    icon: Briefcase,
  },
  {
    id: 'pj',
    title: 'Contratação PJ',
    helper: 'Quero conversar sobre uma oportunidade em regime PJ.',
    icon: Building2,
  },
  {
    id: 'projeto_exclusivo',
    title: 'Projeto exclusivo',
    helper: 'Quero desenvolver uma solução digital sob medida.',
    icon: FolderCode,
  },
  {
    id: 'freelancer',
    title: 'Freelancer / Projeto pontual',
    helper: 'Tenho uma demanda específica ou trabalho pontual.',
    icon: BriefcaseBusiness,
  },
  {
    id: 'parceria',
    title: 'Parceria técnica / White label',
    helper: 'Quero conversar sobre colaboração técnica recorrente.',
    icon: Handshake,
  },
];

function buildWhatsAppUrl(intent: TriageIntent, projectDetails: string): string {
  let message = '';
  const messages: Record<TriageIntent, string> = {
    clt: 'Olá, Netto! Quero conversar sobre uma oportunidade de contratação CLT.',
    pj: 'Olá, Netto! Quero conversar sobre uma oportunidade de contratação PJ.',
    projeto_exclusivo: 'Olá, Netto! Quero conversar sobre o desenvolvimento de um projeto exclusivo.',
    freelancer: 'Olá, Netto! Tenho uma demanda freelancer ou um projeto pontual.',
    parceria: 'Olá, Netto! Quero conversar sobre uma parceria técnica ou atuação white label.',
  };
  const trimmed = projectDetails.trim();
  message = trimmed && (intent === 'projeto_exclusivo' || intent === 'freelancer' || intent === 'parceria')
    ? `${messages[intent]} Detalhes: ${trimmed}.`
    : messages[intent];

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12.04 2C6.52 2 2.04 6.48 2.04 12c0 1.77.46 3.5 1.34 5.02L2 22l5.12-1.34A9.96 9.96 0 0 0 12.04 22c5.52 0 10-4.48 10-10S17.56 2 12.04 2Zm5.82 14.12c-.25.7-1.45 1.34-2 1.42-.51.08-1.15.11-1.85-.11-.43-.14-.98-.32-1.69-.62-2.97-1.28-4.91-4.27-5.06-4.47-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.03-2.48.27-.3.59-.38.79-.38.2 0 .4 0 .57.01.18.01.43-.07.67.51.25.6.85 2.07.92 2.22.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.18-.31.4-.45.54-.15.15-.3.31-.13.61.18.3.78 1.29 1.68 2.09 1.15 1.03 2.13 1.35 2.43 1.5.3.15.48.13.66-.08.18-.2.76-.88.96-1.18.2-.3.4-.25.67-.15.27.1 1.74.82 2.04.97.3.15.5.22.57.35.07.13.07.75-.18 1.45Z" />
    </svg>
  );
}

export function WhatsAppTriageButton() {
  const [open, setOpen] = useState(false);
  const [selectedIntent, setSelectedIntent] = useState<TriageIntent | null>(
    null
  );
  const [projectDescription, setProjectDescription] = useState('');

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (open) {
      wasOpenRef.current = true;
      const timer = requestAnimationFrame(() => {
        closeBtnRef.current?.focus();
      });
      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          setOpen(false);
        }
      };
      window.addEventListener('keydown', onKeyDown);
      return () => {
        cancelAnimationFrame(timer);
        window.removeEventListener('keydown', onKeyDown);
      };
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      triggerRef.current?.focus();
    }
  }, [open]);

  const handleToggle = () => {
    setOpen((prev) => !prev);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const handleBackToOptions = () => {
    setSelectedIntent(null);
  };

  const activeOption =
    selectedIntent !== null
      ? TRIAGE_OPTIONS.find((opt) => opt.id === selectedIntent) || null
      : null;

  const whatsappUrl =
    selectedIntent !== null
      ? buildWhatsAppUrl(selectedIntent, projectDescription)
      : null;

  return (
    <>
      {/* Subtle click-away backdrop when triage panel is open */}
      {open && (
        <div
          aria-hidden="true"
          onClick={handleClose}
          className="fixed inset-0 z-40 bg-slate-950/20 backdrop-blur-[1px]"
        />
      )}

      {/* Compact Floating Triage Panel */}
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="wa-triage-title"
          className="studio-card-shadow fixed bottom-22 right-4 left-4 z-50 rounded-2xl border border-slate-200/90 bg-white p-5 text-slate-900 sm:bottom-24 sm:left-auto sm:right-6 sm:w-[390px] dark:border-white/[0.1] dark:bg-[#111827] dark:text-slate-100"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                {selectedIntent !== null && (
                  <button
                    type="button"
                    onClick={handleBackToOptions}
                    aria-label="Voltar às opções"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </button>
                )}
                <h2
                  id="wa-triage-title"
                  className="font-display text-base font-bold text-slate-950 dark:text-white"
                >
                  Vamos conversar?
                </h2>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                Para direcionar melhor seu contato, me conte rapidamente o que
                você procura.
              </p>
            </div>

            <button
              ref={closeBtnRef}
              type="button"
              onClick={handleClose}
              aria-label="Fechar triagem de contato"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {selectedIntent === null ? (
            <div className="mt-4 space-y-2.5">
              {TRIAGE_OPTIONS.map((option) => {
                const Icon = option.icon;
                return (
                  <button
                    key={option.id}
                    type="button"
                    data-intent={option.id}
                    onClick={() => setSelectedIntent(option.id)}
                    className="flex w-full items-start gap-3 rounded-xl border border-slate-200/90 bg-[#FAFBFD] p-3.5 text-left transition-colors hover:border-blue-500/50 hover:bg-blue-50/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-white/[0.08] dark:bg-[#0B0F17] dark:hover:border-blue-400/50 dark:hover:bg-blue-500/[0.06]"
                  >
                    <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-600/10 text-blue-600 dark:bg-blue-400/10 dark:text-blue-400">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-display text-sm font-bold text-slate-950 dark:text-white">
                        {option.title}
                      </span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {option.helper}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {activeOption && (
                <div className="rounded-xl border border-slate-200/80 bg-[#FAFBFD] p-3.5 dark:border-white/[0.08] dark:bg-[#0B0F17]">
                  <p className="font-display text-sm font-bold text-slate-950 dark:text-white">
                    {activeOption.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {activeOption.helper}
                  </p>
                </div>
              )}

              {(selectedIntent === 'projeto_exclusivo' || selectedIntent === 'freelancer' || selectedIntent === 'parceria') && (
                <div>
                  <label
                    htmlFor="wa-project-description"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    Detalhes da demanda ou colaboração (opcional)
                  </label>
                  <textarea
                    id="wa-project-description"
                    rows={3}
                    value={projectDescription}
                    onChange={(e) => setProjectDescription(e.target.value)}
                    placeholder="Ex: plataforma web, integração de APIs ou automação com IA..."
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-[#FAFBFD] p-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-white/10 dark:bg-[#0B0F17] dark:text-white dark:placeholder:text-slate-500"
                  />
                </div>
              )}

              {whatsappUrl && (
                <div className="flex items-center justify-between gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handleBackToOptions}
                    className="inline-flex min-h-[42px] items-center rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/[0.05]"
                  >
                    Voltar
                  </button>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setOpen(false)}
                    className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#15803D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A]"
                  >
                    <WhatsAppIcon className="h-4 w-4 shrink-0" />
                    <span>Continuar pelo WhatsApp</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                  </a>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Fixed Bottom-Right WhatsApp Trigger Button */}
      <button
        ref={triggerRef}
        type="button"
        onClick={handleToggle}
        aria-label={
          open
            ? 'Fechar atendimento pelo WhatsApp'
            : 'Abrir atendimento pelo WhatsApp'
        }
        aria-expanded={open}
        aria-haspopup="dialog"
        className="fixed bottom-5 right-5 z-50 inline-flex h-14 w-14 items-center justify-center gap-2.5 rounded-full bg-[#25D366] text-white shadow-[0_8px_24px_-6px_rgba(22,163,74,0.45)] transition-transform hover:scale-[1.03] hover:bg-[#20BD5A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A] sm:bottom-6 sm:right-6 sm:h-12 sm:w-auto sm:px-5"
      >
        <WhatsAppIcon className="h-6 w-6 shrink-0 text-white sm:h-5 sm:w-5" />
        <span className="hidden text-xs font-bold tracking-tight text-white sm:inline whitespace-nowrap">
          Vamos conversar?
        </span>
      </button>
    </>
  );
}
