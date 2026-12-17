// data.js va mato.js dan keyin ulanadi. Oddiy skript: index.html ni ikki marta bosib ochsa ham ishlaydi.

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, EASE = 'cubic-bezier(.2,.8,.2,1)';
const mem = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('yh-' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('yh-' + k, JSON.stringify(v)); } catch { /* xotira yopiq: sahifa baribir ishlaydi */ } },
};
const byId = (id) => PRODUCTS.find((p) => p.id === id);
const pic = (id, v) => `assets/img/${id}-${v}.webp`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const ic = (n) => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;

const whole = (n) => Number.isInteger(n) && n >= 0;
const cleanItems = (a) => (Array.isArray(a) ? a : []).filter((i) => i && whole(i.v) && whole(i.s) && whole(i.q) && i.q && byId(i.id)?.s[i.s] && byId(i.id).v[i.v]);
const oldForm = mem.get('form', {}) || {};
const LANGS = { uz: 'uz', cyr: 'uz-Cyrl', ru: 'ru', en: 'en' };
const st = {
  lang: Object.keys(LANGS).includes(mem.get('lang')) ? mem.get('lang') : 'uz', opt: 0, cat: 'all', q: '', hero: 0,
  p: null, v: 0, s: 0, step: 'cart', form: { name: String(oldForm.name ?? ''), phone: String(oldForm.phone ?? ''), region: REGIONS[+oldForm.region] ? +oldForm.region : 0 },
  items: cleanItems(mem.get('items', [])),
};
const L = (uz, ru = uz) => (st.lang === 'ru' ? ru : st.lang === 'cyr' ? toCyr(uz) : st.lang === 'en' ? EN[uz] ?? uz : uz);
const t = (k, o = {}) => L(...T[k]).replace(/\{(\w)\}/g, (_, x) => o[x]);
const money = (n) => `${fmt(n)} ${t('sum')}`;

/* Narx raqamlari aylanib almashadi */
const DRUM = '0123456789'.replace(/./g, '<i>$&</i>'), pen = document.createElement('canvas').getContext('2d'), wide = {};
const digitW = (c) => { if (!document.fonts.check('600 20px Unbounded', '0')) return ''; pen.font = '600 100px Unbounded'; return (wide[c] ??= `${pen.measureText(c).width / 100 - .02}em`); };
function roll(el, n, tail = '') {
  const txt = [...fmt(n)]; let r = $('.roll', el);
  if (r?.children.length !== txt.length) {
    el.innerHTML = `<span class="roll" aria-hidden="true">${txt.map((c, k) => (/\d/.test(c) ? `<span style="--k:${k}">${DRUM}</span>` : `<i>${c}</i>`)).join('')}</span><span class="sr"></span><small aria-hidden="true"></small>`;
    r = $('.roll', el);
  }
  txt.forEach((c, k) => { if (/\d/.test(c)) { r.children[k].style.transform = `translateY(${-c * 10}%)`; r.children[k].style.width = digitW(c); } });
  $('.sr', el).textContent = money(n); $('small', el).innerHTML = t('sum') + tail;
}

const paint = (c) => { document.documentElement.style.setProperty('--mato', c); $('meta[name=theme-color]').content = c; };
const heroCloth = mato($('#heroCv'), $('#heroImg')), prodCloth = mato($('#pCv'), $('#pImg'));
const color = (p, v) => L(p.v[v][0], p.v[v][1]);
const swatches = (p, cur) => p.v.map((_, i) => `<button data-v="${i}" aria-pressed="${i === cur}" aria-label="${esc(color(p, i))}" style="background-image:url(${pic(p.id, i)})"></button>`).join('');
const press = (box, attr, val) => $$(`[${attr}]`, box).forEach((b) => b.setAttribute('aria-pressed', b.getAttribute(attr) === String(val)));
const rise = (els, y, step) => calm || els.forEach((e, i) => e.animate([{ opacity: 0, transform: `translateY(${y})` }, { opacity: 1, transform: 'none' }], { duration: 440, delay: i * step, easing: EASE, fill: 'backwards' }));

