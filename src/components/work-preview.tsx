'use client';

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, ArrowsOutSimple, Pause, Play, X } from '@phosphor-icons/react';
import { useReducedMotion } from 'motion/react';
import dynamic from 'next/dynamic';
import { studies, work, type Study } from '@/content/work-studies';

const ProductDemo = dynamic(() => import('./product-demo'), {
  loading: () => <div role="status" className="demo-loading">Opening demo…</div>,
});

const Gallery = createContext<{open: (slug: Study) => void, active: boolean}>({open: () => {}, active: false});

type Drawing = Exclude<Study, 'bigback'>;

function Artwork({ slug, large = false }: { slug: Drawing; large?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { active, open } = useContext(Gallery);
  const paused = useRef(false);
  const resume = useRef<(() => void) | null>(null);
  const [still, setStill] = useState(false);
  const clock = useRef(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d');
    if (!ctx || (active && !large)) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false, disposed = false, hover = false, frame = 0;
    let draw: Awaited<ReturnType<typeof import('@/lib/orena-motion').createOrenaMotion>> | undefined;
    let loading = false;
    let time = clock.current, last = 0, x = 0, y = 0, vx = 0, vy = 0, tx = 0, ty = 0;
    function play() {
      if (!frame && draw && visible && !disposed && !document.hidden) frame = requestAnimationFrame(tick);
    }
    function tick(now: number) {
      frame = 0;
      if (!draw || !ctx || !visible || document.hidden) return;
      const moving = !paused.current && !reduced.matches;
      if (!large && !hover && moving && now - last < 1000/32) { play(); return; }
      const dt = Math.min(.05, (now - last)/1000);
      last = now;
      if (moving) { time += dt; clock.current = time; }
      if (reduced.matches) { x = tx; y = ty; vx = vy = 0; }
      else {
        vx += (165 * (tx - x) - 18 * vx) * dt;
        vy += (165 * (ty - y) - 18 * vy) * dt;
        x += vx * dt;
        y += vy * dt;
      }
      if (large && !reduced.matches) canvas.style.transform =
        'perspective(700px) rotateX('+(-y*6)+'deg) rotateY('+(x*8)+'deg)';
      ctx.save();
      ctx.scale(canvas.width / 360, canvas.height / 240);
      draw(ctx, time, x, y, hover);
      ctx.restore();
      if (moving || Math.abs(tx-x)+Math.abs(ty-y)+Math.abs(vx)+Math.abs(vy) > .005) play();
    }
    function size() {
      const w = Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2));
      if (w && canvas.width !== w) {
        canvas.width = w;
        canvas.height = Math.round(w*2/3);
      }
      play();
    }
    function point(e: PointerEvent) {
      if (!large && (reduced.matches || paused.current || e.pointerType === 'touch')) return;
      const b = canvas.getBoundingClientRect();
      hover = large || !reduced.matches;
      tx = Math.max(-1, Math.min(1, 2*(e.clientX-b.left)/b.width - 1));
      ty = Math.max(-1, Math.min(1, 2*(e.clientY-b.top)/b.height - 1));
      play();
    }
    function reset() { hover = false; tx = ty = 0; play(); }
    function press(e: PointerEvent) {
      if (large) canvas.setPointerCapture(e.pointerId);
      point(e);
    }
    resume.current = play;
    function key(e: KeyboardEvent) {
      if (!large || !['ArrowUp','ArrowDown','Home'].includes(e.key)) return;
      e.preventDefault();
      hover = e.key !== 'Home';
      tx = ty = e.key === 'Home' ? 0 : Math.max(-1, Math.min(1, tx + (e.key === 'ArrowUp' ? .25 : -.25)));
      play();
    }
    async function load() {
      loading = true;
      try {
        draw = slug === 'orena'
          ? await (await import('@/lib/orena-motion')).createOrenaMotion()
          : (await import('@/lib/work-art')).scenes[slug];
        if (!disposed) size();
      } finally {
        loading = false;
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !draw && !loading) void load().catch(() => { /* Keep the static logo. */ });
      else play();
    });
    observer.observe(canvas);
    const resize = new ResizeObserver(size);
    resize.observe(canvas);
    document.addEventListener('visibilitychange', play);
    reduced.addEventListener('change', reset);
    canvas.addEventListener('pointermove', point);
    canvas.addEventListener('pointerdown', press);
    canvas.addEventListener('pointerleave', reset);
    canvas.addEventListener('lostpointercapture', reset);
    canvas.addEventListener('keydown', key);
    canvas.addEventListener('blur', reset);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      resize.disconnect();
      observer.disconnect();
      document.removeEventListener('visibilitychange', play);
      reduced.removeEventListener('change', reset);
      resume.current = null;
      canvas.removeEventListener('pointermove', point);
      canvas.removeEventListener('pointerdown', press);
      canvas.removeEventListener('pointerleave', reset);
      canvas.removeEventListener('lostpointercapture', reset);
      canvas.removeEventListener('keydown', key);
      canvas.removeEventListener('blur', reset);
    };
  }, [slug, large, active]);
  function toggle() {
    paused.current = !paused.current;
    setStill(paused.current);
    resume.current?.();
  }
  const artwork = <canvas ref={ref} className="study-art" width={360} height={240}
    tabIndex={large ? 0 : undefined} aria-hidden={!large}
    aria-label={large ? studies[slug].gesture + ' with the pointer or up and down arrows. Home to reset.' : undefined} />;
  if (slug === 'orena') return <div className="film-frame">
    <button type="button" className="study-preview" data-art="orena" aria-label="Try Orena demo"
      aria-haspopup="dialog" onClick={() => open('orena')}>
      {artwork}
      <span>Try demo<ArrowsOutSimple size={16}/></span>
    </button>
    {!reducedMotion && <button type="button" className="film-toggle" aria-label={still ? 'Play Orena intro' : 'Pause Orena intro'} onClick={toggle}>
      {still ? <Play size={16} weight="fill"/> : <Pause size={16} weight="fill"/>}
    </button>}
  </div>;
  return <>{artwork}
    <div className="study-instruction">
      <span>{studies[slug].gesture} · Drag or ↑ ↓</span>
      {!reducedMotion && <button onClick={toggle}>{still ? 'Play' : 'Pause'}</button>}
    </div>
  </>;
}

