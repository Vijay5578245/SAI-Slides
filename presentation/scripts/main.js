/* ============================================================
   NEON LUMINARY — Varied animations + Parallax scrolling

   Key concepts
   ─────────────
   • CSS sticky keeps slides at viewport top while track scrolls
   • Text animations: auto-play (not scrubbed) via onEnter trigger
   • Parallel scrolling: different elements move at different speeds
     while the slide is "held" at top (scrubbed to 'top top'→'bottom bottom')
   • Entry transitions: 3 types (scale | clip-wipe | blur)
   • Exit: opacity fade as slide scrolls off
   • Content variations: left/right/cascade/dramatic per slide
   ============================================================ */

gsap.registerPlugin(ScrollTrigger);

const $ = id => document.getElementById(id);
const q  = (el, s) => el.querySelector(s);
const qa = (el, s) => [...el.querySelectorAll(s)];

/* ─────────────────────────────────────────────────────────
   ENTRY / EXIT TRANSITIONS
   Three distinct slide-entrance styles + one shared exit
───────────────────────────────────────────────────────── */

/* Subtle scale-up from slightly smaller */
function entryScale(sw, sl) {
  gsap.fromTo(sl, { scale: 0.96 }, { scale: 1, ease: 'power2.out',
    scrollTrigger: { trigger: sw, start: 'top 90%', end: 'top top', scrub: 1 }
  });
}

/* Clip wipe: content revealed bottom-to-top as slide rises */
function entryClip(sw, sl) {
  gsap.fromTo(sl,
    { clipPath: 'inset(0 0 100% 0)', scale: 0.98 },
    { clipPath: 'inset(0 0 0% 0)',   scale: 1, ease: 'power2.inOut',
      scrollTrigger: { trigger: sw, start: 'top 90%', end: 'top top', scrub: 1 }
    }
  );
}

/* Blur-in: slide sharpens as it rises into position */
function entryBlur(sw, sl) {
  gsap.fromTo(sl,
    { filter: 'blur(14px)', opacity: 0.5, scale: 0.99 },
    { filter: 'blur(0px)',  opacity: 1,   scale: 1, ease: 'power2.out',
      scrollTrigger: { trigger: sw, start: 'top 90%', end: 'top top', scrub: 1 }
    }
  );
}

/* Dim out as slide scrolls away — gives depth to the next slide pushing over */
function exitFade(sw, sl) {
  gsap.to(sl, { opacity: 0.5, scale: 0.97, ease: 'none',
    scrollTrigger: { trigger: sw, start: 'bottom bottom', end: 'bottom top', scrub: 1 }
  });
}

/* ─────────────────────────────────────────────────────────
   PARALLEL SCROLLING
   While a slide is "held" at the top, different layers
   drift at different speeds — headers slow, images fast.
───────────────────────────────────────────────────────── */
function contentParallax(sw, sl) {
  const tl = gsap.timeline({
    scrollTrigger: { trigger: sw, start: 'top top', end: 'bottom bottom', scrub: 1.8 }
  });
  const hdr    = q(sl, '.s-header');
  const left   = q(sl, '.s-left');
  const right  = q(sl, '.s-right');
  const media  = q(sl, '.s-mediatop');
  const stats  = q(sl, '.s-stats');
  const blist  = q(sl, '.s-bullets');

  /* each layer gets a different y drift — creates 3-D depth illusion */
  if (hdr)   tl.to(hdr,   { y: -28, ease: 'none' }, 0);  /* medium */
  if (left)  tl.to(left,  { y: -12, ease: 'none' }, 0);  /* slow — text stays readable */
  if (right) tl.to(right, { y: -55, ease: 'none' }, 0);  /* fast — image drifts most */
  if (media) tl.to(media, { y: -38, ease: 'none' }, 0);  /* medium-fast */
  if (stats) tl.to(stats, { y: -22, ease: 'none' }, 0);
  if (blist && !left) tl.to(blist, { y: -16, ease: 'none' }, 0);
}

/* Parallax crop inside .s-frame — image moves slower than its container */
function frameParallax(sw, sl) {
  qa(sl, '.s-frame img').forEach(img => {
    gsap.fromTo(img, { y: '10%' }, { y: '-10%', ease: 'none',
      scrollTrigger: { trigger: sw, start: 'top bottom', end: 'bottom top', scrub: 2 }
    });
  });
}

/* ─────────────────────────────────────────────────────────
   BG IMAGES (intro slides)
───────────────────────────────────────────────────────── */
const INTRO_BG = {
  'slide-2':  ['../AI_Tools_April_2026%202.pdf/3.png',  '../AI_Tools_April_2026%202.pdf/4.png'],
  'slide-5':  ['../AI_Tools_April_2026%202.pdf/6.png',  '../AI_Tools_April_2026%202.pdf/7.png'],
  'slide-8':  ['../AI_Tools_April_2026%202.pdf/9.png',  '../AI_Tools_April_2026%202.pdf/10.png'],
  'slide-11': ['../AI_Tools_April_2026%202.pdf/12.png', '../AI_Tools_April_2026%202.pdf/13.png'],
  'slide-14': ['../AI_Tools_April_2026%202.pdf/15.png', '../AI_Tools_April_2026%202.pdf/16.png'],
  'slide-18': ['../AI_Tools_April_2026%202.pdf/19.png'],
  'slide-20': ['../AI_Tools_April_2026%202.pdf/21.png', '../AI_Tools_April_2026%202.pdf/22.png'],
};

function addBgImages(sl, paths) {
  if (!paths || !paths.length) return;
  const wrap = document.createElement('div');
  wrap.className = 'intro__bg-imgs';
  paths.forEach((src, i) => {
    const img = document.createElement('img');
    img.src = src; img.alt = '';
    img.className = `intro__bg-img intro__bg-img--${i === 0 ? 'a' : 'b'}`;
    wrap.appendChild(img);
  });
  sl.insertBefore(wrap, sl.firstChild);
}

