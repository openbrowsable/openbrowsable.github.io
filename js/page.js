// The parts further down that answer to you: sharing a tab, the question window, the setup steps, the face at the end.
{
  const $ = id => document.getElementById(id), all = (s, p = document) => [...p.querySelectorAll(s)];

  // The film. Nothing of it loads until somebody wants to see it.
  const film = $('film'), parts = all('#parts button');
  const play = at => {
    $('play').hidden = true;
    film.controls = true;
    film.play().catch(() => {});
    const jump = () => { film.currentTime = at; };
    if (at !== undefined) film.readyState ? jump() : film.addEventListener('loadedmetadata', jump, { once: true });
    film.scrollIntoView({ block: 'nearest' });
  };
  film.controls = false;
  $('play').hidden = false;
  $('play').onclick = () => { play(); film.focus({ preventScroll: true }); };
  parts.forEach(b => { b.onclick = () => play(Number(b.dataset.at)); });
  film.ontimeupdate = () => {
    const now = parts.findLast(b => film.currentTime >= b.dataset.at - .05);
    parts.forEach(b => b.setAttribute('aria-current', b === now));
  };

  // Sharing a tab.
  let shared = false;
  $('swap').onclick = () => {
    shared = !shared;
    (shared ? $('cgrp') : $('own')).append($('staging'));
    $('staging').classList.toggle('moved', shared);
    $('swap').textContent = shared ? 'Drag it back out' : 'Drag “Staging site” into Claude Code';
    $('csees').textContent = shared ? 'Sees two tabs: Your cart and Staging site.' : 'Sees one tab: Your cart.';
  };

  // Answering the question.
  const answer = (text, order, open) => () => {
    $('said').textContent = '└ ' + text;
    $('order').textContent = order;
    $('pop').hidden = !open;
    $('again').hidden = open;
    (open ? $('yes') : $('again')).focus({ preventScroll: true });
  };
  $('yes').onclick = answer('Clicked button "Place order". Changed: button "Order placed"', 'Order placed', false);
  $('no').onclick = answer('The user said no to "Place order", so it was not pressed. Do not try another way. Ask them how to go on.', 'Place order', false);
  $('again').onclick = answer('Waiting for your answer…', 'Place order', true);

  // Setup.
  const START = { command: 'npx', args: ['-y', 'openbrowsable@latest', 'mcp'] };
  const show = config => JSON.stringify(config, null, 2).replace(/\[\s+([^\]]+?)\s+\]/g, (_, list) => `[${list.replace(/\s*\n\s*/g, ' ')}]`);
  const HOW = [
    ['Run this in a terminal.', 'claude mcp add --scope user openbrowsable npx openbrowsable@latest mcp'],
    ['Or add this to mcp.json in the .cursor folder in your home folder.', show({ mcpServers: { openbrowsable: START } }),
      'Add to Cursor', `cursor://anysphere.cursor-deeplink/mcp/install?name=openbrowsable&config=${encodeURIComponent(btoa(JSON.stringify(START)))}`],
    ['Or run “MCP: Open User Configuration” and add this.', show({ servers: { openbrowsable: START } }),
      'Add to VS Code', `vscode:mcp/install?${encodeURIComponent(JSON.stringify({ name: 'openbrowsable', ...START }))}`],
    ['Add this to Antigravity’s mcp_config.json.', show({ mcpServers: { openbrowsable: START } })],
    ['Add this to opencode.json.', show({ mcp: { servers: { openbrowsable: { type: 'local', command: [START.command, ...START.args] } } } })],
  ];
  const picks = all('#which button');
  picks.forEach((b, i) => { b.onclick = () => {
    picks.forEach(x => x.setAttribute('aria-pressed', x === b));
    const [where, text, label, link] = HOW[i];
    $('where').textContent = where;
    $('c2').textContent = text;
    $('c2').classList.toggle('wrap', i === 0);
    $('one').hidden = !link;
    if (link) { $('one').textContent = label; $('one').href = link; }
  }; });
  all('[data-copy]').forEach(b => { const label = b.textContent; b.onclick = async () => {
    try { await navigator.clipboard.writeText($(b.dataset.copy).textContent); b.textContent = 'Copied'; }
    catch { getSelection().selectAllChildren($(b.dataset.copy)); b.textContent = 'Selected'; }
    setTimeout(() => { b.textContent = label; }, 1600);
  }; });

  // The face at the end of the page looks at the mouse.
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) addEventListener('pointermove', e => {
    const r = $('look').ownerSVGElement.getBoundingClientRect(), x = e.clientX - r.x - r.width * .55, y = e.clientY - r.y - r.height * .7;
    const far = Math.hypot(x, y) || 1, k = Math.min(1, far / 160);
    $('look').style.transform = `translate(${(x / far * 9 * k).toFixed(1)}px, ${(y / far * 7 * k).toFixed(1)}px)`;
  });
}
