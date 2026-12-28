import React, { useEffect, useMemo, useState } from 'react';
import { Send, Copy, Check, Sparkles } from 'lucide-react';
import { ARTWORKS, SERIES_MAP } from '../data/artworks';
import { SITE_INFO } from '../data/site';

type InquiryType = 'acquisition' | 'commande' | 'exposition' | 'autre';

export default function ContactForm() {
  const [inquiryType, setInquiryType] = useState<InquiryType>('acquisition');
  const [selectedArtworkId, setSelectedArtworkId] = useState<string>('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const oeuvreId = params.get('oeuvre');
    const isCommande = params.get('commande') === '1';

    if (oeuvreId) {
      const found = ARTWORKS.find((a) => a.id === oeuvreId);
      if (found) {
        setSelectedArtworkId(found.id);
        if (isCommande || found.sold) {
          setInquiryType('commande');
          setMessage(
            `Bonjour Jil,\n\nJ’ai beaucoup aimé votre œuvre « ${found.title} » (${found.technique}, ${found.dimensionsLabel}). Comme celle-ci fait désormais partie d’une collection privée, seriez-vous disponible pour échanger autour d’une commande personnalisée dans un esprit proche ?\n`
          );
        } else {
          setInquiryType('acquisition');
          setMessage(
            `Bonjour Jil,\n\nJe souhaiterais connaître le tarif et les modalités d’acquisition pour votre œuvre originale « ${found.title} » (${found.technique}, ${found.dimensionsLabel}).\n`
          );
        }
      }
    }
  }, []);

  const selectedArtwork = useMemo(
    () => ARTWORKS.find((a) => a.id === selectedArtworkId) ?? null,
    [selectedArtworkId]
  );

  const handleArtworkSelect = (newId: string) => {
    setSelectedArtworkId(newId);
    const found = ARTWORKS.find((a) => a.id === newId);
    if (found && !message.trim()) {
      setMessage(
        found.sold
          ? `Bonjour Jil,\n\nJe vous contacte au sujet d’une création inspirée de l’œuvre « ${found.title} » (${found.dimensionsLabel}).\n`
          : `Bonjour Jil,\n\nJe souhaiterais obtenir des informations (tarif, remise ou livraison) concernant l’œuvre « ${found.title} » (${found.technique}, ${found.dimensionsLabel}).\n`
      );
    }
  };

  const buildEmailPayload = () => {
    const typeLabels: Record<InquiryType, string> = {
      acquisition: 'Acquisition / Renseignement sur une œuvre',
      commande: 'Projet de commande personnalisée',
      exposition: 'Proposition d’exposition ou collaboration',
      autre: 'Prise de contact',
    };

    const subject = selectedArtwork
      ? `${typeLabels[inquiryType]} — « ${selectedArtwork.title} »`
      : `${typeLabels[inquiryType]} — Site jilartistepeintre.fr`;

    const lines = [
      `Objet : ${typeLabels[inquiryType]}`,
      selectedArtwork
        ? `Œuvre concernée : « ${selectedArtwork.title} » (${SERIES_MAP[selectedArtwork.series].shortTitle} · ${selectedArtwork.technique} · ${selectedArtwork.dimensionsLabel})`
        : null,
      `Nom : ${name.trim()}`,
      `Email : ${email.trim()}`,
      phone.trim() ? `Téléphone : ${phone.trim()}` : null,
      '',
      'Message :',
      message.trim(),
    ].filter((l) => l !== null);

    return { subject, body: lines.join('\n') };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const { subject, body } = buildEmailPayload();
    window.location.href = `mailto:${SITE_INFO.email}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  const handleCopyFullMessage = async () => {
    const { subject, body } = buildEmailPayload();
    try {
      await navigator.clipboard.writeText(`À : ${SITE_INFO.email}\nSujet : ${subject}\n\n${body}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-kraft/70 bg-white/75 p-6 shadow-sm backdrop-blur-sm sm:p-10"
    >
      <div className="mb-6">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-ochre">
          Écrire directement à l’atelier
        </span>
        <h2 className="mt-1 font-serif text-3xl font-semibold text-ink">
          Votre demande
        </h2>
      </div>

      {/* Type de demande */}
      <div className="mb-6">
        <label className="mb-2.5 block text-xs font-semibold uppercase tracking-wider text-stone">
          Nature de votre message
        </label>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {(
            [
              { id: 'acquisition', label: 'Acquérir une œuvre' },
              { id: 'commande', label: 'Commande sur-mesure' },
              { id: 'exposition', label: 'Exposition / Galerie' },
              { id: 'autre', label: 'Autre message' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setInquiryType(tab.id)}
              className={`rounded-xl border px-3 py-2.5 text-xs font-medium transition ${
                inquiryType === tab.id
                  ? 'border-ink bg-ink text-linen shadow-sm'
                  : 'border-kraft/80 bg-linen text-ink/80 hover:border-ink'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Sélecteur d'œuvre (si acquisition ou commande) */}
      {(inquiryType === 'acquisition' || inquiryType === 'commande') && (
        <div className="mb-6">
          <label
            htmlFor="artwork-select"
            className="mb-2 block text-xs font-semibold uppercase tracking-wider text-stone"
          >
            Œuvre concernée (optionnel)
          </label>
          <select
            id="artwork-select"
            value={selectedArtworkId}
            onChange={(e) => handleArtworkSelect(e.target.value)}
            className="w-full rounded-xl border border-kraft bg-linen px-4 py-3 text-sm text-ink focus:border-ink focus:outline-none"
          >
            <option value="">— Choisir une œuvre parmi le catalogue (56 tableaux) —</option>
            {ARTWORKS.map((art) => (
              <option key={art.id} value={art.id}>
                « {art.title} » — Série {SERIES_MAP[art.series].shortTitle} ({art.dimensionsLabel})
                {art.sold ? ' [Vendue — inspiration commande]' : ' [Disponible]'}
              </option>
            ))}
          </select>

          {/* Carte aperçu de l'œuvre sélectionnée */}
          {selectedArtwork && (
            <div className="mt-3 flex items-center gap-4 rounded-2xl border border-kraft/70 bg-linen p-3">
              <img
                src={selectedArtwork.image}
                alt={selectedArtwork.alt}
                className="h-16 w-16 rounded-lg object-cover shadow-sm"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-serif text-lg font-semibold text-ink">
                    « {selectedArtwork.title} »
                  </p>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                      selectedArtwork.sold
                        ? 'bg-stone/20 text-stone'
                        : 'bg-sage/15 text-sage'
                    }`}
                  >
                    {selectedArtwork.sold ? 'Vendue' : 'Disponible'}
                  </span>
                </div>
                <p className="text-xs text-stone">
                  Série {SERIES_MAP[selectedArtwork.series].shortTitle} · {selectedArtwork.technique} ·{' '}
                  {selectedArtwork.dimensionsLabel}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Coordonnées */}
      <div className="mb-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone"
          >
            Nom & Prénom *
          </label>
          <input
            id="contact-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex. Claire Martin"
            className="w-full rounded-xl border border-kraft bg-linen px-4 py-3 text-sm text-ink placeholder:text-stone/60 focus:border-ink focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="contact-email"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone"
          >
            Adresse e-mail *
          </label>
          <input
            id="contact-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="votre@email.fr"
            className="w-full rounded-xl border border-kraft bg-linen px-4 py-3 text-sm text-ink placeholder:text-stone/60 focus:border-ink focus:outline-none"
          />
        </div>
      </div>

      <div className="mb-5">
        <label
          htmlFor="contact-phone"
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone"
        >
          Téléphone (optionnel)
        </label>
        <input
          id="contact-phone"
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="06 00 00 00 00"
          className="w-full rounded-xl border border-kraft bg-linen px-4 py-3 text-sm text-ink placeholder:text-stone/60 focus:border-ink focus:outline-none"
        />
      </div>

      <div className="mb-6">
        <label
          htmlFor="contact-message"
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone"
        >
          Votre message *
        </label>
        <textarea
          id="contact-message"
          rows={5}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Précisez votre coup de cœur, vos questions sur les dimensions, une visite ou un projet sur-mesure…"
          className="w-full rounded-xl border border-kraft bg-linen p-4 text-sm leading-relaxed text-ink placeholder:text-stone/60 focus:border-ink focus:outline-none"
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-ochre px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.15em] text-linen transition hover:bg-ochre-hover"
        >
          <Send className="h-4 w-4" />
          Envoyer à Jil
        </button>

        <button
          type="button"
          onClick={handleCopyFullMessage}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-kraft bg-linen px-5 py-3.5 text-xs font-medium text-ink transition hover:border-ink"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-sage" />
              Message & e-mail copiés !
            </>
          ) : (
            <>
              <Copy className="h-4 w-4 text-stone" />
              Copier le message
            </>
          )}
        </button>
      </div>

      {sent && (
        <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-sage/40 bg-sage/10 p-4 text-xs leading-relaxed text-ink">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-sage" />
          <p>
            Votre application de messagerie s’est ouverte avec votre message pré-rempli pour{' '}
            <strong>{SITE_INFO.email}</strong>. Si vous utilisez un webmail (Gmail, Orange, Outlook Web), vous pouvez aussi cliquer sur « Copier le message » et l’envoyer directement à{' '}
            <a href={`mailto:${SITE_INFO.email}`} className="font-semibold underline">
              {SITE_INFO.email}
            </a>
            .
          </p>
        </div>
      )}
    </form>
  );
}