/* Birinchi ekran */
const H = PRODUCTS[0];
function hero(v = st.hero, redraw) {
  st.hero = v; $('#heroName').textContent = L(...H.n); $('#heroColor').textContent = color(H, v);
  if (redraw) $('#heroSw').innerHTML = swatches(H, v); else press($('#heroSw'), 'data-v', v);
  $('#heroImg').alt = `${L(...H.n)}, ${color(H, v)}`;
  heroCloth.show(pic(H.id, v)); if (!st.p) paint(H.v[v][2]);
}

/* Katalog */
const plain = (s) => s.toLowerCase().replace(/ё/g, 'е').replace(/[‘’'`ʻ]/g, '');
const hay = (p) => { const c = CATS.find((x) => x[0] === p.c); return plain([...p.n, EN[p.n[0]], EN[c[1]], toCyr(p.n[0]), c[1], c[2], toCyr(c[1]), p.c === 'pastel' ? 'белье' : ''].join(' ')).split(/[\s,«»]+/); };
// So'z oxiri farq qilsa ham topiladi: "ковры" va "ковер", "подушка" va "подушки".
const hit = (w, x) => x.includes(w) || (w.length > 3 && x.length > 3 && x.slice(0, 3) === w.slice(0, 3) && x.slice(0, w.length - 2) === w.slice(0, -2));
function grid() {
  const q = plain(st.q.trim()).split(/\s+/).filter(Boolean), WIDE = ['momiq', 'velvet', 'turk', 'bulut'];
  const list = PRODUCTS.filter((p) => (st.cat === 'all' || p.c === st.cat) && q.every((w) => hay(p).some((x) => hit(w, x))));
  $('#grid').innerHTML = list.map((p, i) => `<article class="card${i === 0 && WIDE.includes(p.id) ? ' wide' : ''}" data-id="${p.id}">
    <span class="ph"><img src="${pic(p.id, 0)}" alt="" loading="lazy" decoding="async"></span>
    <div class="tx"><h3><button data-p="${p.id}">${esc(L(...p.n))}</button></h3><span class="n">${esc(L(p.s[0][0], p.s[0][1]))}${p.v.length > 1 ? ', ' + t('colors', { n: p.v.length }) : ''}</span><p class="price"></p></div>
    <button class="add" data-add="${p.id}" aria-label="${esc(L(...p.n))}: ${t('add')}">${ic('plus')}</button></article>`).join('');
  $$('.card').forEach(cardPrice); $('#none').hidden = !!list.length;
}
function cardPrice(c) { const p = byId(c.dataset.id); roll($('.price', c), p.s[0][2 + st.opt], p.old && !st.opt ? ` <s>${fmt(p.old)}</s>` : ''); }
function mode(o) {
  st.opt = o; press($('.mode'), 'data-mode', o); $('.mode').style.setProperty('--i', o);
  $('#modeHint').textContent = o ? t('modeO', { n: CONFIG.optomMin }) : t('modeD');
  roll($('#heroPrice'), H.s[0][2 + o]); $$('.card').forEach(cardPrice); if (st.p) sizePrice();
}

/* Tovar oynasi */
const sizePrice = () => roll($('#pPrice'), st.p.s[st.s][2 + st.opt]);
function product(redraw) {
  const p = st.p; $('#pName').textContent = L(...p.n); $('#pColor').textContent = color(p, st.v);
  if (redraw) {
    $('#pSw').innerHTML = swatches(p, st.v); $('#pSw').hidden = p.v.length < 2;
    $('#pSizes').innerHTML = p.s.map((s, i) => `<button data-s="${i}" aria-pressed="${i === st.s}">${esc(L(s[0], s[1]))}</button>`).join('');
    $('#pSpec').innerHTML = p.spec.map((s) => `<div><dt>${esc(L(s[0], s[1]))}</dt><dd>${esc(L(s[2], s[3]))}</dd></div>`).join(''); $('#pSpec').hidden = !p.spec.length;
  } else { press($('#pSw'), 'data-v', st.v); press($('#pSizes'), 'data-s', st.s); }
  sizePrice(); $('#pImg').alt = `${L(...p.n)}, ${color(p, st.v)}`;
}
function openProduct(id) {
  st.p = byId(id); st.v = 0; st.s = 0; product(true); open('prod');
  $('#prod .sheet').scrollTop = 0; prodCloth.show(pic(id, 0), true); paint(st.p.v[0][2]);
}

/* Oynalarni ochish va yopish; telefondagi "orqaga" ham yopadi */
let opened = 0, downOn = null;
function open(id) {
  const d = $('#' + id); if (d.open) return; if (id === 'cart') { st.step = 'cart'; cart(); }
  d.showModal(); opened = performance.now(); d.offsetWidth; d.classList.add('in'); history.pushState({ d: id }, '');
}
function shut(d, fromBack) {
  if (!d.classList.contains('in')) return; d.classList.remove('in');
  if (d.id === 'prod') { st.p = null; paint(H.v[st.hero][2]); }
  if (!fromBack && history.state?.d) history.back();
  setTimeout(() => d.close(), calm ? 0 : 420);
}
addEventListener('popstate', () => $$('dialog.in').forEach((d) => shut(d, true)));
$$('dialog').forEach((d) => { d.addEventListener('cancel', (e) => { e.preventDefault(); shut(d); }); d.addEventListener('click', (e) => { if (e.target === d && downOn === d && performance.now() - opened > 500) shut(d); }); });
addEventListener('pointerdown', (e) => { downOn = e.target; });
if (history.state?.d) history.replaceState(null, '');
addEventListener('storage', (e) => { if (e.key === 'yh-items') { st.items = cleanItems(mem.get('items', [])); count(); if ($('#cart').open) cart(); } });

/* Savat */
function count(bump) {
  const n = st.items.reduce((a, i) => a + i.q, 0);
  $$('.cnt').forEach((c) => { c.textContent = n; c.hidden = !n; if (bump) { c.classList.remove('bump'); c.offsetWidth; c.classList.add('bump'); } });
  mem.set('items', st.items);
}
function add(id, v, s, from) {
  const f = st.items.find((i) => i.id === id && i.v === v && i.s === s); if (f) f.q++; else st.items.push({ id, v, s, q: 1 });
  mem.set('items', st.items); $('#say').textContent = ''; setTimeout(() => { $('#say').textContent = t('added', { x: L(...byId(id).n) }); }, 600); fold(pic(id, v), byId(id).v[v][2], from, () => count(true));
}
/* Pastel buklanadi va savatga uchadi */
function fold(src, cloth, from, done) {
  const to = $$('[data-open=cart]').find((b) => b.offsetParent || b.getClientRects().length); if (calm || !to) return done();
  const r = from.getBoundingClientRect(), w = Math.min(r.width, r.height, 300), x = r.left + (r.width - w) / 2, y = r.top + (r.height - w) / 2, e = to.getBoundingClientRect();
  const g = document.createElement('div'); g.className = 'fly'; g.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${w}px;--mato:${cloth}`;
  const half = (q) => `background:url(${src}) ${q}/${w}px ${w}px`;
  g.innerHTML = `<div class="o"><i style="inset:0 0 50%;${half('0 0')};border-radius:18px 18px 0 0"></i>
    <div class="h" style="top:50%;transform-origin:50% 0"><i style="inset:0;${half('0 100%')};border-radius:0 0 18px 18px"></i><i style="inset:0;background:linear-gradient(to top,#0005,#0000 22%,#ffffff2e 80%),repeating-linear-gradient(90deg,#0000 0 22px,#00000024 22px 24px),color-mix(in oklab,var(--mato) 74%,#fff);box-shadow:0 0 30px #0006;transform:rotateX(180deg);border-radius:18px 18px 0 0"></i></div></div>`;
  document.body.append(g); if (g.showPopover) { g.popover = 'manual'; g.showPopover(); }
  $('.h', g).animate([{ transform: 'none' }, { transform: 'rotateX(179deg)' }], { duration: 420, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' });
  const dx = e.left + e.width / 2 - x - w / 2, dy = e.top + 18 - y - w / 2;
  g.animate([{ transform: 'none' }, { transform: `translate(${dx * .35}px,${Math.min(-30, dy * .1 - 60)}px) scale(.62) rotate(-5deg)`, offset: .4 }, { transform: `translate(${dx}px,${dy}px) scale(.08) rotate(8deg)` }], { duration: 720, delay: 400, easing: 'cubic-bezier(.5,0,.4,1)', fill: 'forwards' })
    .finished.catch(() => {}).then(() => { g.remove(); done(); });
}
const label = (i) => { const p = byId(i.id); return [L(...p.n), [p.v.length > 1 && color(p, i.v), L(p.s[i.s][0], p.s[i.s][1])].filter(Boolean).join(', ')]; };
const unit = (i, k) => byId(i.id).s[i.s][k.optom ? 3 : 2];
function cart() {
  const b = $('#cBody'), k = totals(st.items), f = st.form; $('#cTitle').textContent = t(st.step === 'done' ? 'ready' : 'cart');
  if (!st.items.length) { b.innerHTML = `<div class="blank"><img src="${pic('velvet', 1)}" alt=""><p>${t('empty')}</p><button class="btn" data-go="#katalog">${t('toCat')}</button></div>`; return; }
  if (st.step === 'done') {
    const m = message(k);
    b.innerHTML = `<p>${t('readyP')}</p><div class="chat"><div class="msg">${esc(m)}</div></div><a class="btn big" target="_blank" rel="noopener" href="https://t.me/${CONFIG.tg}?text=${encodeURIComponent(m)}">${ic('send')}${t('send')}</a><button class="ghosted" data-back>${t('back')}</button>`;
    return;
  }
  b.innerHTML = `${st.items.map((i, n) => { const [a, c] = label(i); return `<div class="it" data-n="${n}"><img src="${pic(i.id, i.v)}" alt=""><div><b>${esc(a)}</b><small>${esc(c)}</small></div><div class="qty"><button data-q="-1" aria-label="${esc(a)}: ${t('less')}">${ic('minus')}</button><span aria-live="polite">${i.q}</span><button data-q="1" aria-label="${esc(a)}: ${t('more')}">${ic('plus')}</button></div><p class="price"></p></div>`; }).join('')}
    <div class="goal"><span aria-live="polite"></span><i></i></div><div class="line sumup"><b>${t('total')}</b><p class="price" id="sum"></p></div>
    <form novalidate><label>${t('name')}<input name="name" autocomplete="name" value="${esc(f.name)}"><span class="err" role="alert"></span></label>
    <label>${t('phone')}<input name="phone" type="tel" autocomplete="tel" placeholder="90 123 45 67" value="${esc(f.phone)}"><span class="err" role="alert"></span></label>
    <label>${t('region')}<select name="region">${REGIONS.map((r, i) => `<option value="${i}"${i === +f.region ? ' selected' : ''}>${esc(L(...r))}</option>`).join('')}</select></label>
    <button class="btn big">${t('order')}</button></form>`;
  sums();
}
function sums() {
  const k = totals(st.items);
  $$('.it').forEach((el) => { const i = st.items[el.dataset.n]; $('.qty span', el).textContent = i.q; roll($('.price', el), unit(i, k) * i.q); });
  roll($('#sum'), k.sum); $('.goal span').textContent = !k.optom ? t('till', { n: k.left }) : k.saved ? t('isOpt', { s: money(k.saved) }) : t('isOpt0');
  $('.goal').style.setProperty('--p', Math.min(1, k.count / CONFIG.optomMin));
}
const message = (k) => `${t('newOrder')} (${t(k.optom ? 'optom' : 'dona').toLowerCase()})\n\n${st.items.map((i, n) => { const [a, c] = label(i); return `${n + 1}. ${a}\n${c}\n${i.q} ${t('pcs')} × ${fmt(unit(i, k))} = ${fmt(unit(i, k) * i.q)}`; }).join('\n\n')}\n\n${t('total')}: ${money(k.sum)}\n\n${st.form.name.trim()}\n${phoneOk(st.form.phone)}\n${L(...REGIONS[+st.form.region] || REGIONS[0])}`;

/* Til almashganda so'zlar navbat bilan chiqadi */
function words(el, txt) { el.innerHTML = txt.split(' ').map((w) => `<span class="word">${esc(w)}</span>`).join(' '); rise($$('.word', el), '.7em', 45); }
function lang(l, first) {
  st.lang = l; mem.set('lang', l); const h = document.documentElement; h.lang = LANGS[l]; h.dataset.lang = l; document.title = t('title');
  press($('.langs'), 'data-lang', l); $('.langs').style.setProperty('--i', Object.keys(LANGS).indexOf(l));
  $$('[data-t]').forEach((e) => { const s = t(e.dataset.t); if (e.matches('h1, .visit h2') && !first) words(e, s); else e.textContent = s; });
  $$('[data-ta]').forEach((e) => e.setAttribute('aria-label', t(e.dataset.ta)));
  $$('[data-tp]').forEach((e) => { e.placeholder = t(e.dataset.tp); e.setAttribute('aria-label', t(e.dataset.tp)); });
  $('#chips').innerHTML = CATS.map((c) => `<button data-c="${c[0]}" aria-pressed="${c[0] === st.cat}">${L(c[1], c[2])}</button>`).join('');
  $('#shops').innerHTML = CONFIG.shops.map((s) => `<li><a target="_blank" rel="noopener" href="https://yandex.uz/maps/?text=${encodeURIComponent(`Toshkent, ${s[0]} ${s[1]}`)}">${ic('pin')}<span><b>${esc(L(s[0], s[2]))}</b>${esc(L(s[1], s[3]))}<span class="sr">, ${t('map')}</span></span></a></li>`).join('');
  $('#calls').innerHTML = CONFIG.phones.map(([n, p]) => `<a href="tel:${p.replace(/ /g, '')}">${ic('tel')}<span>${p}${n ? ', ' + L(n, toCyr(n).replace('Ҳ', 'Х')) : ''}</span></a>`).join('');
  hero(st.hero, true); grid(); mode(st.opt); if (st.p) product(true); if ($('#cart').open) cart();
}

document.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b || b.closest('dialog:not(.in)')) return; const d = b.dataset;
  if (d.lang) lang(d.lang);
  else if (d.mode) mode(+d.mode);
  else if (d.open) open(d.open);
  else if (d.p) openProduct(d.p);
  else if (d.add) add(d.add, 0, 0, $('.ph', b.closest('.card')));
  else if (d.c) { st.cat = d.c; press($('#chips'), 'data-c', d.c); grid(); rise($$('.card'), '26px', 35); }
  else if (b.id === 'heroAdd') add(H.id, st.hero, 0, $('.bed'));
  else if (b.id === 'pAdd') { add(st.p.id, st.v, st.s, $('.pic')); shut($('#prod')); }
  else if (d.v && b.closest('#heroSw')) { hero(+d.v); b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); }
  else if (d.v) { st.v = +d.v; product(); prodCloth.show(pic(st.p.id, st.v)); paint(st.p.v[st.v][2]); }
  else if (d.s) { st.s = +d.s; product(); }
  else if ('close' in d) shut(b.closest('dialog'));
  else if (d.go) { shut(b.closest('dialog')); setTimeout(() => $(d.go).scrollIntoView(), 460); }
  else if ('back' in d) { st.step = 'cart'; cart(); }
  else if (d.q) {
    const n = +b.closest('.it').dataset.n; st.items[n].q += +d.q; const gone = st.items[n].q < 1; if (gone) st.items.splice(n, 1);
    count(true); if (gone) { cart(); $('#cart .x').focus(); } else sums();
  }
});
document.addEventListener('input', (e) => {
  if (e.target.id === 'q') { st.q = e.target.value; if (st.cat !== 'all') { st.cat = 'all'; press($('#chips'), 'data-c', 'all'); } grid(); }
  else if (e.target.name in st.form) { st.form[e.target.name] = e.target.value; mem.set('form', st.form); }
});
document.addEventListener('submit', (e) => {
  e.preventDefault(); const f = e.target.elements, checks = [[f.namedItem('name'), st.form.name.trim() ? '' : t('eName')], [f.namedItem('phone'), phoneOk(st.form.phone) ? '' : t('ePhone')]];
  for (const [i, m] of checks) { i.setAttribute('aria-invalid', !!m); i.nextElementSibling.textContent = m; }
  const bad = checks.find((x) => x[1]); if (bad) return bad[0].focus();
  st.step = 'done'; cart(); $('#cart .sheet').scrollTop = 0; $('#cBody .btn').focus({ preventScroll: true });
});
addEventListener('scroll', () => $('.top').classList.toggle('on', scrollY > 40), { passive: true });

count(); lang(st.lang, true);
document.fonts.load('600 20px Unbounded', '0').then(() => mode(st.opt));
