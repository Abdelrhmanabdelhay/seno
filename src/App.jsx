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
const INITIAL_INDEX = 2; // Charcoal Leather Jacket centered, matching the studio lookbook layout
const mod = (x) => ((x % N) + N) % N;
const wrap = (d) => mod(d + N / 2) - N / 2;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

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
  const railCenterY = clamp(h * 0.145, 78, 128);
  const sag = clamp(w * 0.072, 26, 58);
  const maxPieceH = Math.max(250, h - railCenterY - 132);
  const pieceW = Math.min(clamp(w * 0.6, 236, 420), maxPieceH * (540 / 680));
  const pieceH = pieceW * (680 / 540);
  const stepX = pieceW * (w < 640 ? 0.56 : 0.64);
  const halfSpan = w * 0.54;
  // Hook inner arch sits at y = 12 inside the 540x680 coordinate box
  const hookRestY = pieceH * (12 / 680);
  return { w, h, railCenterY, sag, pieceW, pieceH, stepX, halfSpan, hookRestY };
}

function HangerHook({ hookX = 50, uid }) {
  const x = (hookX / 100) * 540;
  const gradId = `hk-${uid}`;
  return (
    <svg className="hook" viewBox="0 0 540 680" aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#8a8688" />
          <stop offset="40%" stopColor="#e8e5e6" />
          <stop offset="75%" stopColor="#a9a5a7" />
          <stop offset="100%" stopColor="#6f6b6d" />
        </linearGradient>
      </defs>
      {/* Subtle contact shadow on top of the rod */}
      <ellipse cx={x} cy="12.5" rx="6.5" ry="2.2" fill="rgba(40,28,22,0.22)" />
      {/* Slender brushed-steel hanger hook wrapping over the curved rail and entering the collar */}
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
        stroke="rgba(255,255,255,0.65)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function GarmentView({ p, colorIdx = 0, turn, uid, inModal = false }) {
  const hasFront = Boolean(p.photo?.[0]);
  const filter = p.filters?.[colorIdx] || undefined;

  const sideRotateY = useTransform(turn, (t) => (hasFront ? clamp(t * 2) * 88 : (1 - t) * 0 - t * 8));
  const frontRotateY = useTransform(turn, (t) => (1 - clamp(t * 2 - 1)) * -88);
  const sideOpacity = useTransform(turn, (t) => (hasFront ? (t < 0.5 ? 1 : 0) : 1));
  const frontOpacity = useTransform(turn, (t) => (hasFront ? (t < 0.5 ? 0 : 1) : 0));

  return (
    <div className={`turn ${inModal ? 'turn-modal' : ''}`}>
      <HangerHook hookX={p.hookX} uid={uid} />
      {hasFront && (
        <motion.div
          className="garment-layer"
          style={{ rotateY: frontRotateY, opacity: frontOpacity, transformPerspective: 1000 }}
        >
          <img
            src={p.photo[0]}
            alt={p.name}
            draggable="false"
            style={filter ? { filter } : undefined}
          />
        </motion.div>
      )}
      <motion.div
        className="garment-layer"
        style={{ rotateY: sideRotateY, opacity: sideOpacity, transformPerspective: 1000 }}
      >
        <img
          src={p.side[0]}
          alt={p.name}
          draggable="false"
          style={filter ? { filter } : undefined}
        />
      </motion.div>
    </div>
  );
}

function Piece({ p, i, pos, swing, spread, faced, layout, onPick }) {
  const still = useReducedMotion();
  const d = useTransform(pos, (v) => wrap(i - v));

  const x = useTransform([d, spread], ([v, s]) => {
    const abs = Math.abs(v);
    const inner = Math.min(abs, 1) * (1 + 0.28 * s);
    const outer = Math.max(abs - 1, 0) * (1 + 0.14 * s);
    return Math.sign(v) * (inner + outer) * layout.stepX;
  });

  // Exact quadratic Bezier vertical offset matching the curved chrome rail
  const y = useTransform(x, (px) => {
    const u = Math.min(1, Math.abs(px) / layout.halfSpan);
    return -layout.sag * (u * u);
  });

  const turn = useMotionValue(0);
  useEffect(() => {
    const anim = animate(turn, faced ? 1 : 0, {
      duration: still ? 0 : 0.42,
      ease: [0.22, 1, 0.36, 1],
    });
    return () => anim.stop();
  }, [faced, still]);

  const baseScale = useTransform(d, (v) => 1 - Math.min(Math.abs(v), 2.5) * 0.045);
  const focusBoost = useTransform(turn, [0, 1], [1, 1.07]);
  const scale = useTransform([baseScale, focusBoost], ([a, b]) => a * b);
  const opacity = useTransform(d, (v) => clamp((N / 2 - Math.abs(v)) * 2.2));
  const zIndex = useTransform(d, (v) => 12 - Math.round(Math.abs(v) * 3));
  const originY = `${layout.hookRestY}px`;

  return (
    <motion.button
      className="piece"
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
          animationDuration: `${4 + i * 0.35}s`,
        }}
      >
        <GarmentView p={p} turn={turn} uid={`p-${i}`} />
      </motion.div>
    </motion.button>
  );
}

