{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.random() * a.length | 0];
const HOUR = 36e5;

/* ---------- Kana and romaji ---------- */
const kata = s => s.replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 96));
const hira = s => s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96));
const rowOf = k => ROWS[k].split(' ').map(x => [x.match(/^[^a-z]+/)[0], x.match(/[a-z]+$/)[0]]);
const ROMAJI = Object.fromEntries(Object.keys(ROWS).flatMap(rowOf));
const MACRON = { a: 'ā', i: 'ī', u: 'ū', e: 'ē', o: 'ō' };
const PARTICLE = { は: 'wa', へ: 'e', を: 'o', こんにちは: 'konnichiwa', こんばんは: 'konbanwa' };

function romaji(text) {
  if (PARTICLE[text]) return PARTICLE[text];
  const s = hira(text);
  let out = '', dbl = false;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === 'っ') { dbl = true; continue; }
    if (s[i] === 'ー') { out = out.replace(/[aiueo]$/, v => MACRON[v]); continue; }
    let r = ROMAJI[s.slice(i, i + 2)];
    if (r) i++; else r = ROMAJI[s[i]] || s[i];
    if (dbl) { r = (r.startsWith('ch') ? 't' : r[0]) + r; dbl = false; }
    if (s[i] === 'ん' && /[あいうえおやゆよ]/.test(s[i + 1] || '')) r += '’';
    out += r;
  }
  return out;
}
// Reduce any common way of typing a reading to one form, so shi/si, ou/oo/ō and nn/n all match.
function canon(t) {
  t = t.trim().toLowerCase();
  if (/[ぁ-ヶ]/.test(t)) t = romaji(t.replace(/\s/g, ''));
  return t.normalize('NFD').replace(/[^a-z]/g, '')
    .replace(/tch/g, 'cch').replace(/sy(?=[auo])/g, 'sh').replace(/ty(?=[auo])/g, 'ch').replace(/[zj]y(?=[auo])/g, 'j')
    .replace(/si/g, 'shi').replace(/ti/g, 'chi').replace(/tu/g, 'tsu').replace(/(?<![cs])hu/g, 'fu').replace(/[zd]i/g, 'ji').replace(/du/g, 'zu')
    .replace(/^wo$/, 'o').replace(/m(?=[bp])/g, 'n').replace(/n+/g, 'n')
    .replace(/o[ou]+/g, 'o').replace(/([aiue])\1+/g, '$1');
}
const J = h => `<span lang="ja" class="jp">${h}</span>`;
function ruby(jp, kana) {
  if (!kana || jp === kana || !/[一-龯]/.test(jp)) return esc(jp);
  let a = 0, b = 0;
  while (a < jp.length && jp[a] === kana[a]) a++;
  while (b < jp.length - a && b < kana.length - a && jp.at(-1 - b) === kana.at(-1 - b)) b++;
  return esc(jp.slice(0, a)) + `<ruby>${esc(jp.slice(a, jp.length - b))}<rt>${esc(kana.slice(a, kana.length - b))}</rt></ruby>` + esc(b ? jp.slice(-b) : '');
}

/* ---------- Build items and stations ---------- */
const ITEMS = {}, STATIONS = [];
const add = it => (ITEMS[it.id] = it, it.id);
const station = (line, jp, en, note, items) => {
  const n = STATIONS.filter(s => s.line === line).length + 1;
  const s = { id: line + n, line, n, jp, en, note, items };
  items.forEach(id => ITEMS[id].st = s.id);
  STATIONS.push(s);
};
for (const line of ['h', 'k']) {
  for (const [name, en, rows, note] of KANA_STATIONS) {
    const ids = rows.split(' ').flatMap(rowOf).map(([k, ro]) => {
      const c = line === 'h' ? k : kata(k), w = KATA_WORDS[KATA_ORDER.indexOf(c)];
      let tip = HINTS[c] || '';
      if (!tip && k.length === 2) tip = `${c[0]} (${ROMAJI[k[0]]}) with a small ${c[1]} makes one beat: “${ro}”.`;
      else if (!tip && 'がざだばぱ'.includes(rowOf(rows.split(' ').find(r => rowOf(r).some(x => x[0] === k)))[0][0])) {
        const base = c.normalize('NFD')[0];
        tip = `${base} with ${c.normalize('NFD')[1] === '\u309A' ? 'a small circle' : 'two dots'}: “${ROMAJI[hira(base)]}” becomes “${ro}”.`;
      }
      return add({ id: 'c:' + c, type: 'kana', line, jp: c, kana: c, en: ro, say: kata(k), tip, twin: line === 'k' ? k : '', ex: line === 'k' && c.length === 1 && w ? w : null });
    });
    station(line, line === 'h' ? name : kata(name), en, note, ids);
  }
  if (line === 'h') {
    const [n, en, note, data] = READING_STATION;
    station('h', n, en, note, data.split(';').map(x => { const [k, m, tip] = x.split('|'); return add({ id: 'r:' + k, type: 'word', line, jp: k, kana: k, en: m, say: k, tip }); }));
  }
}
for (const [name, en, data] of WORD_STATIONS)
  station('w', name, en, '', data.split(';').map(x => { const [jp, kana, m] = x.split('|'); return add({ id: 'w:' + jp, type: 'word', line: 'w', jp, kana, en: m, say: SAY_KANA.includes(jp) ? kana : jp, tip: '' }); }));
