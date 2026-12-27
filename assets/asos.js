// 5 ta variant uchun umumiy asos: til, savat, tovar oynasi, buyurtma, aloqa. data.js dan keyin ulanadi.
// Har bir sayt o'z ko'rinishini o'zi chizadi va shu yerdagi Y dan foydalanadi.
const Y = (() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  const X = {}; // qo'shimcha matnlar: kalit: [uz, ru, en]
  const matn = (o) => { for (const [k, v] of Object.entries(o)) { T[k] = [v[0], v[1]]; EN[v[0]] = v[2]; X[k] = 1; } };
  matn({
    how: ['Qanday buyurtma beriladi', 'Как сделать заказ', 'How to order'],
    s1: ['Tovar, rang va o‘lchamni tanlab, savatga soling', 'Выберите товар, цвет и размер, добавьте в корзину', 'Pick an item, color and size, add it to the cart'],
    s2: ['Ism, telefon va manzilingizni yozing', 'Укажите имя, телефон и адрес', 'Enter your name, phone and address'],
    s3: ['Tayyor xabarni Telegramda do‘konga yuboring', 'Отправьте готовое сообщение магазину в Telegram', 'Send the ready message to the shop on Telegram'],
    s4: ['Do‘kon javob beradi, to‘lov va yetkazishni kelishasiz', 'Магазин ответит, вы договоритесь об оплате и доставке', 'The shop replies and you agree on payment and delivery'],
    contact: ['Aloqa', 'Контакты', 'Contacts'], tgO: ['Buyurtma uchun Telegram', 'Telegram для заказов', 'Telegram for orders'], tgD: ['Yetkazish bo‘yicha Telegram', 'Telegram по доставке', 'Telegram for delivery'],
    igT: ['Instagram', 'Instagram', 'Instagram'], chT: ['Yangi tovarlar kanali', 'Канал с новинками', 'New arrivals channel'],
    recv: ['Qanday olasiz', 'Как получить', 'How to get it'], rD: ['Yetkazib berish', 'Доставка', 'Delivery'], rP: ['Do‘kondan olaman', 'Заберу из магазина', 'Pick up in store'],
    addr: ['Tuman, ko‘cha, mo‘ljal', 'Район, улица, ориентир', 'District, street, landmark'], eAddr: ['Manzilni yozing', 'Укажите адрес', 'Enter the address'], which: ['Qaysi do‘kondan', 'Из какого магазина', 'Which store'],
    note: ['Izoh, ixtiyoriy', 'Комментарий, необязательно', 'Comment, optional'], copy: ['Matnni nusxalash', 'Скопировать текст', 'Copy the text'], copied: ['Nusxalandi', 'Скопировано', 'Copied'],
    ask: ['Telegramda so‘rash', 'Спросить в Telegram', 'Ask on Telegram'], askM: ['Assalomu alaykum. Shu tovar bormi?', 'Здравствуйте. Есть ли этот товар?', 'Hello. Is this item available?'],
    optL: ['{n} tadan {s}', 'от {n} шт. {s}', 'from {n} pcs {s}'], from: ['{s} dan', 'от {s}', 'from {s}'], skip: ['Asosiy qismga o‘tish', 'К содержанию', 'Skip to content'], checkout: ['Buyurtma', 'Оформление', 'Checkout'],
  });
  const mem = { get(k, d) { try { return JSON.parse(localStorage.getItem('yh-' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('yh-' + k, JSON.stringify(v)); } catch { /* xotira yopiq */ } } };
  const LANGS = { uz: ['uz', 'O‘z'], cyr: ['uz-Cyrl', 'Ўз'], ru: ['ru', 'Ру'], en: ['en', 'En'] };
  const byId = (id) => PRODUCTS.find((p) => p.id === id), whole = (n) => Number.isInteger(n) && n >= 0;
  const clean = (a) => (Array.isArray(a) ? a : []).filter((i) => i && whole(i.v) && whole(i.s) && whole(i.q) && i.q && byId(i.id)?.s[i.s] && byId(i.id).v[i.v]);
  const F = { name: '', phone: '', how: 0, region: 0, addr: '', shop: 0, note: '' }, old = mem.get('form', {}) || {};
  for (const k in F) if (typeof old[k] === typeof F[k]) F[k] = old[k];
  if (!REGIONS[F.region]) F.region = 0; if (!CONFIG.shops[F.shop]) F.shop = 0;
  const st = { lang: LANGS[mem.get('lang')] ? mem.get('lang') : 'uz', items: clean(mem.get('items', [])), form: F, step: 'cart', p: null, v: 0, s: 0 };
  const L = (uz, ru = uz) => (st.lang === 'ru' ? ru : st.lang === 'cyr' ? toCyr(uz) : st.lang === 'en' ? EN[uz] ?? uz : uz);
  const t = (k, o = {}) => L(...T[k]).replace(/\{(\w)\}/g, (_, x) => o[x]);
  const money = (n) => `${fmt(n)} ${t('sum')}`, pic = (id, v = 0) => `../assets/img/${id}-${v}.webp`;
  const name = (p) => L(...p.n), color = (p, v) => L(p.v[v][0], p.v[v][1]), size = (p, s) => L(p.s[s][0], p.s[s][1]);
  const fire = (n, d) => document.dispatchEvent(new CustomEvent('y:' + n, { detail: d }));
  const tgUrl = (u, m) => `https://t.me/${u}${m ? '?text=' + encodeURIComponent(m) : ''}`;
  const PATH = {
    bag: 'M5 8h14l-1 12H6L5 8Zm4 0a3 3 0 0 1 6 0', x: 'M6 6l12 12M18 6L6 18', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', pin: 'M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.500C5 14.8 12 21 12 21Zm0-9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
    tel: 'M6 3h3l2 5-2.5 1.500a12 12 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3Z', send: 'M21 4 3 11l6 2 2 6 3.5-4.500L19 18l2-14ZM9 13l7-5', ig: 'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm5-1.500v.01',
    find: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm5 12 5 5', truck: 'M2 6h12v11H2V6Zm12 4h4l4 4v3h-8M7 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm11 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z', clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 4v5l3 2', home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4v-9Z', grid: 'M4 4h7v7H4V4Zm9 0h7v7h-7V4ZM4 13h7v7H4v-7Zm9 0h7v7h-7v-7Z', redo: 'M20 11a8 8 0 1 0-2.3 6.3M20 5v6h-6', go: 'M5 12h14M13 6l6 6-6 6',
  };
  const ic = (n) => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${PATH[n]}"/></svg>`;

  /* Oynalar */
  document.body.insertAdjacentHTML('beforeend', `<dialog id="yProd" class="y-d y-prod" aria-labelledby="yPn"><div class="y-sheet"><button class="y-x" data-y-close data-ta="close">${ic('x')}</button><div class="y-body"></div></div></dialog>
    <dialog id="yCart" class="y-d y-cart" aria-labelledby="yCt"><div class="y-sheet"><header><h2 id="yCt"></h2><button class="y-x" data-y-close data-ta="close">${ic('x')}</button></header><div class="y-body"></div></div></dialog><p class="y-sr" role="status" id="ySay"></p>`);
  let opened = 0, down = null;
  function open(d) { if (d.open) return; d.showModal(); opened = performance.now(); d.offsetWidth; d.classList.add('in'); history.pushState({ y: d.id }, ''); }
  function shut(d, back) { if (!d.classList.contains('in')) return; d.classList.remove('in'); if (d.id === 'yProd') { st.p = null; fire('close'); } if (!back && history.state?.y) history.back(); setTimeout(() => d.close(), calm ? 0 : 320); }
  addEventListener('popstate', () => $$('dialog.in').forEach((d) => shut(d, true)));
  if (history.state?.y) history.replaceState(null, '');
  addEventListener('pointerdown', (e) => { down = e.target; });
  $$('dialog').forEach((d) => { d.addEventListener('cancel', (e) => { e.preventDefault(); shut(d); }); d.addEventListener('click', (e) => { if (e.target === d && down === d && performance.now() - opened > 400) shut(d); }); });

  /* Tovar */
  const swatches = (p, cur, at = 'data-y-v') => p.v.map((_, i) => `<button type="button" ${at}="${i}" aria-pressed="${i === cur}" aria-label="${esc(color(p, i))}" title="${esc(color(p, i))}" style="background-image:url(${pic(p.id, i)})"></button>`).join('');
  function product() {
    const p = st.p, z = p.s[st.s], q = `${t('askM')}\n${name(p)}, ${color(p, st.v)}, ${size(p, st.s)}`;
    $('#yProd .y-body').innerHTML = `<div class="y-pic"><img src="${pic(p.id, st.v)}" alt="${esc(name(p))}, ${esc(color(p, st.v))}"></div><div class="y-info"><h2 id="yPn">${esc(name(p))}</h2>
      <p class="y-price"><b>${money(z[2])}</b>${p.old ? ` <s>${fmt(p.old)}</s>` : ''}${z[3] < z[2] ? `<span>${t('optL', { n: CONFIG.optomMin, s: money(z[3]) })}</span>` : ''}</p>
      ${p.v.length > 1 ? `<p class="y-lab">${t('pick')}: <b>${esc(color(p, st.v))}</b></p><div class="y-sw">${swatches(p, st.v)}</div>` : ''}
      <p class="y-lab">${t('size')}</p><div class="y-sz">${p.s.map((s, i) => `<button type="button" data-y-s="${i}" aria-pressed="${i === st.s}">${esc(size(p, i))}</button>`).join('')}</div>
      ${p.spec.length ? `<dl>${p.spec.map((s) => `<div><dt>${esc(L(s[0], s[1]))}</dt><dd>${esc(L(s[2], s[3]))}</dd></div>`).join('')}</dl>` : ''}
      <div class="y-act"><button type="button" class="y-btn" data-y-add>${ic('bag')}${t('add')}</button><a class="y-btn y-ghost" target="_blank" rel="noopener" href="${tgUrl(CONFIG.tg, q)}">${ic('send')}${t('ask')}</a></div></div>`;
  }
  function openP(id, v = 0, s = 0) { st.p = byId(id); st.v = v; st.s = s; product(); open($('#yProd')); $('#yProd .y-sheet').scrollTop = 0; fire('open', { id, v }); }

  /* Savat */
  const save = () => { mem.set('items', st.items); const n = st.items.reduce((a, i) => a + i.q, 0); $$('[data-count]').forEach((c) => { c.textContent = n; c.hidden = !n; }); fire('cart', n); };
  function add(id, v = 0, s = 0, from) {
    const f = st.items.find((i) => i.id === id && i.v === v && i.s === s); if (f) f.q++; else st.items.push({ id, v, s, q: 1 });
    save(); fire('add', { id, v, s, from }); $('#ySay').textContent = ''; setTimeout(() => { $('#ySay').textContent = t('added', { x: name(byId(id)) }); }, 60);
  }
  const unit = (i, k) => byId(i.id).s[i.s][k.optom ? 3 : 2];
  const sub = (i) => { const p = byId(i.id); return [p.v.length > 1 && color(p, i.v), size(p, i.s)].filter(Boolean).join(', '); };
  const shop = (i) => { const s = CONFIG.shops[i]; return `${L(s[0], s[2])}, ${L(s[1], s[3])}`; };
  function message() {
    const k = totals(st.items);
    return `${t('newOrder')} (${t(k.optom ? 'optom' : 'dona').toLowerCase()})\n\n${st.items.map((i, n) => `${n + 1}. ${name(byId(i.id))}\n${sub(i)}\n${i.q} ${t('pcs')} × ${fmt(unit(i, k))} = ${fmt(unit(i, k) * i.q)}`).join('\n\n')}\n\n${t('total')}: ${money(k.sum)}\n\n${F.name.trim()}\n${phoneOk(F.phone)}\n${F.how ? `${t('rP')}: ${shop(F.shop)}` : `${t('rD')}: ${L(...REGIONS[F.region])}, ${F.addr.trim()}`}${F.note.trim() ? `\n${F.note.trim()}` : ''}`;
  }
  function cart() {
    const b = $('#yCart .y-body'), k = totals(st.items), opt = (a, cur) => a.map((x, i) => `<option value="${i}"${i === cur ? ' selected' : ''}>${esc(x)}</option>`).join('');
    $('#yCt').textContent = t(st.step === 'done' && st.items.length ? 'ready' : 'cart');
    if (!st.items.length) { b.innerHTML = `<div class="y-empty"><p>${t('empty')}</p><button type="button" class="y-btn" data-y-cat>${t('toCat')}</button></div>`; return; }
    if (st.step === 'done') {
      const m = message();
      b.innerHTML = `<p>${t('readyP')}</p><pre class="y-msg">${esc(m)}</pre><a class="y-btn" id="ySend" target="_blank" rel="noopener" href="${tgUrl(CONFIG.tg, m)}">${ic('send')}${t('send')}</a><button type="button" class="y-btn y-ghost" data-y-copy>${t('copy')}</button><button type="button" class="y-btn y-ghost" data-y-back>${t('back')}</button>`; return;
    }
    b.innerHTML = `<ul class="y-its">${st.items.map((i, n) => { const nm = esc(name(byId(i.id))); return `<li><img src="${pic(i.id, i.v)}" alt=""><div><b>${nm}</b><small>${esc(sub(i))}</small><span class="y-sum">${money(unit(i, k) * i.q)}</span></div><div class="y-q"><button type="button" data-y-q="-1" data-n="${n}" aria-label="${nm}: ${t('less')}">${ic('minus')}</button><span>${i.q}</span><button type="button" data-y-q="1" data-n="${n}" aria-label="${nm}: ${t('more')}">${ic('plus')}</button></div></li>`; }).join('')}</ul>
      <p class="y-goal">${k.optom ? (k.saved ? t('isOpt', { s: money(k.saved) }) : t('isOpt0')) : t('till', { n: k.left })}</p><p class="y-tot"><span>${t('total')}</span><b>${money(k.sum)}</b></p>
      <form id="yForm" novalidate><h3>${t('checkout')}</h3>
      <label>${t('name')}<input name="name" autocomplete="name" value="${esc(F.name)}"><span class="y-err" role="alert"></span></label>
      <label>${t('phone')}<input name="phone" type="tel" autocomplete="tel" placeholder="90 123 45 67" value="${esc(F.phone)}"><span class="y-err" role="alert"></span></label>
      <fieldset><legend>${t('recv')}</legend><div class="y-seg">${['rD', 'rP'].map((r, i) => `<label><input type="radio" name="how" value="${i}"${F.how === i ? ' checked' : ''}><span>${t(r)}</span></label>`).join('')}</div></fieldset>
      <div data-how="0"${F.how ? ' hidden' : ''}><label>${t('region')}<select name="region">${opt(REGIONS.map((r) => L(...r)), F.region)}</select></label><label>${t('addr')}<input name="addr" autocomplete="street-address" value="${esc(F.addr)}"><span class="y-err" role="alert"></span></label></div>
      <div data-how="1"${F.how ? '' : ' hidden'}><label>${t('which')}<select name="shop">${opt(CONFIG.shops.map((_, i) => shop(i)), F.shop)}</select></label></div>
      <label>${t('note')}<input name="note" value="${esc(F.note)}"></label><button class="y-btn">${t('order')}</button></form>`;
  }
  const openCart = () => { st.step = 'cart'; cart(); if ($('#yProd').open) { $('#yProd').classList.remove('in'); $('#yProd').close(); st.p = null; if (history.state?.y) history.replaceState(null, ''); } open($('#yCart')); };

  /* Tayyor bo'laklar: <ul data-slot="manzil"> kabi joylarga til almashganda qayta yoziladi */
  const row = (href, i, a, b) => `<li><a href="${esc(href)}"${href.startsWith('tel') ? '' : ' target="_blank" rel="noopener"'}>${ic(i)}<span><b>${esc(a)}</b><small>${esc(b)}</small></span></a></li>`;
  const SLOT = {
    til: () => Object.entries(LANGS).map(([k, v]) => `<button type="button" data-lang="${k}" lang="${v[0]}" aria-pressed="${k === st.lang}">${v[1]}</button>`).join(''),
    qadam: () => ['s1', 's2', 's3', 's4'].map((k) => `<li>${t(k)}</li>`).join(''),
    manzil: () => CONFIG.shops.map((s) => row(`https://yandex.uz/maps/?text=${encodeURIComponent(`Toshkent, ${s[0]} ${s[1]}`)}`, 'pin', L(s[0], s[2]), L(s[1], s[3]))).join(''),
    telefon: () => CONFIG.phones.map(([n, p]) => row('tel:' + p.replace(/ /g, ''), 'tel', p, n ? L(n, toCyr(n).replace('Ҳ', 'Х')) : t('call'))).join(''),
    aloqa: () => row(tgUrl(CONFIG.tg), 'send', '@' + CONFIG.tg, t('tgO')) + row(tgUrl(CONFIG.tgDeliv), 'truck', '@' + CONFIG.tgDeliv, t('tgD')) + row(tgUrl(CONFIG.ch), 'send', '@' + CONFIG.ch, t('chT')) + row(`https://www.instagram.com/${CONFIG.ig}/`, 'ig', '@' + CONFIG.ig, t('igT')),
  };
  function lang(l) {
    st.lang = l; mem.set('lang', l); document.documentElement.lang = LANGS[l][0]; document.title = t('title');
    $$('[data-t]').forEach((e) => { e.textContent = t(e.dataset.t, { n: CONFIG.optomMin }); });
    $$('[data-ta]').forEach((e) => e.setAttribute('aria-label', t(e.dataset.ta)));
    $$('[data-tp]').forEach((e) => { e.placeholder = t(e.dataset.tp); e.setAttribute('aria-label', t(e.dataset.tp)); });
    $$('[data-ic]').forEach((e) => { if (!e.firstElementChild) e.innerHTML = ic(e.dataset.ic); });
    $$('[data-slot]').forEach((e) => { e.innerHTML = SLOT[e.dataset.slot](); });
    if (st.p) product(); if ($('#yCart').open) cart(); fire('lang', l);
  }

  document.addEventListener('click', async (e) => {
    const b = e.target.closest('button, [data-y-cart]'); if (!b || b.closest('dialog:not(.in)')) return; const d = b.dataset;
    if (d.lang) { lang(d.lang); $(`[data-lang="${d.lang}"]`)?.focus({ preventScroll: true }); }
    else if ('yCart' in d) openCart();
    else if (d.yP) openP(d.yP, +(d.v || 0));
    else if (d.yPut) add(d.yPut, +(d.v || 0), 0, b);
    else if ('yClose' in d) shut(b.closest('dialog'));
    else if (d.yV) { st.v = +d.yV; product(); $(`#yProd [data-y-v="${d.yV}"]`).focus({ preventScroll: true }); fire('open', { id: st.p.id, v: st.v }); }
    else if (d.yS) { st.s = +d.yS; product(); $(`#yProd [data-y-s="${d.yS}"]`).focus({ preventScroll: true }); }
    else if ('yAdd' in d) { add(st.p.id, st.v, st.s, $('#yProd .y-pic')); shut($('#yProd')); }
    else if ('yCat' in d) { shut($('#yCart')); setTimeout(() => $('#katalog').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }), 340); }
    else if ('yBack' in d) { st.step = 'cart'; cart(); }
    else if ('yCopy' in d) { try { await navigator.clipboard.writeText(message()); } catch { const r = document.createRange(); r.selectNodeContents($('.y-msg')); getSelection().removeAllRanges(); getSelection().addRange(r); return; } b.textContent = t('copied'); }
    else if (d.yQ) { const n = +d.n; st.items[n].q += +d.yQ; if (st.items[n].q < 1) st.items.splice(n, 1); save(); cart(); ($(`[data-y-q="${d.yQ}"][data-n="${n}"]`) || $('#yCart .y-x')).focus({ preventScroll: true }); }
  });
  $('#yCart').addEventListener('input', (e) => {
    const n = e.target.name; if (!(n in F)) return; F[n] = typeof F[n] === 'number' ? +e.target.value : e.target.value; mem.set('form', F);
    if (e.target.getAttribute('aria-invalid') === 'true') { e.target.removeAttribute('aria-invalid'); e.target.nextElementSibling.textContent = ''; }
    if (n === 'how') $$('[data-how]').forEach((x) => { x.hidden = +x.dataset.how !== F.how; });
  });
  $('#yCart').addEventListener('submit', (e) => {
    e.preventDefault(); const f = e.target.elements, bad = [];
    for (const [k, m] of [['name', F.name.trim() ? '' : t('eName')], ['phone', phoneOk(F.phone) ? '' : t('ePhone')], ['addr', F.how || F.addr.trim() ? '' : t('eAddr')]]) { f[k].setAttribute('aria-invalid', !!m); f[k].nextElementSibling.textContent = m; if (m) bad.push(f[k]); }
    if (bad[0]) return bad[0].focus(); st.step = 'done'; cart(); $('#yCart .y-sheet').scrollTop = 0; $('#ySend').focus({ preventScroll: true });
  });
  addEventListener('storage', (e) => { if (e.key === 'yh-items') { st.items = clean(mem.get('items', [])); save(); if ($('#yCart').open) cart(); } });
  // So'z oxiri farq qilsa ham topiladi: "ковры" va "ковёр"
  const plain = (s) => s.toLowerCase().replace(/ё/g, 'е').replace(/[‘’'`ʻ]/g, '');
  const hay = (p) => { const c = CATS.find((x) => x[0] === p.c); return plain([...p.n, EN[p.n[0]], EN[c[1]], toCyr(p.n[0]), c[1], c[2], toCyr(c[1]), p.c === 'pastel' ? 'белье' : ''].join(' ')).split(/[\s,«»]+/); };
  const hit = (w, x) => x.includes(w) || (w.length > 3 && x.length > 3 && x.slice(0, 3) === w.slice(0, 3) && x.slice(0, w.length - 2) === w.slice(0, -2));
  const search = (q, list = PRODUCTS) => { const w = plain(q.trim()).split(/\s+/).filter(Boolean); return list.filter((p) => w.every((a) => hay(p).some((x) => hit(a, x)))); };
  return { $, $$, st, L, t, esc, ic, matn, money, pic, name, color, size, byId, calm, swatches, openP, openCart, add, search, message, start() { save(); lang(st.lang); } };
})();