function BigBackFilm() {
  const video = useRef<HTMLVideoElement>(null);
  const { active, open } = useContext(Gallery);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const el = video.current!;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false, disposed = false;
    function sync() {
      if (!visible || active || document.hidden || paused) {
        el.pause();
        return;
      }
      if (!el.hasAttribute('src')) el.src = '/images/demos/bigback-opening.mp4';
      el.play().catch(error => {
        if (!disposed && error.name !== 'AbortError') setPaused(true);
      });
    }
    function preference() { setPaused(reduced.matches); }
    if (!el.hasAttribute('src') && reduced.matches && !el.dataset.requested) preference();
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= .05;
      sync();
    }, {threshold: .05});
    observer.observe(el);
    reduced.addEventListener('change', preference);
    document.addEventListener('visibilitychange', sync);
    return () => {
      disposed = true;
      el.pause();
      observer.disconnect();
      reduced.removeEventListener('change', preference);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [active, paused]);

  return <div className="film-frame">
    <button type="button" className="study-preview" aria-label="Try BigBack demo"
      aria-haspopup="dialog" onClick={() => open('bigback')}>
      <video ref={video} muted playsInline loop preload="none" width="1080" height="616"
        poster="/images/demos/bigback-cover.webp" aria-hidden="true" />
      <span>Try demo<ArrowsOutSimple size={16}/></span>
    </button>
    <button type="button" className="film-toggle" aria-label={paused ? 'Play BigBack intro' : 'Pause BigBack intro'}
      onClick={() => { video.current!.dataset.requested = 'true'; setPaused(!paused); }}>
      {paused ? <Play size={16} weight="fill"/> : <Pause size={16} weight="fill"/>}
    </button>
  </div>;
}

export function Preview({ slug, label }: { slug: string; label: string }) {
  const { open } = useContext(Gallery);
  if (!Object.hasOwn(studies, slug)) return null;
  if (slug === 'bigback') return <BigBackFilm/>;
  if (slug === 'orena') return <Artwork slug={slug}/>;
  return <button type="button" className="study-link" aria-haspopup="dialog"
    aria-label={'View work at ' + label} onClick={() => open(slug as Drawing)}>
    View work <ArrowsOutSimple size={14}/>
  </button>;
}

export function WorkGallery({ children }: { children: ReactNode }) {
  const [index, select] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const entry = index === null ? null : work[index];
  const slug = entry?.slug as Study | undefined;
  const product = slug === 'orena' || slug === 'bigback';
  function step(by: number) {
    select(i => i === null ? null : (i + by + work.length) % work.length);
  }
  useEffect(() => {
    const el = dialog.current!;
    if (index !== null) {
      if (!el.open) el.showModal();
      el.scrollTop = 0;
    }
  }, [index]);
  return <Gallery.Provider value={{open: id => select(work.findIndex(item => item.slug === id)), active: index !== null}}>
    {children}
    <dialog ref={dialog} className="study-modal" aria-labelledby="study-title" data-lenis-prevent
      onClose={() => select(null)}
      onClick={e => { if (e.target === dialog.current) dialog.current.close(); }}
      onKeyDown={e => {
        if ((e.target as HTMLElement).closest('input,textarea,select,[role="slider"]')) return;
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          step(e.key === 'ArrowRight' ? 1 : -1);
        }
      }}>
      {entry && slug && <div className="study-sheet" data-demo={product}>
        <header className="study-tools">
          <div aria-live="polite"><img src={entry.logo} alt="" width="25" height="25" />{entry.organization}</div>
          <button onClick={() => dialog.current?.close()} aria-label="Close preview"><X size={20}/></button>
        </header>
        <div className="study-body" key={slug}>
          <div className="study-stage" data-app={product?slug:undefined}>
            {product ? <ProductDemo product={slug}/> : <Artwork slug={slug} large/>}
          </div>
          <div className="study-notes">
            <p>{entry.title || 'Interactive demo'}</p>
            <h2 id="study-title">{studies[slug].title}</h2>
            <p>{studies[slug].story}</p>
            {product && <p className="demo-note">{slug==='orena'?'Try changing Rowan’s colour in Agent or editing the date in Details.':'Pick a rating on the phone to try your own comparisons.'}</p>}
            {product && <p className="demo-disclaimer">{slug==='orena'?'Sample event · No invites sent':'Sample meals · Nothing is posted'}</p>}
            <a href={entry.href} target="_blank" rel="noopener noreferrer" className="text-link">Visit {entry.organization}<ArrowUpRight size={16}/></a>
          </div>
        </div>
        <nav className="study-tools" aria-label="Work previews">
          <button onClick={() => step(-1)} aria-label="Previous preview"><ArrowLeft size={18}/></button>
          <span>{String(index!+1).padStart(2,'0')} / {String(work.length).padStart(2,'0')}</span>
          <button onClick={() => step(1)} aria-label="Next preview"><ArrowRight size={18}/></button>
        </nav>
      </div>}
    </dialog>
  </Gallery.Provider>;
}