for (const [name, en, data] of KANJI_STATIONS)
  station('j', name, en, '', data.split(';').map(x => { const [jp, kana, m, ej, ek, ee] = x.split('|'); return add({ id: 'j:' + jp, type: 'kanji', line: 'j', jp, kana, en: m, say: kana, tip: '', exw: [ej, ek, ee] }); }));
for (const [name, en, note, data] of SENTENCE_STATIONS)
  station('s', name, en, note, data.trim().split('\n').map(x => {
    const [l, m] = x.split(' = '), toks = l.replace('*', '').split(' ').map(t => { const [a, b] = t.split('|'); return [a, b || a]; });
    const text = toks.map(t => t[0]).join('');
    return add({ id: 's:' + text, type: 'sent', line: 's', toks, first: l[0] === '*', jp: text, en: m, say: text + '。', tip: '' });
  }));
const LINE = Object.fromEntries(LINES.map(l => [l.id, l]));
const ST = Object.fromEntries(STATIONS.map(s => [s.id, s]));
const readOf = it => it.type === 'kana' ? it.en : it.type === 'sent' ? it.toks.map(t => romaji(t[1])).join(' ') : romaji(it.kana);
const show = it => J(it.type === 'sent' ? it.toks.map(t => ruby(...t)).join('') + '。' : ruby(it.jp, it.kana));
const bare = it => J(esc(it.jp));

/* ---------- Progress ---------- */
// cards[id] = [level 0-7, due time, times wrong, last changed]
const KEY = 'kotoba-line-v1', GAPS = [0, 8, 24, 72, 168, 336, 720, 2160];
const OPT = { furi: true, ro: true, auto: true, hear: true, rate: '0.85', size: '20', line: 'h', kana: 'h' };
const blank = () => ({ v: 1, cards: {}, days: {}, opt: { ...OPT }, optT: 0, resetAt: 0 });
const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const num = x => Number.isFinite(+x) ? +x : 0;
function clean(o) {
  const s = blank(); if (!o || typeof o !== 'object') return s;
  s.resetAt = num(o.resetAt); s.optT = num(o.optT);
  for (const [id, c] of Object.entries(o.cards || {})) if (ITEMS[id] && Array.isArray(c)) s.cards[id] = [Math.min(7, Math.max(0, num(c[0]) | 0)), num(c[1]), num(c[2]), num(c[3])];
  for (const [d, n] of Object.entries(o.days || {})) if (/^\d{4}-\d\d-\d\d$/.test(d)) s.days[d] = num(n);
  for (const k in OPT) if (typeof o.opt?.[k] === typeof OPT[k]) s.opt[k] = o.opt[k];
  if (!LINE[s.opt.line]) s.opt.line = 'h';
  return s;
}
function merge(a, b) {
  const m = blank(); m.resetAt = Math.max(a.resetAt, b.resetAt);
  const o = a.optT >= b.optT ? a : b; m.opt = { ...o.opt }; m.optT = o.optT;
  for (const x of [a, b]) {
    for (const id in x.cards) if (x.cards[id][3] >= m.resetAt && (!m.cards[id] || x.cards[id][3] > m.cards[id][3])) m.cards[id] = x.cards[id];
    if (x.resetAt === m.resetAt) for (const d in x.days) m.days[d] = Math.max(m.days[d] || 0, x.days[d]);
  }
  return m;
}
const flat = s => JSON.stringify([Object.entries(s.cards).sort((x, y) => x[0] < y[0] ? -1 : 1), Object.entries(s.days).sort(), s.optT, s.resetAt]);
let S = blank(), localOK = true;
try { S = clean(JSON.parse(localStorage.getItem(KEY))); } catch { localOK = false; }

