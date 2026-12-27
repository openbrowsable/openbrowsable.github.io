// The picture at the top: three agents take turns in one Chrome window.
// A plain script in a block, not a module, so the page also works when opened from disk.
{
  const $ = id => document.getElementById(id), all = (s, p = document) => [...p.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

  // Each agent's story is a number of steps. at(k) sets the page as it is at step k.
  const STORY = [
    { name: 'Claude Code', url: 'localhost:3000/cart', c: 'var(--claude)', last: 7, aim: { 1: 'code', 2: 'apply', 5: 'code', 6: 'apply' }, press: [2, 6], at(k) {
      const typed = k > 0 && k < 4 || k > 4, bad = k > 1 && k < 4;
      $('code').textContent = typed ? 'SAVE20' : 'Promo code';
      $('code').style.color = typed ? '' : '#80868b';
      $('total').textContent = 'Total ' + (bad ? '$NaN' : k > 5 ? '$43.20' : '$54.00');
      $('total').classList.toggle('bad', bad);
    } },
    { name: 'Antigravity', url: 'localhost:5173/signup', c: 'var(--anti)', last: 5, aim: { 1: 'create', 4: 'create' }, press: [4], at(k) {
      $('cookie').classList.toggle('ok', k > 2);
      for (const e of all('h4,.form', $('p1'))) e.style.translate = k > 2 ? '0 36px' : '';
      $('inbox').textContent = k > 3 ? 'Check your inbox' : '';
    } },
    { name: 'opencode', url: 'localhost:8080/board', c: 'var(--open)', last: 3, aim: { 1: 'card', 2: 'card' }, press: [1], at(k) {
      if (k > 1) $('done').append($('card')); else $('doing').querySelector('b').after($('card'));
      $('count').textContent = k > 1 ? '1 card done' : '0 cards done';
    } },
  ];
  const terms = all('.term'), groups = all('.grp', $('win')), pages = [0, 1, 2].map(i => $('p' + i));
  let who = 0, step = 3, playing = !calm, seen = true, timer = 0;

  const point = () => {
    const s = STORY[who];
    let k = step;
    while (k > 0 && !s.aim[k]) k--;
    const v = $('view').getBoundingClientRect(), e = $(s.aim[k] ?? s.aim[1]).getBoundingClientRect();
    const [x, y] = k ? [e.x - v.x + e.width * .6, e.y - v.y + e.height * .55] : [v.width * .7, v.height * .6];
    $('mouse').style.transform = `translate(${x}px,${y}px)`;
    $('mouse').classList.toggle('down', s.press.includes(step));
    if (s.press.includes(step)) setTimeout(() => $('mouse').classList.remove('down'), 650);
  };
  const wires = () => {
    const o = $('scene').getBoundingClientRect(), h = $('hub').querySelector('svg').getBoundingClientRect(), w = $('win').getBoundingClientRect();
    const hx = h.x + h.width / 2 - o.x, hy = h.y + h.height / 2 - o.y, flat = w.y > h.bottom;
    $('wires').innerHTML = terms.map((t, i) => {
      const r = t.getBoundingClientRect();
      if (!r.width) return '';
      const x = r.right - o.x, y = r.y - o.y + r.height / 2;
      return `<path class="${i === who ? 'on' : ''}" d="${flat ? `M${hx} ${r.bottom - o.y}V${hy}` : `M${x} ${y}C${x + 40} ${y} ${hx - 60} ${hy} ${hx} ${hy}`}"/>`;
    }).join('') + `<path class="on" d="${flat ? `M${hx} ${hy}V${w.y - o.y}` : `M${hx} ${hy}H${w.x - o.x}`}"/>`;
  };
  const draw = () => {
    const s = STORY[who];
    s.at(step);
    terms.forEach((t, i) => {
      t.classList.toggle('on', i === who);
      for (const p of all('[data-k]', t)) p.hidden = i === who && p.dataset.k > step;
      const log = t.querySelector('.log');
      log.scrollTop = log.scrollHeight;
    });
    groups.forEach((g, i) => g.classList.toggle('on', i === who));
    pages.forEach((p, i) => p.classList.toggle('on', i === who));
    all('.under [data-a]').forEach(b => b.setAttribute('aria-pressed', b.dataset.a == who));
    $('url').textContent = s.url;
    $('who').textContent = s.name;
    $('view').style.setProperty('--c', s.c);
    // The logo looks at the browser while a tool is at work, and at the agent otherwise.
    $('eyes').style.transform = `translate(${s.aim[step] ? 16 : -12}px,0)`;
    point();
    wires();
  };
  const next = () => {
    clearTimeout(timer);
    $('scene').classList.toggle('still', !playing);
    if (!playing || !seen || document.hidden) return;
    timer = setTimeout(() => {
      if (step < STORY[who].last) step++;
      else { who = (who + 1) % 3; step = 0; }
      draw();
      next();
    }, step === STORY[who].last ? 3600 : step === 0 ? 1300 : 1900);
  };
  all('[data-a]').forEach(b => { b.onclick = () => { who = +b.dataset.a; step = playing ? 0 : STORY[who].last; draw(); next(); }; });
  const label = () => { $('pause').textContent = playing ? 'Pause' : 'Play'; };
  $('pause').onclick = () => { playing = !playing; label(); next(); };
  document.addEventListener('visibilitychange', next);
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; next(); });
  io.observe($('scene'));
  const ro = new ResizeObserver(() => { for (const l of all('.log')) l.scrollTop = l.scrollHeight; point(); wires(); });
  [$('scene'), ...terms].forEach(e => ro.observe(e));
  label(); draw(); next();
}
