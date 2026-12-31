import { useEffect, useRef, useState } from 'react';
import {
  motion, AnimatePresence, animate, useInView, useMotionValue,
  useMotionValueEvent, useReducedMotion, useTransform,
} from 'framer-motion';
import { LOOKS } from './looksData';

const COUNT = LOOKS.length;
const STEP = (Math.PI * 2) / COUNT;
const wrap = (n) => ((n % COUNT) + COUNT) % COUNT;
const totalOf = (look) => look.items.reduce((s, i) => s + i.price, 0);
const HOTSPOT_Y = { top: 30, bottom: 66 };
const getSpread = () => {
  if (typeof window === 'undefined') return 38;
  if (window.innerWidth < 640) return 24;
  if (window.innerWidth < 1024) return 32;
  return 38;
};

function Figure({ look, idx, rotation, spread, isFront, isBack, inView, still, night, onOpen }) {
  const angle = useTransform(rotation, (r) => (idx - r) * STEP);
  const depth = useTransform(angle, (a) => (Math.cos(a) + 1) / 2); // 1 front, 0 back
  const left = useTransform([angle, spread], ([a, sp]) => `${50 + Math.sin(a) * sp}%`);
  const scale = useTransform(depth, (d) => 0.52 + 0.48 * d);
  const y = useTransform(depth, (d) => `${-(1 - d) * 14}%`);
  const opacity = useTransform(depth, (d) => (night ? 0.55 + 0.45 * d : 0.3 + 0.7 * d * d));
  const zIndex = useTransform(depth, (d) => 1 + Math.round(d * 100));

  return (
    <motion.div style={{ left, zIndex }} className={`absolute bottom-6 h-[var(--fh)] w-0 transition-[opacity,visibility] duration-300 ${isBack ? 'max-sm:pointer-events-none max-sm:invisible max-sm:opacity-0' : ''}`}>
      <motion.div
        style={{ y, scale, opacity, transformOrigin: '50% 100%' }}
        className="absolute bottom-0 left-0 h-full w-max will-change-transform"
      >
        <div className="relative h-full w-max -translate-x-1/2">
          <div aria-hidden="true" className="absolute inset-x-[14%] -bottom-1.5 h-6 rounded-[50%] bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.34)_0%,transparent_72%)]" />
          <motion.img
            src={look.modelImage}
            alt={`Look ${look.number}: ${look.title}`}
            draggable="false"
            decoding="async"
            animate={!still && inView && isFront ? { scaleY: [1, 1.006, 1], rotate: [-0.25, 0.25, -0.25] } : { scaleY: 1, rotate: 0 }}
            transition={!still && inView && isFront ? { duration: 5 + idx * 0.4, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.3 }}
            style={{ transformOrigin: '50% 100%', height: 'var(--fh)', width: 'auto', maxWidth: 'none' }}
            className="pointer-events-none relative block select-none"
          />
          {/* narrow tap area over the body only, so side models stay tappable */}
          <div
            data-figure-idx={idx}
            className="absolute inset-y-0 left-1/2 w-[calc(var(--fh)*0.24)] -translate-x-1/2 cursor-pointer"
          />
          {isFront && look.hotspots.map((spot, i) => (
            <motion.button
              key={spot.id}
              type="button"
              aria-label={`View ${spot.label}`}
              onClick={(e) => { e.stopPropagation(); onOpen(spot.id); }}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.15 + i * 0.12, type: 'spring' }}
              style={{ left: '50%', top: `${HOTSPOT_Y[spot.id]}%` }}
              className="absolute -ml-3 -mt-3 flex h-6 w-6 items-center justify-center"
            >
              <span className="absolute h-6 w-6 rounded-full bg-white/60 motion-safe:animate-ping" />
              <span className="relative h-3 w-3 rounded-full border-2 border-[#1d1917] bg-white" />
            </motion.button>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}

function LookDrawer({ look, highlight, night, onClose, onAddItems, onOpenBag }) {
  const [sizes, setSizes] = useState({});
  const [added, setAdded] = useState(false);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const add = () => {
    onAddItems(look.items.map(({ id, name, color, thumb, thumbCrop, thumbScale, filter, price }) => (
      { id, name, color, thumb, thumbCrop, thumbScale, filter, price, size: sizes[id] || 'M' }
    )));
    setAdded(true);
  };
  const solid = night ? 'bg-[#f3ede5] text-[#191614]' : 'bg-[#1d1917] text-[#F3EFEA]';

  return (
    <motion.div className="fixed inset-0 z-[200] flex justify-end" role="dialog" aria-modal="true"
      aria-label={look.title} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div onClick={onClose} className="absolute inset-0 bg-black/45 sm:bg-black/35 sm:backdrop-blur-sm" />
      <motion.aside
        initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
        transition={{ type: 'spring', stiffness: 300, damping: 32 }}
        className={`relative flex h-full w-full max-w-[440px] flex-col gap-4 overflow-y-auto p-6 sm:p-7 sm:backdrop-blur-xl ${night ? 'border-l border-white/15 bg-[#191614]/96 sm:bg-[#191614]/88 text-[#f3ede5]' : 'border-l border-black/10 bg-[#faf6f1]/96 sm:bg-[#faf6f1]/85 text-[#1d1917]'}`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-current/10 pb-5">
          <div>
            <p className="font-['Manrope',sans-serif] text-[11px] font-semibold tracking-[0.2em] uppercase opacity-60">Shop the Look · {look.number}</p>
            <h3 className="mt-1 font-['Tenor_Sans',serif] text-[25px] leading-tight">{look.title}</h3>
            <p className="mt-1 text-[13px] opacity-70">{look.subtitle}</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-full border border-current/15 px-3.5 py-1.5 font-['Manrope',sans-serif] text-[11px] font-semibold tracking-[0.12em] uppercase">Close</button>
        </div>

        {look.items.map((item) => (
          <div key={item.id} className={`flex gap-4 rounded-2xl border p-4 ${highlight === item.category.toLowerCase() ? 'border-current' : 'border-current/10'}`}>
            <div className="h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-[#e9e3d9]">
              <img
                src={item.thumb}
                alt=""
                decoding="async"
                className={item.thumbCrop === 'trouser'
                  ? 'h-full w-full object-cover object-[50%_76%] scale-[1.35]'
                  : 'h-full w-full object-contain p-1.5'}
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
            <div className="flex-1">
              <div className="flex justify-between gap-2 text-sm font-semibold">
                <h4 className="font-['Manrope',sans-serif]">{item.name}</h4><span>${item.price}</span>
              </div>
              <p className="mt-1 flex items-center gap-1.5 text-xs opacity-70">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: item.colorHex }} />
                {item.color}
              </p>
              <div className="mt-3 flex gap-1.5">
                {item.sizes.map((s) => (
                  <button key={s} type="button" aria-pressed={(sizes[item.id] || 'M') === s}
                    onClick={() => { setSizes((p) => ({ ...p, [item.id]: s })); setAdded(false); }}
                    className={`h-7 min-w-[34px] rounded-md border border-current/15 font-['Manrope',sans-serif] text-[11px] font-semibold ${(sizes[item.id] || 'M') === s ? solid : ''}`}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ))}

        <div className="mt-auto flex items-center justify-between border-t border-current/10 pt-5 text-[14px]">
          <span className="opacity-70">Complete Look (2 items)</span>
          <strong className="font-['Manrope',sans-serif] text-[17px]">${totalOf(look)}</strong>
        </div>

        <motion.button type="button" onClick={add} whileTap={{ scale: 0.97 }}
          className={`shrink-0 rounded-full py-3.5 font-['Manrope',sans-serif] text-[12px] font-bold tracking-[0.14em] uppercase ${solid}`}>
          {added ? 'Added Look to Bag ✓' : `Add Look to Bag — $${totalOf(look)}`}
        </motion.button>
        {added && (
          <button type="button" onClick={() => { onClose(); onOpenBag?.(); }} className="font-['Manrope',sans-serif] text-[11px] font-semibold tracking-[0.12em] uppercase underline underline-offset-4">
            View Shopping Bag
          </button>
        )}
      </motion.aside>
    </motion.div>
  );
}

export default function ShopTheLook({ night = false, onAddToBag, onOpenBag }) {
  const stageRef = useRef(null);
  const gesture = useRef(null);
  const hasInteracted = useRef(false);
  const target = useRef(0);
  const still = useReducedMotion();
  const inView = useInView(stageRef, { once: true, amount: 0.15 });
  const rotation = useMotionValue(-1);
  const spread = useMotionValue(getSpread());
  const [front, setFront] = useState(0);
  const [open, setOpen] = useState(null); // { look, spot }

  useEffect(() => {
    const onResize = () => spread.set(getSpread());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [spread]);

  useMotionValueEvent(rotation, 'change', (r) => setFront(wrap(Math.round(r))));
  const wordX = useTransform(rotation, (r) => (still ? 0 : Math.sin(r * STEP) * 24));

  const spinTo = (value, isUserAction = true) => {
    if (isUserAction) hasInteracted.current = true;
    target.current = value;
    animate(rotation, value, still ? { duration: 0 } : { type: 'spring', stiffness: 70, damping: 16 });
  };
  // shortest way round the circle
  const select = (idx) => {
    const now = Math.round(rotation.get());
    let d = wrap(idx - now);
    if (d > COUNT / 2) d -= COUNT;
    spinTo(now + d);
  };

  useEffect(() => {
    if (inView && !hasInteracted.current) spinTo(0, false);
  }, [inView]);

  const pxPerStep = () => (stageRef.current?.offsetWidth || 600) * 0.3;
  const look = LOOKS[front];

  const onStagePointerDown = (e) => {
    if (e.target.closest('button')) return;
    const hitEl = e.target.closest('[data-figure-idx]');
    const hitIdx = hitEl ? Number(hitEl.getAttribute('data-figure-idx')) : null;
    rotation.stop();
    gesture.current = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastT: performance.now(),
      vx: 0,
      startRot: rotation.get(),
      locked: null,
      hitIdx,
    };
  };

  const onStagePointerMove = (e) => {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    const dx = e.clientX - g.startX;
    const dy = e.clientY - g.startY;
    if (!g.locked) {
      if (Math.hypot(dx, dy) < 6) return;
      if (Math.abs(dy) > Math.abs(dx) * 1.15) {
        g.locked = 'y';
        return;
      }
      g.locked = 'x';
      hasInteracted.current = true;
      e.currentTarget.setPointerCapture?.(e.pointerId);
    }
    if (g.locked === 'x') {
      const now = performance.now();
      const dt = Math.max(1, now - g.lastT);
      g.vx = ((e.clientX - g.lastX) / dt) * 1000;
      g.lastX = e.clientX;
      g.lastT = now;
      rotation.set(g.startRot - dx / pxPerStep());
    }
  };

  const onStagePointerUp = (e) => {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    gesture.current = null;

    if (g.locked === 'x') {
      const dx = e.clientX - g.startX;
      const base = Math.round(g.startRot);
      const projected = Math.round(rotation.get() - (g.vx / pxPerStep()) * 0.16);
      if (projected === base && (Math.abs(dx) > 22 || Math.abs(g.vx) > 160)) {
        const dir = dx < 0 || g.vx < -160 ? 1 : -1;
        spinTo(base + dir);
      } else {
        spinTo(projected);
      }
      return;
    }

    if (g.locked === 'y') return;

    if (g.hitIdx !== null) {
      if (g.hitIdx === front) setOpen({ look: LOOKS[g.hitIdx], spot: null });
      else select(g.hitIdx);
    }
  };

  const onStagePointerCancel = (e) => {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    gesture.current = null;
    if (g.locked === 'x') spinTo(Math.round(rotation.get()));
  };

  return (
    <section id="shop-the-look" aria-label="Shop the Look Editorial Lineup"
      className={`relative w-full overflow-hidden py-20 sm:py-24 transition-colors duration-500 ${night ? 'bg-[#2b2521] text-[#f3ede5]' : 'bg-[#E5E0D6] text-[#1d1917]'}`}>
      <div aria-hidden="true" className={`pointer-events-none absolute inset-0 bg-gradient-to-b ${night ? 'from-[#1b1714] via-[#342d27] to-[#1f1a17]' : 'from-[#DFD9CE] via-[#E5E0D6] to-[#EAE5DC]'}`} />

      {night && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_45%_at_50%_55%,rgba(229,214,192,0.34),transparent_100%),radial-gradient(ellipse_45%_7%_at_50%_82%,rgba(255,236,208,0.22),transparent_100%)]" />
      )}

      <div className="relative mx-auto flex max-w-[1460px] flex-col items-center px-4 text-center sm:px-8 md:flex-row md:items-end md:justify-between md:text-left lg:px-10">
        <div>
          <p className="font-['Manrope',sans-serif] text-[11px] font-semibold tracking-[0.24em] uppercase opacity-60">SENO Studio Lineup · 01–0{COUNT}</p>
          <h2 className="mt-2 font-['Manrope',sans-serif] text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-[0.12em] uppercase">SHOP THE LOOK</h2>
        </div>
        <div className="mt-4 flex items-center gap-2 md:mt-0">
          <button type="button" aria-label="Previous look" onClick={() => spinTo(target.current - 1)}
            className="h-8 w-8 rounded-full border border-current/15 text-[13px] hover:border-current/45">←</button>
          <div className="flex items-center gap-1 rounded-full border border-current/12 bg-current/[0.03] p-1">
            {LOOKS.map((l, i) => (
              <button key={l.id} type="button" aria-pressed={front === i}
                onClick={() => select(i)}
                className={`rounded-full px-2.5 py-1 font-['Manrope',sans-serif] text-[11px] font-semibold tracking-[0.06em] transition-all ${front === i ? (night ? 'bg-[#f3ede5] text-[#141210]' : 'bg-[#1d1917] text-[#F3EFEA]') : 'opacity-60 hover:opacity-100'}`}>
                {l.number}
              </button>
            ))}
          </div>
          <button type="button" aria-label="Next look" onClick={() => spinTo(target.current + 1)}
            className="h-8 w-8 rounded-full border border-current/15 text-[13px] hover:border-current/45">→</button>
        </div>
      </div>

      <div
        ref={stageRef}
        tabIndex={0}
        role="group"
        aria-label="Swipe or use arrow keys to turn the lineup"
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') spinTo(target.current + 1);
          if (e.key === 'ArrowLeft') spinTo(target.current - 1);
        }}
        onPointerDown={onStagePointerDown}
        onPointerMove={onStagePointerMove}
        onPointerUp={onStagePointerUp}
        onPointerCancel={onStagePointerCancel}
        style={{ touchAction: 'pan-y' }}
        className="relative mx-auto [--fh:clamp(270px,min(62svh,112vw),450px)] sm:[--fh:clamp(300px,min(70svh,60vw),660px)] h-[calc(var(--fh)+72px)] sm:h-[calc(var(--fh)+clamp(56px,10vw,120px))] max-w-[1300px] cursor-grab select-none active:cursor-grabbing"
      >
        <motion.div aria-hidden="true" style={{ x: wordX }}
          className="pointer-events-none absolute inset-x-0 bottom-[calc(var(--fh)*0.84)] sm:bottom-[calc(var(--fh)*0.6)] z-0 flex justify-center font-['Manrope',sans-serif] text-[clamp(104px,29vw,390px)] font-extrabold leading-none tracking-tight">
          {'SENO'.split('').map((c, i) => (
            <span key={i} className="overflow-hidden">
              <motion.span className={`block ${night ? 'bg-gradient-to-b from-[#f3ede5]/50 to-[#f3ede5]/20 bg-clip-text text-transparent' : 'opacity-[0.14]'}`}
                initial={still ? false : { y: '100%' }}
                animate={inView ? { y: 0 } : undefined}
                transition={{ delay: i * 0.1, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
                {c}
              </motion.span>
            </span>
          ))}
        </motion.div>

        {LOOKS.map((l, i) => (
          <Figure isBack={[2, COUNT - 2].includes(wrap(i - front))} night={night} key={l.id} look={l} idx={i} rotation={rotation} spread={spread} inView={inView} still={still} isFront={front === i}
            onOpen={(spot) => setOpen({ look: l, spot })} />
        ))}
      </div>

      <motion.div key={look.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
        aria-live="polite" className="relative mt-3 px-4 text-center">
        <h3 className="font-['Manrope',sans-serif] text-[12.5px] font-semibold tracking-[0.02em]">{look.title}</h3>
        <p className="mt-0.5 text-[11.5px] opacity-65">${totalOf(look)} · {look.items.length} pieces</p>
        <button type="button" onClick={() => setOpen({ look, spot: null })}
          className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/30 bg-[#1d1917]/85 px-4 py-2 font-['Manrope',sans-serif] text-[11px] font-semibold tracking-[0.14em] uppercase text-[#F3EFEA] shadow-lg">
          View Look <span aria-hidden="true">↗</span>
        </button>
      </motion.div>

      <AnimatePresence>
        {open && (
          <LookDrawer look={open.look} highlight={open.spot} night={night} onClose={() => setOpen(null)}
            onAddItems={(items) => onAddToBag?.(items)} onOpenBag={onOpenBag} />
        )}
      </AnimatePresence>
    </section>
  );
}