let ref = null, remote = null, timer = 0, busy = false, cloud = 'off';
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); localOK = true; } catch { localOK = false; }
  clearTimeout(timer); timer = setTimeout(push, 1200);
}
async function push() {
  if (!ref || remote === null || busy || flat(S) === remote) return;
  busy = true; const sent = flat(S);
  try { await ref.set(JSON.parse(JSON.stringify(S))); remote = sent; cloud = 'on'; } catch { cloud = 'fail'; }
  busy = false; drawStatus();
  if (cloud === 'on' && flat(S) !== remote) push();
}
async function connect() {
  if (!window.claude?.use) return;
  try {
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
    const id = db && user && await user.id(); if (!id) return;
    ref = db.doc(`data/users/${id}/progress`);
    ref.onSnapshot(snap => {
      if (!snap.exists && snap.metadata?.fromCache) return;
      const r = snap.exists ? clean(snap.data()) : blank(), was = flat(S);
      S = merge(S, r);
      if (!snap.metadata?.fromCache) { remote = snap.exists ? flat(r) : ''; cloud = 'on'; }
      if (flat(S) !== was) { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} if (!sess) draw(); }
      drawStatus(); push();
    }, () => { cloud = 'fail'; drawStatus(); });
  } catch { cloud = 'fail'; drawStatus(); }
}
const lvl = id => S.cards[id]?.[0] || 0;
const setCard = (id, level, wrong = 0) => { S.cards[id] = [level, Date.now() + GAPS[level] * HOUR, (S.cards[id]?.[2] || 0) + wrong, Date.now()]; };
const due = () => Object.keys(S.cards).filter(id => lvl(id) && S.cards[id][1] <= Date.now()).sort((a, b) => S.cards[a][1] - S.cards[b][1]);
const learned = s => s.items.filter(lvl).length;
const lineSt = l => STATIONS.filter(s => s.line === l);
const nextSt = l => lineSt(l).find(s => learned(s) < s.items.length);
function streak() {
  let n = 0; const d = new Date(); if (!S.days[today(d)]) d.setDate(d.getDate() - 1);
  while (S.days[today(d)]) { n++; d.setDate(d.getDate() - 1); } return n;
}

/* ---------- Audio ---------- */
let voice = null;
const synth = window.speechSynthesis;
function voices() {
  const v = (synth?.getVoices() || []).filter(v => /^ja\b/i.test(v.lang.replace('_', '-')));
  voice = v.find(x => /natural|google|nanami|keita/i.test(x.name)) || v[0] || null; drawStatus();
}
function speak(text) {
  if (!voice) return;
  try { synth.cancel(); const u = new SpeechSynthesisUtterance(text); u.voice = voice; u.lang = 'ja-JP'; u.rate = +S.opt.rate || .85; synth.speak(u); } catch {}
}
const SPK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
const say = it => voice ? `<button class="icon" data-say="${esc(it.say)}" aria-label="Play audio">${SPK}</button>` : '';

/* ---------- Learn page ---------- */
const signHTML = (s, sub) => {
  const L = lineSt(s.line), p = L[s.n - 2], q = L[s.n], nm = x => J(x ? esc(x.jp) : '');
  return `<div class="top"><span class="code" aria-label="Station ${LINE[s.line].letter}${s.n}"><span>${LINE[s.line].letter}</span><span>${s.n}</span></span><h1>${J(esc(s.jp))}</h1><p>${sub}</p></div>
<div class="band"><span>${p ? '← ' + nm(p) : ''}</span><i></i><span>${q ? nm(q) + ' →' : ''}</span></div>`;
};
function setLine(l) { document.documentElement.style.setProperty('--line', LINE[l].color); }
function drawLearn() {
  const l = S.opt.line, s = nextSt(l) || lineSt(l)[0], fresh = nextSt(l), d = due().length, got = learned(s);
  $('sign').innerHTML = signHTML(s, esc(s.en));
  $('acts').innerHTML = (d ? `<button class="btn main" data-act="review">Review ${Math.min(d, +S.opt.size)}${d > +S.opt.size ? ' of ' + d : ''} due</button>` : '') +
    `<button class="btn ${d ? '' : 'main'}" data-act="lesson" data-st="${s.id}">${!fresh ? 'Practise this line again' : got ? 'Continue lesson' : 'Start lesson'}</button><button class="btn" data-act="open" data-st="${s.id}">See what’s in it</button>`;
  const tot = Object.keys(S.cards).filter(lvl).length, n = streak(), wk = [...Array(7)].map((_, i) => { const x = new Date(); x.setDate(x.getDate() - 6 + i); return S.days[today(x)]; });
  $('stats').innerHTML = `<div><strong>${n}</strong>day streak</div><div><strong>${tot}</strong>of ${Object.keys(ITEMS).length} learned</div><div><span class="week" role="img" aria-label="Studied on ${wk.filter(Boolean).length} of the last 7 days">${wk.map(x => `<i class="${x ? 'on' : ''}"></i>`).join('')}</span>last 7 days</div>`;
  $('lines').innerHTML = LINES.map(x => { const all = lineSt(x.id); return `<button style="--c:${x.color}" data-act="line" data-l="${x.id}" aria-pressed="${x.id === l}"><span class="code">${x.letter}</span><span><strong>${x.name}</strong><small>${all.filter(s => learned(s) === s.items.length).length} of ${all.length} stations</small></span></button>`; }).join('');
  $('maphead').innerHTML = `<h2>${LINE[l].name} line</h2><p class="soft">${LINE[l].about} Every station is open, so start wherever suits you.</p>`;
  $('stops').innerHTML = lineSt(l).map(s => { const g = learned(s), t = s.items.length; return `<li><button data-act="open" data-st="${s.id}"><span class="code ${g === t ? 'full' : ''}"><span>${LINE[l].letter}</span><span>${s.n}</span></span><span><strong>${J(esc(s.jp))}</strong><small>${esc(s.en)}</small></span><em>${g === t ? 'Done' : g ? `${g}/${t}` : ''}</em></button></li>`; }).join('');
  $('o-furi').checked = S.opt.furi; $('o-ro').checked = S.opt.ro; $('o-auto').checked = S.opt.auto; $('o-hear').checked = S.opt.hear; $('o-rate').value = S.opt.rate; $('o-size').value = S.opt.size;
  $('reset').innerHTML = '<button class="btn" data-act="reset">Reset all progress</button>';
}
function drawStatus() {
  if (!$('status')) return;
  $('status').textContent = (voice ? `Voice: ${voice.name.replace(/ - .*/, '')}. ` : 'No Japanese voice found, so audio and listening questions are off. Microsoft Edge has one built in; on Windows you can also add Japanese under Settings, Time & language, Speech. ') +
    (cloud === 'on' ? 'Progress is saved to your Claude account.' : cloud === 'fail' ? 'Progress is saved in this browser. Saving to your account is not working right now.' : localOK ? 'Progress is saved in this browser.' : 'This browser is blocking storage, so progress will be lost when you close the page.');
}
function openSt(id) {
  const s = ST[id], g = learned(s), all = g === s.items.length;
  $('dlg').innerHTML = `<div class="hd"><span class="code"><span>${LINE[s.line].letter}</span><span>${s.n}</span></span><div><h2 id="dlgh">${J(esc(s.jp))}</h2>${esc(s.en)}</div><button class="icon" data-act="close" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5 5 19"/></svg></button></div>
<div class="bd">${s.note ? `<p>${esc(s.note)}</p>` : ''}<ul class="${s.line === 's' ? 'long' : ''}">${s.items.map(i => ITEMS[i]).map(it => `<li><b>${show(it)}</b><span class="soft">${esc(it.en)}</span></li>`).join('')}</ul>
<div class="acts"><button class="btn main" data-act="lesson" data-st="${id}">${all ? 'Practise again' : g ? 'Continue lesson' : 'Start lesson'}</button>${all ? '' : `<button class="btn" data-act="known" data-st="${id}">I already know this</button>`}${g ? `<button class="btn" data-act="forget" data-st="${id}">Start over</button>` : ''}</div></div>`;
  if (!$('dlg').open) $('dlg').showModal();
}

