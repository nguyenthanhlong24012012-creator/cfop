import { W, H, parse, inv, sleep, V_SINGLE, V_DUAL, V_PLAN, draw, applySync, resetCube, needBack, turn, newCube } from './cube.js';

const dpr = Math.min(2, window.devicePixelRatio || 1);
const keys = (el, s) => { el.innerHTML = s.split(' ').map((m) => `<i class="k">${m}</i>`).join(''); };
const clearOn = (cd) => [...cd.keysA.children].forEach((k) => k.classList.remove('on', 'cur'));

// Put the cube into the case: reset, then apply the setup (the inverse of the algorithm) instantly.
function setup(cd) {
  cd.gen++;
  resetCube(cd);
  clearOn(cd);
  applySync(cd, inv(cd.alg));
  draw(cd);
}

// Play the algorithm slowly and highlight the current move.
async function play(cd) {
  setup(cd);
  const g = cd.gen;
  await sleep(700);
  const moves = parse(cd.alg);
  for (let i = 0; i < moves.length && g === cd.gen; i++) {
    const key = cd.keysA.children[i];
    key.classList.add('cur');
    await turn(cd, moves[i][0], moves[i][1], g);
    if (g !== cd.gen) return;
    key.classList.replace('cur', 'on');
    await sleep(320);
  }
}

function makeCard(mode, id, label, alg) {
  const el = document.createElement('article');
  el.className = 'cs';
  el.innerHTML = `<div class="hd"><h4>${label}</h4><button class="done" type="button" data-id="${id}" aria-pressed="false">Đã thuộc</button></div>
<div class="cvw"><canvas role="img" aria-label="${label}"></canvas></div>
<div><div class="lab">Setup</div><div class="keys s"></div></div>
<div><div class="lab">Công thức</div><div class="keys a"></div></div>
<div class="act"><button class="st" type="button">Setup</button><button class="go" type="button">▶ Xoay</button></div>`;
  const canvas = el.querySelector('canvas');
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  const cd = newCube(mode, alg);
  cd.ctx = ctx;
  cd.keysA = el.querySelector('.a');
  keys(el.querySelector('.s'), inv(alg));
  keys(cd.keysA, alg);
  el.querySelector('.st').onclick = () => setup(cd);
  el.querySelector('.go').onclick = () => play(cd);
  applySync(cd, inv(alg));
  cd.views = mode === 'f2l' ? (needBack(cd) ? V_DUAL : V_SINGLE) : V_PLAN;
  draw(cd);
  return el;
}

// Build the group chips and every card of one tab.
export function buildPanel(set, root) {
  const nav = document.createElement('nav');
  const body = document.createElement('div');
  nav.className = 'nav';
  set.groups.forEach(([short, long, items], i) => {
    const h = document.createElement('h3');
    h.id = `${set.id}-g${i}`;
    h.innerHTML = `${long}<small data-ids="${items.map((c) => c[0]).join(',')}"></small>`;
    const list = document.createElement('div');
    list.className = 'list';
    for (const [id, label, alg] of items) list.append(makeCard(set.id, id, label, alg));
    body.append(h, list);
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.innerHTML = `${short}<small>${items.length} case</small>`;
    chip.onclick = () => h.scrollIntoView({ behavior: 'smooth', block: 'start' });
    nav.append(chip);
  });
  root.append(nav, body);
}
