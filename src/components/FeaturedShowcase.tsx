import React, { useState } from 'react';
import { Home, Maximize2, ArrowUpRight } from 'lucide-react';
import { ARTWORKS, SERIES_MAP, type Artwork } from '../data/artworks';
import ArtworkLightbox from './ArtworkLightbox';

const FEATURED_IDS = [
  'crepuscule',
  'symbiose',
  'noir-profond',
  'fragile',
  'rage',
  'pierre',
];

export default function FeaturedShowcase() {
  const featured = FEATURED_IDS.map((id) => ARTWORKS.find((a) => a.id === id)).filter(
    (a): a is Artwork => Boolean(a)
  );

  const [selected, setSelected] = useState<Artwork | null>(null);
  const [mode, setMode] = useState<'detail' | 'room'>('detail');

  const open = (art: Artwork, initial: 'detail' | 'room') => {
    setSelected(art);
    setMode(initial);
  };

  return (
    <>
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {featured.map((art) => {
          const serie = SERIES_MAP[art.series];
          return (
            <article
              key={art.id}
              className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition duration-300 hover:border-gold/40 hover:bg-white/[0.06]"
            >
              <div
                onClick={() => open(art, 'detail')}
                className="relative flex aspect-[4/4] cursor-pointer items-center justify-center overflow-hidden rounded-xl bg-[#13110F] p-4"
              >
                <img
                  src={art.image}
                  alt={art.alt}
                  width={art.imgWidth}
                  height={art.imgHeight}
                  loading="lazy"
                  className="artwork-shadow-dark max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-[1.03]"
                />

                <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      open(art, 'detail');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-linen/95 px-3 py-1.5 text-[11px] font-semibold text-ink shadow"
                  >
                    <Maximize2 className="h-3 w-3" />
                    Zoom HD
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      open(art, 'room');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-gold px-3 py-1.5 text-[11px] font-semibold text-ink shadow"
                  >
                    <Home className="h-3 w-3" />
                    Voir au mur
                  </button>
                </div>
              </div>

              <div className="mt-4 flex items-end justify-between gap-3 px-1">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">
                    Série {serie.shortTitle}
                  </span>
                  <h3 className="mt-0.5 font-serif text-2xl font-medium text-linen group-hover:text-gold transition-colors">
                    <button
                      type="button"
                      onClick={() => open(art, 'detail')}
                      className="text-left"
                    >
                      « {art.title} »
                    </button>
                  </h3>
                  <p className="mt-0.5 text-xs text-linen/65">
                    {art.technique} · {art.dimensionsLabel}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => open(art, 'room')}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 text-linen/75 transition hover:border-gold hover:text-gold"
                  title="Simuler à l'échelle dans un intérieur"
                  aria-label={`Simuler ${art.title} dans un intérieur`}
                >
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <ArtworkLightbox
        artwork={selected}
        artworksList={featured}
        initialMode={mode}
        onClose={() => setSelected(null)}
        onSelectArtwork={(next) => setSelected(next)}
      />
    </>
  );
}
