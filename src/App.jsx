import { useEffect, useRef, useState } from 'react';
import {
  motion,
  AnimatePresence,
  animate,
  useMotionValue,
  useTransform,
  useVelocity,
  useSpring,
  useReducedMotion,
  useMotionValueEvent,
} from 'framer-motion';
import { C, P } from './art';
import ShopTheLook from './ShopTheLook';
import roomTall from './room-tall.jpg';

const N = P.length;
const INITIAL_INDEX = 2; // Fine-Gauge Knit Tee centered across the 5-piece rail
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const clampIndex = (v) => clamp(v, 0, N - 1);
const rubber = (v) => {
  if (v < 0) return v * 0.28;
  if (v > N - 1) return N - 1 + (v - (N - 1)) * 0.28;
  return v;
};

const STORY_CHANNELS = [
  {
    id: 'new-collection',
    label: 'New Collection',
    thumb: P[1].photo[0],
    thumbBg: '#efe7de',
    slides: [
      {
        id: 'nc-henley',
        tag: 'New Collection · 01 / 03',
        title: 'Mercerized\nKnit Henley',
        caption: '16GG combed cotton at 240 GSM with a three-button tonal horn placket and structured rib cuffs.',
        bg: 'linear-gradient(165deg, #3c181d 0%, #1f1113 62%, #110b0c 100%)',
        garment: P[0].photo[0],
        garmentSide: P[0].side[0],
        cta: 'View Piece 01 · $135',
        pieceIdx: 0,
      },
      {
        id: 'nc-boxy',
        tag: 'New Collection · 02 / 03',
        title: 'Heavyweight\nBoxy Tee',
        caption: '310 GSM organic loopback jersey engineered for an effortless architectural drop-shoulder drape.',
        bg: 'linear-gradient(165deg, #38322c 0%, #201c19 60%, #12100e 100%)',
        garment: P[1].photo[0],
        garmentSide: P[1].side[0],
        cta: 'View Piece 02 · $95',
        pieceIdx: 1,
      },
      {
        id: 'nc-slim',
        tag: 'New Collection · 03 / 03',
        title: 'Fine-Gauge\nKnit Tee',
        caption: '18GG extra-fine merino blend knitted with seamless shoulders for crisp layering under outerwear.',
        bg: 'linear-gradient(165deg, #1a2334 0%, #111622 60%, #0b0e14 100%)',
        garment: P[2].photo[0],
        garmentSide: P[2].side[0],
        cta: 'View Piece 03 · $120',
        pieceIdx: 2,
      },
    ],
  },
  {
    id: 'our-story',
    label: 'Our Story',
    thumb: roomTall,
    thumbBg: '#d8cbbd',
    slides: [
      {
        id: 'os-atelier',
        tag: 'Our Story · 01 / 02',
        title: 'Designed to Hang.\nTailored to Move.',
        caption: 'Autumn Studio Edit — three foundational silhouettes cut from Italian-milled cotton and extra-fine merino.',
        bg: 'linear-gradient(165deg, #2b231d 0%, #171310 55%, #0e0c0a 100%)',
        photo: roomTall,
        cta: 'Explore the Rail',
        pieceIdx: null,
      },
      {
        id: 'os-craft',
        tag: 'Our Story · 02 / 02',
        title: 'Three Silhouettes.\nNine Colourways.',
        caption: 'Every garment is finished in small batches and steamed on our curved steel rail before dispatch.',
        bg: 'linear-gradient(165deg, #27221e 0%, #161311 65%, #0d0b0a 100%)',
        trio: P.slice(0, 3).map((item) => item.photo[0]),
        cta: 'Browse Collection',
        pieceIdx: 1,
      },
    ],
  },
  {
    id: 'fit-guide',
    label: 'Fit Guide',
    thumb: P[0].photo[0],
    thumbBg: '#e7dcd2',
    slides: [
      {
        id: 'fg-henley',
        tag: 'Fit Guide · Piece 01',
        title: 'Tailored\nClassic Fit',
        caption: 'Mercerized Knit Henley — clean shoulder line with gentle ease through the chest. Take your true size.',
        bg: 'linear-gradient(165deg, #2b1a1c 0%, #181112 62%, #0e0a0b 100%)',
        garment: P[0].photo[0],
        fitRows: [
          ['S', '100 cm', '44 cm', '68 cm'],
          ['M', '106 cm', '46 cm', '70 cm'],
          ['L', '112 cm', '48 cm', '72 cm'],
          ['XL', '118 cm', '50 cm', '74 cm'],
        ],
        cta: 'Select Henley · $135',
        pieceIdx: 0,
      },
      {
        id: 'fg-boxy',
        tag: 'Fit Guide · Piece 02',
        title: 'Relaxed\nDrop-Shoulder',
        caption: 'Heavyweight Boxy Tee — wider chest and dropped shoulder seam for architectural volume.',
        bg: 'linear-gradient(165deg, #2e2924 0%, #191614 62%, #0f0d0c 100%)',
        garment: P[1].photo[0],
        fitRows: [
          ['S', '114 cm', '52 cm', '70 cm'],
          ['M', '120 cm', '54 cm', '72 cm'],
          ['L', '126 cm', '56 cm', '74 cm'],
          ['XL', '132 cm', '58 cm', '76 cm'],
        ],
        cta: 'Select Boxy Tee · $95',
        pieceIdx: 1,
      },
      {
        id: 'fg-slim',
        tag: 'Fit Guide · Piece 03',
        title: 'Contoured\nSlim Knit',
        caption: 'Fine-Gauge Knit Tee — close-cut body and neat ribbed hem designed to layer cleanly.',
        bg: 'linear-gradient(165deg, #182030 0%, #10141e 62%, #0a0c12 100%)',
        garment: P[2].photo[0],
        fitRows: [
          ['S', '96 cm', '43 cm', '67 cm'],
          ['M', '102 cm', '45 cm', '69 cm'],
          ['L', '108 cm', '47 cm', '71 cm'],
          ['XL', '114 cm', '49 cm', '73 cm'],
        ],
        cta: 'Select Fine-Gauge · $120',
        pieceIdx: 2,
      },
    ],
  },
];