/* ---------- Kana chart and word list ---------- */
let kPick = 'c:あ';
function drawKana() {
  const l = S.opt.kana, c = k => ITEMS['c:' + (l === 'h' ? k : kata(k))];
  $('kseg').innerHTML = [['h', 'Hiragana'], ['k', 'Katakana']].map(([k, n]) => `<button data-act="kana" data-l="${k}" aria-pressed="${k === l}">${n}</button>`).join('');
  const cell = k => k ? `<button class="${lvl(c(k).id) ? 'l' : ''}" data-act="kpick" data-id="${c(k).id}"><b>${bare(c(k))}</b><small>${c(k).en}</small></button>` : '<span></span>';
  const grid = (n, cells) => `<div class="kgrid" style="grid-template-columns:repeat(${n},minmax(0,1fr))">${cells.map(cell).join('')}</div>`;
  const ks = r => r.split(' ').flatMap(x => rowOf(x).map(y => y[0]));
  $('kcharts').innerHTML = `<section><h3>Basic sounds</h3>${grid(5, [...ks('a k s t n h m'), 'や', '', 'ゆ', '', 'よ', ...ks('r'), 'わ', '', 'ん', '', 'を'])}</section><section><h3>With dots or a circle</h3>${grid(5, ks('g z d b p'))}</section><section><h3>With small ${J(l === 'h' ? 'ゃゅょ' : 'ャュョ')}</h3>${grid(3, ks('ky sh ch ny hy my ry gy j by py'))}</section>`;
  if (!ITEMS[kPick] || ITEMS[kPick].line !== l) kPick = c('あ').id;
  drawPick();
}
const exLine = it => it.ex ? `${J(esc(it.ex[0]))} (${esc(romaji(it.ex[0]))}), ${esc(it.ex[1])}` : '';
function drawPick() {
  const it = ITEMS[kPick];
  $('know').innerHTML = `<b>${bare(it)}</b><div><strong>${it.en}</strong><p>${esc(it.tip)} ${it.twin ? `Hiragana: ${J(it.twin)}.` : ''} ${exLine(it) ? 'As in ' + exLine(it) + '.' : ''}</p></div>`;
}
function drawWords() {
  const q = $('find').value.trim().toLowerCase(), qc = canon(q); let n = 0;
  $('wlist').innerHTML = STATIONS.filter(s => 'wjs'.includes(s.line)).map(s => {
    const rows = s.items.map(i => ITEMS[i]).filter(it => !q || it.en.toLowerCase().includes(q) || it.jp.includes(q) || (it.kana || '').includes(q) || s.en.toLowerCase().includes(q) || (qc.length > 1 && canon(readOf(it)).includes(qc)));
    n += rows.length;
    return rows.length ? `<section class="wgroup" style="--c:${LINE[s.line].color}"><h3>${esc(s.en)}</h3><div class="wgrid">${rows.map(it => `<div class="w">${say(it)}<div><b>${show(it)}</b><p><span class="ro soft">${esc(readOf(it))} </span></p><p>${esc(it.en)}</p></div><span class="st" role="img" aria-label="Memory level ${lvl(it.id)} of 7">${[1, 3, 5, 7].map(x => `<i class="${lvl(it.id) >= x ? 'on' : ''}"></i>`).join('')}</span></div>`).join('')}</div></section>` : '';
  }).join('');
  $('found').textContent = n ? `${n} entries. The bars show how well each one has stuck.` : 'Nothing matches that. Try the English meaning, or the reading in romaji.';
}

