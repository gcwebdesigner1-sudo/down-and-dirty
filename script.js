// Hero: the vacuum lady cleans the room as you scroll, and dirties it again on the way back up
(() => {
  const $ = id => document.getElementById(id);
  const hero = $('hero'), room = $('room'), dirty = $('dirty'), lady = $('lady'), cv = $('dust'), cx = cv.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const NOZZLE = .93; // where the vacuum head sits across the picture
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const bits = Array.from({ length: 190 }, () => ({ x: rnd(), y: rnd() ** .8, r: 1.2 + rnd() ** 2 * 4, a: rnd() * 6.3, k: rnd(), s: rnd() < .3 }));
  let W, H, D, LW, LH, start = 0, cur = null, raf = 0;

  function size() {
    const b = room.getBoundingClientRect();
    W = b.width; H = b.height; D = Math.min(devicePixelRatio || 1, 2);
    LW = lady.offsetWidth; LH = lady.offsetHeight;
    cv.width = W * D; cv.height = H * D;
    kick();
  }
  function goal() {
    if (still.matches) return .5;
    const run = hero.offsetHeight - innerHeight;
    const p = Math.min(1, Math.max(0, scrollY / run));
    return Math.min(1, p / .9);
  }
  function draw(t) {
    const from = Math.max(LW * .62, W * .3), to = W + LW * 1.05;
    const x = from * start + (to - from) * t - (1 - start) * LW * .2; // vacuum head, in px
    const bob = still.matches ? 0 : Math.sin(x / 38) * 3;
    lady.style.transform = `translate3d(${x - LW * NOZZLE}px,${bob}px,0) rotate(${bob * .25}deg)`;
    dirty.style.setProperty('--x', x + 'px');
    cx.setTransform(D, 0, 0, D, 0, 0); cx.clearRect(0, 0, W, H);
    const hy = H - innerHeight * .035 - 8, reach = Math.max(110, W * .13);
    for (const b of bits) {
      const bx = b.x * W, by = H * (.56 + b.y * .42), d = bx - x;
      if (d < 0) continue;
      const pull = d < reach ? (1 - d / reach) ** 2 : 0;
      const px = bx + (x - bx) * pull, py = by + (hy - by) * pull - Math.sin(pull * 3.14) * 34 * b.k;
      const r = b.r * (1 - pull * .75) * (.6 + b.y * .7);
      cx.save(); cx.translate(px, py); cx.rotate(b.a + pull * 5);
      cx.fillStyle = b.s ? '#cbb79a' : '#1d1613'; cx.globalAlpha = .85;
      cx.beginPath(); cx.ellipse(0, 0, r, r * (.35 + b.k * .45), 0, 0, 6.3); cx.fill(); cx.restore();
    }
  }
  function tick() {
    raf = 0;
    const g = goal(); if (cur === null) cur = g;
    cur += (g - cur) * .14; if (Math.abs(g - cur) < .0004) cur = g;
    if (start < 1) start = still.matches ? 1 : Math.min(1, start + Math.max(.006, (1 - start) * .035));
    draw(cur);
    if (cur !== g || start < 1) kick();
  }
  function kick() { if (!raf) raf = requestAnimationFrame(tick); }
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', size);
  still.addEventListener('change', size);
  lady.complete ? size() : lady.addEventListener('load', size);
})();

// Before and after slider
(() => {
  const ba = document.getElementById('ba'), r = ba.querySelector('input');
  r.addEventListener('input', () => ba.style.setProperty('--p', r.value + '%'));
})();

// Quote questions
const PHONE = '+13603381014';
const questions = [
  { key: 'Job', ask: 'What do you need cleaned?', answers: ['Regular house cleaning', 'One-time deep clean', 'Move-in or move-out', 'Office or store', 'Car detailing', 'Something else'] },
  { key: 'Size', ask: 'How big is the job?', answers: ['Small: 1 or 2 bedrooms, or one car', 'Medium: 3 bedrooms', 'Large: 4 bedrooms or more', 'Not sure'] },
  { key: 'When', ask: 'When do you need it?', answers: ['This week', 'In the next 2 weeks', 'Later', 'Just getting prices'] },
  { key: 'Extra', ask: 'Anything we should know?', answers: ['I want green cleaning', "I'm 55+ or active military", 'Both of those', 'Nothing extra'] },
];
const box = document.getElementById('ask'), picked = [];
function make(tag, props, ...kids) { const el = Object.assign(document.createElement(tag), props); el.append(...kids); return el; }
function show(i, focus) {
  if (i === questions.length) return showEnd(focus);
  const q = questions[i], title = make('h3', { tabIndex: -1, textContent: q.ask }), list = make('div', { className: 'answers' });
  for (const a of q.answers) {
    const b = make('button', { type: 'button', textContent: a });
    b.setAttribute('aria-pressed', picked[i] === a);
    b.onclick = () => { picked[i] = a; const n = questions.findIndex((_, k) => !picked[k]); show(n < 0 ? questions.length : n, true); };
    list.append(b);
  }
  box.replaceChildren(make('p', { className: 'step', textContent: `Question ${i + 1} of ${questions.length}` }), title, list);
  if (i) box.append(make('button', { type: 'button', className: 'plain', textContent: 'Go back', onclick: () => show(i - 1, true) }));
  if (focus) title.focus({ preventScroll: true });
}
function showEnd(focus) {
  const text = "Hi Desi, I'd like a quote.\n" + questions.map((q, i) => `${q.key}: ${picked[i]}`).join('\n');
  const title = make('h3', { tabIndex: -1, textContent: 'Send this to Desi' }), sum = make('ul', { className: 'sum' });
  questions.forEach((q, i) => {
    const c = make('button', { type: 'button', className: 'plain', textContent: 'Change', onclick: () => show(i, true) });
    c.setAttribute('aria-label', `Change ${q.key.toLowerCase()}`);
    sum.append(make('li', {}, make('span', { textContent: q.key }), picked[i], c));
  });
  const enc = encodeURIComponent(text);
  box.replaceChildren(title, sum, make('div', { className: 'send' },
    make('a', { className: 'btn big', textContent: 'Text it', href: `sms:${PHONE}?&body=${enc}` }),
    make('a', { className: 'btn big alt', textContent: 'Email it', href: `mailto:desi@dndclean.com?subject=${encodeURIComponent('Cleaning quote')}&body=${enc}` })),
    make('p', { className: 'note', textContent: 'Your answers are filled in for you. Add your address if you like, then press send.' }));
  if (focus) title.focus({ preventScroll: true });
}
show(0);
document.querySelectorAll('[data-pick]').forEach(a => a.addEventListener('click', () => { picked[0] = a.dataset.pick; show(1); }));
