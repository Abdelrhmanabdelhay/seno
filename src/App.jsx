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

const N = P.length;
const INITIAL_INDEX = 1; // Heavyweight Boxy Tee centered between Oxblood Henley & Midnight Slim Knit
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const clampIndex = (v) => clamp(v, 0, N - 1);
const rubber = (v) => {
  if (v < 0) return v * 0.28;
  if (v > N - 1) return N - 1 + (v - (N - 1)) * 0.28;
  return v;
};

function useViewport() {
  const [size, setSize] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1200,
    h: typeof window !== 'undefined' ? window.innerHeight : 800,
  }));
  useEffect(() => {
    const onResize = () => setSize({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return size;
}

function getLayout({ w, h }) {
  const railCenterY = clamp(h * 0.145, 78, 124);
  const sag = clamp(w * 0.068, 24, 54);
  const maxPieceH = Math.max(260, h - railCenterY - 178);
  // All PNGs are 864x1152 (3:4 => 540:720)
  const pieceW = Math.min(clamp(w * 0.56, 224, 390), maxPieceH * (540 / 720));
  const pieceH = pieceW * (720 / 540);
  const stepX = pieceW * (w < 680 ? 0.62 : 0.78);
  const halfSpan = Math.max(w * 0.56, stepX * 2.35);
  // Hook inner arch sits at y = 12 inside the 540x720 coordinate box
  const hookRestY = pieceH * (12 / 720);
  return { w, h, railCenterY, sag, pieceW, pieceH, stepX, halfSpan, hookRestY };
}

function HangerHook({ hookX = 50, uid, turn, night }) {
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

      {/* Contact shadow on top of the rod */}
      <ellipse cx={x} cy="12.5" rx="7" ry="2.4" fill="rgba(22, 16, 12, 0.28)" />

      {/* Subtle sculpted hanger shoulder bar visible inside front neckline */}
      <motion.path
        d={`M ${x - 84} 138 Q ${x} 102 ${x + 84} 138`}
        fill="none"
        stroke={night ? '#3d332c' : '#4a3d35'}
        strokeWidth="9"
        strokeLinecap="round"
        style={{ opacity: shoulderOpacity }}
      />

      {/* Slender brushed-steel / champagne-brass hanger hook entering collar */}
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

  const sideScale = p.sideScale ?? 1;
  const sideShiftX = p.sideShiftX ?? 0;
  const sideImgStyle = {
    ...(filter ? { filter } : {}),
    transform: `translateX(${sideShiftX}%) scale(${sideScale})`,
    transformOrigin: '50% 50%',
  };

  return (
    <div className={`turn ${inModal ? 'turn-modal' : ''}`}>
      <HangerHook hookX={p.hookX} uid={uid} turn={turn} night={night} />
      {hasFront && (
        <motion.div
          className="garment-layer"
          style={{ rotateY: frontRotateY, opacity: frontOpacity, transformPerspective: 1050 }}
        >
          <img
            src={p.photo[0]}
            alt={`${p.name} front view`}
            draggable="false"
            style={filter ? { filter } : undefined}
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

  // Exact quadratic Bezier vertical offset matching the curved rail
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
        {/* Ceiling suspension cables */}
        <line x1="80" y1={-160} x2="80" y2={topY + sag * 0.28} stroke={night ? 'rgba(232,215,189,0.22)' : 'rgba(55,44,38,0.18)'} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        <line x1="920" y1={-160} x2="920" y2={topY + sag * 0.28} stroke={night ? 'rgba(232,215,189,0.22)' : 'rgba(55,44,38,0.18)'} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />

        {/* Wall cast shadow */}
        <path
          d={`M 0 ${topY + 5} Q 500 ${ctrlY + 5} 1000 ${topY + 5}`}
          fill="none"
          stroke={night ? 'rgba(0, 0, 0, 0.45)' : 'rgba(55, 38, 28, 0.14)'}
          strokeWidth="12"
          vectorEffect="non-scaling-stroke"
        />
        {/* Outer metallic bar */}
        <path
          d={pathD}
          fill="none"
          stroke={night ? '#6e5e4a' : '#7b787a'}
          strokeWidth="9.5"
          vectorEffect="non-scaling-stroke"
        />
        {/* Inner metallic body */}
        <path
          d={pathD}
          fill="none"
          stroke={night ? '#bfa888' : '#c5c2c4'}
          strokeWidth="6.5"
          vectorEffect="non-scaling-stroke"
        />
        {/* Specular highlight */}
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
      if (document.querySelector('dialog[open]')) return;
      e.preventDefault();
      setFace(null);
      const d =
        (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) *
        (e.deltaMode ? 40 : 1);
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
      if (document.querySelector('dialog[open]')) return;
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
        }}
        onPanStart={() => {
          panned.current = true;
          setFace(null);
          pos.stop();
        }}
        onPan={(_, info) => {
          const delta = Math.abs(info.delta.x) > Math.abs(info.delta.y) ? info.delta.x : info.delta.y;
          const raw = pos.get() - delta / Math.max(160, layout.stepX * 1.15);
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

        <header className="top">
          <div className="brand-lockup">
            <span className="brand">SENO</span>
            <span className="season-tag">Atelier Edit · 01–03</span>
          </div>
          <div className="top-actions" onPointerDownCapture={(e) => e.stopPropagation()}>
            <button
              className="mode-btn"
              onClick={() => setNight((v) => !v)}
              aria-label={`Switch to ${night ? 'daylight' : 'evening'} lighting`}
            >
              <span className={`mode-dot ${night ? 'is-night' : ''}`} aria-hidden="true" />
              {night ? 'Nocturne' : 'Daylight'}
            </button>
            <button
              className="bag-btn"
              onClick={() => {
                setCheckedOut(false);
                setShowBag(!showBag);
              }}
            >
              Bag ({bag.length})
            </button>
          </div>
        </header>

        <CurvedRail layout={layout} night={night} />

        <div className="rail-items">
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
                  {p.index} / 03 · {p.fabric}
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
        </footer>

        <AnimatePresence>
          {showBag && (
            <motion.aside
              id="bag"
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
                            style={item.filter ? { filter: item.filter } : undefined}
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
                  <p className="bag-note">Tap any piece on the rail to inspect fabric, colourway, and fit.</p>
                </div>
              )}
            </motion.aside>
          )}
        </AnimatePresence>
      </motion.section>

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
