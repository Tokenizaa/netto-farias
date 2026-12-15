import { ArrowUpRight, CheckCircle2, Mail, MessageSquare } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { SiteContactSettings } from '../types/portfolio.ts';
import { sanitizeExternalHref } from '../utils/projectHelpers.ts';

interface ContactPageProps {
  contact: SiteContactSettings | null;
  initialSubject?: string;
}

export function ContactPage({ contact, initialSubject }: ContactPageProps) {
  const [name, setName] = useState('');
  const [replyContact, setReplyContact] = useState('');
  const [audienceType, setAudienceType] = useState<'empresa' | 'agencia' | 'cliente'>(
    'cliente'
  );
  const [serviceInterest, setServiceInterest] = useState(initialSubject || '');
  const [message, setMessage] = useState(
    initialSubject
      ? `Olá Netto, gostaria de conversar sobre: ${initialSubject}.`
      : ''
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const whatsappHref = contact?.whatsapp
    ? sanitizeExternalHref(
        contact.whatsapp.startsWith('http')
          ? contact.whatsapp
          : `https://wa.me/${contact.whatsapp.replace(/\D/g, '')}`
      )
    : null;
  const emailHref = contact?.email ? `mailto:${contact.email}` : null;
  const linkedinHref = contact?.linkedin
    ? sanitizeExternalHref(contact.linkedin)
    : null;
  const githubHref = contact?.github
    ? sanitizeExternalHref(contact.github)
    : null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          contact: replyContact,
          audienceType,
          serviceInterest,
          message,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setError(data.error || 'Não foi possível enviar a mensagem.');
      } else {
        setSubmitted(true);
        setName('');
        setReplyContact('');
        setMessage('');
      }
    } catch {
      setError('Falha de comunicação com o servidor. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:py-16">
      <header className="border-b border-slate-200/80 pb-8 dark:border-white/[0.08]">
        <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
          Contato comercial e técnico
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
          Vamos conversar sobre o seu projeto
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {contact?.availabilityNote ||
            'Disponível para novos projetos, consultorias técnicas e parcerias white label.'}
        </p>
      </header>

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        {/* Direct Channels */}
        <div className="space-y-4 lg:col-span-5">
          <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
            Canais diretos
          </h2>

          <div className="studio-card-shadow divide-y divide-slate-100 rounded-2xl border border-slate-200/85 bg-white dark:divide-white/[0.06] dark:border-white/[0.08] dark:bg-[#111827]">
            <div className="p-5">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                WhatsApp
              </p>
              {whatsappHref ? (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400"
                >
                  <MessageSquare className="h-4 w-4" />
                  <span>{contact?.whatsapp}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              ) : (
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Canal configurável na curadoria administrativa (/admin).
                </p>
              )}
            </div>

            <div className="p-5">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                E-mail
              </p>
              {emailHref ? (
                <a
                  href={emailHref}
                  className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400"
                >
                  <Mail className="h-4 w-4" />
                  <span>{contact?.email}</span>
                </a>
              ) : (
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Canal configurável na curadoria administrativa (/admin).
                </p>
              )}
            </div>

            <div className="p-5">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                LinkedIn
              </p>
              {linkedinHref ? (
                <a
                  href={linkedinHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400"
                >
                  <span className="truncate">{contact?.linkedin}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                </a>
              ) : (
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Link configurável na curadoria administrativa (/admin).
                </p>
              )}
            </div>

            <div className="p-5">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                GitHub
              </p>
              {githubHref ? (
                <a
                  href={githubHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400"
                >
                  <span className="truncate">{contact?.github}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                </a>
              ) : (
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Link configurável na curadoria administrativa (/admin).
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7">
          <div className="studio-card-shadow rounded-2xl border border-slate-200/85 bg-white p-6 sm:p-8 dark:border-white/[0.08] dark:bg-[#111827]">
            <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
              Enviar mensagem
            </h2>

            {submitted ? (
              <div className="mt-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5 text-sm text-emerald-800 dark:text-emerald-300">
                <div className="flex items-center gap-2 font-semibold">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Mensagem registrada com sucesso</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed">
                  Obrigado pelo contato. Sua solicitação ficou registrada para
                  retorno em breve.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-4 text-xs font-semibold underline"
                >
                  Enviar outra mensagem
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Seu nome
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Nome completo"
                      className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-[#FAFBFD] px-3.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-white/10 dark:bg-[#0B0F17] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      E-mail ou WhatsApp para retorno
                    </label>
                    <input
                      type="text"
                      required
                      value={replyContact}
                      onChange={(e) => setReplyContact(e.target.value)}
                      placeholder="email@empresa.com ou (11) 99999-9999"
                      className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-[#FAFBFD] px-3.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-white/10 dark:bg-[#0B0F17] dark:text-white"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Perfil do contato
                    </label>
                    <select
                      value={audienceType}
                      onChange={(e) =>
                        setAudienceType(
                          e.target.value as 'empresa' | 'agencia' | 'cliente'
                        )
                      }
                      className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-[#FAFBFD] px-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-white/10 dark:bg-[#0B0F17] dark:text-white"
                    >
                      <option value="cliente">Cliente / Operação própria</option>
                      <option value="agencia">Agência Digital (White Label)</option>
                      <option value="empresa">Empresa / Recrutamento</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Assunto ou serviço (opcional)
                    </label>
                    <input
                      type="text"
                      value={serviceInterest}
                      onChange={(e) => setServiceInterest(e.target.value)}
                      placeholder="Ex: CRM, Integração, IA, Demonstração"
                      className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-[#FAFBFD] px-3.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-white/10 dark:bg-[#0B0F17] dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Contexto e necessidade
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Descreva o sistema, integração, prazo esperado ou projeto que deseja conhecer."
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-[#FAFBFD] p-3.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-white/10 dark:bg-[#0B0F17] dark:text-white"
                  />
                </div>

                {error && (
                  <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60"
                >
                  {submitting ? 'Enviando...' : 'Enviar mensagem'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
