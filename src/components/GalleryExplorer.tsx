import React, { useEffect, useMemo, useState } from 'react';
import { Search, Home, Maximize2, RotateCcw, Check, Sparkles } from 'lucide-react';
import {
  ARTWORKS,
  SERIES,
  SERIES_MAP,
  type Artwork,
  type SeriesId,
  type SupportType,
} from '../data/artworks';
import ArtworkLightbox from './ArtworkLightbox';

type ActiveFilter = 'all' | SeriesId | 'universe-femmes' | 'universe-nature';
type SizeFilter = 'all' | 'small' | 'medium' | 'large';

function getMaxSide(art: Artwork) {
  return Math.max(art.widthCm, art.heightCm);
}

const SUPPORT_COUNTS = {
  carton: ARTWORKS.filter((a) => a.support === 'carton').length,
  bois: ARTWORKS.filter((a) => a.support === 'bois').length,
  toile: ARTWORKS.filter((a) => a.support === 'toile').length,
};

export default function GalleryExplorer() {
  const [activeFilter, setActiveFilter] = useState<ActiveFilter>('all');
  const [supportFilter, setSupportFilter] = useState<'all' | SupportType>('all');
  const [sizeFilter, setSizeFilter] = useState<SizeFilter>('all');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedArtwork, setSelectedArtwork] = useState<Artwork | null>(null);
  const [lightboxMode, setLightboxMode] = useState<'detail' | 'room'>('detail');

  // Sync with legacy URL hashes (#Femmes, #Je-sais, #Nature, #Portraits) and query params
  useEffect(() => {
    const applyFromLocation = () => {
      const hash = window.location.hash.replace('#', '').trim();
      const params = new URLSearchParams(window.location.search);
      const artParam = params.get('oeuvre');
      const serieParam = params.get('serie') as SeriesId | null;

      if (artParam) {
        const found = ARTWORKS.find((a) => a.id === artParam);
        if (found) {
          setSelectedArtwork(found);
          setLightboxMode('detail');
        }
      }

      if (serieParam && SERIES.some((s) => s.id === serieParam)) {
        setActiveFilter(serieParam);
        return;
      }

      if (!hash) return;
      const lower = hash.toLowerCase();
      if (lower === 'je-sais') setActiveFilter('je-sais');
      else if (lower === 'femmes') setActiveFilter('universe-femmes');
      else if (lower === 'nature') setActiveFilter('universe-nature');
      else if (lower === 'portraits') setActiveFilter('portraits');
      else if (lower === 'de-moi-selles') setActiveFilter('de-moi-selles');
      else if (lower === 'fames') setActiveFilter('fames');
      else if (lower === 'montagnes') setActiveFilter('montagnes');
      else if (lower === 'grands-formats') setActiveFilter('grands-formats');
    };

    applyFromLocation();
    window.addEventListener('hashchange', applyFromLocation);
    return () => window.removeEventListener('hashchange', applyFromLocation);
  }, []);

  const filteredArtworks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return ARTWORKS.filter((art) => {
      if (activeFilter === 'universe-femmes') {
        if (art.series !== 'fames' && art.series !== 'de-moi-selles') return false;
      } else if (activeFilter === 'universe-nature') {
        if (art.series !== 'montagnes' && art.series !== 'grands-formats') return false;
      } else if (activeFilter !== 'all' && art.series !== activeFilter) {
        return false;
      }

      if (supportFilter !== 'all' && art.support !== supportFilter) return false;

      if (sizeFilter !== 'all') {
        const maxSide = getMaxSide(art);
        if (sizeFilter === 'small' && maxSide > 35) return false;
        if (sizeFilter === 'medium' && (maxSide <= 35 || maxSide > 85)) return false;
        if (sizeFilter === 'large' && maxSide <= 85) return false;
      }

      if (onlyAvailable && art.sold) return false;

      if (q) {
        const haystack = [
          art.title,
          art.technique,
          art.dimensionsLabel,
          art.alt,
          SERIES_MAP[art.series].shortTitle,
          ...(art.keywords ?? []),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [activeFilter, supportFilter, sizeFilter, onlyAvailable, searchQuery]);

  // Group artworks by series when viewing multiple series without active text search
  const groupedSections = useMemo(() => {
    return SERIES.map((serie) => ({
      serie,
      items: filteredArtworks.filter((a) => a.series === serie.id),
    })).filter((group) => group.items.length > 0);
  }, [filteredArtworks]);

  const hasCustomFilters =
    activeFilter !== 'all' ||
    supportFilter !== 'all' ||
    sizeFilter !== 'all' ||
    onlyAvailable ||
    searchQuery.trim() !== '';

  const resetFilters = () => {
    setActiveFilter('all');
    setSupportFilter('all');
    setSizeFilter('all');
    setOnlyAvailable(false);
    setSearchQuery('');
    if (window.location.hash) {
      history.replaceState(null, '', window.location.pathname);
    }
  };

  const openArtwork = (art: Artwork, mode: 'detail' | 'room' = 'detail') => {
    setSelectedArtwork(art);
    setLightboxMode(mode);
  };

  return (
    <div>
      {/* Invisible Anchor Targets for Legacy WordPress Links */}
      <div id="Je-sais" className="sr-only" aria-hidden="true" />
      <div id="Femmes" className="sr-only" aria-hidden="true" />
      <div id="Nature" className="sr-only" aria-hidden="true" />
      <div id="Portraits" className="sr-only" aria-hidden="true" />

      {/* Filter Control Panel */}
      <div className="rounded-2xl border border-kraft/60 bg-linen-deep/70 p-5 sm:p-6 shadow-sm">
        {/* Primary Series Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveFilter('all')}
            className={`rounded-full px-4 py-2 text-xs font-semibold tracking-wide transition ${
              activeFilter === 'all'
                ? 'bg-ink text-linen shadow-sm'
                : 'bg-linen text-ink/80 border border-kraft/60 hover:border-ink'
            }`}
          >
            Toutes les œuvres ({ARTWORKS.length})
          </button>

          {SERIES.map((serie) => {
            const count = ARTWORKS.filter((a) => a.series === serie.id).length;
            const isSelected =
              activeFilter === serie.id ||
              (activeFilter === 'universe-femmes' &&
                (serie.id === 'fames' || serie.id === 'de-moi-selles')) ||
              (activeFilter === 'universe-nature' &&
                (serie.id === 'montagnes' || serie.id === 'grands-formats'));

            return (
              <button
                key={serie.id}
                type="button"
                onClick={() => setActiveFilter(serie.id)}
                className={`rounded-full px-4 py-2 text-xs font-medium tracking-wide transition ${
                  isSelected
                    ? 'bg-ochre text-linen shadow-sm'
                    : 'bg-linen text-ink/80 border border-kraft/60 hover:border-ink'
                }`}
              >
                {serie.shortTitle} ({count})
              </button>
            );
          })}
        </div>

        {/* Secondary Filters: Search, Support, Format, Availability */}
        <div className="mt-4 grid gap-3 border-t border-kraft/40 pt-4 sm:grid-cols-2 lg:grid-cols-12">
          {/* Search input */}
          <div className="relative lg:col-span-4">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Titre, animal, sujet (loup, aigle, Gandhi…)"
              aria-label="Rechercher une œuvre"
              className="w-full rounded-full border border-kraft/70 bg-linen py-2 pr-4 pl-10 text-xs text-ink placeholder:text-stone/75 focus:border-ink focus:outline-none"
            />
          </div>

          {/* Support select */}
          <div className="lg:col-span-3">
            <select
              value={supportFilter}
              onChange={(e) => setSupportFilter(e.target.value as 'all' | SupportType)}
              aria-label="Filtrer par support"
              className="w-full rounded-full border border-kraft/70 bg-linen px-4 py-2 text-xs font-medium text-ink focus:border-ink focus:outline-none"
            >
              <option value="all">Tous les supports (Bois, Carton, Toile)</option>
              <option value="carton">Carton kraft cannelé ({SUPPORT_COUNTS.carton})</option>
              <option value="bois">Bois brut & patiné ({SUPPORT_COUNTS.bois})</option>
              <option value="toile">Toile sur châssis ({SUPPORT_COUNTS.toile})</option>
            </select>
          </div>

          {/* Format / Dimensions select */}
          <div className="lg:col-span-3">
            <select
              value={sizeFilter}
              onChange={(e) => setSizeFilter(e.target.value as SizeFilter)}
              aria-label="Filtrer par taille"
              className="w-full rounded-full border border-kraft/70 bg-linen px-4 py-2 text-xs font-medium text-ink focus:border-ink focus:outline-none"
            >
              <option value="all">Tous les formats</option>
              <option value="small">Petits formats (≤ 35 cm)</option>
              <option value="medium">Moyens formats (36 à 85 cm)</option>
              <option value="large">Grands formats (≥ 86 cm)</option>
            </select>
          </div>

          {/* Available Only Toggle */}
          <div className="flex items-center justify-between gap-2 lg:col-span-2 lg:justify-end">
            <button
              type="button"
              onClick={() => setOnlyAvailable((v) => !v)}
              className={`inline-flex w-full items-center justify-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium transition ${
                onlyAvailable
                  ? 'border-sage bg-sage text-linen'
                  : 'border-kraft/70 bg-linen text-ink/80 hover:border-ink'
              }`}
            >
              <span
                className={`flex h-3.5 w-3.5 items-center justify-center rounded-full border ${
                  onlyAvailable ? 'border-linen bg-linen text-sage' : 'border-stone/60'
                }`}
              >
                {onlyAvailable && <Check className="h-2.5 w-2.5 stroke-[3]" />}
              </span>
              Disponibles
            </button>
          </div>
        </div>

        {/* Active filter summary bar */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 text-xs text-stone">
          <p>
            <strong className="font-semibold text-ink">{filteredArtworks.length}</strong>{' '}
            {filteredArtworks.length > 1 ? 'œuvres affichées' : 'œuvre affichée'}
            {activeFilter === 'universe-femmes' && ' · Univers Femmes (F’Âmes & De-moi-s’Elles)'}
            {activeFilter === 'universe-nature' && ' · Univers Nature (Montagnes & Grands formats)'}
            {' · '}
            <span className="inline-flex items-center gap-1 text-ochre">
              <Sparkles className="h-3 w-3" />
              Cliquez sur un tableau pour zoomer ou le simuler au mur à l’échelle réelle
            </span>
          </p>

          {hasCustomFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 font-medium text-ink underline decoration-kraft underline-offset-4 hover:text-ochre"
            >
              <RotateCcw className="h-3 w-3" />
              Réinitialiser les filtres
            </button>
          )}
        </div>
      </div>

      {/* Empty State */}
      {filteredArtworks.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-kraft/60 bg-linen-deep/50 p-12 text-center">
          <p className="font-serif text-2xl text-ink">
            Aucune œuvre ne correspond à ces critères.
          </p>
          <p className="mt-2 text-sm text-stone">
            Essayez d’élargir le filtre de support, de format ou de réinitialiser votre recherche.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-linen hover:bg-ochre"
          >
            Voir les 56 œuvres
          </button>
        </div>
      ) : (
        /* Grouped Series Exhibition Sections */
        <div className="mt-12 space-y-20">
          {groupedSections.map(({ serie, items }) => (
            <section key={serie.id} aria-labelledby={`heading-${serie.id}`}>
              {/* Editorial Series Header */}
              <div className="mb-8 flex flex-col justify-between gap-4 border-b border-kraft/60 pb-6 md:flex-row md:items-end">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ochre">
                    {serie.themeLabel} · {items.length} {items.length > 1 ? 'œuvres' : 'œuvre'}
                  </span>
                  <h2
                    id={`heading-${serie.id}`}
                    className="mt-1 font-serif text-3xl font-semibold text-ink sm:text-4xl"
                  >
                    Série {serie.title}
                  </h2>
                </div>
                <p className="max-w-xl text-sm leading-relaxed text-stone">
                  {serie.description}
                </p>
              </div>

              {/* True-Ratio CSS Columns Masonry */}
              <div className="columns-1 gap-7 sm:columns-2 lg:columns-3">
                {items.map((art) => (
                  <article
                    key={art.id}
                    className="group mb-8 break-inside-avoid"
                  >
                    <div
                      onClick={() => openArtwork(art, 'detail')}
                      className="relative cursor-pointer overflow-hidden rounded-lg bg-linen-deep p-3 sm:p-4 transition duration-300 hover:bg-[#E5DCCA]"
                    >
                      <div className="relative overflow-hidden rounded-[3px]">
                        <img
                          src={art.image}
                          alt={art.alt}
                          width={art.imgWidth}
                          height={art.imgHeight}
                          loading="lazy"
                          style={{ aspectRatio: `${art.imgWidth} / ${art.imgHeight}` }}
                          className="artwork-shadow w-full h-auto object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                        />

                        {/* Sold indicator pill */}
                        {art.sold && (
                          <span className="absolute top-3 left-3 rounded-full bg-ink/80 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-linen backdrop-blur-sm">
                            Vendue
                          </span>
                        )}

                        {/* Hover Quick Actions */}
                        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-ink/85 via-ink/45 to-transparent p-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openArtwork(art, 'detail');
                            }}
                            className="inline-flex items-center gap-1.5 rounded-full bg-linen/95 px-3 py-1.5 text-[11px] font-semibold text-ink shadow-sm transition hover:bg-white"
                          >
                            <Maximize2 className="h-3 w-3" />
                            Détail HD
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openArtwork(art, 'room');
                            }}
                            className="inline-flex items-center gap-1.5 rounded-full bg-gold px-3 py-1.5 text-[11px] font-semibold text-ink shadow-sm transition hover:bg-linen"
                          >
                            <Home className="h-3 w-3" />
                            Voir au mur
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Museum Label below card */}
                    <div className="mt-3 flex items-start justify-between gap-3 px-1">
                      <div>
                        <h3 className="font-serif text-xl font-semibold text-ink group-hover:text-ochre transition-colors">
                          <button
                            type="button"
                            onClick={() => openArtwork(art, 'detail')}
                            className="text-left focus:outline-none"
                          >
                            « {art.title} »
                          </button>
                        </h3>
                        <p className="text-xs text-stone">
                          {art.technique} · <span className="font-medium text-ink/80">{art.dimensionsLabel}</span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => openArtwork(art, 'room')}
                        className="mt-1 shrink-0 rounded-full border border-kraft/80 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-stone transition hover:border-ink hover:text-ink"
                        title="Simuler à l'échelle dans un salon"
                      >
                        Échelle murale
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Fullscreen Lightbox & Room Simulator */}
      <ArtworkLightbox
        artwork={selectedArtwork}
        artworksList={filteredArtworks}
        initialMode={lightboxMode}
        onClose={() => setSelectedArtwork(null)}
        onSelectArtwork={(next) => setSelectedArtwork(next)}
      />
    </div>
  );
}
