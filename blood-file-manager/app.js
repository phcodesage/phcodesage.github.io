// The working copy of the window, plus the copy buttons and tabs.
const KINDS = {"folder": ["folder", "#ff4258"], "app": ["app", "#cdb8ff"], "image": ["image", "#4fd1a5"], "video": ["video", "#b48aff"], "audio": ["audio", "#ff8fd0"], "pdf": ["PDF or book", "#ff8a5c"], "document": ["document", "#7db7ff"], "spreadsheet": ["spreadsheet", "#6fce6f"], "slides": ["slides", "#ffb53c"], "code": ["code", "#5ad4e6"], "data": ["data", "#ffe6a3"], "archive": ["archive", "#d9a679"], "font": ["font", "#f1d5e3"], "installer": ["installer", "#9fb4c7"], "file": ["file", "#a8a29a"]};
const f = (name, kind, size = '') => ({ name, kind, size });
const d = (name, ...items) => ({ name, kind: 'folder', size: '', items });
const make = () => d('/', d('Users', d('you',
  d('Photos', d('Summer', f('beach.jpg', 'image', '3.1 MB'), f('kites.jpg', 'image', '2.7 MB'), f('waves.mov', 'video', '48.2 MB')), f('cat asleep.heic', 'image', '1.8 MB'), f('cat awake.heic', 'image', '2.0 MB')),
  d('Recipes', f('adobo.md', 'document', '2.1 KB'), f('bread.pdf', 'pdf', '310 KB'), f('sinigang.md', 'document', '1.7 KB')),
  d('Work', d('Empty folder'), f('hours.csv', 'spreadsheet', '12 KB'), f('logo.svg', 'image', '4.4 KB'), f('site.zip', 'archive', '6.8 MB')),
  f('.zshrc', 'file', '1.2 KB'), f('backup.tar.gz', 'archive', '578 KB'), f('Birthday video.mp4', 'video', '91.4 MB'),
  f('Budget 2026.xlsx', 'spreadsheet', '690 KB'), f('config.json', 'data', '4.1 KB'), f('Cover letter.docx', 'document', '32 KB'),
  f('Field recording.wav', 'audio', '12.6 MB'), f('hello.blood', 'code', '492 B'), f('Inter.ttf', 'font', '173 KB'),
  f('Installer.dmg', 'installer', '66.7 MB'), f('Pitch deck.key', 'slides', '8.3 MB'), f('Rent contract.pdf', 'pdf', '204 KB'))));

const win = document.querySelector('.window');
const list = win.querySelector('.rows'), crumbs = win.querySelector('.crumbs');
const [count, note] = win.querySelectorAll('.status span');
let root = make(), path = ['Users', 'you'], sel = -1, hidden = false;

const folder = () => path.reduce((at, name) => at.items.find(i => i.name === name), root);
const shown = () => folder().items.filter(i => hidden || !i.name.startsWith('.'));
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
const does = name => win.querySelector(`[data-do="${name}"]`);

function icon(kind) {
  const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'), use = document.createElementNS(ns, 'use');
  svg.setAttribute('aria-hidden', 'true'); use.setAttribute('href', `#i-${kind}`); svg.append(use); return svg;
}

function draw(message = '') {
  const items = shown();
  list.replaceChildren(...items.map((item, ix) => {
    const li = el('li'), [label, colour] = KINDS[item.kind];
    li.id = `row-${ix}`; li.setAttribute('role', 'option'); li.setAttribute('aria-selected', ix === sel); li.style.setProperty('--c', colour);
    li.append(icon(item.kind), el('span', item.name, 'name'), el('span', label, 'kind'), el('span', item.size, 'size'));
    li.addEventListener('click', () => ix === sel ? open() : pick(ix));
    return li;
  }));
  if (!items.length) { const li = el('li', 'this folder is empty.', 'empty'); li.setAttribute('role', 'option'); li.setAttribute('aria-disabled', 'true'); list.append(li); }
  sel < 0 ? list.removeAttribute('aria-activedescendant') : list.setAttribute('aria-activedescendant', `row-${sel}`);
  crumbs.replaceChildren(...['/', ...path].flatMap((name, ix) => {
    const b = el('button', name); b.type = 'button'; b.addEventListener('click', () => go(path.slice(0, ix)));
    if (ix === path.length) b.setAttribute('aria-current', 'page');
    return ix > 1 ? [el('span', '/'), b] : [b];
  }));
  does('up').disabled = !path.length; does('trash').disabled = sel < 0; does('hidden').setAttribute('aria-pressed', hidden);
  count.textContent = items.length === 1 ? '1 item' : `${items.length} items`; note.textContent = message;
}
function show() {
  const li = list.children[sel]; if (!li) return;
  const top = li.offsetTop - list.offsetTop;
  if (top < list.scrollTop) list.scrollTop = top; else if (top + li.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = top + li.offsetHeight - list.clientHeight;
}
function pick(ix) { const top = list.scrollTop; sel = ix; draw(); list.scrollTop = top; show(); }
function go(to, from) { path = to; sel = from ? shown().findIndex(i => i.name === from) : -1; list.scrollTop = 0; draw(); show(); }
function up() { if (path.length) go(path.slice(0, -1), path.at(-1)); }
function open() {
  const item = shown()[sel]; if (!item) return;
  if (item.kind === 'folder') go([...path, item.name]);
  else { const top = list.scrollTop; draw(`the real app would open ${item.name} now.`); list.scrollTop = top; }
}
function trash() {
  const item = shown()[sel]; if (!item) return;
  const at = folder(); at.items.splice(at.items.indexOf(item), 1);
  sel = Math.min(sel, shown().length - 1); const top = list.scrollTop; draw(`moved ${item.name} to the Trash.`); list.scrollTop = top;
}
const actions = { up, trash, home: () => go(['Users', 'you']), back: () => { root = make(); go(['Users', 'you']); note.textContent = 'everything is back.'; }, hidden: () => { hidden = !hidden; sel = -1; draw(); } };
win.querySelectorAll('[data-do]').forEach(b => b.addEventListener('click', () => actions[b.dataset.do]()));
list.addEventListener('keydown', e => {
  const cmd = e.metaKey || e.ctrlKey, last = shown().length - 1;
  if (e.key === 'ArrowUp' && cmd) up();
  else if (e.key === 'ArrowDown' && cmd || e.key === 'Enter') open();
  else if (e.key === 'ArrowDown') { if (last >= 0) pick(Math.min(sel + 1, last)); }
  else if (e.key === 'ArrowUp') { if (last >= 0) pick(Math.max(sel - 1, 0)); }
  else if (e.key === 'Backspace' && cmd) trash();
  else return;
  e.preventDefault();
});
draw();

const tabs = [...document.querySelectorAll('[role="tab"]')];
function choose(tab) {
  tabs.forEach(t => { const on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; document.getElementById(t.getAttribute('aria-controls')).hidden = !on; });
}
tabs.forEach((t, ix) => {
  t.addEventListener('click', () => choose(t));
  t.addEventListener('keydown', e => { if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return; const next = tabs[(ix + 1) % tabs.length]; choose(next); next.focus(); });
});
document.querySelectorAll('.command').forEach(b => b.addEventListener('click', async () => {
  const label = b.querySelector('span');
  try { await navigator.clipboard.writeText(b.querySelector('code').textContent); label.textContent = 'copied'; }
  catch { getSelection().selectAllChildren(b.querySelector('code')); label.textContent = 'selected'; }
  setTimeout(() => { label.textContent = 'copy'; }, 1800);
}));
