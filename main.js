import { SETS } from './data/index.js';
import { buildPanel } from './cards.js';
import * as api from './auth.js';

const $ = (id) => document.getElementById(id);
const GUEST = 'cfop.done'; // progress of a visitor who is not logged in
const byId = Object.fromEntries(SETS.map((s) => [s.id, s]));
const state = { done: new Set(), user: null, accounts: false };

// ---------- progress ("Đã thuộc") ----------
const readGuest = () => { try { return new Set(JSON.parse(localStorage.getItem(GUEST) || '[]')); } catch { return new Set(); } };
const writeGuest = () => { try { localStorage.setItem(GUEST, JSON.stringify([...state.done])); } catch { /* storage blocked */ } };
const count = (ids) => `${ids.filter((i) => state.done.has(i)).length}/${ids.length} đã thuộc`;

function paint() {
  document.querySelectorAll('.done').forEach((b) => {
    const on = state.done.has(b.dataset.id);
    b.setAttribute('aria-pressed', on);
    b.textContent = on ? '✓ Đã thuộc' : 'Đã thuộc';
  });
  document.querySelectorAll('[data-ids]').forEach((el) => { el.textContent = count(el.dataset.ids.split(',')); });
  for (const s of SETS) {
    const small = $('t-' + s.id).querySelector('small');
    small.textContent = count(s.groups.flatMap((g) => g[2].map((c) => c[0])));
  }
}

let timer = 0;
function persist() {
  if (!state.user) return writeGuest();
  const sync = $('sync');
  sync.textContent = 'Đang lưu…';
  clearTimeout(timer);
  timer = setTimeout(() => {
    api.putProgress([...state.done]).then(() => { sync.textContent = 'Đã lưu'; }, () => { sync.textContent = 'Chưa lưu được'; });
  }, 500);
}

$('panels').addEventListener('click', (e) => {
  const b = e.target.closest('.done');
  if (!b) return;
  const id = b.dataset.id;
  if (state.done.has(id)) state.done.delete(id); else state.done.add(id);
  persist();
  paint();
});

// ---------- account bar and dialog ----------
const dlg = $('dlg');
let mode = 'login';

function setMode(m) {
  mode = m;
  $('dlgT').textContent = m === 'login' ? 'Đăng nhập' : 'Đăng ký';
  $('submit').textContent = m === 'login' ? 'Đăng nhập' : 'Tạo tài khoản';
  $('switch').textContent = m === 'login' ? 'Chưa có tài khoản? Đăng ký' : 'Đã có tài khoản? Đăng nhập';
  $('uPass').autocomplete = m === 'login' ? 'current-password' : 'new-password';
  $('msg').textContent = '';
}

function openDialog() {
  setMode('login');
  $('submit').disabled = !state.accounts;
  if (!state.accounts) $('msg').textContent = 'Tài khoản chưa được bật trên máy chủ này (cần AUTH_SECRET và Upstash Redis).';
  dlg.showModal();
}

function renderAuth() {
  const box = $('auth');
  box.replaceChildren();
  if (state.user) {
    const who = document.createElement('span');
    who.textContent = state.user;
    const out = document.createElement('button');
    out.type = 'button';
    out.textContent = 'Đăng xuất';
    out.onclick = logout;
    box.append(who, out);
  } else {
    const inn = document.createElement('button');
    inn.type = 'button';
    inn.textContent = 'Đăng nhập';
    inn.onclick = openDialog;
    box.append(inn);
  }
}

// After a login: load the account's progress and merge what the visitor ticked as a guest.
async function afterLogin(name) {
  state.user = name;
  let server = [];
  try { server = (await api.getProgress()).done; } catch { /* keep going with local progress */ }
  const merged = new Set([...server, ...readGuest()]);
  state.done = merged;
  if (merged.size !== server.length) await api.putProgress([...merged]).catch(() => {});
  try { localStorage.removeItem(GUEST); } catch { /* storage blocked */ }
  $('sync').textContent = '';
  renderAuth();
  paint();
}

async function logout() {
  await api.logout().catch(() => {});
  state.user = null;
  state.done = readGuest();
  $('sync').textContent = '';
  renderAuth();
  paint();
}

$('frm').addEventListener('submit', async (e) => {
  e.preventDefault();
  $('submit').disabled = true;
  $('msg').textContent = '';
  try {
    const r = await (mode === 'login' ? api.login : api.register)($('uName').value, $('uPass').value);
    await afterLogin(r.user.name);
    $('uPass').value = '';
    dlg.close();
  } catch (err) {
    $('msg').textContent = err.message;
  } finally {
    $('submit').disabled = !state.accounts;
  }
});
$('switch').onclick = () => setMode(mode === 'login' ? 'register' : 'login');
$('close').onclick = () => dlg.close();

// ---------- tabs ----------
const built = {};
function show(id, top) {
  for (const s of SETS) {
    $('p-' + s.id).hidden = s.id !== id;
    $('t-' + s.id).setAttribute('aria-selected', s.id === id);
  }
  if (!built[id]) { built[id] = 1; buildPanel(byId[id], $('p-' + id)); }
  paint();
  try { history.replaceState(null, '', '#' + id); } catch { /* sandboxed frame */ }
  if (top) window.scrollTo({ top: Math.max(0, $('tabs').getBoundingClientRect().top + window.scrollY) });
}

for (const s of SETS) {
  const tab = document.createElement('button');
  tab.id = 't-' + s.id;
  tab.type = 'button';
  tab.setAttribute('role', 'tab');
  tab.innerHTML = `${s.name}<small></small>`;
  tab.onclick = () => show(s.id, true);
  $('tabs').append(tab);
  const panel = document.createElement('section');
  panel.id = 'p-' + s.id;
  panel.hidden = true;
  panel.innerHTML = `<p class="intro">${s.intro}</p>`;
  $('panels').append(panel);
}
const fromHash = () => { const h = location.hash.slice(1); return byId[h] ? h : null; };
window.addEventListener('hashchange', () => { const h = fromHash(); if (h) show(h, true); });

// ---------- start ----------
state.done = readGuest();
renderAuth();
show(fromHash() || 'f2l', false);
api.me().then(async (r) => {
  state.accounts = r.accounts;
  if (r.user) await afterLogin(r.user.name);
}, () => { state.accounts = false; });