/* ─────────────────────────────────────────────────────────
   SLIDE 1 — COVER
   Load entrance + orb/content parallax exit
───────────────────────────────────────────────────────── */
function slide_1() {
  const sw = $('sw-1'), sl = $('slide-1');
  const orba = q(sl,'.orb--a'), orbb = q(sl,'.orb--b');
  const inner = q(sl,'.cover__inner');

  gsap.set(orba, { scale: 0.35, opacity: 0 });
  gsap.set(orbb, { scale: 0.35, opacity: 0 });
  gsap.set(q(sl,'.cover__eyebrow'),    { opacity: 0, y: 20 });
  gsap.set(qa(sl,'.cover__title .w'), { opacity: 0, y: 68 });
  gsap.set(q(sl,'.cover__sub'),       { opacity: 0, y: 22 });
  gsap.set(q(sl,'.cover__rule'),      { scaleX: 0, transformOrigin: 'left center' });
  gsap.set(q(sl,'.cover__logo'),      { opacity: 0 });

  gsap.timeline({ delay: 0.2 })
    .to(orba, { opacity: 0.28, scale: 1, duration: 1.5, ease: 'power2.out' })
    .to(orbb, { opacity: 0.18, scale: 1, duration: 1.3, ease: 'power2.out' }, '-=1.1')
    .to(q(sl,'.cover__eyebrow'),   { opacity: 1, y: 0, duration: 0.65 },                        '-=0.9')
    .to(qa(sl,'.cover__title .w'), { opacity: 1, y: 0, stagger: 0.1, duration: 0.72,
                                     ease: 'back.out(1.5)' },                                    '-=0.5')
    .to(q(sl,'.cover__sub'),  { opacity: 1, y: 0, duration: 0.55 },                             '-=0.3')
    .to(q(sl,'.cover__rule'), { scaleX: 1, duration: 0.58, ease: 'power2.inOut' },              '-=0.35')
    .to(q(sl,'.cover__logo'), { opacity: 1, duration: 0.45 },                                   '-=0.25');

  /* parallax exit */
  gsap.timeline({
    scrollTrigger: { trigger: sw, start: 'top top', end: 'bottom bottom', scrub: 1.5 }
  })
  .to(orba,  { y: -100, x:  30, ease: 'none' }, 0)
  .to(orbb,  { y:  -55, x: -20, ease: 'none' }, 0)
  .to(inner, { y:  -90, opacity: 0, ease: 'none' }, 0);
}

/* ─────────────────────────────────────────────────────────
   INTRO SLIDES
   Each section-opener has a unique title entrance style
   + floating background screenshots that drift in parallax
───────────────────────────────────────────────────────── */
const INTRO_TITLE_ANIMS = {
  'slide-2':  'rise',       /* standard rise from below */
  'slide-5':  'fromLeft',   /* sweeps in from the left */
  'slide-8':  'scaleUp',    /* scales up from 60% */
  'slide-11': 'blurIn',     /* sharpens from blur */
  'slide-14': 'splitWords', /* lines come from opposite sides */
  'slide-18': 'fromRight',  /* sweeps in from the right */
  'slide-20': 'rise',
};

