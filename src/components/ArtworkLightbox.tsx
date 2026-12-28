import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Home,
  ZoomIn,
  ZoomOut,
  Mail,
  Sparkles,
  Ruler,
  Layers,
  Move,
  RotateCcw,
  Frame,
} from 'lucide-react';
import type { Artwork, SupportType } from '../data/artworks';
import { SERIES_MAP, SUPPORT_LABELS } from '../data/artworks';
import { withBase } from '../utils/url';

interface ArtworkLightboxProps {
  artwork: Artwork | null;
  artworksList?: Artwork[];
  initialMode?: 'detail' | 'room';
  onClose: () => void;
  onSelectArtwork?: (art: Artwork) => void;
}

interface RoomScene {
  id: string;
  label: string;
  shortLabel: string;
  furnitureRef: string;
  image: string;
  thumb: string;
  /** Real-world visible width of the photographed back wall in cm */
  wallWidthCm: number;
  /** Default vertical center (%) of hung artwork on the wall */
  defaultCenterY: number;
  /** Safe lowest Y (%) before furniture top edge */
  furnitureTopY: number;
  /** Directional shadow preset matching the room's natural lighting */
  shadowStyle: string;
  frameShadowStyle: string;
  /** Subtle ambient color/light grade over the painting so it sits naturally in the room's lighting */
  ambientTint: string;
  isDarkWall: boolean;
}

const ROOM_SCENES: RoomScene[] = [
  {
    id: 'salon-lin',
    label: 'Salon Provençal · Chaux & Lin',
    shortLabel: 'Salon Lin',
    furnitureRef: 'Canapé 3 places · 215 cm',
    image: withBase('/images/rooms/salon-lin.jpg'),
    thumb: withBase('/images/rooms/thumb-salon-lin.jpg'),
    wallWidthCm: 312,
    defaultCenterY: 31,
    furnitureTopY: 56.5,
    // Morning window light from upper-left -> directional shadow to lower-right
    shadowStyle:
      '1px 2px 3px rgba(28, 22, 16, 0.38), 7px 12px 20px rgba(28, 22, 16, 0.24), 16px 26px 38px rgba(28, 22, 16, 0.14)',
    frameShadowStyle:
      '2px 3px 5px rgba(25, 20, 14, 0.42), 10px 16px 24px rgba(25, 20, 14, 0.26), 20px 32px 44px rgba(25, 20, 14, 0.16)',
    ambientTint: 'linear-gradient(125deg, rgba(255,250,240,0.07) 0%, rgba(0,0,0,0.04) 100%)',
    isDarkWall: false,
  },
  {
    id: 'enfilade-sauge',
    label: 'Séjour Minéral · Argile Sauge',
    shortLabel: 'Séjour Sauge',
    furnitureRef: 'Enfilade noyer · 190 cm',
    image: withBase('/images/rooms/enfilade-sauge.jpg'),
    thumb: withBase('/images/rooms/thumb-enfilade-sauge.jpg'),
    wallWidthCm: 312,
    defaultCenterY: 35,
    furnitureTopY: 65,
    shadowStyle:
      '1px 2px 3px rgba(20, 24, 19, 0.42), 8px 13px 22px rgba(20, 24, 19, 0.26), 18px 28px 40px rgba(20, 24, 19, 0.15)',
    frameShadowStyle:
      '2px 3px 5px rgba(18, 22, 17, 0.46), 11px 17px 26px rgba(18, 22, 17, 0.28), 22px 34px 46px rgba(18, 22, 17, 0.17)',
    ambientTint: 'linear-gradient(130deg, rgba(245,250,242,0.06) 0%, rgba(15,20,15,0.06) 100%)',
    isDarkWall: false,
  },
  {
    id: 'galerie-charbon',
    label: 'Galerie Contemporaine · Spot Musée',
    shortLabel: 'Galerie',
    furnitureRef: 'Banc de musée · 160 cm',
    image: withBase('/images/rooms/galerie-charbon.jpg'),
    thumb: withBase('/images/rooms/thumb-galerie-charbon.jpg'),
    wallWidthCm: 365,
    defaultCenterY: 37,
    furnitureTopY: 73,
    // Overhead gallery track spotlighting -> downward dramatic museum shadow
    shadowStyle:
      '0px 3px 6px rgba(0, 0, 0, 0.72), 0px 16px 28px rgba(0, 0, 0, 0.58), 0px 30px 52px rgba(0, 0, 0, 0.42)',
    frameShadowStyle:
      '0px 4px 8px rgba(0, 0, 0, 0.78), 0px 18px 32px rgba(0, 0, 0, 0.62), 0px 34px 56px rgba(0, 0, 0, 0.45)',
    ambientTint: 'radial-gradient(circle at 50% 20%, rgba(255,244,224,0.09) 0%, rgba(0,0,0,0.08) 100%)',
    isDarkWall: true,
  },
  {
    id: 'alcove-terracotta',
    label: 'Alcôve Méditerranéenne · Terre Cuite',
    shortLabel: 'Alcôve Ocre',
    furnitureRef: 'Méridienne rotin · 175 cm',
    image: withBase('/images/rooms/alcove-terracotta.jpg'),
    thumb: withBase('/images/rooms/thumb-alcove-terracotta.jpg'),
    wallWidthCm: 355,
    defaultCenterY: 32,
    furnitureTopY: 61,
    shadowStyle:
      '1px 2px 3px rgba(38, 22, 12, 0.40), 8px 13px 20px rgba(38, 22, 12, 0.25), 18px 28px 40px rgba(38, 22, 12, 0.15)',
    frameShadowStyle:
      '2px 3px 5px rgba(38, 22, 12, 0.45), 11px 16px 25px rgba(38, 22, 12, 0.28), 22px 32px 46px rgba(38, 22, 12, 0.16)',
    ambientTint: 'linear-gradient(125deg, rgba(255,238,218,0.08) 0%, rgba(35,18,8,0.05) 100%)',
    isDarkWall: false,
  },
];