/* ---------- Lessons and reviews ---------- */
let sess = null, cur = null;
const HARD = { kana: ['type', 'pick', 'hear'], word: ['pick', 'type', 'hear'], kanji: ['read', 'pick', 'read'], sent: ['build', 'build', 'hear'] };
const EASY = { kana: 'mean', word: 'mean', kanji: 'mean', sent: 'mean' };
function hardEx(it, level = 2) {
  let e = level < 2 ? pick([EASY[it.type], HARD[it.type][0], HARD[it.type][1]]) : pick(HARD[it.type]);
  if (e === 'hear' && !(voice && S.opt.hear)) e = HARD[it.type][1];
  if (e === 'type' && it.type === 'word' && it.kana.length > 6) e = 'pick';
  return e;
}
function startLesson(id) {
  const s = ST[id], todo = s.items.filter(i => !lvl(i)), again = !todo.length, items = again ? s.items : todo, q = [];
  if (s.note && !again) q.push({ k: 'note', st: id });
  if (again) shuffle(items).forEach(i => q.push({ k: 'quiz', id: i, ex: hardEx(ITEMS[i]) }));
  else {
    for (let i = 0; i < items.length; i += 5) {
      const b = items.slice(i, i + 5);
      b.forEach(x => q.push({ k: 'teach', id: x }));
      shuffle(b).forEach(x => q.push({ k: 'quiz', id: x, ex: EASY[ITEMS[x].type] }));
    }
    shuffle(items).slice(0, 10).forEach(x => q.push({ k: 'quiz', id: x, ex: hardEx(ITEMS[x]) }));
  }
  begin({ mode: 'lesson', st: id, q, i: 0, right: 0, asked: 0, miss: [] });
}
function startReview() {
  const ids = due().slice(0, +S.opt.size); if (!ids.length) return;
  begin({ mode: 'review', q: shuffle(ids).map(i => ({ k: 'quiz', id: i, ex: hardEx(ITEMS[i], lvl(i)), g: true })), i: 0, right: 0, asked: 0, miss: [] });
}
function begin(s) { sess = s; if ($('dlg').open) $('dlg').close(); $('main').hidden = true; $('sess').hidden = false; step(); }
function quit() { sess = cur = null; synth?.cancel(); $('sess').hidden = true; $('main').hidden = false; route(); scrollTo(0, 0); }

const sound = it => it.type === 'kana' ? canon(it.en) : it.type === 'sent' ? it.jp : canon(it.kana);
function options(it, key) {
  const seen = new Set([key(it)]), out = [it], near = LOOKALIKES.filter(g => [...g].includes(it.jp)).join('');
  const dist = x => (near.includes(x.jp) ? -9 : 0) + Math.abs(ST[x.st].n - ST[it.st].n) * 1.2 + Math.random() * 5;
  const pool = Object.values(ITEMS).filter(x => x.type === it.type && x.line === it.line && x.id !== it.id).map(x => [dist(x), x]).sort((a, b) => a[0] - b[0]);
  for (const [, x] of pool) {
    if (out.length === 4) break;
    if (seen.has(key(x)) || x.en === it.en || (it.type !== 'sent' && sound(x) === sound(it))) continue;
    seen.add(key(x)); out.push(x);
  }
  return shuffle(out);
}
function shell(body, foot = '') {
  const p = Math.round(sess.i / sess.q.length * 100);
  $('sess').innerHTML = `<div class="wrap bar" style="width:100%"><button class="icon" data-act="quit" aria-label="Leave. Your progress is saved."><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5 5 19"/></svg></button><div class="track" role="progressbar" aria-label="Session progress" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100"><i style="width:${p}%"></i></div></div>
<div class="wrap card">${body}</div><div id="foot">${foot}</div>`;
}
const goOn = (t = 'Continue') => `<div class="res"><div class="wrap"><span></span><button class="btn main" id="go" data-act="next">${t}</button></div></div>`;
const size = it => it.type === 'sent' ? 'sm' : it.jp.length > 2 ? 'mid' : it.type === 'word' ? 'mid' : '';

