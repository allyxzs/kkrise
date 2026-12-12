// Testes do game.js real, com um stub minimo de DOM (zero dependencias).
// Rodar: node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const code = readFileSync(new URL('../game.js', import.meta.url), 'utf8');
const risadas = readFileSync(new URL('../risadas.txt', import.meta.url), 'utf8');

function makeElement() {
  const el = {
    children: [], className: '', textContent: '', innerHTML: '', disabled: false,
    type: '', onclick: null, download: '', href: '',
    _classes: new Set(),
    append(child) { this.children.push(child); },
    setAttribute() {},
    click() { if (this.onclick) this.onclick(); },
  };
  el.classList = {
    add: c => el._classes.add(c),
    remove: c => el._classes.delete(c),
    contains: c => el._classes.has(c),
  };
  return el;
}

async function loadGame({ search = '', fetchImpl, storageThrows = false, now = 1_700_000_000_000 } = {}) {
  const ids = ['board', 'bulletin', 'time', 'infected', 'score', 'coffee', 'coffee-label',
    'record', 'phase', 'overlay', 'overlay-title', 'overlay-text', 'restart', 'start',
    'report', 'load-status'];
  const elements = Object.fromEntries(ids.map(id => [id, makeElement()]));
  elements.start.disabled = true;
  elements.report.disabled = true;
  elements.restart.disabled = true;
  elements.coffee.disabled = true;
  let intervalCallback = null;
  let currentNow = now;
  const storage = new Map();
  const sandbox = {
    console, URLSearchParams, Blob: class { constructor(parts) { this.parts = parts; sandbox.lastBlob = this; } },
    URL: { createObjectURL: () => 'blob:fake', revokeObjectURL() {} },
    location: { search },
    document: {
      hidden: false,
      getElementById: id => elements[id],
      createElement: () => makeElement(),
      querySelectorAll: () => elements.board.children,
      addEventListener() {},
    },
    fetch: fetchImpl || (async () => ({ ok: true, text: async () => risadas })),
    setInterval: cb => { intervalCallback = cb; return 1; },
    clearInterval() { intervalCallback = null; },
    setTimeout() {},
    Date: { now: () => currentNow },
  };
  if (storageThrows) {
    Object.defineProperty(sandbox, 'localStorage', { get() { throw new Error('blocked'); } });
  } else {
    sandbox.localStorage = {
      getItem: k => (storage.has(k) ? storage.get(k) : null),
      setItem: (k, v) => storage.set(k, String(v)),
    };
  }
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox);
  await new Promise(resolve => setImmediate(resolve)); // deixa o fetch resolver
  const rooms = elements.board.children;
  return {
    elements, rooms, storage, sandbox,
    infected: () => rooms.map((r, i) => (r.className.includes('laugh') ? i : -1)).filter(i => i >= 0),
    calm: () => rooms.map((r, i) => (r.className.includes('calm') ? i : -1)).filter(i => i >= 0),
    advance(seconds) {
      for (let s = 0; s < seconds; s++) {
        currentNow += 1000;
        if (intervalCallback) intervalCallback();
      }
    },
  };
}

test('risadas.txt tem exatamente 1024 letras k', () => {
  assert.equal(risadas.length, 1024);
  assert.match(risadas, /^k{1024}$/);
});

test('carrega, confere a equipe e libera o inicio com 64 salas', async () => {
  const g = await loadGame();
  assert.equal(g.rooms.length, 64);
  assert.equal(g.elements.start.disabled, false);
  assert.match(g.elements['load-status'].textContent, /1\.024 funcionários encontrados/);
});

test('sem servidor (fetch falha) o jogo nao fica morto: equipe reserva', async () => {
  const g = await loadGame({ fetchImpl: async () => { throw new TypeError('Failed to fetch'); } });
  assert.equal(g.elements.start.disabled, false);
  assert.match(g.elements['load-status'].textContent, /equipe reserva/);
});

test('risadas.txt adulterado continua bloqueando o inicio', async () => {
  const g = await loadGame({ fetchImpl: async () => ({ ok: true, text: async () => 'kkk' }) });
  assert.equal(g.elements.start.disabled, true);
  assert.match(g.elements['load-status'].textContent, /não contém exatamente 1\.024/);
});