type FrameStyle = 'none' | 'oak' | 'black';

const SUPPORT_EDGE_COLOR: Record<SupportType, { right: string; bottom: string }> = {
  bois: { right: '#6B4F35', bottom: '#4E3824' },
  carton: { right: '#8E7352', bottom: '#6E573C' },
  toile: { right: '#3A3530', bottom: '#272320' },
};

export default function ArtworkLightbox({
  artwork,
  artworksList = [],
  initialMode = 'detail',
  onClose,
  onSelectArtwork,
}: ArtworkLightboxProps) {
  const [mode, setMode] = useState<'detail' | 'room'>(initialMode);
  const [zoomed, setZoomed] = useState(false);
  const [scene, setScene] = useState<RoomScene>(ROOM_SCENES[0]);
  const [frameStyle, setFrameStyle] = useState<FrameStyle>('none');
  const [roomCloseup, setRoomCloseup] = useState(false);
  const [showRuler, setShowRuler] = useState(true);

  // Draggable offset in % of the room stage (-28..+28 X, -18..+18 Y)
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragStartRef = useRef<{ clientX: number; clientY: number; startX: number; startY: number } | null>(null);

  useEffect(() => {
    setMode(initialMode);
    setZoomed(false);
    setOffset({ x: 0, y: 0 });
    // Automatically zoom slightly closer on small formats (<= 30cm) so details shine, while keeping true scale!
    if (artwork) {
      const maxDim = Math.max(artwork.widthCm, artwork.heightCm);
      setRoomCloseup(maxDim <= 30);
    }
  }, [artwork?.id, initialMode]);

  useEffect(() => {
    if (!artwork) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const currentIndex = artworksList.findIndex((a) => a.id === artwork.id);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && currentIndex >= 0 && artworksList.length > 1 && onSelectArtwork) {
        onSelectArtwork(artworksList[(currentIndex + 1) % artworksList.length]);
      } else if (e.key === 'ArrowLeft' && currentIndex >= 0 && artworksList.length > 1 && onSelectArtwork) {
        onSelectArtwork(artworksList[(currentIndex - 1 + artworksList.length) % artworksList.length]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [artwork, artworksList, onClose, onSelectArtwork]);

  // Pointer drag handlers for repositioning the painting on the wall
  const handlePointerDown = (e: React.PointerEvent) => {
    if (!stageRef.current) return;
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      startX: offset.x,
      startY: offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || !dragStartRef.current || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const scaleFactor = roomCloseup ? 1.55 : 1;
    const dxPct = ((e.clientX - dragStartRef.current.clientX) / (rect.width * scaleFactor)) * 100;
    const dyPct = ((e.clientY - dragStartRef.current.clientY) / (rect.height * scaleFactor)) * 100;

    setOffset({
      x: Math.max(-28, Math.min(28, dragStartRef.current.startX + dxPct)),
      y: Math.max(-18, Math.min(18, dragStartRef.current.startY + dyPct)),
    });
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragStartRef.current = null;
  };

  if (!artwork) return null;

  const seriesMeta = SERIES_MAP[artwork.series];
  const currentIndex = artworksList.findIndex((a) => a.id === artwork.id);
  const hasNavigation = currentIndex >= 0 && artworksList.length > 1 && Boolean(onSelectArtwork);

  const handlePrev = () => {
    if (!hasNavigation || !onSelectArtwork) return;
    onSelectArtwork(artworksList[(currentIndex - 1 + artworksList.length) % artworksList.length]);
  };

  const handleNext = () => {
    if (!hasNavigation || !onSelectArtwork) return;
    onSelectArtwork(artworksList[(currentIndex + 1) % artworksList.length]);
  };

  // Exact physical scale calculation on the 16:9 photographed wall
  // Room image aspect ratio is 16:9 -> wallHeightCm = wallWidthCm * (9 / 16)
  const wallHeightCm = scene.wallWidthCm * (9 / 16);
  const artWidthPct = (artwork.widthCm / scene.wallWidthCm) * 100;
  const artHeightPct = (artwork.heightCm / wallHeightCm) * 100;

  // Smart vertical auto-placement so tall 150cm canvases never collide with the sofa top edge
  const halfHeightPct = artHeightPct / 2;
  const maxSafeCenterY = scene.furnitureTopY - halfHeightPct - 3.5;
  const minSafeCenterY = halfHeightPct + 5;
  const autoCenterY = Math.max(minSafeCenterY, Math.min(scene.defaultCenterY, maxSafeCenterY));

  const finalCenterX = 50 + offset.x;
  const finalCenterY = autoCenterY + offset.y;

  const edgeColors = SUPPORT_EDGE_COLOR[artwork.support];
  const contactHref = artwork.sold
    ? withBase(`/contact/?oeuvre=${encodeURIComponent(artwork.id)}&commande=1`)
    : withBase(`/contact/?oeuvre=${encodeURIComponent(artwork.id)}`);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/95 p-2 sm:p-5 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={`Œuvre ${artwork.title}`}
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[95vh] w-full max-w-7xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-charcoal text-linen shadow-2xl lg:flex-row"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ==================== LEFT STAGE (HD DETAIL OR PHOTOREALISTIC ROOM) ==================== */}
        <div className="relative flex min-h-[360px] flex-1 flex-col items-stretch justify-between overflow-hidden bg-[#141210] sm:min-h-[500px] lg:min-h-[650px]">
          {/* Top Floating Bar */}
          <div className="absolute top-3.5 left-3.5 right-3.5 z-30 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
            {/* Mode Switcher */}
            <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-white/15 bg-ink/85 p-1 shadow-lg backdrop-blur-md">
              <button
                type="button"
                onClick={() => setMode('detail')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  mode === 'detail'
                    ? 'bg-linen text-ink shadow-sm'
                    : 'text-linen/75 hover:text-linen'
                }`}
              >
                <Maximize2 className="h-3.5 w-3.5" />
                Vue œuvre HD
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('room');
                  setZoomed(false);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  mode === 'room'
                    ? 'bg-gold text-ink shadow-sm'
                    : 'text-linen/75 hover:text-linen'
                }`}
              >
                <Home className="h-3.5 w-3.5" />
                Simulation réaliste ({artwork.dimensionsLabel})
              </button>
            </div>

            {/* Right contextual tools */}
            <div className="pointer-events-auto flex items-center gap-1.5">
              {mode === 'detail' ? (
                <button
                  type="button"
                  onClick={() => setZoomed((z) => !z)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-ink/85 text-linen/85 shadow backdrop-blur-md transition hover:border-white/40 hover:text-linen"
                  title={zoomed ? 'Réduire le zoom' : 'Zoomer sur la matière'}
                  aria-label={zoomed ? 'Réduire le zoom' : 'Zoomer sur la matière'}
                >
                  {zoomed ? <ZoomOut className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
                </button>
              ) : (
                <>
                  {/* Closeup toggle for small artworks */}
                  <button
                    type="button"
                    onClick={() => setRoomCloseup((c) => !c)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium shadow backdrop-blur-md transition ${
                      roomCloseup
                        ? 'border-gold bg-ink/90 text-gold'
                        : 'border-white/15 bg-ink/80 text-linen/85 hover:text-linen'
                    }`}
                    title="Alterner entre vue d'ensemble de la pièce et plan rapproché sur le mur"
                  >
                    {roomCloseup ? <ZoomOut className="h-3.5 w-3.5" /> : <ZoomIn className="h-3.5 w-3.5" />}
                    <span className="hidden sm:inline">{roomCloseup ? 'Vue pièce entière' : 'Plan rapproché'}</span>
                  </button>

                  {/* Ruler dimensions toggle */}
                  <button
                    type="button"
                    onClick={() => setShowRuler((r) => !r)}
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1.5 text-[11px] font-medium shadow backdrop-blur-md transition ${
                      showRuler
                        ? 'border-white/35 bg-ink/90 text-linen'
                        : 'border-white/15 bg-ink/75 text-linen/65 hover:text-linen'
                    }`}
                    title="Afficher / masquer les cotes en centimètres"
                  >
                    <Ruler className="h-3.5 w-3.5" />
                    <span className="hidden md:inline">Cotes</span>
                  </button>

                  {/* Recenter button if dragged */}
                  {(offset.x !== 0 || offset.y !== 0) && (
                    <button
                      type="button"
                      onClick={() => setOffset({ x: 0, y: 0 })}
                      className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-ink/85 px-2.5 py-1.5 text-[11px] font-medium text-linen shadow backdrop-blur-md hover:border-gold hover:text-gold"
                      title="Recentrer le tableau sur le mur"
                    >
                      <RotateCcw className="h-3 w-3" />
                    </button>
                  )}
                </>
              )}

              {/* Mobile Close Button */}
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-ink/85 text-linen transition hover:bg-ochre lg:hidden"
                aria-label="Fermer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Prev / Next Artwork Arrows */}
          {hasNavigation && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                className="absolute left-3 top-1/2 z-20 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-ink/75 text-linen/85 backdrop-blur-sm transition hover:border-gold hover:text-gold"
                aria-label="Œuvre précédente"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="absolute right-3 top-1/2 z-20 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-ink/75 text-linen/85 backdrop-blur-sm transition hover:border-gold hover:text-gold"
                aria-label="Œuvre suivante"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          {/* ==================== MODE 1 : DETAIL HD ==================== */}
          {mode === 'detail' ? (
            <div
              key="detail-view"
              className={`flex flex-1 w-full items-center justify-center p-6 pt-16 sm:p-10 sm:pt-16 ${
                zoomed ? 'overflow-auto cursor-zoom-out' : 'cursor-zoom-in'
              }`}
              onClick={() => setZoomed((z) => !z)}
            >
              <img
                src={artwork.image}
                alt={artwork.alt}
                className={`artwork-shadow-dark rounded-sm object-contain transition-transform duration-300 ${
                  zoomed ? 'max-h-none scale-150 sm:scale-175' : 'max-h-[58vh] lg:max-h-[76vh] w-auto'
                }`}
              />
            </div>
          ) : (
            /* ==================== MODE 2 : PHOTOREALISTIC ROOM SIMULATOR ==================== */
            <div key="room-view" className="flex flex-1 flex-col justify-between bg-[#12100E]">
              {/* Main 16:9 Photographic Viewport */}
              <div className="relative flex flex-1 items-center justify-center overflow-hidden p-0 sm:p-3">
                <div
                  ref={stageRef}
                  className="relative w-full overflow-hidden rounded-none sm:rounded-xl shadow-2xl select-none"
                  style={{ aspectRatio: '16 / 9', maxHeight: '70vh' }}
                >
                  {/* Zoomable Camera Rig (keeps exact furniture-to-painting scale!) */}
                  <div
                    className="relative h-full w-full transition-transform duration-500 ease-out"
                    style={{
                      transform: roomCloseup ? 'scale(1.58)' : 'scale(1)',
                      transformOrigin: `${finalCenterX}% ${Math.max(24, finalCenterY + 6)}%`,
                    }}
                  >
                    {/* Photorealistic Interior Background */}
                    <img
                      src={scene.image}
                      alt={scene.label}
                      draggable={false}
                      className="h-full w-full object-cover block pointer-events-none"
                    />

                    {/* Hung Artwork with Physical 3D Depth, Optional Floating Frame & Directional Cast Shadow */}
                    <div
                      onPointerDown={handlePointerDown}
                      onPointerMove={handlePointerMove}
                      onPointerUp={handlePointerUp}
                      onPointerCancel={handlePointerUp}
                      style={{
                        left: `${finalCenterX}%`,
                        top: `${finalCenterY}%`,
                        width: `${artWidthPct}%`,
                        transform: 'translate(-50%, -50%)',
                      }}
                      className={`group/art absolute z-10 touch-none ${
                        isDragging ? 'cursor-grabbing' : 'cursor-grab'
                      }`}
                      title="Glissez pour déplacer le tableau sur le mur"
                    >
                      {/* Optional American Floating Frame (Caisse américaine) */}
                      <div
                        className="relative transition-all duration-300"
                        style={
                          frameStyle === 'none'
                            ? {
                                boxShadow: scene.shadowStyle,
                                // Subtle 3D right & bottom board/canvas thickness edge
                                borderRight: `2px solid ${edgeColors.right}`,
                                borderBottom: `2px solid ${edgeColors.bottom}`,
                              }
                            : frameStyle === 'oak'
                            ? {
                                padding: '3.2%',
                                background:
                                  'linear-gradient(135deg, #C8A275 0%, #A98255 50%, #8C683E 100%)',
                                boxShadow: `${scene.frameShadowStyle}, inset 0 0 0 1px rgba(255,245,230,0.35)`,
                                borderRight: '2.5px solid #6E502D',
                                borderBottom: '2.5px solid #573E21',
                              }
                            : {
                                padding: '3.2%',
                                background:
                                  'linear-gradient(135deg, #2D2A27 0%, #1B1917 60%, #100F0E 100%)',
                                boxShadow: `${scene.frameShadowStyle}, inset 0 0 0 1px rgba(255,255,255,0.12)`,
                                borderRight: '2.5px solid #0C0B0A',
                                borderBottom: '2.5px solid #050505',
                              }
                        }
                      >
                        {/* Recessed shadow gap inside the floating frame (joint creux de caisse américaine) */}
                        <div
                          className="relative overflow-hidden"
                          style={
                            frameStyle !== 'none'
                              ? {
                                  padding: '2.4%',
                                  backgroundColor: '#12100E',
                                  boxShadow: 'inset 1px 2px 5px rgba(0,0,0,0.85)',
                                }
                              : undefined
                          }
                        >
                          <img
                            src={artwork.image}
                            alt={`${artwork.title} — simulation réaliste ${artwork.dimensionsLabel}`}
                            draggable={false}
                            className="block h-auto w-full pointer-events-none"
                          />
                          {/* Ambient room light integration glaze */}
                          <div
                            className="pointer-events-none absolute inset-0"
                            style={{ background: scene.ambientTint }}
                          />
                        </div>
                      </div>

                      {/* Subtle Drag Handle Hint on Hover */}
                      <div className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink/80 px-2.5 py-0.5 text-[9px] font-medium text-linen opacity-0 shadow backdrop-blur-sm transition-opacity group-hover/art:opacity-100">
                        <span className="inline-flex items-center gap-1">
                          <Move className="h-2.5 w-2.5 text-gold" />
                          Glisser pour ajuster
                        </span>
                      </div>

                      {/* Architect Scale Dimension Label */}
                      {showRuler && (
                        <div className="pointer-events-none mt-2 flex justify-center">
                          <span
                            className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 font-sans font-semibold tracking-wide shadow-sm backdrop-blur-xs ${
                              roomCloseup ? 'text-[8px]' : 'text-[10px]'
                            } ${
                              scene.isDarkWall
                                ? 'bg-black/55 text-linen/90 border border-white/15'
                                : 'bg-white/75 text-[#191715] border border-black/10'
                            }`}
                          >
                            {artwork.dimensionsLabel}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Furniture Real-Scale Reference Caption at bottom-left of photo */}
                    {showRuler && (
                      <div className="pointer-events-none absolute bottom-2.5 left-3 z-10 rounded-full bg-ink/65 px-3 py-1 text-[10px] font-medium text-linen/90 backdrop-blur-md">
                        Échelle 1:1 · Réf. {scene.furnitureRef}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Bottom Control Bar: Scene Thumbnails + Frame Selector */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-white/10 bg-[#181512] px-3.5 py-2.5">
                {/* 4 Photorealistic Room Thumbnails */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {ROOM_SCENES.map((r) => {
                    const active = scene.id === r.id;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => {
                          setScene(r);
                          setOffset({ x: 0, y: 0 });
                        }}
                        className={`group flex shrink-0 items-center gap-1.5 rounded-lg border p-1 pr-2.5 text-left transition ${
                          active
                            ? 'border-gold bg-white/12 text-linen shadow-sm'
                            : 'border-white/10 bg-white/[0.03] text-linen/70 hover:border-white/25 hover:text-linen'
                        }`}
                      >
                        <img
                          src={r.thumb}
                          alt={r.shortLabel}
                          className="h-7 w-10 rounded object-cover"
                        />
                        <span className="whitespace-nowrap text-[11px] font-medium">{r.shortLabel}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Floating Frame (Caisse Américaine) Selector */}
                <div className="flex items-center gap-1 shrink-0">
                  <Frame className="h-3.5 w-3.5 text-gold/80 mr-0.5 hidden xl:inline" />
                  {(
                    [
                      { id: 'none', label: 'Brut', swatch: 'transparent' },
                      { id: 'oak', label: 'Caisse Chêne', swatch: '#B38B5D' },
                      { id: 'black', label: 'Caisse Noire', swatch: '#1B1917' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFrameStyle(f.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition ${
                        frameStyle === f.id
                          ? 'border-gold bg-gold/15 text-linen'
                          : 'border-white/12 text-linen/65 hover:border-white/30 hover:text-linen'
                      }`}
                    >
                      {f.id !== 'none' && (
                        <span
                          className="h-2.5 w-2.5 rounded-full border border-white/40"
                          style={{ backgroundColor: f.swatch }}
                        />
                      )}
                      <span>{f.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ==================== RIGHT MUSEUM CARTEL PANEL ==================== */}
        <div className="flex w-full flex-col justify-between border-t border-white/10 bg-charcoal p-6 sm:p-7 lg:w-[355px] lg:border-t-0 lg:border-l">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
                  Série {seriesMeta.title}
                </span>
                <h2 className="mt-1.5 font-serif text-3xl font-semibold text-linen">
                  «&nbsp;{artwork.title}&nbsp;»
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 text-linen/75 transition hover:border-white/40 hover:bg-white/10 hover:text-linen lg:inline-flex"
                aria-label="Fermer la fenêtre"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4">
              {artwork.sold ? (
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-linen/70">
                  <span className="h-2 w-2 rounded-full bg-stone" />
                  Collection privée · Œuvre vendue
                </span>
              ) : (
                <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  Œuvre originale disponible
                </span>
              )}
            </div>

            <dl className="mt-6 space-y-3.5 border-y border-white/10 py-5 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="flex items-center gap-2 text-linen/60">
                  <Sparkles className="h-4 w-4 text-gold/80" />
                  Technique
                </dt>
                <dd className="font-medium text-linen">{artwork.technique}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="flex items-center gap-2 text-linen/60">
                  <Layers className="h-4 w-4 text-gold/80" />
                  Support
                </dt>
                <dd className="font-medium text-linen">{SUPPORT_LABELS[artwork.support]}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="flex items-center gap-2 text-linen/60">
                  <Ruler className="h-4 w-4 text-gold/80" />
                  Dimensions
                </dt>
                <dd className="font-medium text-linen">{artwork.dimensionsLabel}</dd>
              </div>
            </dl>

            <p className="mt-5 text-xs leading-relaxed text-linen/70">
              {seriesMeta.description}
            </p>
          </div>

          <div className="mt-7 space-y-3">
            <a
              href={contactHref}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-ochre px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-linen transition hover:bg-ochre-hover"
            >
              <Mail className="h-4 w-4" />
              {artwork.sold ? 'Commander dans cet esprit' : 'Se renseigner / Acquérir'}
            </a>

            <button
              type="button"
              onClick={() => setMode(mode === 'detail' ? 'room' : 'detail')}
              className="flex w-full items-center justify-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-xs font-medium text-linen/85 transition hover:border-gold hover:text-gold"
            >
              {mode === 'detail' ? (
                <>
                  <Home className="h-3.5 w-3.5" />
                  Simuler en situation réelle
                </>
              ) : (
                <>
                  <Maximize2 className="h-3.5 w-3.5" />
                  Revenir à la vue détaillée HD
                </>
              )}
            </button>

            <p className="text-center text-[11px] text-linen/45">
              Certificat d’authenticité remis par l’artiste · Remise à l’atelier (Var) ou envoi soigné.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