function step() {
  const q = sess.q[sess.i]; cur = null;
  if (!q) return finish();
  if (sess.mode === 'review') setLine(ITEMS[q.id].line); else setLine(ST[sess.st].line);
  scrollTo(0, 0);
  if (q.k === 'note') {
    const s = ST[q.st];
    shell(`<div class="big sm">${J(esc(s.jp))}</div><h2>${esc(s.en)}</h2><p class="tip" style="font-size:18px">${esc(s.note)}</p>`, goOn('Got it')); $('go').focus(); return;
  }
  const it = ITEMS[q.id];
  if (q.k === 'teach') {
    const head = it.type === 'kana' || it.type === 'kanji'
      ? `<div class="pair"><div><span class="big">${bare(it)}</span><small>In print</small></div><div class="hand"><span class="big" lang="ja">${esc(it.jp)}</span><small>By hand</small></div></div>`
      : `<div class="big ${size(it)}">${show(it)}</div>`;
    const mid = it.type === 'kana' ? `<div class="sound">${it.en}</div>` : `<div><div class="sound">${esc(it.en)}</div><p class="${it.type === 'kanji' ? '' : 'ro '}soft" style="font-size:18px">${it.type === 'kanji' ? J(it.kana) + ' ' : ''}<span class="ro">${esc(readOf(it))}</span></p></div>`;
    const ex = it.exw ? `<p class="tip" style="font-size:20px">${J(ruby(it.exw[0], it.exw[1]))} <span class="ro soft">${esc(romaji(it.exw[1]))}</span> ${esc(it.exw[2])}</p>` : '';
    shell(`${head}${mid}${say(it)}${it.tip ? `<p class="tip">${esc(it.tip)}</p>` : ''}${ex}${it.twin ? `<p class="soft">Same sound as hiragana ${J(it.twin)}${exLine(it) ? '. ' + exLine(it) : ''}</p>` : ''}`, goOn());
    if (S.opt.auto) speak(it.say); $('go').focus(); return;
  }
  quiz(q, it);
}
function quiz(q, it) {
  cur = { q, it, done: false };
  const ex = q.ex, kana = it.type === 'kana';
  if (ex === 'type') {
    shell(`<p class="ask">${kana ? 'Type this sound in romaji' : 'Type this in Japanese, romaji is fine'}</p><div class="big ${kana ? '' : 'mid'}">${kana ? bare(it) : esc(it.en)}</div>
<form id="tf" autocomplete="off"><input type="text" id="ans" aria-label="Your answer" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off"><button class="btn main">Check</button></form>`);
    $('ans').focus();
    $('tf').onsubmit = e => { e.preventDefault(); const v = $('ans').value; if (!v.trim() || cur.done) return; $('ans').disabled = true; $('tf').lastElementChild.disabled = true; const want = canon(kana ? it.en : romaji(it.kana)), got = canon(v);
      // こんにちは is spelled with は, so accept “konnichiha” as well.
      answer(got === want || !!(PARTICLE[it.kana] && it.kana.length > 1 && got.replace(/ha$/, 'wa') === want), v); };
    return;
  }
  if (ex === 'build') {
    const own = it.toks.map((t, i) => ({ t, i })), other = shuffle(Object.values(ITEMS).filter(x => x.type === 'word' && x.line === 'w' && /[一-龯]/.test(x.jp) && !it.toks.some(t => t[0] === x.jp))).slice(0, 2).map(x => ({ t: [x.jp, x.kana] }));
    cur.tiles = shuffle([...own, ...other]); cur.put = it.first ? [cur.tiles.findIndex(x => x.i === 0)] : []; cur.fix = cur.put.length;
    shell(`<p class="ask">Build this sentence in Japanese</p><div class="big sm" style="font-weight:700">${esc(it.en)}</div><div class="slots" id="slots" aria-label="Your sentence"></div><div class="tiles" id="tiles"></div><button class="btn main" id="chk" data-act="check">Check</button>`);
    tiles(); return;
  }
  const byEn = ex === 'mean' || (ex === 'hear' && it.type === 'sent'), key = byEn ? x => x.en : ex === 'read' ? sound : x => x.jp;
  cur.opts = options(it, key);
  const ask = ex === 'hear' ? 'What do you hear?' : ex === 'read' ? 'How do you read this?' : ex === 'pick' ? (kana ? 'Which one makes this sound?' : it.type === 'kanji' ? 'Which kanji means this?' : 'How do you say this?') : kana ? 'What sound is this?' : 'What does this mean?';
  const face = ex === 'hear' ? `<button class="icon" data-say="${esc(it.say)}" aria-label="Play again" style="width:112px;height:112px;background:var(--line);color:#fff">${SPK.replace('<svg', '<svg style="width:56px;height:56px"')}</button>`
    : ex === 'pick' ? `<div class="big ${kana ? '' : 'mid'}">${esc(it.en)}</div>`
    : `<div class="big ${size(it)}">${it.type === 'kanji' || kana ? bare(it) : show(it)}</div>`;
  shell(`<p class="ask">${ask}</p>${face}<div class="ch ${byEn ? '' : 'jpc'} ${it.type === 'sent' ? 'one' : ''}">${cur.opts.map((o, i) => `<button data-act="choose" data-i="${i}">${byEn ? esc(o.en) : ex === 'read' ? J(o.kana) : o.type === 'kanji' ? bare(o) : show(o)}</button>`).join('')}</div>`);
  // Playing the word first would give the answer away for kana and kanji readings.
  if (ex === 'hear' || (S.opt.auto && ex === 'mean' && (it.type === 'word' || it.type === 'sent'))) speak(it.say);
}
function tiles() {
  const f = i => J(ruby(...cur.tiles[i].t));
  $('slots').innerHTML = cur.put.map((i, n) => `<button class="tile ${n < cur.fix ? 'fix' : ''}" data-act="unput" data-i="${n}" ${n < cur.fix || cur.done ? 'disabled' : ''}>${f(i)}</button>`).join('');
  $('tiles').innerHTML = cur.tiles.map((_, i) => `<button class="tile" data-act="put" data-i="${i}" ${cur.put.includes(i) || cur.done ? 'disabled' : ''}>${f(i)}</button>`).join('');
  $('chk').disabled = !cur.put.length || cur.done;
}
function answer(ok, typed) {
  cur.done = true; cur.ok = ok; const it = cur.it;
  const full = it.type === 'kana' ? `${bare(it)} is “${it.en}”` : `${show(it)} <span class="${it.type === 'kanji' ? '' : 'ro '}soft">${it.type === 'kanji' ? J(it.kana) + ' ' : ''}<span class="ro">${esc(readOf(it))}</span></span> ${esc(it.en)}`;
  // Japanese marking: a circle is right, a cross is wrong.
  const mark = ok ? '<svg viewBox="0 0 48 48" stroke="var(--good)" aria-hidden="true"><circle cx="24" cy="24" r="18"/></svg>' : '<svg viewBox="0 0 48 48" stroke="var(--bad)" aria-hidden="true"><path d="M9 9l30 30M39 9 9 39"/></svg>';
  $('foot').innerHTML = `<div class="res ${ok ? 'good' : 'bad'}" role="status"><div class="wrap"><div class="msg">${mark}<div><strong>${ok ? 'Correct' : 'Not quite'}</strong><div style="font-size:18px">${full}</div>${!ok && it.tip ? `<p class="soft">${esc(it.tip)}</p>` : ''}</div></div>${say(it)}${!ok && typed ? '<button class="btn" data-act="typo">It was a typo</button>' : ''}<button class="btn main" id="go" data-act="next">Continue</button></div></div>`;
  if (S.opt.auto) speak(it.say);
  $('go').focus({ preventScroll: true }); $('foot').scrollIntoView({ block: 'nearest' });
}
function next() {
  if (cur && !cur.done) return;
  if (cur) {
    const { q, it, ok } = cur, id = it.id;
    if (!q.again) { sess.asked++; if (ok) sess.right++; }
    if (!ok && !sess.miss.includes(id)) sess.miss.push(id);
    // The level only moves on the first answer of a review; repeats after a mistake are just practice.
    if (q.g) setCard(id, ok ? Math.min(7, lvl(id) + 1) : Math.max(1, lvl(id) - 2), ok ? 0 : 1);
    else if (sess.mode === 'lesson' && ok && !lvl(id)) setCard(id, 1);
    if (!ok) sess.q.splice(Math.min(sess.i + 4, sess.q.length), 0, { k: 'quiz', id, ex: q.ex, again: true });
    const d = today(); S.days[d] = (S.days[d] || 0) + 1; save();
  }
  sess.i++; step(); keep();
}
function finish() {
  const s = ST[sess.st], pc = sess.asked ? Math.round(sess.right / sess.asked * 100) : 100, left = due().length, nx = s && (lineSt(s.line)[s.n] || null);
  if (!s) setLine(S.opt.line);
  $('sess').innerHTML = `<div class="wrap card"><div class="end">${s ? `<h2>You’ve arrived</h2><div class="sign">${signHTML(s, esc(s.en))}</div>` : '<h2>Review finished</h2>'}
<p style="font-size:20px"><strong>${sess.right} of ${sess.asked}</strong> right first time (${pc}%).${s ? ' These will come back for review in about 8 hours.' : left ? ` ${left} more are due.` : ' Nothing else is due right now.'}</p>
${sess.miss.length ? `<div style="width:100%"><h3 style="text-align:left;margin-bottom:8px">Worth another look</h3><ul class="missed">${sess.miss.map(i => ITEMS[i]).map(it => `<li>${say(it)}<b style="font-size:21px">${show(it)}</b><span>${esc(it.en)}</span></li>`).join('')}</ul></div>` : ''}
<div class="acts">${s ? (nx ? `<button class="btn main" id="go" data-act="lesson" data-st="${nx.id}">Next station: ${J(esc(nx.jp))}</button>` : '') : left ? '<button class="btn main" id="go" data-act="review">Keep reviewing</button>' : ''}<button class="btn" data-act="quit">Back to the map</button></div></div></div>`;
  scrollTo(0, 0); $('go')?.focus({ preventScroll: true });
}

