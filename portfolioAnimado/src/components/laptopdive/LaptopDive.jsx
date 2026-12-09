import { forwardRef, useCallback, useEffect, useRef, useState } from 'react';
import { useLang } from '../../context/LanguageContext';
import './laptopdive.scss';

const FW = 1440;
const FH = 810;
const SCR = { x: 360, y: 270, w: 720, h: 450 };
const NAV_H = 74;
const BADGE_W = 520;

const pad2 = (value) => String(value).padStart(2, '0');

const hostOf = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '').toUpperCase();
  } catch {
    return '';
  }
};

const reduceMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const Arrow = ({ dir }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {dir === 'prev' ? <path d="M19 12H5M11 6l-6 6 6 6" /> : <path d="M5 12h14M13 6l6 6-6 6" />}
  </svg>
);

const Wordmark = forwardRef(function Wordmark(
  { className, id, height, y, size, x = 14, length = 1412 },
  ref,
) {
  return (
    <svg
      className={className}
      ref={ref}
      viewBox={`0 0 1440 ${height}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.55" stopColor="#f1f5f3" stopOpacity="0.9" />
          <stop offset="1" stopColor="#d7e6de" stopOpacity="0.24" />
        </linearGradient>
      </defs>
      <text
        x={x}
        y={y}
        textLength={length}
        lengthAdjust="spacingAndGlyphs"
        fill={`url(#${id})`}
        style={{ fontSize: `${size}px` }}
      >
        MARCOS MARTIN
      </text>
    </svg>
  );
});

const LaptopDive = ({ started = false }) => {
  const { t } = useLang();
  const items = t.portfolio.items;
  const total = items.length;

  const [mode, setMode] = useState('hero');
  const [index, setIndex] = useState(0);
  const [uiIn, setUiIn] = useState(false);

  const stageRef = useRef(null);
  const frameRef = useRef(null);
  const wmRef = useRef(null);
  const scriptRef = useRef(null);
  const badgeRef = useRef(null);
  const badgeSwingRef = useRef(null);
  const flashRef = useRef(null);
  const touchRef = useRef(null);
  const glideTimerRef = useRef(0);
  const timersRef = useRef([]);
  const modeRef = useRef('hero');
  const indexRef = useRef(0);
  const busyRef = useRef(false);
  const releasedRef = useRef(false);

  const later = useCallback((fn, ms) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const pose = useCallback((nextMode, glide) => {
    const stage = stageRef.current;
    const frame = frameRef.current;
    if (!stage || !frame) return;

    const W = stage.clientWidth;
    const H = stage.clientHeight;
    const mobile = W <= 820;
    const n = mobile ? W / 430 : Math.min(W / FW, H / 900);
    stage.style.setProperty('--n', `${n}px`);

    let s;
    let x;
    let y;

    if (mobile) {
      if (nextMode === 'hero') {
        s = Math.min(W / 660, (H * 0.74) / FH);
        x = W / 2 - (SCR.x + SCR.w / 2) * s;
        y = H - FH * s;
      } else {
        s = Math.min((W - 20) / SCR.w, Math.max(0.2, (H * 0.6) / SCR.h));
        x = W / 2 - (SCR.x + SCR.w / 2) * s;
        y = H - 110 - (SCR.y + SCR.h) * s;
      }
    } else if (nextMode === 'hero') {
      s = Math.max(W / FW, H / FH);
      x = (W - FW * s) / 2;
      y = 0;
    } else {
      s = Math.min((W - 150) / SCR.w, (H - NAV_H - 56) / SCR.h);
      const tx = (W - SCR.w * s) / 2;
      const ty = NAV_H + 20 + (H - NAV_H - 40 - SCR.h * s) / 2;
      x = tx - SCR.x * s;
      y = ty - SCR.y * s;
    }

    if (glide) {
      frame.classList.add('glide');
      window.clearTimeout(glideTimerRef.current);
      glideTimerRef.current = window.setTimeout(() => frame.classList.remove('glide'), 1700);
    }

    frame.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${s})`;

    if (!mobile && nextMode === 'hero') {
      const vl = Math.max(0, -x / s);
      const vr = Math.min(FW, (W - x) / s);
      const pad = 18 / s;

      if (wmRef.current) {
        wmRef.current.style.left = `${vl + pad * 0.6}px`;
        wmRef.current.style.width = `${vr - vl - pad * 1.2}px`;
      }

      if (scriptRef.current) {
        scriptRef.current.style.left = `${vl + pad + 70}px`;
      }

      if (badgeRef.current) {
        const navH = NAV_H / s;
        const vb = Math.min(FH, (H - y) / s);
        const cardBottom = 782;
        let top = Math.min(-60, vb - 40 / s - cardBottom);
        top = Math.max(top, navH + 10 / s - 282);
        badgeRef.current.style.left = `${Math.min(986, vr - pad - BADGE_W)}px`;
        badgeRef.current.style.top = `${top}px`;
      }
    }
  }, []);

  const toCase = useCallback(() => {
    if (busyRef.current || modeRef.current === 'case') return;
    busyRef.current = true;
    releasedRef.current = false;
    modeRef.current = 'case';
    setMode('case');
    setUiIn(false);

    const rm = reduceMotion();
    pose('case', !rm);

    later(() => {
      if (!flashRef.current) return;
      flashRef.current.classList.remove('isOn');
      void flashRef.current.offsetWidth;
      flashRef.current.classList.add('isOn');
    }, rm ? 0 : 1150);

    later(() => setUiIn(true), rm ? 60 : 1300);
    later(() => {
      busyRef.current = false;
    }, rm ? 140 : 2000);
  }, [later, pose]);

  const toHero = useCallback(() => {
    if (busyRef.current || modeRef.current === 'hero') return;
    busyRef.current = true;
    releasedRef.current = false;
    modeRef.current = 'hero';
    setMode('hero');
    setUiIn(false);

    const rm = reduceMotion();
    pose('hero', !rm);

    later(() => {
      busyRef.current = false;
    }, rm ? 140 : 1500);
  }, [later, pose]);

  const swapTo = useCallback(
    (target) => {
      if (busyRef.current) return;
      busyRef.current = true;
      const nextIndex = ((target % total) + total) % total;
      indexRef.current = nextIndex;

      setUiIn(false);
      if (flashRef.current) {
        flashRef.current.classList.remove('isOn');
        void flashRef.current.offsetWidth;
        flashRef.current.classList.add('isOn');
      }

      later(() => {
        setIndex(nextIndex);
        setUiIn(true);
      }, reduceMotion() ? 0 : 230);

      later(() => {
        busyRef.current = false;
      }, reduceMotion() ? 80 : 700);
    },
    [later, total],
  );

  const exitDive = useCallback(() => {
    releasedRef.current = true;
  }, []);

  const next = useCallback(() => {
    if (busyRef.current) return;
    if (modeRef.current === 'hero') {
      toCase();
      return;
    }
    if (indexRef.current >= total - 1) {
      exitDive();
      return;
    }
    swapTo(indexRef.current + 1);
  }, [exitDive, swapTo, toCase, total]);

  const prev = useCallback(() => {
    if (busyRef.current) return;
    if (modeRef.current === 'hero') return;
    if (indexRef.current === 0) {
      toHero();
      return;
    }
    swapTo(indexRef.current - 1);
  }, [swapTo, toHero]);

  const swing = useCallback(() => {
    const el = badgeSwingRef.current;
    if (!el || modeRef.current !== 'hero' || reduceMotion()) return;
    el.animate(
      [{ rotate: '0deg' }, { rotate: '-6deg' }, { rotate: '4deg' }, { rotate: '-2deg' }, { rotate: '0deg' }],
      { duration: 1400, easing: 'ease-out', composite: 'add' },
    );
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;

    const engaged = () => !releasedRef.current && window.scrollY <= 4;

    const onWheel = (event) => {
      if (!engaged()) return;
      const dx = Math.abs(event.deltaX);
      const dy = Math.abs(event.deltaY);
      if (Math.max(dx, dy) < 16) return;
      event.preventDefault();
      const forward = (dy >= dx ? event.deltaY : event.deltaX) > 0;
      if (forward) next();
      else prev();
    };

    const onTouchStart = (event) => {
      if (event.touches.length !== 1) {
        touchRef.current = null;
        return;
      }
      touchRef.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
    };

    const onTouchMove = (event) => {
      if (!touchRef.current || !engaged()) return;
      event.preventDefault();
    };

    const onTouchEnd = (event) => {
      const start = touchRef.current;
      touchRef.current = null;
      if (!start || !engaged()) return;
      const touch = event.changedTouches[0];
      const dx = touch.clientX - start.x;
      const dy = touch.clientY - start.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 40) return;
      if (Math.abs(dy) >= Math.abs(dx)) {
        if (dy < 0) next();
        else prev();
      } else if (dx < 0) {
        next();
      } else {
        prev();
      }
    };

    const onKey = (event) => {
      if (!engaged()) return;
      const tag = document.activeElement ? document.activeElement.tagName : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const key = event.key;
      if (['ArrowDown', 'PageDown', 'ArrowRight'].includes(key) || (key === ' ' && tag !== 'BUTTON')) {
        event.preventDefault();
        next();
      } else if (['ArrowUp', 'PageUp', 'ArrowLeft'].includes(key)) {
        event.preventDefault();
        prev();
      } else if (key === 'Escape' && modeRef.current === 'case') {
        toHero();
      }
    };

    const onScroll = () => {
      if (window.scrollY <= 1) releasedRef.current = false;
    };

    stage.addEventListener('wheel', onWheel, { passive: false });
    stage.addEventListener('touchstart', onTouchStart, { passive: true });
    stage.addEventListener('touchmove', onTouchMove, { passive: false });
    stage.addEventListener('touchend', onTouchEnd);
    window.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      stage.removeEventListener('wheel', onWheel);
      stage.removeEventListener('touchstart', onTouchStart);
      stage.removeEventListener('touchmove', onTouchMove);
      stage.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onScroll);
    };
  }, [next, prev, toHero]);

  useEffect(() => {
    pose('hero', false);
    const onResize = () => pose(modeRef.current, false);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [pose]);

  useEffect(
    () => () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      window.clearTimeout(glideTimerRef.current);
    },
    [],
  );

  const item = items[index];
  const isLast = index === total - 1;

  return (
    <section
      className={`dive ${mode === 'case' ? 'is-case' : ''} ${uiIn ? 'ui-in' : ''} ${started ? 'is-live' : ''}`}
      id="inicio"
    >
      <span id="proyectos" className="diveAnchor" aria-hidden="true" />
      <div className="diveStage" ref={stageRef}>
        <div className="stageGlow" aria-hidden="true" />

        <div className="diveFrame" ref={frameRef}>
          <Wordmark
            className="wm heroAnim"
            id="wmGradDesktop"
            height={260}
            y={214}
            size={196}
            ref={wmRef}
          />

          <img
            className="portrait"
            src="/Hero.webp"
            alt=""
            width="1162"
            height="1280"
            decoding="async"
          />

          <div className="badge heroAnim" ref={badgeRef}>
            <span className="strap" aria-hidden="true" />
            <span className="clip" aria-hidden="true" />
            <div className="badgeSwing" ref={badgeSwingRef}>
              <div className="sleeve">
                <div className="card">
                  <h4>
                    {t.dive.badge.titleA}
                    <br />
                    {t.dive.badge.titleB}
                  </h4>
                  <span className="yr">{t.dive.badge.year}</span>
                  <p className="role">{t.dive.badge.role}</p>
                  <div className="ph" role="img" aria-label={t.hero.imageAlt} />
                  {t.dive.badge.rows.map((row) => (
                    <div className="row" key={row.label}>
                      <span>{row.label}</span>
                      <b>{row.value}</b>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <button
              type="button"
              className="badgeHit"
              tabIndex={-1}
              aria-hidden="true"
              onPointerEnter={swing}
            />
          </div>

          <p className="script heroAnim" ref={scriptRef}>
            {t.dive.script}
          </p>

          <div className="laptop">
            <div className="laptopFloat">
              <div className="lid">
                <div className="screen">
                  <div className="shotWrap" aria-hidden={mode !== 'case'}>
                    <img
                      key={item.title}
                      className="shot"
                      src={item.image}
                      alt={mode === 'case' ? item.title : ''}
                      decoding="async"
                    />
                  </div>
                  <span className="sheen" aria-hidden="true" />
                  <span className="flash" ref={flashRef} aria-hidden="true" />
                </div>
              </div>
              <div className="base" aria-hidden="true">
                <span />
              </div>
            </div>
          </div>

          <button
            type="button"
            className="screenHit"
            onClick={next}
            aria-label={t.dive.screen}
            tabIndex={mode === 'case' ? 0 : -1}
          />
        </div>

        <div className="mHero" aria-hidden="true">
          <Wordmark
            className="mWm"
            id="wmGradMobile"
            height={240}
            y={210}
            size={182}
            x={10}
            length={1420}
          />
          <span className="mScript">{t.dive.script}</span>
        </div>

        <div className="diveUi">
          <div className="caseUi">
            <div className="ticket" aria-live="polite">
              <span className="punch p1" aria-hidden="true" />
              <span className="punch p2" aria-hidden="true" />
              <span className="punch p3" aria-hidden="true" />
              <span className="punch p4" aria-hidden="true" />
              <h2>{item.title}</h2>
              <div className="rows">
                <span>{item.subtitle}</span>
                <span>{item.tags.slice(0, 2).join(' · ')}</span>
                <span>{hostOf(item.demo)}</span>
              </div>
            </div>

            <div className="caseDesc" aria-live="polite">
              <p className="k" style={{ '--k': 0 }}>
                {`// ${item.title.toLowerCase()}`}
              </p>
              <p className="txt" style={{ '--k': 1 }}>
                {item.hook}
              </p>
              <p className="num" style={{ '--k': 2 }}>
                {pad2(index + 1)} / {pad2(total)}
              </p>
              <button type="button" className="back" style={{ '--k': 3 }} onClick={toHero}>
                {t.dive.back}
              </button>
            </div>
          </div>

          <button
            type="button"
            className={`caseNav prev${index === 0 ? ' dim' : ''}`}
            onClick={prev}
            aria-label={t.dive.prev}
          >
            <span className="circle">
              <Arrow dir="prev" />
            </span>
            <span className="lbl">{t.dive.prev}</span>
          </button>

          <button type="button" className="caseNav next" onClick={next} aria-label={t.dive.next}>
            <span className="circle">
              <Arrow dir="next" />
            </span>
            <span className="lbl">{isLast ? t.dive.last : t.dive.next}</span>
          </button>

          <p className="hint" aria-hidden="true">
            <span className="line">
              <span className="bead" />
            </span>
            {t.dive.hint}
          </p>
        </div>
      </div>
    </section>
  );
};

export default LaptopDive;