function slide_Intro(swId, slId, entryFn = entryScale) {
  const sw = $(swId), sl = $(slId);
  addBgImages(sl, INTRO_BG[slId]);

  const glow   = q(sl,'.intro__glow');
  const icon   = q(sl,'.intro__icon');
  const circle = q(sl,'.intro__circle');
  const title  = q(sl,'.intro__title');
  const sub    = q(sl,'.intro__sub');
  const bgImgs = qa(sl,'.intro__bg-img');
  const variant = INTRO_TITLE_ANIMS[slId] || 'rise';

  /* initial states — vary by title variant */
  gsap.set(glow, { opacity: 0 });
  gsap.set(icon, { opacity: 0, scale: 0.2, y: 36 });
  gsap.set(sub,  { opacity: 0, y: 22 });
  bgImgs.forEach(img => gsap.set(img, { opacity: 0 }));

  if (variant === 'rise')       gsap.set(title, { opacity: 0, y: 60 });
  if (variant === 'fromLeft')   gsap.set(title, { opacity: 0, x: -80, skewX: 4 });
  if (variant === 'fromRight')  gsap.set(title, { opacity: 0, x:  80, skewX: -4 });
  if (variant === 'scaleUp')    gsap.set(title, { opacity: 0, scale: 0.55 });
  if (variant === 'blurIn')     gsap.set(title, { opacity: 0, filter: 'blur(16px)' });
  if (variant === 'splitWords') {
    /* each <br> line comes from opposite directions */
    qa(sl, '.intro__title').forEach(t => {
      /* wrap lines if not already wrapped — simpler: just animate the whole title two ways */
    });
    gsap.set(title, { opacity: 0, y: 50, rotationX: 30 });
  }

  const tl = gsap.timeline({ paused: true });

  tl.to(glow,  { opacity: 1, duration: 0.5 });
  bgImgs[0] && tl.to(bgImgs[0], { opacity: 0.13, duration: 0.9, ease: 'power2.out' }, '<0.1');
  bgImgs[1] && tl.to(bgImgs[1], { opacity: 0.10, duration: 0.9, ease: 'power2.out' }, '<0.25');
  tl.to(icon,  { opacity: 1, scale: 1, y: 0, duration: 0.65, ease: 'back.out(1.8)' }, '<0.05');
  tl.to(circle, { boxShadow: '0 0 55px rgba(199,153,255,0.5), 0 0 120px rgba(199,153,255,0.16)',
                  duration: 0.5 }, '<0.12');

  /* variant title animations */
  if (variant === 'rise')
    tl.to(title, { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out' }, '<0.2');
  else if (variant === 'fromLeft')
    tl.to(title, { opacity: 1, x: 0, skewX: 0, duration: 0.7, ease: 'power3.out' }, '<0.2');
  else if (variant === 'fromRight')
    tl.to(title, { opacity: 1, x: 0, skewX: 0, duration: 0.7, ease: 'power3.out' }, '<0.2');
  else if (variant === 'scaleUp')
    tl.to(title, { opacity: 1, scale: 1, duration: 0.65, ease: 'back.out(1.6)' }, '<0.2');
  else if (variant === 'blurIn')
    tl.to(title, { opacity: 1, filter: 'blur(0px)', duration: 0.75, ease: 'power2.out' }, '<0.2');
  else if (variant === 'splitWords')
    tl.to(title, { opacity: 1, y: 0, rotationX: 0, duration: 0.7, ease: 'back.out(1.4)' }, '<0.2');

  tl.to(sub, { opacity: 1, y: 0, duration: 0.48, ease: 'power2.out' }, '<0.22');

  ScrollTrigger.create({
    trigger: sw, start: 'top 8%', end: 'bottom top',
    toggleActions: 'play none none reverse', animation: tl,
  });

  /* bg images parallax — each drifts at a different speed */
  if (bgImgs.length) {
    const pTl = gsap.timeline({
      scrollTrigger: { trigger: sw, start: 'top bottom', end: 'bottom top', scrub: 2 }
    });
    bgImgs[0] && pTl.fromTo(bgImgs[0], { y: 30, rotation:  4.5 },
                                        { y: -80, rotation:  8, ease: 'none' }, 0);
    bgImgs[1] && pTl.fromTo(bgImgs[1], { y: 20, rotation: -4 },
                                        { y: -40, rotation: -7, ease: 'none' }, 0);
  }

  entryFn(sw, sl);
  exitFade(sw, sl);
}

/* ─────────────────────────────────────────────────────────
   SPLIT SLIDES (text left / image right)
   opts.bulletDir : 'left' | 'right' | 'top'
   opts.frameDir  : 'right' | 'left'
   opts.titleStyle: 'rise' | 'scale' | 'clip'
   opts.entryFn   : entryScale | entryClip | entryBlur
───────────────────────────────────────────────────────── */
function slide_Split(swId, slId, opts = {}) {
  const {
    bulletDir  = 'left',
    frameDir   = 'right',
    titleStyle = 'rise',
    entryFn    = entryScale,
  } = opts;

  const sw      = $(swId), sl = $(slId);
  const header  = q(sl,'.s-header');
  const bigdate = q(sl,'.s-bigdate');
  const title   = q(sl,'.s-title');
  const lead    = q(sl,'.s-lead');
  const bullets = qa(sl,'.s-bullets li');
  const frame   = q(sl,'.s-frame');

  /* initial states */
  gsap.set(header, { x: -75, opacity: 0 });
  if (bigdate) gsap.set(bigdate, { opacity: 0, scale: 0.6, y: 10 });
  if (title) {
    if (titleStyle === 'rise')  gsap.set(title, { opacity: 0, y: 42 });
    if (titleStyle === 'scale') gsap.set(title, { opacity: 0, scale: 0.7 });
    if (titleStyle === 'clip')  gsap.set(title, { opacity: 0, clipPath: 'inset(0 100% 0 0)' });
  }
  if (lead) gsap.set(lead, { opacity: 0, y: 20 });

  bullets.forEach(b => {
    if (bulletDir === 'left')  gsap.set(b, { opacity: 0, x: -48 });
    if (bulletDir === 'right') gsap.set(b, { opacity: 0, x:  48 });
    if (bulletDir === 'top')   gsap.set(b, { opacity: 0, y: -36 });
  });

  if (frame) {
    if (frameDir === 'right')
      gsap.set(frame, { opacity: 0, x: 60, scale: 0.96, clipPath: 'inset(0 0 0 0)' });
    if (frameDir === 'left')
      gsap.set(frame, { opacity: 0, x: -60, scale: 0.96 });
    if (frameDir === 'clip-up')
      gsap.set(frame, { opacity: 1, clipPath: 'inset(0 0 100% 0)' });
    if (frameDir === 'clip-right')
      gsap.set(frame, { opacity: 1, clipPath: 'inset(0 100% 0 0)' });
  }

  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.out' } });

  tl.to(header, { x: 0, opacity: 1, duration: 0.45 });
  if (bigdate)
    tl.to(bigdate, { opacity: 1, scale: 1, y: 0, duration: 0.44, ease: 'back.out(1.5)' }, '<0.2');
  if (title) {
    if (titleStyle === 'rise')
      tl.to(title, { opacity: 1, y: 0, duration: 0.45 }, '<0.22');
    if (titleStyle === 'scale')
      tl.to(title, { opacity: 1, scale: 1, duration: 0.48, ease: 'back.out(1.4)' }, '<0.22');
    if (titleStyle === 'clip')
      tl.to(title, { opacity: 1, clipPath: 'inset(0 0% 0 0)', duration: 0.5 }, '<0.22');
  }
  if (lead) tl.to(lead, { opacity: 1, y: 0, duration: 0.36 }, '<0.18');

  bullets.forEach((b, i) => {
    if (bulletDir !== 'top')
      tl.to(b, { opacity: 1, x: 0, duration: 0.34 }, `<${i === 0 ? 0.16 : 0.13}`);
    else
      tl.to(b, { opacity: 1, y: 0, duration: 0.34 }, `<${i === 0 ? 0.16 : 0.13}`);
  });

  if (frame) {
    if (frameDir === 'right')
      tl.to(frame, { opacity: 1, x: 0, scale: 1, duration: 0.55 }, '<0.12');
    else if (frameDir === 'left')
      tl.to(frame, { opacity: 1, x: 0, scale: 1, duration: 0.55 }, '<0.12');
    else if (frameDir === 'clip-up')
      tl.to(frame, { clipPath: 'inset(0 0 0% 0)', duration: 0.6, ease: 'power2.inOut' }, '<0.1');
    else if (frameDir === 'clip-right')
      tl.to(frame, { clipPath: 'inset(0 0% 0 0)', duration: 0.6, ease: 'power2.inOut' }, '<0.1');
  }

  ScrollTrigger.create({
    trigger: sw, start: 'top 8%', end: 'bottom top',
    toggleActions: 'play none none reverse', animation: tl,
  });

  frameParallax(sw, sl);
  contentParallax(sw, sl);
  entryFn(sw, sl);
  exitFade(sw, sl);
}

/* ─────────────────────────────────────────────────────────
   MEDIA-TOP SLIDES
   opts.mediaDir: 'top' | 'left' | 'right' | 'scale'
   opts.entryFn
───────────────────────────────────────────────────────── */
function slide_MediaTop(swId, slId, opts = {}) {
  const { mediaDir = 'top', entryFn = entryScale } = opts;

  const sw      = $(swId), sl = $(slId);
  const header  = q(sl,'.s-header');
  const media   = q(sl,'.s-mediatop');
  const title   = q(sl,'.s-title');
  const bullets = qa(sl,'.s-bullets li');

  gsap.set(header, { x: -75, opacity: 0 });
  if (media) {
    if (mediaDir === 'top')   gsap.set(media, { opacity: 0, y: -36, scale: 0.97 });
    if (mediaDir === 'left')  gsap.set(media, { opacity: 0, x: -60 });
    if (mediaDir === 'right') gsap.set(media, { opacity: 0, x:  60 });
    if (mediaDir === 'scale') gsap.set(media, { opacity: 0, scale: 0.8 });
  }
  if (title) gsap.set(title, { opacity: 0, y: 34 });
  bullets.forEach(b => gsap.set(b, { opacity: 0, x: -48 }));

  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.out' } });

  tl.to(header, { x: 0, opacity: 1, duration: 0.45 });
  if (media) {
    if (mediaDir === 'top')   tl.to(media, { opacity: 1, y: 0, scale: 1, duration: 0.52 }, '<0.2');
    if (mediaDir === 'left')  tl.to(media, { opacity: 1, x: 0, duration: 0.52 }, '<0.2');
    if (mediaDir === 'right') tl.to(media, { opacity: 1, x: 0, duration: 0.52 }, '<0.2');
    if (mediaDir === 'scale') tl.to(media, { opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(1.3)' }, '<0.2');
  }
  if (title) tl.to(title, { opacity: 1, y: 0, duration: 0.42 }, '<0.25');
  bullets.forEach((b, i) =>
    tl.to(b, { opacity: 1, x: 0, duration: 0.34 }, `<${i === 0 ? 0.2 : 0.14}`)
  );

  ScrollTrigger.create({
    trigger: sw, start: 'top 8%', end: 'bottom top',
    toggleActions: 'play none none reverse', animation: tl,
  });

  frameParallax(sw, sl);
  contentParallax(sw, sl);
  entryFn(sw, sl);
  exitFade(sw, sl);
}

/* ─────────────────────────────────────────────────────────
   SLIDE 19 — STATS
───────────────────────────────────────────────────────── */
function slide_19() {
  const sw = $('sw-19'), sl = $('slide-19');
  const header   = q(sl,'.s-header');
  const title    = q(sl,'.s-title');
  const statEls  = qa(sl,'.stat');
  const bullets  = qa(sl,'.s-bullets li');
  const nums     = qa(sl,'.stat__n');
  const counters = nums.map(el => ({ val: 0, el, target: +el.dataset.to }));

  gsap.set(header,  { x: -75, opacity: 0 });
  if (title) gsap.set(title, { opacity: 0, y: 34 });
  statEls.forEach((s, i) => gsap.set(s, {
    opacity: 0, y: 50, scale: 0.8,
    rotation: i % 2 === 0 ? -4 : 4,   /* each stat card tilts a different way */
  }));
  bullets.forEach(b => gsap.set(b, { opacity: 0, x: -48 }));

  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.out' } });

  tl.to(header, { x: 0, opacity: 1, duration: 0.45 });
  if (title) tl.to(title, { opacity: 1, y: 0, duration: 0.42 }, '<0.22');

  statEls.forEach((s, i) =>
    tl.to(s, { opacity: 1, y: 0, scale: 1, rotation: 0, duration: 0.55,
               ease: 'back.out(1.5)' }, `<${i === 0 ? 0.2 : 0.16}`)
  );
  tl.to(counters, {
    val: i => counters[i].target, duration: 0.8, ease: 'power2.out',
    onUpdate() { counters.forEach(c => { c.el.textContent = Math.round(c.val); }); }
  }, '<0.05');
  bullets.forEach((b, i) =>
    tl.to(b, { opacity: 1, x: 0, duration: 0.34 }, `<${i === 0 ? 0.22 : 0.14}`)
  );

  ScrollTrigger.create({
    trigger: sw, start: 'top 8%', end: 'bottom top',
    toggleActions: 'play none none reverse', animation: tl,
  });

  contentParallax(sw, sl);
  entryBlur(sw, sl);
  exitFade(sw, sl);
}

/* ─────────────────────────────────────────────────────────
   TAKEAWAYS (21, 22)
   opts.alternate: cards come from alternating sides
───────────────────────────────────────────────────────── */
function slide_Takeaways(swId, slId, opts = {}) {
  const { alternate = false, entryFn = entryScale } = opts;

  const sw    = $(swId), sl = $(slId);
  const header = q(sl,'.s-header');
  const title  = q(sl,'.s-title');
  const cards  = qa(sl,'.tw');

  gsap.set(header, { x: -75, opacity: 0 });
  if (title) gsap.set(title, { opacity: 0, y: 28 });
  cards.forEach((c, i) => {
    const dir = alternate && i % 2 !== 0 ? 62 : -62;
    gsap.set(c, { opacity: 0, x: dir });
  });

  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.out' } });

  tl.to(header, { x: 0, opacity: 1, duration: 0.45 });
  if (title) tl.to(title, { opacity: 1, y: 0, duration: 0.42 }, '<0.22');
  cards.forEach((c, i) =>
    tl.to(c, { opacity: 1, x: 0, duration: 0.46, ease: 'back.out(1.2)' },
          `<${i === 0 ? 0.22 : 0.18}`)
  );

  ScrollTrigger.create({
    trigger: sw, start: 'top 8%', end: 'bottom top',
    toggleActions: 'play none none reverse', animation: tl,
  });

  contentParallax(sw, sl);
  entryFn(sw, sl);
  exitFade(sw, sl);
}

/* ─────────────────────────────────────────────────────────
   SLIDE 23 — END
───────────────────────────────────────────────────────── */
function slide_23() {
  const sw = $('sw-23'), sl = $('slide-23');
  const orba = q(sl,'.orb--a'), orbb = q(sl,'.orb--b');
  const title = q(sl,'.end__title'), rule = q(sl,'.end__rule');
  const qmark = q(sl,'.end__qmark'), qs_ = q(sl,'.end__qs');
  const contact = q(sl,'.end__contact');

  gsap.set(orba,    { scale: 0.35, opacity: 0 });
  gsap.set(orbb,    { scale: 0.35, opacity: 0 });
  gsap.set(title,   { opacity: 0, scale: 0.6, y: 20 });
  gsap.set(rule,    { scaleX: 0, transformOrigin: 'center' });
  gsap.set(qmark,   { opacity: 0, scale: 0, rotation: -22 });
  gsap.set(qs_,     { opacity: 0, y: 22 });
  gsap.set(contact, { opacity: 0, y: 22 });

  const tl = gsap.timeline({ paused: true });
  tl.to(orba,    { opacity: 0.28, scale: 1, duration: 0.75, ease: 'power2.out' });
  tl.to(orbb,    { opacity: 0.18, scale: 1, duration: 0.65, ease: 'power2.out' }, '<0.15');
  tl.to(title,   { opacity: 1, scale: 1, y: 0, duration: 0.7, ease: 'back.out(1.5)' }, '<0.1');
  tl.to(rule,    { scaleX: 1, duration: 0.5, ease: 'power2.out' }, '<0.32');
  tl.to(qmark,   { opacity: 1, scale: 1, rotation: 0, duration: 0.52, ease: 'back.out(2.5)' }, '<0.16');
  tl.to(qs_,     { opacity: 1, y: 0, duration: 0.38 }, '<0.16');
  tl.to(contact, { opacity: 1, y: 0, duration: 0.38 }, '<0.12');

  /* orb parallax */
  gsap.timeline({
    scrollTrigger: { trigger: sw, start: 'top bottom', end: 'bottom top', scrub: 2 }
  })
  .to(orba, { y: -55, ease: 'none' }, 0)
  .to(orbb, { y: -28, ease: 'none' }, 0);

  ScrollTrigger.create({
    trigger: sw, start: 'top 8%', end: 'bottom top',
    toggleActions: 'play none none reverse', animation: tl,
  });

  entryBlur(sw, sl);
  /* no exitFade on last slide */
}

/* ─────────────────────────────────────────────────────────
   CARD GRID
   4 glass cards (one an image). Cards pop in tilted, snap
   straight. Each card drifts at a unique parallax speed.
───────────────────────────────────────────────────────── */
function slide_CardGrid(swId, slId) {
  const sw     = $(swId), sl = $(slId);
  const header = q(sl, '.s-header');
  const title  = q(sl, '.cg-title');
  const cards  = qa(sl, '.cg-card');

  gsap.set(header, { x: -75, opacity: 0 });
  gsap.set(title,  { opacity: 0, y: 28 });
  /* stagger starting rotations for personality */
  const startRots = [-4, 4, -3, 5];
  cards.forEach((c, i) => gsap.set(c, {
    opacity: 0, y: 55, scale: 0.88, rotation: startRots[i],
  }));

  const tl = gsap.timeline({ paused: true });
  tl.to(header, { x: 0, opacity: 1, duration: 0.4, ease: 'power2.out' });
  tl.to(title,  { opacity: 1, y: 0, duration: 0.44, ease: 'power2.out' }, '<0.18');
  cards.forEach((c, i) =>
    tl.to(c, {
      opacity: 1, y: 0, scale: 1, rotation: 0,
      duration: 0.52, ease: 'back.out(1.5)',
    }, `<${i === 0 ? 0.2 : 0.15}`)
  );

  ScrollTrigger.create({
    trigger: sw, start: 'top 8%', end: 'bottom top',
    toggleActions: 'play none none reverse', animation: tl,
  });

  /* each card drifts at a different speed — creates 3-D depth in the grid */
  const drifts = [18, 42, 12, 55];
  const pTl = gsap.timeline({
    scrollTrigger: { trigger: sw, start: 'top top', end: 'bottom bottom', scrub: 1.8 }
  });
  cards.forEach((c, i) => pTl.to(c, { y: -drifts[i], ease: 'none' }, 0));
  if (title) pTl.to(title, { y: -10, ease: 'none' }, 0);

  entryScale(sw, sl);
  exitFade(sw, sl);
}

/* ─────────────────────────────────────────────────────────
   EDITORIAL ROWS
   Oversized product name anchors the slide. Rows enter
   with a line-draw accent bar, then content slides in.
───────────────────────────────────────────────────────── */
function slide_Editorial(swId, slId) {
  const sw       = $(swId), sl = $(slId);
  const header   = q(sl, '.s-header');
  const bigtitle = q(sl, '.ed-bigtitle');
  const subtitle = q(sl, '.ed-subtitle');
  const rows     = qa(sl, '.ed-row');

  gsap.set(header,   { x: -75, opacity: 0 });
  gsap.set(bigtitle, { opacity: 0, x: -80, skewX: 6 });
  gsap.set(subtitle, { opacity: 0, x: 40 });
  rows.forEach(r => {
    gsap.set(r, { opacity: 0, x: -50 });
    /* the ::before bar lives as a child element class */
  });

  const tl = gsap.timeline({ paused: true });
  tl.to(header,   { x: 0, opacity: 1, duration: 0.38, ease: 'power2.out' });
  tl.to(bigtitle, { opacity: 1, x: 0, skewX: 0, duration: 0.65, ease: 'power3.out' }, '<0.12');
  tl.to(subtitle, { opacity: 1, x: 0, duration: 0.38, ease: 'power2.out' }, '<0.35');
  rows.forEach((r, i) =>
    tl.to(r, { opacity: 1, x: 0, duration: 0.4, ease: 'power2.out' },
          `<${i === 0 ? 0.18 : 0.14}`)
  );

  ScrollTrigger.create({
    trigger: sw, start: 'top 8%', end: 'bottom top',
    toggleActions: 'play none none reverse', animation: tl,
  });

  /* parallax: big title drifts fastest, rows stagger behind */
  const pTl = gsap.timeline({
    scrollTrigger: { trigger: sw, start: 'top top', end: 'bottom bottom', scrub: 1.5 }
  });
  pTl.to(bigtitle, { y: -55, ease: 'none' }, 0);
  rows.forEach((r, i) => pTl.to(r, { y: -(8 + i * 10), ease: 'none' }, 0));

  entryClip(sw, sl);
  exitFade(sw, sl);
}

/* ─────────────────────────────────────────────────────────
   MAGAZINE STRIP
   Full-width image across top 44vh, Ken Burns on enter.
   Two-column content below. Image parallaxes slower than text.
───────────────────────────────────────────────────────── */
function slide_Magazine(swId, slId) {
  const sw      = $(swId), sl = $(slId);
  const header  = q(sl, '.s-header');
  const magImg  = q(sl, '.mag-image img');
  const title   = q(sl, '.mag-title');
  const date    = q(sl, '.mag-date');
  const bullets = qa(sl, '.mag-bullets li');

  gsap.set(magImg,  { scale: 1.1, y: '6%' });
  gsap.set(header,  { opacity: 0, y: 16 });
  gsap.set(title,   { opacity: 0, y: 36 });
  if (date) gsap.set(date, { opacity: 0 });
  bullets.forEach(b => gsap.set(b, { opacity: 0, x: 28 }));

  const tl = gsap.timeline({ paused: true });
  tl.to(magImg,  { scale: 1, y: '0%', duration: 1.1, ease: 'power2.out' });
  tl.to(header,  { opacity: 1, y: 0, duration: 0.38, ease: 'power2.out' }, '<0.35');
  tl.to(title,   { opacity: 1, y: 0, duration: 0.52, ease: 'power3.out' }, '<0.2');
  if (date) tl.to(date, { opacity: 1, duration: 0.3 }, '<0.25');
  bullets.forEach((b, i) =>
    tl.to(b, { opacity: 1, x: 0, duration: 0.36, ease: 'power2.out' },
          `<${i === 0 ? 0.2 : 0.13}`)
  );

  ScrollTrigger.create({
    trigger: sw, start: 'top 8%', end: 'bottom top',
    toggleActions: 'play none none reverse', animation: tl,
  });

  /* parallax: image crawls up slowly, text content faster */
  const pTl = gsap.timeline({
    scrollTrigger: { trigger: sw, start: 'top top', end: 'bottom bottom', scrub: 2 }
  });
  pTl.to(magImg, { y: '-14%', ease: 'none' }, 0);
  pTl.to(title,  { y: -28, ease: 'none' }, 0);
  pTl.to(q(sl, '.mag-bullets'), { y: -14, ease: 'none' }, 0);

  entryBlur(sw, sl);
  exitFade(sw, sl);
}

/* ─────────────────────────────────────────────────────────
   OVERLAP PANEL
   Image fills right 62%, revealed with a clip wipe.
   Glass panel slides in from left and overlaps the image.
───────────────────────────────────────────────────────── */
function slide_Overlap(swId, slId) {
  const sw      = $(swId), sl = $(slId);
  const header  = q(sl, '.s-header');
  const ovImg   = q(sl, '.ov-image');
  const imgEl   = q(sl, '.ov-image img');
  const panel   = q(sl, '.ov-panel');
  const title   = q(sl, '.ov-title');
  const lead    = q(sl, '.ov-lead');
  const bullets = qa(sl, '.ov-bullets li');

  gsap.set(ovImg,  { clipPath: 'inset(0 100% 0 0)' });
  gsap.set(panel,  { opacity: 0, x: -55 });
  /* header, title, lead, bullets hidden inside the panel */
  gsap.set(header, { x: -50, opacity: 0 });
  gsap.set(title,  { opacity: 0, y: 22 });
  if (lead) gsap.set(lead, { opacity: 0, y: 16 });
  bullets.forEach(b => gsap.set(b, { opacity: 0, x: -28 }));

  const tl = gsap.timeline({ paused: true });
  /* image clips in from right-to-left wipe */
  tl.to(ovImg,   { clipPath: 'inset(0 0% 0 0)', duration: 0.85, ease: 'power2.inOut' });
  /* panel slides in, slightly overlapping the image reveal */
  tl.to(panel,   { opacity: 1, x: 0, duration: 0.65, ease: 'power3.out' }, '<0.28');
  /* content cascades inside the panel */
  tl.to(header,  { x: 0, opacity: 1, duration: 0.38, ease: 'power2.out' }, '<0.18');
  tl.to(title,   { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' }, '<0.14');
  if (lead) tl.to(lead, { opacity: 1, y: 0, duration: 0.36 }, '<0.16');
  bullets.forEach((b, i) =>
    tl.to(b, { opacity: 1, x: 0, duration: 0.3 }, `<${i === 0 ? 0.14 : 0.12}`)
  );

  ScrollTrigger.create({
    trigger: sw, start: 'top 8%', end: 'bottom top',
    toggleActions: 'play none none reverse', animation: tl,
  });

  /* parallax: image drifts slower than panel (depth illusion) */
  const pTl = gsap.timeline({
    scrollTrigger: { trigger: sw, start: 'top top', end: 'bottom bottom', scrub: 1.8 }
  });
  if (imgEl) pTl.to(imgEl, { y: '-12%', ease: 'none' }, 0);
  pTl.to(panel, { y: -38, ease: 'none' }, 0);

  entryScale(sw, sl);
  exitFade(sw, sl);
}

/* ─────────────────────────────────────────────────────────
   SCROLL MARQUEE
   Big bold title. Below: a horizontal word ticker that
   scrolls left as the user scrolls through the track.
───────────────────────────────────────────────────────── */
function slide_Marquee(swId, slId) {
  const sw      = $(swId), sl = $(slId);
  const header  = q(sl, '.s-header');
  const title   = q(sl, '.mq-title');
  const lead    = q(sl, '.mq-lead');
  const tickerWrap = q(sl, '.mq-ticker-wrap');
  const ticker  = q(sl, '.mq-ticker');

  gsap.set(header, { x: -75, opacity: 0 });
  gsap.set(title,  { opacity: 0, y: 50 });
  if (lead) gsap.set(lead, { opacity: 0, y: 24 });
  if (tickerWrap) gsap.set(tickerWrap, { opacity: 0 });

  const tl = gsap.timeline({ paused: true });
  tl.to(header, { x: 0, opacity: 1, duration: 0.4, ease: 'power2.out' });
  tl.to(title,  { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out' }, '<0.2');
  if (lead) tl.to(lead, { opacity: 1, y: 0, duration: 0.42, ease: 'power2.out' }, '<0.28');
  if (tickerWrap) tl.to(tickerWrap, { opacity: 1, duration: 0.4 }, '<0.22');

  ScrollTrigger.create({
    trigger: sw, start: 'top 8%', end: 'bottom top',
    toggleActions: 'play none none reverse', animation: tl,
  });

  /* scroll-driven ticker: moves left across the full scroll range */
  if (ticker) {
    /* ticker has 2 identical sets so the loop appears seamless */
    const oneSetWidth = ticker.querySelector('.mq-ticker__set').scrollWidth;
    gsap.fromTo(ticker,
      { x: 0 },
      { x: -oneSetWidth, ease: 'none',
        scrollTrigger: {
          trigger: sw, start: 'top top', end: 'bottom bottom', scrub: 1,
        }
      }
    );
  }

  /* title parallax: drifts upward as you scroll into the track */
  const pTl = gsap.timeline({
    scrollTrigger: { trigger: sw, start: 'top top', end: 'bottom bottom', scrub: 1.5 }
  });
  if (title) pTl.to(title, { y: -60, ease: 'none' }, 0);
  if (lead)  pTl.to(lead,  { y: -28, ease: 'none' }, 0);

  entryBlur(sw, sl);
  exitFade(sw, sl);
}

/* ─────────────────────────────────────────────────────────
   FEATURE LIST
   Numbered rows — each item's accent bar line-draws in
   before the text reveals. Image panel on the right.
───────────────────────────────────────────────────────── */
function slide_FeatureList(swId, slId) {
  const sw     = $(swId), sl = $(slId);
  const header = q(sl, '.s-header');
  const items  = qa(sl, '.fl-item');
  const bars   = qa(sl, '.fl-item__bar');
  const frame  = q(sl, '.fl-frame');
  const imgEl  = frame ? q(frame, 'img') : null;

  gsap.set(header, { x: -75, opacity: 0 });
  items.forEach(item => gsap.set(item, { opacity: 0, x: -55 }));
  bars.forEach(bar  => gsap.set(bar,  { scaleX: 0 }));
  if (frame) gsap.set(frame, { opacity: 0, y: 40, scale: 0.95 });

  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.out' } });
  tl.to(header, { x: 0, opacity: 1, duration: 0.4 });
  items.forEach((item, i) => {
    const bar = bars[i];
    /* accent line draws across, then row content slides in */
    tl.to(bar,  { scaleX: 1, duration: 0.28, ease: 'power2.inOut' },
          `<${i === 0 ? 0.2 : 0.13}`);
    tl.to(item, { opacity: 1, x: 0, duration: 0.38 }, '<0.06');
  });
  if (frame) tl.to(frame, {
    opacity: 1, y: 0, scale: 1, duration: 0.58, ease: 'back.out(1.2)'
  }, '<0.3');

  ScrollTrigger.create({
    trigger: sw, start: 'top 8%', end: 'bottom top',
    toggleActions: 'play none none reverse', animation: tl,
  });

  /* parallax: items stagger at escalating speeds */
  const pTl = gsap.timeline({
    scrollTrigger: { trigger: sw, start: 'top top', end: 'bottom bottom', scrub: 1.5 }
  });
  items.forEach((item, i) => pTl.to(item, { y: -(12 + i * 12), ease: 'none' }, 0));
  if (imgEl) pTl.to(imgEl, { y: '-10%', ease: 'none' }, 0);

  entryClip(sw, sl);
  exitFade(sw, sl);
}

/* ─────────────────────────────────────────────────────────
   FULLBLEED SLIDES
   Image fills entire viewport. Text sits at the bottom and
   flows upward (fast y drift) while the image barely moves
   (slow y drift) — depth from two layers at different speeds.
───────────────────────────────────────────────────────── */
function slide_Fullbleed(swId, slId) {
  const sw     = $(swId), sl = $(slId);
  const fbImg  = q(sl, '.fb-img img');
  const fbCont = q(sl, '.fb-content');
  const header = q(sl, '.s-header');
  const title  = q(sl, '.fb-title');
  const bullets = qa(sl, '.fb-bullets li');

  /* initial states */
  gsap.set(fbImg,   { scale: 1.08 });
  gsap.set(header,  { opacity: 0, y: 20 });
  gsap.set(title,   { opacity: 0, y: 70 });
  bullets.forEach(b => gsap.set(b, { opacity: 0, y: 32 }));

  /* auto-play entrance: Ken Burns zoom → text rises up from below */
  const tl = gsap.timeline({ paused: true });
  tl.to(fbImg,  { scale: 1, duration: 1.4, ease: 'power2.out' });
  tl.to(header, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }, '<0.3');
  tl.to(title,  { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, '<0.22');
  bullets.forEach((b, i) =>
    tl.to(b, { opacity: 1, y: 0, duration: 0.38, ease: 'power2.out' },
          `<${i === 0 ? 0.2 : 0.14}`)
  );

  ScrollTrigger.create({
    trigger: sw, start: 'top 8%', end: 'bottom top',
    toggleActions: 'play none none reverse', animation: tl,
  });

  /* parallax scroll: text rises fast, image drifts slowly — creates depth */
  gsap.timeline({
    scrollTrigger: { trigger: sw, start: 'top top', end: 'bottom bottom', scrub: 1.8 }
  })
  .to(fbImg,  { y: '-10%', ease: 'none' }, 0)   /* slow — image stays behind */
  .to(fbCont, { y: -90,    ease: 'none' }, 0);  /* fast — text flows upward */

  exitFade(sw, sl);
}

/* ─────────────────────────────────────────────────────────
   WHEEL TEXT SLIDES
   Bullets spin into view on the X-axis like a drum wheel,
   then the entire stage rotates out as you scroll away.
───────────────────────────────────────────────────────── */
function slide_WheelText(swId, slId) {
  const sw     = $(swId), sl = $(slId);
  const header = q(sl, '.s-header');
  const title  = q(sl, '.wheel-title');
  const items  = qa(sl, '.wheel-item');
  const frame  = q(sl, '.wheel-frame');
  const frameImg = frame ? q(frame, 'img') : null;
  const stage  = q(sl, '.wheel-stage');

  /* initial states */
  gsap.set(header, { x: -75, opacity: 0 });
  gsap.set(title,  { y: 30 }); /* opacity:0 already in CSS; provide y offset for rise */
  /* items start face-down (rotateX 90° = bottom of the drum facing viewer) */
  items.forEach(item =>
    gsap.set(item, { rotateX: 90, opacity: 0, transformOrigin: 'center top' })
  );
  if (frame) gsap.set(frame, { opacity: 0, x: 50, scale: 0.95 });

  /* auto-play: header slides in, title rises, each item flips up in sequence */
  const tl = gsap.timeline({ paused: true });
  tl.to(header, { x: 0, opacity: 1, duration: 0.42, ease: 'power2.out' });
  tl.to(title,  { opacity: 1, y: 0, duration: 0.48, ease: 'power3.out' }, '<0.18');
  items.forEach((item, i) =>
    tl.to(item, {
      rotateX: 0, opacity: 1,
      duration: 0.55, ease: 'back.out(1.3)',
      transformOrigin: 'center top',
    }, `<${i === 0 ? 0.28 : 0.22}`)
  );
  if (frame)
    tl.to(frame, { opacity: 1, x: 0, scale: 1, duration: 0.6, ease: 'power2.out' }, '<0.35');

  ScrollTrigger.create({
    trigger: sw, start: 'top 8%', end: 'bottom top',
    toggleActions: 'play none none reverse', animation: tl,
  });

  /* scroll exit: stage drums away (rotateX negative = top of drum faces viewer) */
  if (stage) {
    gsap.timeline({
      scrollTrigger: {
        trigger: sw, start: 'bottom bottom', end: 'bottom top', scrub: 1.5
      }
    })
    .to(stage, {
      rotateX: -50, opacity: 0, y: -50,
      ease: 'none', transformOrigin: 'center top',
    }, 0);
  }

  /* image parallax within the frame */
  if (frameImg) {
    gsap.fromTo(frameImg,
      { y: '8%' }, { y: '-8%', ease: 'none',
        scrollTrigger: { trigger: sw, start: 'top bottom', end: 'bottom top', scrub: 2 }
      }
    );
  }

  entryBlur(sw, sl);
  exitFade(sw, sl);
}

/* ─────────────────────────────────────────────────────────
   SIDE NAV
───────────────────────────────────────────────────────── */
function initSideNav() {
  const items = document.querySelectorAll('.side-nav__item');
  items.forEach(item => {
    const track = $('sw-' + item.dataset.target.replace('slide-', ''));
    if (!track) return;
    ScrollTrigger.create({
      trigger: track, start: 'top 55%', end: 'bottom 45%',
      onEnter: () => activate(item), onEnterBack: () => activate(item),
    });
    item.addEventListener('click', () => track.scrollIntoView({ behavior: 'smooth' }));
  });
  function activate(el) {
    items.forEach(i => i.classList.remove('is-active'));
    el.classList.add('is-active');
  }
  items[0]?.classList.add('is-active');
}

/* ─────────────────────────────────────────────────────────
   INIT — assign specific animation styles per slide
───────────────────────────────────────────────────────── */
function init() {
  slide_1();

  /* ── intros — each uses a different entry transition ── */
  slide_Intro('sw-2',  'slide-2',  entryScale);
  slide_Intro('sw-5',  'slide-5',  entryClip);
  slide_Intro('sw-8',  'slide-8',  entryBlur);
  slide_Intro('sw-11', 'slide-11', entryScale);
  slide_Intro('sw-14', 'slide-14', entryClip);
  slide_Intro('sw-18', 'slide-18', entryBlur);
  slide_Intro('sw-20', 'slide-20', entryScale);

  /* ── new layout types (each used 1-2 times max) ── */
  slide_CardGrid('sw-3',  'slide-3');
  slide_Editorial('sw-4', 'slide-4');
  slide_WheelText('sw-7', 'slide-7');
  slide_WheelText('sw-9', 'slide-9');
  slide_Fullbleed('sw-10', 'slide-10');
  slide_Magazine('sw-12', 'slide-12');
  slide_Overlap('sw-13',  'slide-13');
  slide_Fullbleed('sw-15', 'slide-15');
  slide_Marquee('sw-16',  'slide-16');
  slide_FeatureList('sw-17', 'slide-17');

  /* ── split ── */
  slide_Split('sw-6', 'slide-6', {
    bulletDir: 'left', frameDir: 'clip-right', titleStyle: 'scale', entryFn: entryBlur,
  });
  slide_Split('sw-7b', 'slide-7b', {
    bulletDir: 'left', frameDir: 'clip-right', titleStyle: 'scale', entryFn: entryBlur,
  });

  /* ── stats ── */
  slide_19();

  /* ── takeaways — alternating card directions ── */
  slide_Takeaways('sw-21', 'slide-21', { alternate: true,  entryFn: entryClip });
  slide_Takeaways('sw-22', 'slide-22', { alternate: true,  entryFn: entryBlur });

  /* ── end ── */
  slide_23();

  initSideNav();
  ScrollTrigger.refresh();
}

window.addEventListener('load', init);