/* ---------- Events ---------- */

const ACT = {
  line: d => { S.opt.line = d.l; S.optT = Date.now(); save(); setLine(d.l); drawLearn(); document.querySelector(`[data-l="${d.l}"]`).focus({ preventScroll: true }); },
  open: d => openSt(d.st), close: () => $('dlg').close(), lesson: d => startLesson(d.st), review: startReview, quit, next, 
  known: d => { ST[d.st].items.filter(i => !lvl(i)).forEach(i => { setCard(i, 4); S.cards[i][1] -= Math.random() * 96 * HOUR; }); save(); $('dlg').close(); drawLearn(); },
  forget: d => { ST[d.st].items.filter(lvl).forEach(i => setCard(i, 0)); save(); $('dlg').close(); drawLearn(); },
  reset: () => { $('reset').innerHTML = 'Erase everything you’ve learned? <button class="btn" data-act="wipe">Erase</button> <button class="btn" data-act="unwipe">Keep it</button>'; },
  unwipe: () => draw(),
  wipe: () => { const o = S.opt; S = blank(); S.opt = o; S.optT = S.resetAt = Date.now(); save(); draw(); scrollTo(0, 0); },
  kana: d => { S.opt.kana = d.l; S.optT = Date.now(); save(); route(); },
  kpick: d => { kPick = d.id; drawPick(); speak(ITEMS[d.id].say); },
  choose: d => {
    if (cur.done) return; const o = cur.opts[+d.i], ok = o === cur.it;
    document.querySelectorAll('.ch button').forEach((b, i) => { b.disabled = true; if (cur.opts[i] === cur.it) b.classList.add('ok'); else if (i === +d.i) b.classList.add('no'); });
    answer(ok);
  },
  put: d => { cur.put.push(+d.i); tiles(); $('chk').focus({ preventScroll: true }); }, unput: d => { cur.put.splice(+d.i, 1); tiles(); },
  check: () => { const ok = cur.put.map(i => cur.tiles[i].t[0]).join('') === cur.it.toks.map(t => t[0]).join(''); cur.done = true; tiles(); answer(ok); },
  typo: () => { cur.ok = true; next(); },
};
document.addEventListener('click', e => {
  const s = e.target.closest('[data-say]'); if (s) return speak(s.dataset.say);
  if (e.target === $('dlg')) return $('dlg').close();
  const b = e.target.closest('[data-act]'); if (b && !b.disabled) ACT[b.dataset.act](b.dataset);
});
document.addEventListener('keydown', e => {
  if (!sess || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Escape') return quit();
  if (e.target.tagName === 'INPUT') return;
  if (cur?.opts && !cur.done && /^[1-4]$/.test(e.key)) document.querySelector(`.ch button[data-i="${e.key - 1}"]`)?.click();
  else if (e.key === 'r') document.querySelector('#sess [data-say]')?.click();
  else if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') $('go')?.click();
});
for (const [id, k] of [['o-furi', 'furi'], ['o-ro', 'ro'], ['o-auto', 'auto'], ['o-hear', 'hear'], ['o-rate', 'rate'], ['o-size', 'size']])
  $(id).addEventListener('change', e => { S.opt[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; S.optT = Date.now(); save(); draw(); if (k === 'rate') speak('こんにちは'); });
$('find').addEventListener('input', () => { drawWords(); keep(); });

function draw() { document.body.classList.toggle('nofuri', !S.opt.furi); document.body.classList.toggle('noro', !S.opt.ro); route(); }
function route() {
  const v = ['learn', 'kana', 'words'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'learn';
  for (const id of ['learn', 'kana', 'words']) $(id).hidden = id !== v;
  document.querySelectorAll('nav a').forEach(a => a.hash === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  setLine(v === 'kana' ? S.opt.kana : S.opt.line);
  ({ learn: drawLearn, kana: drawKana, words: drawWords })[v]();
}
addEventListener('hashchange', () => { if (sess) quit(); else { route(); scrollTo(0, 0); } });

// A new version of the page reloads it: carry an unfinished lesson and the search across.
function keep() { window.claude?.hot?.snapshot?.(() => ({ sess, find: $('find').value })); }
function boot(d) {
  if (d?.find) $('find').value = d.find;
  draw(); keep();
  if (d?.sess?.q?.every(q => q.k === 'note' ? ST[q.st] : ITEMS[q.id])) begin(d.sess);
}
if (synth) { voices(); synth.addEventListener?.('voiceschanged', () => { const had = voice; voices(); if (!had && voice && !sess && !$('words').hidden) drawWords(); }); }
drawStatus();
if (window.claude?.hot?.ready) window.claude.hot.ready(boot); else boot(window.claude?.hot?.data);
connect();

// On its own website the app can be installed and opened offline. Inside claude.ai neither is possible.
let installer = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installer = e; $('install').hidden = false; });
addEventListener('appinstalled', () => { $('install').hidden = true; });
$('install').addEventListener('click', () => { $('install').hidden = true; installer?.prompt(); });
if (!window.claude) try { navigator.serviceWorker?.register('sw.js').catch(() => {}); } catch {}

window.kotoba = { ITEMS, STATIONS, romaji, canon, options, get sess() { return sess; }, get cur() { return cur; } };
}