function useViewport() {
  const [size, setSize] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1200,
    h: typeof window !== 'undefined' ? window.innerHeight : 800,
  }));
  useEffect(() => {
    let raf = 0;
    const onResize = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        setSize((prev) => {
          // Ignore small height-only jitter from mobile URL/toolbar collapse during vertical scroll
          if (prev.w === w && Math.abs(prev.h - h) < 120) return prev;
          return { w, h };
        });
      });
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }, []);
  return size;
}

function getLayout({ w, h }) {
  const isNarrow = w < 640;
  const railCenterY = isNarrow ? clamp(h * 0.195, 122, 152) : clamp(h * 0.165, 102, 138);
  const sag = clamp(w * 0.068, 24, 54);
  const maxPieceH = Math.max(240, h - railCenterY - 178);
  const pieceW = Math.min(clamp(w * 0.54, 214, 380), maxPieceH * (540 / 720));
  const pieceH = pieceW * (720 / 540);
  const stepX = pieceW * (isNarrow ? 0.62 : 0.78);
  const halfSpan = Math.max(w * 0.56, stepX * 2.35);
  const hookRestY = pieceH * (12 / 720);
  return { w, h, railCenterY, sag, pieceW, pieceH, stepX, halfSpan, hookRestY };
}

function HangerHook({ hookX = 50, uid, turn, night, isBottom = false }) {
  const x = (hookX / 100) * 540;
  const gradId = `hk-${uid}`;
  const shoulderOpacity = useTransform(turn, [0.35, 0.85], [0, 0.92]);

  return (
    <svg className="hook" viewBox="0 0 540 720" aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={night ? '#8e7c64' : '#7b7779'} />
          <stop offset="40%" stopColor={night ? '#e8d7bd' : '#efecee'} />
          <stop offset="75%" stopColor={night ? '#b59f82' : '#aaa6a8'} />
          <stop offset="100%" stopColor={night ? '#6e5e4a' : '#6c686a'} />
        </linearGradient>
      </defs>

      <ellipse cx={x} cy="12.5" rx="7" ry="2.4" fill="rgba(22, 16, 12, 0.28)" />

      {isBottom ? (
        <motion.path
          d={`M ${x - 54} 122 L ${x + 54} 122`}
          fill="none"
          stroke={night ? '#6e5e4a' : '#5e585a'}
          strokeWidth="6.5"
          strokeLinecap="round"
          style={{ opacity: shoulderOpacity }}
        />
      ) : (
        <motion.path
          d={`M ${x - 84} 138 Q ${x} 102 ${x + 84} 138`}
          fill="none"
          stroke={night ? '#3d332c' : '#4a3d35'}
          strokeWidth="9"
          strokeLinecap="round"
          style={{ opacity: shoulderOpacity }}
        />
      )}

      <path
        d={`M ${x - 8} 23 C ${x - 10} 9, ${x - 5} 3.5, ${x} 3.5 C ${x + 5.5} 3.5, ${x + 8} 8.5, ${x + 5} 15 C ${x + 2.5} 20, ${x} 23, ${x} 30 L ${x} 118`}
        fill="none"
        stroke={`url(#${gradId})`}
        strokeWidth="4.6"
        strokeLinecap="round"
      />
      <path
        d={`M ${x - 7} 22 C ${x - 9} 9.5, ${x - 4.5} 4.2, ${x} 4.2 C ${x + 4.8} 4.2, ${x + 7} 8.5, ${x + 4.2} 14.5`}
        fill="none"
        stroke="rgba(255, 255, 255, 0.68)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function GarmentView({ p, colorIdx = 0, turn, uid, night = false, inModal = false }) {
  const hasFront = Boolean(p.photo?.[0]);
  const filter = p.filters?.[colorIdx] || undefined;

  const sideRotateY = useTransform(turn, (t) => (hasFront ? clamp(t * 2) * 88 : -t * 8));
  const frontRotateY = useTransform(turn, (t) => (1 - clamp(t * 2 - 1)) * -88);
  const sideOpacity = useTransform(turn, (t) => (hasFront ? (t < 0.5 ? 1 : 0) : 1));
  const frontOpacity = useTransform(turn, (t) => (hasFront ? (t < 0.5 ? 0 : 1) : 0));

  const frontScale = p.frontScale ?? 1;
  const frontShiftX = p.frontShiftX ?? 0;
  const frontShiftY = p.frontShiftY ?? 0;
  const frontImgStyle =
    filter || frontScale !== 1 || frontShiftX !== 0 || frontShiftY !== 0
      ? {
          ...(filter ? { filter } : {}),
          ...(frontScale !== 1 || frontShiftX !== 0 || frontShiftY !== 0
            ? {
                transform: `translate(${frontShiftX}%, ${frontShiftY}%) scale(${frontScale})`,
                transformOrigin: '50% 50%',
              }
            : {}),
        }
      : undefined;

  const sideScale = p.sideScale ?? 1;
  const sideShiftX = p.sideShiftX ?? 0;
  const sideShiftY = p.sideShiftY ?? 0;
  const sideImgStyle = {
    ...(filter ? { filter } : {}),
    transform: `translate(${sideShiftX}%, ${sideShiftY}%) scale(${sideScale})`,
    transformOrigin: '50% 50%',
  };

  return (
    <div className={`turn ${inModal ? 'turn-modal' : ''}`}>
      <HangerHook hookX={p.hookX} uid={uid} turn={turn} night={night} isBottom={p.isBottom} />
      {hasFront && (
        <motion.div
          className="garment-layer"
          style={{ rotateY: frontRotateY, opacity: frontOpacity, transformPerspective: 1050 }}
        >
          <img
            src={p.photo[0]}
            alt={`${p.name} front view`}
            draggable="false"
            decoding="async"
            style={frontImgStyle}
          />
        </motion.div>
      )}
      <motion.div
        className="garment-layer"
        style={{ rotateY: sideRotateY, opacity: sideOpacity, transformPerspective: 1050 }}
      >
        <img
          src={p.side[0]}
          alt={`${p.name} side view`}
          draggable="false"
          decoding="async"
          style={sideImgStyle}
        />
      </motion.div>
    </div>
  );
}

function Piece({ p, i, colorIdx, pos, swing, spread, faced, showFront, tiltX, tiltY, layout, night, onPick }) {
  const still = useReducedMotion();
  const d = useTransform(pos, (v) => i - v);

  const x = useTransform([d, spread], ([v, s]) => {
    const abs = Math.abs(v);
    const inner = Math.min(abs, 1) * (1 + 0.24 * s);
    const outer = Math.max(abs - 1, 0) * (1 + 0.12 * s);
    return Math.sign(v) * (inner + outer) * layout.stepX;
  });

  const y = useTransform(x, (px) => {
    const u = Math.min(1, Math.abs(px) / layout.halfSpan);
    return -layout.sag * (u * u);
  });

  const turn = useMotionValue(0);
  useEffect(() => {
    const targetTurn = faced ? (showFront ? 1 : 0) : 0;
    const anim = animate(turn, targetTurn, {
      duration: still ? 0 : 0.46,
      ease: [0.22, 1, 0.36, 1],
    });
    return () => anim.stop();
  }, [faced, showFront, still]);

  const baseScale = useTransform(d, (v) => 1 - Math.min(Math.abs(v), 2.2) * 0.055);
  const focusBoost = useTransform(turn, [0, 1], [faced ? 1.04 : 1, 1.08]);
  const scale = useTransform([baseScale, focusBoost], ([a, b]) => a * b);
  const opacity = useTransform(d, (v) => clamp(1 - Math.max(0, Math.abs(v) - 1.65) * 0.55, 0.42, 1));
  const zIndex = useTransform(d, (v) => 12 - Math.round(Math.abs(v) * 3));
  const shadowScaleX = useTransform(turn, [0, 1], [0.58, 0.92]);
  const shadowOpacity = useTransform(d, (v) => clamp(1 - Math.abs(v) * 0.28, 0.25, 1));

  const originY = `${layout.hookRestY}px`;
  const zero = useMotionValue(0);

  return (
    <motion.button
      className={`piece ${faced ? 'is-faced' : ''}`}
      aria-label={`${p.name}, $${p.price}`}
      aria-pressed={faced}
      style={{
        width: layout.pieceW,
        height: layout.pieceH,
        marginLeft: -layout.pieceW / 2,
        top: layout.railCenterY + 6 - layout.hookRestY,
        x,
        y,
        scale,
        opacity,
        zIndex,
        rotate: swing,
        transformOrigin: `50% ${originY}`,
      }}
      onTap={() => onPick(i)}
    >
      <motion.div
        className="idle"
        whileHover={still ? undefined : { scale: 1.025 }}
        transition={{ duration: 0.2 }}
        style={{
          transformOrigin: `50% ${originY}`,
          animationDelay: `-${i * 1.4}s`,
          animationDuration: `${4.2 + i * 0.45}s`,
          rotateY: faced && !still ? tiltX : zero,
          rotateX: faced && !still ? tiltY : zero,
          transformPerspective: 1100,
        }}
      >
        <GarmentView p={p} colorIdx={colorIdx} turn={turn} uid={`p-${i}`} night={night} />
      </motion.div>

      <motion.div
        className="floor-shadow"
        aria-hidden="true"
        style={{ scaleX: shadowScaleX, opacity: shadowOpacity }}
      />
    </motion.button>
  );
}

function CurvedRail({ layout, night }) {
  const { railCenterY, sag, halfSpan } = layout;
  const railW = halfSpan * 2;
  const h = sag + 28;
  const topY = 10;
  const ctrlY = topY + 2 * sag;
  const pathD = `M 0 ${topY} Q 500 ${ctrlY} 1000 ${topY}`;

  return (
    <div
      className="rail"
      aria-hidden="true"
      style={{
        top: railCenterY + 6 - (topY + sag),
        width: railW,
        marginLeft: -halfSpan,
        height: h,
      }}
    >
      <svg viewBox={`0 0 1000 ${h}`} preserveAspectRatio="none">
        <path
          d={`M 0 ${topY + 5} Q 500 ${ctrlY + 5} 1000 ${topY + 5}`}
          fill="none"
          stroke={night ? 'rgba(0, 0, 0, 0.45)' : 'rgba(55, 38, 28, 0.14)'}
          strokeWidth="12"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={pathD}
          fill="none"
          stroke={night ? '#6e5e4a' : '#7b787a'}
          strokeWidth="9.5"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={pathD}
          fill="none"
          stroke={night ? '#bfa888' : '#c5c2c4'}
          strokeWidth="6.5"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={`M 0 ${topY - 0.8} Q 500 ${ctrlY - 0.8} 1000 ${topY - 0.8}`}
          fill="none"
          stroke={night ? '#f6ead6' : '#f8f6f7'}
          strokeWidth="2.4"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}

/* Instagram Stories-style Viewer across New Collection -> Our Story -> Fit Guide */
function StoryViewer({ initialChannelIdx = 0, onMarkViewed, onClose, onJumpToPiece }) {
  const [channelIdx, setChannelIdx] = useState(initialChannelIdx);
  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const progress = useMotionValue(0);
  const elapsedRef = useRef(0);
  const touchStart = useRef(null);
  const dragY = useMotionValue(0);
  const DURATION = 5500;

  const channel = STORY_CHANNELS[channelIdx];
  const slides = channel.slides;
  const story = slides[slideIdx];

  useEffect(() => {
    onMarkViewed(channel.id);
  }, [channel.id, onMarkViewed]);

  useEffect(() => {
    elapsedRef.current = 0;
    progress.set(0);
  }, [channelIdx, slideIdx, progress]);

  const goNext = () => {
    if (slideIdx < slides.length - 1) {
      setSlideIdx((s) => s + 1);
    } else if (channelIdx < STORY_CHANNELS.length - 1) {
      setChannelIdx((c) => c + 1);
      setSlideIdx(0);
    } else {
      onClose();
    }
  };

  const goPrev = () => {
    if (slideIdx > 0) {
      setSlideIdx((s) => s - 1);
    } else if (channelIdx > 0) {
      const prevCh = STORY_CHANNELS[channelIdx - 1];
      setChannelIdx((c) => c - 1);
      setSlideIdx(prevCh.slides.length - 1);
    } else {
      elapsedRef.current = 0;
      progress.set(0);
    }
  };

  useEffect(() => {
    if (paused) return;
    let raf;
    let last = performance.now();
    const tick = (now) => {
      elapsedRef.current += now - last;
      last = now;
      if (elapsedRef.current >= DURATION) {
        goNext();
        return;
      }
      progress.set(elapsedRef.current / DURATION);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [channelIdx, slideIdx, paused]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === ' ') {
        e.preventDefault();
        setPaused((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [channelIdx, slideIdx]);

  const onTouchPointerDown = (e) => {
    touchStart.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      t: performance.now(),
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setPaused(true);
  };

  const onTouchPointerMove = (e) => {
    if (!touchStart.current || touchStart.current.id !== e.pointerId) return;
    const dx = e.clientX - touchStart.current.x;
    const dy = e.clientY - touchStart.current.y;
    if (dy > 10 && Math.abs(dy) > Math.abs(dx) * 1.2) {
      dragY.set(Math.min(dy * 0.65, 160));
    }
  };

  const onTouchPointerUp = (e) => {
    setPaused(false);
    const start = touchStart.current;
    if (!start || start.id !== e.pointerId) return;
    touchStart.current = null;

    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    const dt = performance.now() - start.t;

    if (dy > 85 && Math.abs(dy) > Math.abs(dx) * 1.2) {
      onClose();
      return;
    }
    animate(dragY, 0, { duration: 0.2 });

    // Horizontal swipe like Instagram Stories
    if (Math.abs(dx) >= 24 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) goNext();
      else goPrev();
      return;
    }

    // Tap left (~30%) to go back, tap right (~70%) to advance (no dead-zone gap)
    if (Math.hypot(dx, dy) < 24 && dt < 650) {
      const rect = e.currentTarget.getBoundingClientRect();
      const xRatio = (e.clientX - rect.left) / rect.width;
      if (xRatio < 0.3) goPrev();
      else goNext();
    }
  };

  const onTouchPointerCancel = (e) => {
    if (!touchStart.current || touchStart.current.id !== e.pointerId) return;
    touchStart.current = null;
    setPaused(false);
    animate(dragY, 0, { duration: 0.2 });
  };

  return (
    <motion.div
      className="story-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`SENO ${channel.label} story`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      onPointerDownCapture={(e) => e.stopPropagation()}
    >
      <motion.div
        className="story-frame"
        style={{ background: story.bg, y: dragY }}
        initial={{ scale: 0.94, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.94, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 280, damping: 28 }}
      >
        {/* Top segmented Instagram-style progress bars for the active story circle */}
        <div
          className="story-bars"
          style={{ gridTemplateColumns: `repeat(${slides.length}, 1fr)` }}
          aria-hidden="true"
        >
          {slides.map((s, i) => (
            <div key={s.id} className="story-bar-track">
              {i === slideIdx ? (
                <motion.div className="story-bar-fill" style={{ scaleX: progress }} />
              ) : (
                <div
                  className="story-bar-fill"
                  style={{ transform: `scaleX(${i < slideIdx ? 1 : 0})` }}
                />
              )}
            </div>
          ))}
        </div>

        {/* Story header with channel avatar & quick circle switcher */}
        <div className="story-head">
          <div className="story-author">
            <div className="story-avatar-ring">
              <img src={channel.thumb} alt="" style={{ background: channel.thumbBg }} />
            </div>
            <div>
              <strong>{channel.label}</strong>
              <span>{story.tag}</span>
            </div>
          </div>

          <div className="story-head-actions">
            <button
              className="story-icon-btn"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'Play story' : 'Pause story'}
            >
              {paused ? '▶' : '❚❚'}
            </button>
            <button className="story-icon-btn" onClick={onClose} aria-label="Close stories">
              ✕
            </button>
          </div>
        </div>

        {/* Quick story channel pills (New Collection | Our Story | Fit Guide) */}
        <div className="story-channels-bar">
          {STORY_CHANNELS.map((ch, idx) => (
            <button
              key={ch.id}
              className={`story-ch-pill ${idx === channelIdx ? 'active' : ''}`}
              onClick={() => {
                setChannelIdx(idx);
                setSlideIdx(0);
              }}
            >
              {ch.label}
            </button>
          ))}
        </div>

        {/* Tap zones (hold to pause, tap left/right or swipe to navigate) */}
        <div
          className="story-touch-layer"
          onPointerDown={onTouchPointerDown}
          onPointerMove={onTouchPointerMove}
          onPointerUp={onTouchPointerUp}
          onPointerCancel={onTouchPointerCancel}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={story.id}
              className="story-body"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              {story.photo && (
                <div className="story-photo-bg">
                  <img src={story.photo} alt="" aria-hidden="true" draggable="false" />
                  <div className="story-photo-scrim" />
                </div>
              )}

              {story.garment && (
                <div className={`story-garment-stage ${story.fitRows ? 'is-compact' : ''}`}>
                  {story.garmentSide && (
                    <img className="story-garment-side" src={story.garmentSide} alt="" aria-hidden="true" draggable="false" />
                  )}
                  <img className="story-garment-front" src={story.garment} alt={story.title} draggable="false" />
                </div>
              )}

              {story.trio && (
                <div className="story-trio">
                  {story.trio.map((src, k) => (
                    <img key={k} src={src} alt="" draggable="false" />
                  ))}
                </div>
              )}

              <div className="story-copy">
                <h2>{story.title}</h2>
                <p>{story.caption}</p>

                {story.fitRows && (
                  <div className="story-fit-card">
                    <table>
                      <thead>
                        <tr>
                          <th>Size</th>
                          <th>Chest</th>
                          <th>Shoulder</th>
                          <th>Length</th>
                        </tr>
                      </thead>
                      <tbody>
                        {story.fitRows.map(([sz, ch, sh, ln]) => (
                          <tr key={sz}>
                            <td>{sz}</td>
                            <td>{ch}</td>
                            <td>{sh}</td>
                            <td>{ln}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="story-foot">
          <button
            className="story-cta"
            onClick={(e) => {
              e.stopPropagation();
              if (story.pieceIdx !== null) {
                onJumpToPiece(story.pieceIdx);
              }
              onClose();
            }}
          >
            <span>{story.cta}</span>
            <span aria-hidden="true">↗</span>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function SearchOverlay({ onClose, onSelectPiece, night }) {
  const [query, setQuery] = useState('');
  const inputRef = useRef();
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const q = query.trim().toLowerCase();
  const matches = P.map((item, idx) => ({ item, idx })).filter(({ item }) => {
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.subtitle.toLowerCase().includes(q) ||
      item.fabric.toLowerCase().includes(q) ||
      item.colors.some((c) => c.toLowerCase().includes(q))
    );
  });

  return (
    <motion.div
      className="sheet-backdrop"
      data-theme={night ? 'night' : 'day'}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      onPointerDownCapture={(e) => e.stopPropagation()}
    >
      <motion.div
        className="search-card"
        role="dialog"
        aria-modal="true"
        aria-label="Search collection"
        initial={{ y: -16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -12, opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="search-input-row">
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pieces, fabrics, or colourways (e.g. Merino, Oxblood)..."
            aria-label="Search garments"
          />
          <button className="close" onClick={onClose}>
            Close
          </button>
        </div>
        <ul className="search-results">
          {matches.length ? (
            matches.map(({ item, idx }) => (
              <li key={item.id}>
                <button
                  className="search-hit"
                  onClick={() => {
                    onSelectPiece(idx);
                    onClose();
                  }}
                >
                  <img
                    src={item.photo[0]}
                    alt=""
                    style={item.frontScale > 1 ? { transform: `scale(${item.frontScale})` } : undefined}
                  />
                  <div>
                    <strong>{item.name}</strong>
                    <span>
                      {item.fabric} · {item.colors.join(', ')}
                    </span>
                  </div>
                  <span className="search-price">${item.price}</span>
                </button>
              </li>
            ))
          ) : (
            <li className="search-empty">No pieces match “{query}”.</li>
          )}
        </ul>
      </motion.div>
    </motion.div>
  );
}

function Detail({ p, colorIdx, onColorChange, onClose, onAdd, onOpenBag, night }) {
  const ref = useRef();
  const [size, setSize] = useState('M');
  const [added, setAdded] = useState(false);
  const [showingFront, setShowingFront] = useState(true);
  const still = useReducedMotion();
  const turn = useMotionValue(1);

  const toggleFace = () => {
    const next = !showingFront;
    setShowingFront(next);
    animate(turn, next ? 1 : 0, {
      duration: still ? 0 : 0.44,
      ease: [0.22, 1, 0.36, 1],
    });
  };

  useEffect(() => {
    ref.current?.showModal();
  }, []);

  return (
    <dialog ref={ref} onClose={onClose} aria-label={p.name} data-theme={night ? 'night' : 'day'}>
      <div className="modal-shell">
        <button className="close" onClick={onClose} aria-label="Close detail">
          Close
        </button>

        <div className="modal-stage">
          <div className="modal-rail" aria-hidden="true" />
          <div className="big">
            <GarmentView p={p} colorIdx={colorIdx} turn={turn} uid="modal" night={night} inModal />
          </div>
          <button className="turn-pill" onClick={toggleFace}>
            {showingFront ? 'View side drape' : 'View front'}
          </button>
        </div>

        <div className="body">
          <p className="eyebrow">Piece {p.index} · {p.fabric}</p>
          <h2>{p.name}</h2>
          <p className="price">${p.price}</p>
          <p className="fit-note">{p.fit}</p>

          <p className="color-label">Colourway — {p.colors[colorIdx]}</p>
          <div className="row">
            {p.colors.map((n, k) => (
              <button
                key={n}
                className="dot"
                style={{ background: C[n] }}
                aria-label={n}
                aria-pressed={k === colorIdx}
                onClick={() => {
                  onColorChange(k);
                  setAdded(false);
                }}
              />
            ))}
          </div>

          <div className="row sizes">
            {['S', 'M', 'L', 'XL'].map((s) => (
              <button
                key={s}
                className="size"
                aria-pressed={s === size}
                onClick={() => {
                  setSize(s);
                  setAdded(false);
                }}
              >
                {s}
              </button>
            ))}
          </div>

          <div className="modal-cta">
            <button
              className="add"
              onClick={() => {
                onAdd({
                  id: p.id,
                  name: p.name,
                  color: p.colors[colorIdx],
                  filter: p.filters[colorIdx],
                  thumb: p.photo[0],
                  thumbScale: p.frontScale > 1 ? p.frontScale : undefined,
                  size,
                  price: p.price,
                });
                setAdded(true);
              }}
            >
              {added ? 'Added to Atelier Bag' : `Add to bag — $${p.price}`}
            </button>
            {added && (
              <button
                className="view-bag-link"
                onClick={() => {
                  onClose();
                  onOpenBag();
                }}
              >
                Open bag
              </button>
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
}

export default function App() {
  const still = useReducedMotion();
  const viewport = useViewport();
  const layout = getLayout(viewport);

  const pos = useMotionValue(still ? INITIAL_INDEX : INITIAL_INDEX - 0.45);
  const target = useRef(INITIAL_INDEX);
  const stage = useRef();

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const tiltX = useSpring(useTransform(pointerX, [-1, 1], [-5, 5]), { stiffness: 120, damping: 18 });
  const tiltY = useSpring(useTransform(pointerY, [-1, 1], [3, -3]), { stiffness: 120, damping: 18 });

  const swing = useSpring(
    useTransform(useVelocity(pos), (v) => (still ? 0 : clamp(v * 6, -12, 12))),
    { stiffness: 95, damping: 8 }
  );

  const [cur, setCur] = useState(INITIAL_INDEX);
  const [open, setOpen] = useState(null);
  const [face, setFace] = useState(INITIAL_INDEX);
  const [showFront, setShowFront] = useState(true);
  const [colors, setColors] = useState(() => P.map(() => 0));
  const [bag, setBag] = useState([]);
  const [showBag, setShowBag] = useState(false);
  const [storyChannel, setStoryChannel] = useState(null);
  const [viewedStories, setViewedStories] = useState({});
  const [showSearch, setShowSearch] = useState(false);
  const [showAccount, setShowAccount] = useState(false);
  const [night, setNight] = useState(false);
  const [checkedOut, setCheckedOut] = useState(false);

  const spread = useMotionValue(1);
  useEffect(() => {
    const anim = animate(spread, face === null ? 0 : 1, {
      duration: still ? 0 : 0.36,
      ease: [0.22, 1, 0.36, 1],
    });
    return () => anim.stop();
  }, [face, still]);

  const to = (t, fast = false) => {
    const clamped = clampIndex(t);
    target.current = clamped;
    animate(
      pos,
      clamped,
      still
        ? { duration: 0 }
        : {
            type: 'spring',
            stiffness: fast ? 185 : 78,
            damping: fast ? 24 : 17,
          }
    );
  };

  useMotionValueEvent(pos, 'change', (v) => setCur(clampIndex(Math.round(v))));

  useEffect(() => {
    to(INITIAL_INDEX);
    let wait;
    let from = null;

    const wheel = (e) => {
      if (document.querySelector('dialog[open]') || document.querySelector('.story-backdrop') || document.querySelector('.sheet-backdrop')) return;
      // Let vertical wheel scroll the page naturally to #shop-the-look
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      setFace(null);
      const d = e.deltaX * (e.deltaMode ? 40 : 1);
      if (from === null) from = Math.round(target.current);
      const next = clampIndex(target.current + d / 260);
      target.current = next;
      animate(pos, next, { type: 'spring', stiffness: 120, damping: 20 });
      clearTimeout(wait);
      wait = setTimeout(() => {
        const m = target.current - from;
        const snapped = clampIndex(
          Math.abs(m) > 0.08 ? Math.round(target.current + Math.sign(m) * 0.35) : from
        );
        to(snapped);
        setFace(snapped);
        setShowFront(true);
        from = null;
      }, 150);
    };

    const key = (e) => {
      if (document.querySelector('dialog[open]') || document.querySelector('.story-backdrop') || document.querySelector('.sheet-backdrop')) return;
      const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (k) {
        const next = clampIndex(Math.round(target.current) + k);
        to(next, true);
        setFace(next);
        setShowFront(true);
      }
    };

    const el = stage.current;
    el.addEventListener('wheel', wheel, { passive: false });
    window.addEventListener('keydown', key);
    return () => {
      el.removeEventListener('wheel', wheel);
      window.removeEventListener('keydown', key);
    };
  }, []);

  const panned = useRef(false);
  const pick = (i) => {
    if (panned.current) return;
    const currentCenter = Math.round(target.current);
    if (i !== currentCenter) {
      to(i, true);
      setFace(i);
      setShowFront(true);
      return;
    }
    if (face === i) {
      setOpen(i);
    } else {
      setFace(i);
      setShowFront(true);
    }
  };

  const jumpTo = (i) => {
    const next = clampIndex(i);
    to(next, true);
    setFace(next);
    setShowFront(true);
  };

  const setColorFor = (idx, colorIdx) => {
    setColors((prev) => prev.map((c, j) => (j === idx ? colorIdx : c)));
  };

  const p = P[cur];
  const curColorIdx = colors[cur];
  const total = bag.reduce((sum, item) => sum + item.price, 0);

  return (
    <>
      <motion.section
        ref={stage}
        className="stage"
        data-theme={night ? 'night' : 'day'}
        aria-label="SENO hanging collection. Drag, scroll, or use arrow keys to browse."
        onPointerMove={(e) => {
          if (e.pointerType !== 'mouse') return;
          const rect = stage.current?.getBoundingClientRect();
          if (!rect) return;
          pointerX.set(((e.clientX - rect.left) / rect.width) * 2 - 1);
          pointerY.set(((e.clientY - rect.top) / rect.height) * 2 - 1);
        }}
        onPointerLeave={() => {
          pointerX.set(0);
          pointerY.set(0);
        }}
        onPointerDown={() => {
          panned.current = false;
          setShowAccount(false);
        }}
        onPanStart={() => {
          panned.current = true;
          setFace(null);
          pos.stop();
        }}
        onPan={(_, info) => {
          if (Math.abs(info.delta.x) < Math.abs(info.delta.y)) return;
          const raw = pos.get() - info.delta.x / Math.max(160, layout.stepX * 1.15);
          pos.set(rubber(raw));
        }}
        onPanEnd={(_, info) => {
          const snapped = clampIndex(Math.round(pos.get() - clamp(info.velocity.x / 1100, -1, 1)));
          to(snapped);
          setFace(snapped);
          setShowFront(true);
        }}
      >
        <div className="studio-beams" aria-hidden="true" />
        <div className="studio-glow" aria-hidden="true" />
        <div className="studio-grain" aria-hidden="true" />

        <header className="top" onPointerDownCapture={(e) => e.stopPropagation()}>
          <a
            href="#rail"
            className="brand"
            onClick={(e) => {
              e.preventDefault();
              jumpTo(INITIAL_INDEX);
            }}
          >
            SENO
          </a>

          <nav className="story-tray" aria-label="Stories">
            {STORY_CHANNELS.map((ch, idx) => {
              const seen = Boolean(viewedStories[ch.id]);
              return (
                <button
                  key={ch.id}
                  className="story-circle-btn"
                  onClick={() => setStoryChannel(idx)}
                  aria-label={`Open ${ch.label} story`}
                >
                  <span className={`story-ring ${seen ? 'is-seen' : ''}`}>
                    <span className="story-ring-inner" style={{ background: ch.thumbBg }}>
                      <img src={ch.thumb} alt="" />
                    </span>
                  </span>
                  <span className="story-circle-label">{ch.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="top-icons">
            <button
              className="icon-btn"
              aria-label="Search collection"
              onClick={() => setShowSearch(true)}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="7" />
                <line x1="20" y1="20" x2="16.2" y2="16.2" />
              </svg>
            </button>

            <div className="account-wrap">
              <button
                className="icon-btn"
                aria-label="Account and studio lighting"
                aria-expanded={showAccount}
                onClick={() => setShowAccount((v) => !v)}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21a8 8 0 0 0-16 0" />
                  <circle cx="12" cy="8" r="4" />
                </svg>
              </button>

              <AnimatePresence>
                {showAccount && (
                  <motion.div
                    className="account-menu"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.16 }}
                  >
                    <p className="eyebrow">Atelier Guest</p>
                    <button
                      className="account-item"
                      onClick={() => setNight((v) => !v)}
                    >
                      <span>Studio Lighting</span>
                      <span className="account-pill">{night ? 'Nocturne' : 'Daylight'}</span>
                    </button>
                    <button
                      className="account-item"
                      onClick={() => {
                        setShowAccount(false);
                        setStoryChannel(0);
                      }}
                    >
                      <span>Watch Stories</span>
                      <span>↗</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              className="icon-btn bag-icon-btn"
              aria-label={`Shopping bag (${bag.length} items)`}
              onClick={() => {
                setCheckedOut(false);
                setShowBag(!showBag);
              }}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 8h12l1 12H5L6 8z" />
                <path d="M9 8V6a3 3 0 0 1 6 0v2" />
              </svg>
              {bag.length > 0 && <span className="bag-badge">{bag.length}</span>}
            </button>
          </div>
        </header>

        <CurvedRail layout={layout} night={night} />

        <div className="rail-items" id="rail">
          {P.map((item, i) => (
            <Piece
              key={item.id}
              p={item}
              i={i}
              colorIdx={colors[i]}
              pos={pos}
              swing={swing}
              spread={spread}
              faced={face === i}
              showFront={showFront}
              tiltX={tiltX}
              tiltY={tiltY}
              layout={layout}
              night={night}
              onPick={pick}
            />
          ))}
        </div>

        <footer className="foot" onPointerDownCapture={(e) => e.stopPropagation()}>
          <div className="pager" role="tablist" aria-label="Select garment">
            <button
              className="nav-step"
              aria-label="Previous piece"
              disabled={cur === 0}
              onClick={() => jumpTo(cur - 1)}
            >
              ←
            </button>
            {P.map((item, i) => (
              <button
                key={item.id}
                role="tab"
                aria-selected={cur === i}
                aria-label={`${item.index} ${item.name}`}
                className={`pip-index ${cur === i ? 'active' : ''}`}
                onClick={() => jumpTo(i)}
              >
                {item.index}
              </button>
            ))}
            <button
              className="nav-step"
              aria-label="Next piece"
              disabled={cur === N - 1}
              onClick={() => jumpTo(cur + 1)}
            >
              →
            </button>
          </div>

          <AnimatePresence mode="wait">
            {face === cur ? (
              <motion.div
                key={`info-${cur}`}
                className="caption"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.24 }}
              >
                <p className="subtitle">
                  {p.index} / {String(N).padStart(2, '0')} · {p.fabric}
                </p>
                <h1 aria-live="polite">{p.name}</h1>
                <div className="stage-controls">
                  <div className="stage-swatches" role="group" aria-label="Preview colorway">
                    {p.colors.map((name, idx) => (
                      <button
                        key={name}
                        className="stage-dot"
                        style={{ background: C[name] }}
                        aria-label={name}
                        aria-pressed={curColorIdx === idx}
                        onClick={() => setColorFor(cur, idx)}
                      />
                    ))}
                    <span className="swatch-name">{p.colors[curColorIdx]}</span>
                  </div>

                  <div className="caption-actions">
                    <button
                      className="ghost-pill"
                      onClick={() => setShowFront((f) => !f)}
                    >
                      {showFront ? 'Side drape' : 'Front view'}
                    </button>
                    <button className="pill" onClick={() => setOpen(cur)}>
                      Inspect · ${p.price}
                    </button>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={`idle-${cur}`}
                className="caption subtle"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <h1 aria-live="polite">{p.name}</h1>
                <p className="hint">Swipe rail to browse · Tap piece to face front</p>
              </motion.div>
            )}
          </AnimatePresence>

          <a
            href="#shop-the-look"
            className="lookbook-cue"
            aria-label="Scroll to Shop the Look"
          >
            <span>Shop the Look</span>
            <span aria-hidden="true">↓</span>
          </a>

          <button
            className="light-corner"
            onClick={() => setNight((v) => !v)}
            aria-label={`Switch to ${night ? 'daylight' : 'evening'} lighting`}
            title={night ? 'Switch to Daylight' : 'Switch to Nocturne'}
          >
            <span className={`mode-dot ${night ? 'is-night' : ''}`} aria-hidden="true" />
          </button>
        </footer>
      </motion.section>

      <ShopTheLook
        night={night}
        onAddToBag={(items) =>
          setBag((prev) => [...prev, ...(Array.isArray(items) ? items : [items])])
        }
        onOpenBag={() => {
          setCheckedOut(false);
          setShowBag(true);
        }}
      />

      <AnimatePresence>
        {showBag && (
          <motion.aside
            id="bag"
            data-theme={night ? 'night' : 'day'}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 280, damping: 30 }}
            onPointerDownCapture={(e) => e.stopPropagation()}
          >
            <div className="bag-head">
              <div>
                <p className="eyebrow">SENO Atelier</p>
                <h2>Your Bag</h2>
              </div>
              <button className="close" onClick={() => setShowBag(false)}>
                Close
              </button>
            </div>
            {bag.length ? (
              <>
                <ul className="bag-list">
                  {bag.map((item, idx) => (
                    <li key={idx}>
                      <div className="bag-thumb">
                        <img
                          src={item.thumb}
                          alt={item.name}
                          className={item.thumbCrop === 'trouser' ? 'is-trouser' : undefined}
                          style={
                            item.filter || item.thumbScale
                              ? {
                                  ...(item.filter ? { filter: item.filter } : {}),
                                  ...(item.thumbScale ? { transform: `scale(${item.thumbScale})` } : {}),
                                }
                              : undefined
                          }
                        />
                      </div>
                      <div className="bag-meta">
                        <strong>{item.name}</strong>
                        <span>
                          {item.color} · Size {item.size}
                        </span>
                        <button
                          className="remove-btn"
                          onClick={() => setBag((prev) => prev.filter((_, j) => j !== idx))}
                        >
                          Remove
                        </button>
                      </div>
                      <div className="bag-right">
                        <span>${item.price}</span>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="bag-summary">
                  <div className="bag-foot">
                    <span>Subtotal</span>
                    <strong>${total}</strong>
                  </div>
                  <p className="bag-note">Complimentary linen garment bag & express courier.</p>
                  <button
                    className="add"
                    onClick={() => setCheckedOut(true)}
                  >
                    {checkedOut ? 'Order Reserved — Studio Confirmation Sent' : 'Reserve Selection'}
                  </button>
                </div>
              </>
            ) : (
              <div className="bag-empty-wrap">
                <p className="bag-empty">Your atelier bag is currently empty.</p>
                <p className="bag-note">Tap any piece on the rail or a look below to inspect fabric, colourway, and fit.</p>
              </div>
            )}
          </motion.aside>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {storyChannel !== null && (
          <StoryViewer
            initialChannelIdx={storyChannel}
            onMarkViewed={(id) =>
              setViewedStories((prev) => (prev[id] ? prev : { ...prev, [id]: true }))
            }
            onClose={() => setStoryChannel(null)}
            onJumpToPiece={(pieceIdx) => jumpTo(pieceIdx)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showSearch && (
          <SearchOverlay
            onClose={() => setShowSearch(false)}
            onSelectPiece={(pieceIdx) => jumpTo(pieceIdx)}
            night={night}
          />
        )}
      </AnimatePresence>

      {open !== null && (
        <Detail
          p={P[open]}
          colorIdx={colors[open]}
          onColorChange={(c) => setColorFor(open, c)}
          onClose={() => setOpen(null)}
          onAdd={(item) => setBag((prev) => [...prev, item])}
          onOpenBag={() => setShowBag(true)}
          night={night}
        />
      )}
    </>
  );
}