function CurvedRail({ layout }) {
  const { railCenterY, sag } = layout;
  const h = sag + 24;
  const topY = 8;
  const ctrlY = topY + 2 * sag;
  const pathD = `M 0 ${topY} Q 500 ${ctrlY} 1000 ${topY}`;

  return (
    <div
      className="rail"
      aria-hidden="true"
      style={{
        top: railCenterY + 6 - (topY + sag),
        height: h,
      }}
    >
      <svg viewBox={`0 0 1000 ${h}`} preserveAspectRatio="none">
        <path
          d={`M 0 ${topY + 4} Q 500 ${ctrlY + 4} 1000 ${topY + 4}`}
          fill="none"
          stroke="rgba(55, 38, 28, 0.14)"
          strokeWidth="12"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={pathD}
          fill="none"
          stroke="#7b787a"
          strokeWidth="9.5"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={pathD}
          fill="none"
          stroke="#c3c0c2"
          strokeWidth="6.5"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={`M 0 ${topY - 0.8} Q 500 ${ctrlY - 0.8} 1000 ${topY - 0.8}`}
          fill="none"
          stroke="#f7f5f6"
          strokeWidth="2.4"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}

function Detail({ p, onClose, onAdd }) {
  const ref = useRef();
  const [c, setC] = useState(0);
  const [size, setSize] = useState('M');
  const [added, setAdded] = useState(false);
  const still = useReducedMotion();
  const turn = useMotionValue(p.photo?.[0] ? 1 : 0);

  const toggleFace = () => {
    animate(turn, turn.get() > 0.5 ? 0 : 1, {
      duration: still ? 0 : 0.42,
      ease: [0.22, 1, 0.36, 1],
    });
  };

  useEffect(() => {
    ref.current?.showModal();
  }, []);

  return (
    <dialog ref={ref} onClose={onClose} aria-label={p.name}>
      <div className="modal-shell">
        <button className="close" onClick={onClose} aria-label="Close detail">
          Close
        </button>
        <div className="modal-stage">
          <div className="modal-rail" aria-hidden="true" />
          <div className="big">
            <GarmentView p={p} colorIdx={c} turn={turn} uid="modal" inModal />
          </div>
          {p.photo?.[0] && (
            <button className="turn-pill" onClick={toggleFace}>
              Switch angle
            </button>
          )}
        </div>
        <div className="body">
          <p className="eyebrow">{p.subtitle}</p>
          <h2>{p.name}</h2>
          <p className="price">${p.price}</p>
          <p className="color-label">Colour: {p.colors[c]}</p>
          <div className="row">
            {p.colors.map((n, k) => (
              <button
                key={n}
                className="dot"
                style={{ background: C[n] }}
                aria-label={n}
                aria-pressed={k === c}
                onClick={() => {
                  setC(k);
                  setAdded(false);
                }}
              />
            ))}
          </div>
          <div className="row">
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
          <button
            className="add"
            onClick={() => {
              onAdd({
                name: p.name,
                color: p.colors[c],
                size,
                price: p.price,
              });
              setAdded(true);
            }}
          >
            {added ? 'Added to bag' : 'Add to bag'}
          </button>
        </div>
      </div>
    </dialog>
  );
}

export default function App() {
  const still = useReducedMotion();
  const viewport = useViewport();
  const layout = getLayout(viewport);

  const pos = useMotionValue(still ? INITIAL_INDEX : INITIAL_INDEX - 0.55);
  const target = useRef(INITIAL_INDEX);
  const stage = useRef();

  const swing = useSpring(
    useTransform(useVelocity(pos), (v) => (still ? 0 : clamp(v * 5.5, -12, 12))),
    { stiffness: 95, damping: 8 }
  );

  const [cur, setCur] = useState(INITIAL_INDEX);
  const [open, setOpen] = useState(null);
  const [face, setFace] = useState(null);
  const [bag, setBag] = useState([]);
  const [showBag, setShowBag] = useState(false);

  const spread = useMotionValue(0);
  useEffect(() => {
    const anim = animate(spread, face === null ? 0 : 1, {
      duration: still ? 0 : 0.34,
      ease: [0.22, 1, 0.36, 1],
    });
    return () => anim.stop();
  }, [face, still]);

  const to = (t, fast = false) => {
    target.current = t;
    animate(
      pos,
      t,
      still
        ? { duration: 0 }
        : {
            type: 'spring',
            stiffness: fast ? 180 : 72,
            damping: fast ? 24 : 16,
          }
    );
  };

  useMotionValueEvent(pos, 'change', (v) => setCur(mod(Math.round(v))));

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
      to(target.current + d / 240);
      clearTimeout(wait);
      wait = setTimeout(() => {
        const m = target.current - from;
        to(Math.abs(m) > 0.06 ? Math.round(target.current + Math.sign(m) * 0.35) : from);
        from = null;
      }, 150);
    };

    const key = (e) => {
      if (document.querySelector('dialog[open]')) return;
      const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (k) {
        setFace(null);
        to(target.current + k);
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
    const d = Math.round(wrap(i - target.current));
    if (d !== 0) {
      to(target.current + d, true);
      setFace(i);
      return;
    }
    if (face === i) {
      setOpen(i);
    } else {
      setFace(i);
    }
  };

  const jumpTo = (i) => {
    const d = Math.round(wrap(i - target.current));
    if (d !== 0) to(target.current + d, true);
    setFace(i);
  };

  const p = P[cur];
  const total = bag.reduce((sum, item) => sum + item.price, 0);

  return (
    <>
      <motion.section
        ref={stage}
        className="stage"
        aria-label="SENO hanging collection. Drag, scroll, or use arrow keys to browse."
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
          pos.set(pos.get() - delta / Math.max(150, layout.stepX * 1.15));
        }}
        onPanEnd={(_, info) => {
          to(Math.round(pos.get() - clamp(info.velocity.x / 1200, -1, 1)));
        }}
      >
        <div className="studio-glow" aria-hidden="true" />

        <header className="top">
          <span className="brand">SENO</span>
          <button className="bag-btn" onClick={() => setShowBag(!showBag)}>
            Bag ({bag.length})
          </button>
        </header>

        <CurvedRail layout={layout} />

        <div className="rail-items">
          {P.map((item, i) => (
            <Piece
              key={item.name}
              p={item}
              i={i}
              pos={pos}
              swing={swing}
              spread={spread}
              faced={face === i}
              layout={layout}
              onPick={pick}
            />
          ))}
        </div>

        <footer className="foot">
          <div className="pager" role="tablist" aria-label="Select garment">
            {P.map((item, i) => (
              <button
                key={item.name}
                role="tab"
                aria-selected={cur === i}
                aria-label={item.name}
                className={`pip ${cur === i ? 'active' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  jumpTo(i);
                }}
              />
            ))}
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
                <p className="subtitle">{p.subtitle}</p>
                <h1 aria-live="polite">{p.name}</h1>
                <div className="caption-actions">
                  <span className="price-tag">${p.price}</span>
                  <button className="pill" onClick={() => setOpen(cur)}>
                    Discover
                  </button>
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
                <p className="hint">Swipe rail to browse · Tap piece to inspect</p>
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
                <h2>Your bag</h2>
                <button className="close" onClick={() => setShowBag(false)}>
                  Close
                </button>
              </div>
              {bag.length ? (
                <>
                  <ul className="bag-list">
                    {bag.map((item, idx) => (
                      <li key={idx}>
                        <div>
                          <strong>{item.name}</strong>
                          <span>
                            {item.color} · Size {item.size}
                          </span>
                        </div>
                        <div className="bag-right">
                          <span>${item.price}</span>
                          <button
                            onClick={() => setBag((prev) => prev.filter((_, j) => j !== idx))}
                          >
                            Remove
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <div className="bag-foot">
                    <span>Subtotal</span>
                    <strong>${total}</strong>
                  </div>
                </>
              ) : (
                <p className="bag-empty">Your bag is currently empty.</p>
              )}
            </motion.aside>
          )}
        </AnimatePresence>
      </motion.section>

      {open !== null && (
        <Detail
          p={P[open]}
          onClose={() => setOpen(null)}
          onAdd={(item) => setBag((prev) => [...prev, item])}
        />
      )}
    </>
  );
}
