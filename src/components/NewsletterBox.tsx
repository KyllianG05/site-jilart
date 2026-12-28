import React, { useState } from 'react';
import { Mail, CheckCircle2, ArrowRight } from 'lucide-react';
import { SITE_INFO } from '../data/site';

export default function NewsletterBox() {
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    const subject = encodeURIComponent('Inscription à la Newsletter artistique — Jil');
    const body = encodeURIComponent(
      `Bonjour Jil,\n\nJe souhaite m'inscrire à votre lettre d'actualité artistique pour être informé(e) de vos prochaines expositions, événements et nouvelles œuvres.\n\nPrénom / Nom : ${firstName.trim() || 'Non précisé'}\nEmail : ${email.trim()}\n\nÀ très bientôt !`
    );

    window.location.href = `mailto:${SITE_INFO.email}?subject=${subject}&body=${body}`;
    setSubmitted(true);
  };

  return (
    <div className="rounded-3xl border border-kraft/70 bg-linen-deep p-8 sm:p-12 kraft-ribs">
      <div className="grid items-center gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-ochre">
            Lettre d’atelier
          </span>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-ink sm:text-4xl">
            Suivre mon actualité artistique
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-stone">
            Connaître les prochaines expositions dans le Var et en Provence, les vernissages au jardin et les derniers tableaux sortis de l’atelier. Sans aucun spam.
          </p>
        </div>

        <div className="lg:col-span-6">
          {submitted ? (
            <div className="rounded-2xl border border-sage/40 bg-linen p-6">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-sage" />
                <div>
                  <h3 className="font-serif text-xl font-semibold text-ink">
                    Demande d’inscription prête à l’envoi
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-stone">
                    Votre messagerie s’est ouverte vers <strong>{SITE_INFO.email}</strong> afin de confirmer votre inscription directe auprès de Jil. Vous pouvez également suivre les coulisses de l’atelier sur{' '}
                    <a
                      href={SITE_INFO.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-ochre underline"
                    >
                      Instagram {SITE_INFO.instagramHandle}
                    </a>
                    .
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-3 text-xs font-medium text-ink underline"
                  >
                    Modifier mon adresse
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Votre prénom (optionnel)"
                  aria-label="Votre prénom"
                  className="w-full rounded-full border border-kraft bg-linen px-5 py-3 text-sm text-ink placeholder:text-stone/70 focus:border-ink focus:outline-none"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Votre adresse e-mail *"
                  aria-label="Votre adresse e-mail"
                  className="w-full rounded-full border border-kraft bg-linen px-5 py-3 text-sm text-ink placeholder:text-stone/70 focus:border-ink focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-linen transition hover:bg-ochre sm:w-auto"
              >
                <Mail className="h-4 w-4" />
                M’inscrire à la Newsletter
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