test('inicio infecta 3 salas e clicar numa contem por 10 pontos', async () => {
  const g = await loadGame({ search: '?seed=1024' });
  g.elements.start.click();
  assert.equal(g.infected().length, 3);
  g.rooms[g.infected()[0]].click();
  assert.equal(g.elements.score.textContent, 10);
  assert.equal(g.infected().length, 2);
});

test('mesma semente repete a mesma crise; sementes diferentes mudam', async () => {
  const a = await loadGame({ search: '?seed=1024' });
  a.elements.start.click();
  const b = await loadGame({ search: '?seed=1024' });
  b.elements.start.click();
  assert.deepEqual(a.infected(), b.infected());
  const c = await loadGame({ search: '?seed=777' });
  c.elements.start.click();
  assert.notDeepEqual(a.infected(), c.infected());
});

test('sem ?seed= cada expediente sorteia uma crise nova', async () => {
  const a = await loadGame({ now: 1_700_000_000_000 });
  a.elements.start.click();
  const b = await loadGame({ now: 1_700_000_123_456 });
  b.elements.start.click();
  assert.notDeepEqual(a.infected(), b.infected());
});

test('cafe protege a sala e vizinhas, pontua e entra em cooldown de 12s', async () => {
  const g = await loadGame({ search: '?seed=1024' });
  g.elements.start.click();
  g.elements.coffee.click();
  assert.ok(g.calm().length >= 3);
  assert.equal(g.elements['coffee-label'].textContent, 'AGUARDE 12S');
  assert.equal(g.elements.coffee.disabled, true);
  g.advance(12);
  assert.equal(g.elements['coffee-label'].textContent, 'PRONTO');
});

test('protecao do cafe dura 5 segundos de propagacao', async () => {
  const g = await loadGame({ search: '?seed=1024' });
  g.elements.start.click();
  g.elements.coffee.click();
  const protectedRooms = g.calm();
  for (let s = 1; s <= 5; s++) {
    g.advance(1);
    const reinfected = protectedRooms.filter(i => g.infected().includes(i));
    assert.deepEqual(reinfected, [], `sala protegida reinfectou no segundo ${s}`);
  }
});

test('sem clicar, a firma cai na risada e o botao de inicio volta', async () => {
  const g = await loadGame({ search: '?seed=1024' });
  g.elements.start.click();
  g.advance(60);
  assert.equal(g.elements.phase.textContent, 'CAOS GENERALIZADO');
  assert.equal(g.elements.start.disabled, false);
  assert.match(g.elements.start.innerHTML, /novo expediente/);
});

test('bot clicando em tudo sobrevive aos 60 segundos e salva recorde', async () => {
  const g = await loadGame({ search: '?seed=1024' });
  g.elements.start.click();
  for (let s = 0; s < 65 && g.elements.phase.textContent !== 'CRISE CONTIDA'; s++) {
    g.infected().forEach(i => g.rooms[i].click());
    g.advance(1);
  }
  assert.equal(g.elements.phase.textContent, 'CRISE CONTIDA');
  assert.ok(Number(g.storage.get('kkrise-recorde')) > 0);
});

test('localStorage bloqueado nao derruba o jogo', async () => {
  const g = await loadGame({ search: '?seed=1024', storageThrows: true });
  assert.equal(g.elements.start.disabled, false);
  g.elements.start.click();
  g.advance(60); // nao pode lancar erro nem travar o fim de jogo
  assert.equal(g.elements.phase.textContent, 'CAOS GENERALIZADO');
});

test('relatorio traz pontuacao e a semente da crise', async () => {
  const g = await loadGame({ search: '?seed=4242' });
  g.elements.start.click();
  assert.match(g.elements.bulletin.textContent, /semente da crise: 4242/);
  g.rooms[g.infected()[0]].click();
  g.elements.report.click();
  const report = g.sandbox.lastBlob.parts.join('');
  assert.match(report, /Pontuação: 10/);
  assert.match(report, /Semente da crise: 4242 \(repita com \?seed=4242\)/);
});
