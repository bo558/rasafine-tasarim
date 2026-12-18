(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const P = id => PRODUCTS.find(p => p.id === id);
  const tl = n => n.toLocaleString('tr-TR', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' TL';
  const main = $('#main');
  const WA = 'https://wa.me/905415803040';
  const waText = t => `${WA}?text=${encodeURIComponent(t)}`;
  const store = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };

  /* ---------- paket hesapları ---------- */
  const NOUN = { dizlik: 'dizlik', 'çift': 'çift', bileklik: 'bileklik', korse: 'korse' };
  const saving = (p, b) => Math.round((b.n * p.price - b.price) * 100) / 100;
  const perUnit = b => b.price / b.n;
  const bestBar = p => { const u = p.bundle.bars.map(perUnit), m = Math.min(...u); return u.filter(x => x === m).length === 1 ? u.indexOf(m) : -1; };

  /* ---------- sepet ---------- */
  const CART_KEY = 'rf-cart3';
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem(CART_KEY) || '[]').filter(l => P(l.id) && l.items); } catch (e) {}
  const save = () => { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) {} };
  const lineTotal = l => (l.price + (l.addon ? l.addon.price : 0)) * l.qty;

  let payMode = 'card';
  function renderCart() {
    const count = cart.reduce((a, l) => a + (l.n + (l.addon ? 1 : 0)) * l.qty, 0);
    const c = $('#cartCount'); c.textContent = count; c.hidden = !count;
    const body = $('#cartBody'), foot = $('#cartFoot');
    if (!cart.length) {
      body.innerHTML = `<div class="empty"><p>Sepetin boş.</p><a class="btn" href="#urunler" data-close-link>Ürünlere bak</a></div>`;
      foot.innerHTML = ''; return;
    }
    body.innerHTML = cart.map((l, i) => {
      const p = P(l.id);
      return `<div class="line">
        <img src="${l.img || p.card}" alt="">
        <div class="line-info">
          <a href="#urun-${p.id}" data-close-link>${p.short}</a>
          <span class="line-offer">${l.title} · ${l.n}&nbsp;${NOUN[p.bundle.unit]}</span>
          ${l.items.map(t => `<span>${t}</span>`).join('')}
          ${l.save > 0 ? `<span class="line-save">${tl(l.save * l.qty)} avantaj</span>` : ''}
          ${l.addon ? `<span class="line-addon">+ ${l.addon.label}: ${tl(l.addon.price)}</span>` : ''}
          <div class="qty" role="group" aria-label="Paket adedi">
            <button type="button" data-qty="${i}" data-d="-1" aria-label="Paket azalt">−</button>
            <output>${l.qty}</output>
            <button type="button" data-qty="${i}" data-d="1" aria-label="Paket artır">+</button>
            <button type="button" class="link" data-remove="${i}">Kaldır</button>
          </div>
        </div>
        <strong>${tl(lineTotal(l))}</strong>
      </div>`;
    }).join('');
    const total = cart.reduce((a, l) => a + lineTotal(l), 0);
    const saved = cart.reduce((a, l) => a + (l.save + (l.addon ? l.addon.save : 0)) * l.qty, 0);
    foot.innerHTML = `${saved > 0 ? `<div class="total-save"><span>Paket avantajın</span><strong>${tl(saved)}</strong></div>` : ''}
      <div class="total"><span>Ara toplam</span><strong>${tl(total)}</strong></div>
      <p class="small">${cart.some(l => l.ship) ? '<b>Ücretsiz kargo.</b> Teslim tarihi ödeme adımında gösterilir.' : 'Kargo ücreti ve teslim tarihi ödeme adımında gösterilir.'}</p>
      <div class="paymode" role="group" aria-label="Ödeme yöntemi"><button type="button" data-pay="card" aria-pressed="${payMode !== 'cod'}">Kartla öde</button><button type="button" data-pay="cod" aria-pressed="${payMode === 'cod'}">Kapıda ödeme</button></div>
      ${payMode === 'cod' ? '<p class="small">Ödeme teslimatta yapılır. Kapıda ödeme hizmet bedeli teyit edilince burada ayrıca gösterilecek; şimdilik tutara eklenmedi.</p>' : ''}
      <button type="button" class="btn btn-primary btn-block" id="checkout">${payMode === 'cod' ? 'Siparişi tamamla · Kapıda ödeme' : 'Ödemeye geç'}</button>
      <p class="small boundary" id="boundary" hidden>Prototip burada biter. Gerçek sitede bu düğme ${payMode === 'cod' ? 'kapıda ödemeli siparişi oluşturur' : 'Shopify ödeme sayfasını açar'}; şimdi sipariş oluşturulmadı.</p>`;
  }

  function addToCart(line) {
    const key = l => JSON.stringify([l.id, l.title, l.items, l.addon && l.addon.label]);
    const same = cart.find(l => key(l) === key(line));
    if (same) same.qty += line.qty; else cart.push(line);
    save(); renderCart(); $('#toast').hidden = true; openPanel($('#cart'));
  }

  /* ---------- paneller ---------- */
  let openEl = null, opener = null;
  function openPanel(el) {
    if (openEl && openEl !== el) closePanel(true);
    if (el.id !== 'popup') clearTimeout(popT);
    if (!openEl) opener = document.activeElement;
    openEl = el; el.hidden = false; $('#scrim').hidden = false;
    document.body.classList.add('locked');
    requestAnimationFrame(() => el.classList.add('open'));
    $('[data-close]', el).focus();
    if (el.id === 'menu') $('#menuBtn').setAttribute('aria-expanded', 'true');
  }
  function closePanel(keepFocus) {
    if (!openEl) return;
    openEl.classList.remove('open'); openEl.hidden = true; $('#scrim').hidden = true;
    document.body.classList.remove('locked'); if (openEl.id === 'popup') store.set('rf-pop', '1'); $('#menuBtn').setAttribute('aria-expanded', 'false');
    openEl = null;
    if (!keepFocus && opener && opener.isConnected) opener.focus();
  }
  document.addEventListener('keydown', e => {
    if (!openEl) return;
    if (e.key === 'Escape') closePanel();
    if (e.key === 'Tab') {
      const f = $$('a[href],button:not([disabled]),input,select,textarea', openEl).filter(x => x.offsetParent);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  let toastT;
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, 3200); }

  /* ---------- mezura ---------- */
  const SEL = {}; // ürün -> { size, color }
  const sel = id => SEL[id] || (SEL[id] = { color: P(id).colors[0].n, size: P(id).sizes.length > 1 ? null : P(id).sizes[0], bar: P(id).bundle.start, units: {}, addon: false, addonColor: null, addonSize: null });
  // i. adet: ayrıca seçilmediyse ilk adetle aynı
  const unit = (p, s, i) => ({ color: (i && s.units[i]?.color) || s.color, size: (i && s.units[i]?.size) || s.size });
  const off = (p, color, size) => p.colors.find(c => c.n === color).off.includes(size);
  const MEAS = {}; // tablo -> kullanıcının girdiği ölçü
  const range = b => b.text ? b.text.replace('55 cm’ye kadar', '<b class="cm">55 cm’ye kadar</b>') : `${b.min}–${b.max}`;
  const priceOf = p => p.pending ? 'Fiyat yakında' : tl(p.bundle.bars[0].price);
  const num = n => n.toLocaleString('tr-TR', { minimumFractionDigits: 1 });
  const stars = v => `<span class="stars" style="--v:${v}" aria-hidden="true">★★★★★</span>`;

  function tape(pid, uid) {
    const p = P(pid), c = SIZE_CHARTS[p.chart];
    const span = c.max - c.min, ticks = [];
    for (let v = c.min; v <= c.max; v++) {
      const major = v % 5 === 0;
      ticks.push(`<i class="${major ? 'major' : ''}" style="left:${(v - c.min) / span * 100}%">${major ? `<b>${v}</b>` : ''}</i>`);
    }
    const bands = c.bands.map(b => `<span data-band="${b.n}" style="left:${(b.min - c.min) / span * 100}%;width:${(b.max - b.min) / span * 100}%">${b.n}</span>`).join('');
    const v = MEAS[p.chart] ?? c.start;
    return `<div class="tape${MEAS[p.chart] ? ' touched' : ''}" data-tape="${pid}">
      <div class="tape-head"><label for="${uid}">${c.label}</label>
        <span class="tape-entry"><button type="button" data-step="-1" aria-label="Bir ${c.unit} azalt">−</button><input type="number" inputmode="numeric" class="tape-num" min="${c.min}" max="${c.max}" placeholder="yaz" aria-label="${c.label} (${c.unit})" value="${MEAS[p.chart] ?? ''}"><i>${c.unit}</i><button type="button" data-step="1" aria-label="Bir ${c.unit} artır">+</button></span></div>
      <div class="tape-track">
        <div class="tape-face" aria-hidden="true">${ticks.join('')}</div>
        <input type="range" id="${uid}" min="${c.min}" max="${c.max}" step="1" value="${v}">
      </div>
      <div class="bands" aria-hidden="true">${bands}</div>
      <p class="tape-result" aria-live="polite"></p>
    </div>`;
  }

  function updateTape(box) {
    const p = P(box.dataset.tape), c = SIZE_CHARTS[p.chart];
    const v = +$('input[type=range]', box).value;
    const touched = box.classList.contains('touched');
    const num = $('.tape-num', box); if (touched && document.activeElement !== num) num.value = v;
    $$('[data-step]', box).forEach(x => x.disabled = !touched);
    const band = touched && c.bands.find(b => v >= b.min && v <= b.max);
    $$('[data-band]', box).forEach(s => s.classList.toggle('on', !!band && s.dataset.band === band.n));
    const res = $('.tape-result', box);
    $('input[type=range]', box).setAttribute('aria-valuetext', !touched ? 'Henüz ölçü girilmedi' : `${v} ${c.unit}, ${band ? band.n + ' beden' : 'tablo dışında'}`);
    if (!touched) { res.innerHTML = '<span>Sonucu görmek için ölçünü yaz ya da mezurayı kaydır.</span>'; return; }
    if (band) {
      res.innerHTML = `<strong>${band.n}${band.n === 'Standart' ? '' : ' beden'}</strong> <button type="button" class="btn btn-small" data-pick="${p.id}" data-size="${band.n}">Bu bedenle ürüne git</button>`;
    } else {
      res.innerHTML = `<span>Bu ölçü tablonun dışında.</span> <a href="https://wa.me/905415803040">WhatsApp’tan sor</a>`;
    }
  }
  const initTapes = root => $$('[data-tape]', root).forEach(updateTape);
  function measured(box) { box.classList.add('touched'); MEAS[P(box.dataset.tape).chart] = +$('input[type=range]', box).value; updateTape(box); }

  function openMeasure(pid) {
    if (pid === 'auto') pid = current.startsWith('urun-') && P(current.slice(5))?.chart ? current.slice(5) : null;
    const p = pid && P(pid);
    const c = p && SIZE_CHARTS[p.chart];
    const tabs = PRODUCTS.filter(x => x.chart).map(x => `<button type="button" data-mtab="${x.id}" aria-pressed="${x.id === pid}">${x.short}</button>`).join('');
    $('#measureBody').innerHTML = !p ? `<p>Hangi ürün için ölçü alacaksın?</p><div class="chips">${tabs}</div>` : `<div class="chips scroll">${tabs}</div>
      <p>${c.how}</p>${tape(pid, 'm-range')}
      ${c.between ? `<p class="small">${c.between}</p>` : ''}
      <table class="size-table"><thead><tr><th>Beden</th><th>${c.label} (${c.unit})</th></tr></thead><tbody>
      ${c.bands.map(b => `<tr><td>${b.n}</td><td>${range(b)}</td></tr>`).join('')}</tbody></table>
`;
    initTapes($('#measureBody'));
    openPanel($('#measure'));
  }

  const offerLine = p => {
    if (p.pending) return 'Fiyat yakında satışta';
    const [a, b] = p.bundle.bars;
    return a.n > 1 ? `${a.title} · ${a.n} ${NOUN[p.bundle.unit]}` : `${b.n}’li ${tl(b.price)}`;
  };

  /* ---------- parçalar ---------- */
  function card(p, opts = {}) {
    return `<article class="card">
      <a class="card-media" href="#urun-${p.id}" tabindex="-1" aria-hidden="true">
        <img src="${p.card}" alt="" loading="lazy">
        ${p.cardAlt ? `<img class="alt" src="${p.cardAlt}" alt="" loading="lazy">` : ''}
        ${p.soldOut ? '<span class="soldout">Stokta yok</span>' : p.pending ? '<span class="soldout soon">Yakında</span>' : ''}
      </a>
      ${RATINGS[p.id] ? `<span class="card-rating">${stars(RATINGS[p.id].score)}<span><b>${num(RATINGS[p.id].score)}</b> (${RATINGS[p.id].total})</span></span>` : '<span class="card-rating"></span>'}
      <h3><a href="#urun-${p.id}">${p.short}</a></h3>
      <p>${p.line}</p>
      <span class="card-offer">${offerLine(p)}</span>
      <div class="card-foot">
        <span class="price${p.pending ? ' tbd' : ''}">${priceOf(p)}</span>
        ${opts.compare ? `<label class="cmp"><input type="checkbox" data-compare="${p.id}" ${compare.has(p.id) ? 'checked' : ''}> Karşılaştır</label>` : `<a class="card-go" href="#urun-${p.id}" aria-label="İncele: ${p.short}">İncele</a>`}
      </div>
    </article>`;
  }

  const rank = p => p.pending ? 2 : p.soldOut ? 1 : 0;
  const compare = new Set();
  function compareTable(ids, short) {
    const ps = ids.map(P);
    const keys = short ? [] : [...new Set(ps.flatMap(p => Object.keys(p.facts)))];
    return `<div class="table-scroll" tabindex="0" role="region" aria-label="Karşılaştırma tablosu"><table class="compare">
      <thead><tr><td></td>${ps.map(p => `<th scope="col"><a href="#urun-${p.id}"><img src="${p.card}" alt="">${p.short}</a></th>`).join('')}</tr></thead>
      <tbody>
      <tr><th scope="row">Fiyat</th>${ps.map(p => `<td>${p.pending ? 'Yakında' : `${tl(p.bundle.bars[0].price)}<br><small>${p.bundle.bars[0].n} ${NOUN[p.bundle.unit]}</small>${p.soldOut ? '<br><small>Stokta yok</small>' : ''}`}</td>`).join('')}</tr>
      <tr><th scope="row">Ayar</th>${ps.map(p => `<td>${p.adjust}</td>`).join('')}</tr>
      <tr><th scope="row">Kıyafetle</th>${ps.map(p => `<td>${p.under}</td>`).join('')}</tr>
      ${keys.map(k => `<tr><th scope="row">${k}</th>${ps.map(p => `<td>${p.facts[k] || '—'}</td>`).join('')}</tr>`).join('')}
      </tbody></table></div>`;
  }

  const steps = p => `<ol class="steps">${p.steps.map(s => `<li><img src="${s.img}" alt="" loading="lazy"><p>${s.t}</p></li>`).join('')}</ol>`;
  const faq = list => `<div class="faq">${list.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>`;

  /* ---------- sayfalar ---------- */
  const ICON = {
    iade: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h11a5 5 0 0 1 0 10H9M4 9l4-4M4 9l4 4"/></svg>',
    kargo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7M7 19a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6zM17 19a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6z"/></svg>',
    kapida: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h18v10H3zM12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM6.5 10v4M17.5 10v4"/></svg>',
    kart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18v12H3zM3 10h18M7 15h4"/></svg>',
    soru: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.4-4.2A8 8 0 1 1 8.5 19zM9 10h6M9 13.5h4"/></svg>'
  };
  const ICON_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>';
  const ICON_MUTED = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path class="x" d="M15.5 9.5l5 5M20.5 9.5l-5 5"/></svg>';
  const ICON_SOUND = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path class="x" d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>';
  const ICON_PLAY ='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>';
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const arrow = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}"/></svg>`;

  /* ---------- videolar ---------- */
  function videoItems(list) {
    return list.map((v, i) => `<li class="vid">
      <div class="vid-box">
        <video id="vid-${i}" muted loop playsinline preload="none" poster="img/video-${v.n}.jpg" src="img/video-${v.n}.mp4" aria-label="${v.alt}"></video>
        <button type="button" class="vplay" data-vplay="${i}" aria-label="${v.label} videosunu oynat">${ICON_PLAY}<span>${v.dur}</span></button>
        <div class="vctl">
          <button type="button" data-vpause="${i}" aria-label="${v.label} videosunu durdur">${ICON_PAUSE}</button>
          ${v.sound ? `<button type="button" data-vsound="${i}" aria-pressed="false" aria-label="${v.label} videosunun sesini aç">${ICON_MUTED}</button>` : ''}
        </div>
      </div>
      <p>${v.product ? `<a href="#urun-${v.product}">${v.label} <span aria-hidden="true">→</span></a>` : v.label}</p>
    </li>`).join('');
  }
  function videos() {
    return `<section class="vids" aria-labelledby="vidsTitle">
      <div class="wrap vids-in">
        <div class="section-head">
          <div><h2 id="vidsTitle">Kullanırken gör</h2><p>Takılışı ve duruşu gerçek videolarda izle.</p></div>
          <div class="vnav"><button type="button" data-vnav="-1" aria-label="Önceki video">${arrow(-1)}</button><button type="button" data-vnav="1" aria-label="Sonraki video">${arrow(1)}</button></div>
        </div>
        <ul class="vids-row" id="vids" tabindex="0" aria-label="Kullanım videoları">${videoItems(VIDEOS)}</ul>
        <div class="vdots" aria-hidden="true">${VIDEOS.map((v, i) => `<i ${i ? '' : 'class="on"'}></i>`).join('')}</div>
      </div>
    </section>`;
  }
  function pdpVideos(p) {
    const list = VIDEOS.filter(v => v.product === p.id);
    if (!list.length) return '';
    return `<section class="vids pdp-vids" id="video"><div class="wrap vids-in">
      <div class="section-head"><div><h2>Kullanırken gör</h2><p>Rasafine’in bu ürün için paylaştığı video.</p></div></div>
      <ul class="vids-row single" id="vids" aria-label="Kullanım videosu">${videoItems(list)}</ul>
    </div></section>`;
  }

  /* ---------- yorumlar (Trendyol) ---------- */
  const who = v => v.name === '**** ****' ? 'İsmi gizli alıcı' : v.name;
  const reviewCard = (v, withProduct) => {
    const p = P(v.p);
    return `<li class="rcard">
      <div class="rcard-top">${stars(v.r)}<span class="sr">5 üzerinden ${v.r}</span><span class="rdate">${v.date}</span></div>
      <blockquote>${v.text}</blockquote>
      <p class="rwho"><b>${who(v)}</b>${v.size ? ` · ${v.size} beden` : ''} · Trendyol</p>
      ${v.ph ? `<a class="rphoto" href="${RATINGS[v.p].url}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h4l2-3h6l2 3h4v13H3zM12 16a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z"/></svg>${v.ph} fotoğraf Trendyol’da</a>` : ''}
      ${withProduct ? `<a class="rprod" href="#urun-${p.id}"><img src="${p.card}" alt="" loading="lazy"><span><b>${p.short}</b>★ ${num(RATINGS[p.id].score)} · ${RATINGS[p.id].total} değerlendirme</span></a>` : ''}
    </li>`;
  };
  function homeReviews() {
    const ids = ['patella', 'bambu-dizlik', 'bileklik', 'dirseklik'];
    const list = [0, 1].flatMap(i => ids.map(id => REVIEWS.filter(v => v.p === id)[i])).filter(Boolean);
    return `<section class="band reviews-home" aria-labelledby="revTitle"><div class="wrap">
      <div class="section-head">
        <div><h2 id="revTitle">Alıcılar ne diyor?</h2><p>Trendyol’daki Rasafine mağazasından, ürünüyle birlikte seçilmiş yorumlar.</p></div>
        <div class="rnav"><button type="button" data-scroll="rtrack" data-dir="-1" aria-label="Önceki yorumlar">${arrow(-1)}</button><button type="button" data-scroll="rtrack" data-dir="1" aria-label="Sonraki yorumlar">${arrow(1)}</button></div>
      </div>
      <ul class="rtrack" id="rtrack" tabindex="0" aria-label="Müşteri yorumları">${list.map(v => reviewCard(v, true)).join('')}</ul>
      <p class="source">Kaynak: Trendyol, Rasafine mağazası · 16.12.2026 · Yorumlar yazım hatalarıyla birlikte olduğu gibi aktarıldı.</p>
    </div></section>`;
  }

  function instagram() {
    return `<section class="wrap block insta" aria-labelledby="igTitle">
      <div class="section-head"><div><h2 id="igTitle">Instagram’da Rasafine</h2><p>@rasafine hesabından son paylaşımlar.</p></div><a class="btn" href="https://www.instagram.com/rasafine/" target="_blank" rel="noopener">@rasafine’i takip et</a></div>
      <ul class="ig">${IG.map(x => `<li><a href="${x.url}" target="_blank" rel="noopener"><img src="${x.img}" alt="${x.t}, Instagram gönderisi" loading="lazy">${x.reel ? `<span class="ig-reel">${ICON_PLAY}</span>` : ''}</a></li>`).join('')}</ul>
    </section>`;
  }

  /* ---------- ana sayfa ---------- */
  function hero() {
    const pt = P('patella'), r = RATINGS.patella;
    return `<section class="hero" aria-roledescription="carousel" aria-label="Öne çıkanlar">
      <div class="hero-track" id="heroTrack">
        <div class="hero-stage" role="group" aria-label="1 / 2">
          <div class="hero-art">
            <picture><source media="(max-width:860px)" srcset="img/h-banner-m.jpg"><img src="img/h-banner.jpg" fetchpriority="high" alt="Yürüyen iki kişinin dizlerinde siyah patella dizlik ve gri bambu dizlik"></picture>
            <a class="spot spot-p" href="#urun-patella">Patella dizlik</a>
            <a class="spot spot-b" href="#urun-bambu-dizlik">Bambu dizlik</a>
          </div>
          <div class="wrap hero-copy">
            <h1 class="hero-title">Hareketine güven kat.</h1>
            <p>Dizlik, ayak & bilek ve bel destek ürünleri. Ölçünü al, bedenini seç.</p>
            <div class="hero-cta"><a class="btn btn-dark" href="#dizlik">Dizlikleri incele</a><a class="btn" href="#urunler">Tüm ürünler</a></div>
            <button type="button" class="hero-offer" data-measure="patella">Patella dizlik S–XL: <b>bedenini bul</b></button>
          </div>
        </div>
        <div class="hero-stage" role="group" aria-label="2 / 2">
          <div class="hero-art">
            <picture><source media="(max-width:860px)" srcset="img/h-banner2-m.jpg"><img src="img/h-banner2.jpg" loading="lazy" alt="Siyah ayarlanabilir patella dizliğin çapraz bantlarını çeken eller"></picture>
            <span class="tag tag-1">Açık diz kapağı</span>
            <span class="tag tag-2">Çapraz cırt bant</span>
          </div>
          <div class="wrap hero-copy">
            <h2 class="hero-title">Sıkılığı sen ayarla.</h2>
            <p>Ayarlanabilir Patella Destekli Sporcu Dizliği. S’den XL’ye dört beden.</p>
            <div class="hero-cta"><a class="btn btn-primary" href="#urun-patella">Dizliği incele</a><button type="button" class="btn" data-measure="patella">Bedenini bul</button></div>
            <a class="hero-offer" href="#urun-patella"><b>${pt.bundle.bars[0].title}:</b> 2 dizlik ${tl(pt.price)}</a>
            <a class="hero-rating" href="#urun-patella">${stars(r.score)}<span><b>${num(r.score)}</b> · Trendyol’da ${r.total} değerlendirme</span></a>
          </div>
        </div>
      </div>
      <div class="hero-nav">
        <button type="button" data-hero="-1" aria-label="Önceki banner">${arrow(-1)}</button>
        <button type="button" data-hero="0" class="hn-dot on" aria-label="1. banner: dizlikler"></button>
        <button type="button" data-hero="1" class="hn-dot" aria-label="2. banner: patella dizlik"></button>
        <button type="button" data-hero="-2" aria-label="Sonraki banner">${arrow(1)}</button>
      </div>
    </section>`;
  }

  function home() {
    const pt = P('patella');
    const order = [...PRODUCTS].sort((a, b) => rank(a) - rank(b));
    return `
    ${hero()}

    <nav class="cats" aria-label="Kategoriler"><div class="wrap">
      ${REGIONS.map(r => `<a href="#${r.id}"><img src="${r.img}" alt=""><span><b>${r.name}</b>${PRODUCTS.filter(p => p.region === r.id).length} ürün</span></a>`).join('')}
      <a class="all" href="#urunler"><span><b>Tüm Ürünler</b>${PRODUCTS.length} ürün →</span></a>
    </div></nav>

    ${videos()}
    ${homeReviews()}

    <section class="wrap block">
      <div class="section-head"><h2>Tüm ürünler</h2><a class="link" href="#karsilastir">Ürünleri karşılaştır</a></div>
      <div class="grid four">${order.map(p => card(p)).join('')}</div>
    </section>

    <section class="sizer" aria-labelledby="sizerTitle">
      <div class="wrap sizer-in">
        <div>
          <h2 id="sizerTitle">Dizine hangi beden?</h2>
          <p class="small">${SIZE_CHARTS.dizCevresi.how}</p>
        </div>
        ${tape('patella', 'h-range')}
      </div>
    </section>

    <section class="band">
      <div class="wrap block">
        <div class="section-head">
          <h2>İki dizlik, iki ayrı iş</h2>
          <p>Sıkılığı ayarlamak istiyorsan bantlı olanı, kıyafet altında ince bir örgü istiyorsan bambuyu seç.</p>
        </div>
        <div class="duo">
          ${['patella', 'bambu-dizlik'].map(id => { const p = P(id); return `<article>
            <div class="duo-media"><img src="${id === 'patella' ? 'img/r-patella-siyah-1.jpg' : 'img/r-bambu-2.jpg'}" alt="${p.short}" loading="lazy"></div>
            <div class="duo-body">
              <h3>${p.short}</h3>
              <dl>
                <div><dt>Yapı</dt><dd>${p.facts['Yapı']}</dd></div>
                <div><dt>Ayar</dt><dd>${p.adjust}</dd></div>
                <div><dt>Kıyafetle</dt><dd>${p.under}</dd></div>
                <div><dt>Beden</dt><dd>${p.facts['Beden']}</dd></div>
              </dl>
              <a class="btn ${p.soldOut ? '' : 'btn-dark'}" href="#urun-${p.id}">${p.soldOut ? 'İncele (stokta yok)' : 'İncele, ' + tl(p.price)}</a>
            </div>
          </article>`; }).join('')}
        </div>
      </div>
    </section>

    <section class="wrap block">
      <div class="section-head"><div><h2>Takması dört adım</h2><p>Ayarlanabilir dizliği ilk kez kullananlar için.</p></div></div>
      ${steps(pt)}
    </section>

    <section class="band"><div class="wrap block asks">
      <div>
        <h2>Alıcıların en çok sorduğu</h2>
        <p>En çok sorulan konu beden. Cevapları satın almadan önce burada bulursun.</p>
        <p><a class="btn" href="#rehber">Nasıl seçilir?</a></p>
      </div>
      ${faq(pt.faq.slice(0, 4))}
    </div></section>

    ${instagram()}

    <section class="trust" aria-label="Alışveriş koşulları">
      <ul class="wrap">
        <li>${ICON.iade}<span><b>14 gün cayma hakkı</b>Teslimden itibaren</span></li>
        <li>${ICON.kargo}<span><b>Aras Kargo</b>Takip SMS’i ile</span></li>
        <li>${ICON.kart}<span><b>Kart ve taksit</b>PayTR altyapısıyla</span></li>
        <li>${ICON.soru}<span><b>Beden sorusu</b>WhatsApp’tan sor</span></li>
      </ul>
    </section>`;
  }

  const filters = { region: 'hepsi', build: 'hepsi', stock: false, sort: 'one' };
  function collection() {
    let list = PRODUCTS.filter(p => (filters.region === 'hepsi' || p.region === filters.region) && (filters.build === 'hepsi' || p.build === filters.build) && (!filters.stock || !p.soldOut));
    if (filters.sort === 'one') list = [...list].sort((a, b) => rank(a) - rank(b));
    if (filters.sort === 'ucuz') list = [...list].sort((a, b) => (a.price ?? 1e9) - (b.price ?? 1e9));
    if (filters.sort === 'pahali') list = [...list].sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
    const title = filters.region === 'hepsi' ? 'Tüm Ürünler' : REGIONS.find(r => r.id === filters.region).name;
    const chip = (k, v, t) => `<button type="button" data-filter="${k}" data-val="${v}" aria-pressed="${filters[k] === v}">${t}</button>`;
    return `<section class="wrap block">
      <h1>${title}</h1>
      <div class="filters">
        <div class="chips scroll" role="group" aria-label="Vücut bölgesi">${chip('region', 'hepsi', 'Hepsi')}${REGIONS.map(r => chip('region', r.id, r.name)).join('')}</div>
        <div class="filter-row">
          <div class="chips" role="group" aria-label="Yapı">${chip('build', 'hepsi', 'Her yapı')}${chip('build', 'bant', 'Ayarlanabilir bantlı')}${chip('build', 'orgu', 'Giy-çık örgü')}${chip('build', 'cevirme', 'Düğmeli')}${chip('build', 'korse', 'Korse')}</div>
          <label class="cmp"><input type="checkbox" data-stock ${filters.stock ? 'checked' : ''}> Yalnızca stoktakiler</label>
          <label class="sort">Sırala <select data-sort><option value="one" ${filters.sort === 'one' ? 'selected' : ''}>Önerilen</option><option value="ucuz" ${filters.sort === 'ucuz' ? 'selected' : ''}>Fiyat, artan</option><option value="pahali" ${filters.sort === 'pahali' ? 'selected' : ''}>Fiyat, azalan</option></select></label>
        </div>
      </div>
      <h2 class="sr">Ürün listesi</h2>
      <p class="small" aria-live="polite">${list.length} ürün</p>
      ${list.length ? `<div class="grid">${list.map(p => card(p, { compare: true })).join('')}</div>` : `<div class="empty"><p>Bu seçime uyan ürün yok.</p><button type="button" class="btn" data-reset>Filtreleri temizle</button></div>`}
    </section>
    <div class="compare-bar" id="compareBar"></div>`;
  }
  function updateCompareBar() {
    const b = $('#compareBar'); if (!b) return;
    b.classList.toggle('on', compare.size > 1); document.body.classList.toggle('has-compare', compare.size > 1);
    b.innerHTML = compare.size > 1 ? `<span>${compare.size} ürün seçili</span><a class="btn btn-primary" href="#karsilastir">Karşılaştır</a>` : '';
  }

  function comparePage() {
    const ids = compare.size > 1 ? [...compare] : ['patella', 'bambu-dizlik'];
    return `<section class="wrap block"><h1>Karşılaştır</h1>
      <p class="lede">Farkları yan yana gör. Ürün eklemek veya çıkarmak için listeye dön.</p>
      ${compareTable(ids)}
      <p><a href="#urunler">Ürün listesine dön</a></p></section>`;
  }

  function unitRow(p, s, i) {
    const u = unit(p, s, i), follow = i > 0 && !s.units[i]?.color && !s.units[i]?.size;
    const word = p.bundle.unit;
    return `<div class="unit-row${follow ? ' follow' : ''}" data-unit="${i}">
      <span class="unit-no">${i + 1}. ${word}${p.colors.length > 1 ? ` <small>${u.color}${follow ? ', ilkiyle aynı' : ''}</small>` : follow ? ' <small>ilkiyle aynı</small>' : ''}</span>
      ${p.colors.length > 1 ? `<span class="swatches" role="group" aria-label="${i + 1}. ${word} rengi">${p.colors.map(c => `<button type="button" data-color="${c.n}" data-i="${i}" aria-pressed="${c.n === u.color}" aria-label="${c.n}" title="${c.n}" style="--c:${c.hex}"></button>`).join('')}</span>` : ''}
      ${p.sizes.length > 1 ? `<span class="chips" role="group" aria-label="${i + 1}. ${word} bedeni">${p.sizes.map(z => { const no = off(p, u.color, z); return `<button type="button" data-size="${z}" data-i="${i}" aria-pressed="${u.size === z && !no}" ${no ? 'disabled' : ''}>${z}${no ? '<span class="sr"> (stokta yok)</span>' : ''}</button>`; }).join('')}</span>` : ''}
    </div>`;
  }
  function addonRow(p, s, bar) {
    const a = bar.addon, q = P(a.id);
    const color = s.addonColor || q.colors[0].n;
    return `<div class="addon">
      <label class="addon-head"><input type="checkbox" data-addon ${s.addon ? 'checked' : ''} ${p.soldOut ? 'disabled' : ''}><img src="${q.card}" alt=""><span><b>${q.short} de ekle</b><small>Bu pakete özel %${a.off} indirim</small></span><span class="addon-price"><b>${tl(a.price)}</b><s>${tl(q.price)}</s></span></label>
      ${s.addon && !p.soldOut ? `<div class="unit-row" data-unit="addon"><span class="unit-no">Ek ürün</span>
        <span class="swatches" role="group" aria-label="Ek ürün rengi">${q.colors.map(c => `<button type="button" data-acolor="${c.n}" aria-pressed="${c.n === color}" aria-label="${c.n}" title="${c.n}" style="--c:${c.hex}"></button>`).join('')}</span>
        <span class="chips" role="group" aria-label="Ek ürün bedeni">${q.sizes.map(z => `<button type="button" data-asize="${z}" aria-pressed="${s.addonSize === z}" ${off(q, color, z) ? 'disabled' : ''}>${z}</button>`).join('')}</span></div>` : ''}
    </div>`;
  }
  function bundlePicker(p, s) {
    const best = bestBar(p), choose = p.colors.length > 1 || p.sizes.length > 1;
    return `<fieldset class="bundle"><legend>Toplu al &amp; tasarruf et</legend>
      ${p.bundle.bars.map((b, i) => {
        const on = i === s.bar, sv = saving(p, b);
        return `<div class="bar${on ? ' on' : ''}${i === best ? ' best' : ''}" data-bar="${i}">
          ${b.badge || i === best ? `<span class="bar-badge${i === best ? ' strong' : ''}">${b.badge || 'En düşük adet fiyatı'}</span>` : ''}
          <label class="bar-head">
            <input type="radio" name="bar" value="${i}" ${on ? 'checked' : ''}>
            <span class="bar-main"><b>${b.title}</b>${b.sub ? `<small>${b.sub}</small>` : ''}<small>${b.n} ${NOUN[p.bundle.unit]} · adedi ${tl(perUnit(b))}</small>${b.ship ? '<span class="ship">Ücretsiz kargo</span>' : ''}</span>
            <span class="bar-price"><b>${tl(b.price)}</b>${sv > 0 ? `<s><span class="sr">tek tek alınsa </span>${tl(b.n * p.price)}</s><em>${tl(sv)} avantaj<i> · %${Math.round(sv / (b.n * p.price) * 100)}</i></em>` : ''}</span>
          </label>
          ${on && (choose || b.addon) ? `<div class="bar-body">
            ${choose ? Array.from({ length: b.n }, (_, k) => unitRow(p, s, k)).join('') : ''}
            ${p.sizes.length > 1 ? `<button type="button" class="link" data-measure="${p.id}">Hangi beden? Ölçünle bul</button>` : ''}
            <p class="error" id="sizeError" role="alert" hidden></p>
            ${b.addon ? addonRow(p, s, b) : ''}
          </div>` : ''}
        </div>`;
      }).join('')}
    </fieldset>`;
  }

  const BENEFITS = {
    patella: ['Açık diz kapağı', 'Çapraz cırt bantla ayarlanan sıkılık', 'Yanlarda 4 esnek yay', 'Sağ ve sol dizde kullanılır'],
    'bambu-dizlik': ['Çorap gibi giyilen tüp örgü', 'Kıyafet altında ince yapı', 'Pakette 2 adet, sağ ve sol'],
    bileklik: ['Çapraz cırt bantla ayarlanır', 'Parmak ucu açık', 'Tek beden, 36–44 numara'],
    'ayak-corabi': ['Parmak ucu açık örgü', 'Tek beden, 36–44 numara', 'Pakette 2 adet'],
    dirseklik: ['Esnek tüp örgü', 'Boy 20 cm, düz genişlik 11,5 cm', 'Pakette 2 adet'],
    korse: ['Fermuar ve agraflı çift kapama', 'Balenli uzun gövde', 'S/M’den 2/3XL’e üç beden']
  };
  const ratingLine = p => { const r = RATINGS[p.id]; return r ? `<button type="button" class="rating-line" data-jump="yorum">${stars(r.score)}<b>${num(r.score)}</b><span>${r.total} değerlendirme · Trendyol</span></button>` : ''; };
  function snippet(p) {
    const list = REVIEWS.filter(v => v.p === p.id).slice(0, 4);
    if (!list.length) return '';
    return `<figure class="snip" aria-label="Alıcı yorumu">
      ${list.map((v, i) => `<div class="snip-item" ${i ? 'hidden' : ''}>
        <blockquote>“${v.text}”</blockquote>
        <figcaption>${stars(v.r)}<span><b>${who(v)}</b> · Trendyol${v.size ? ` · ${v.size} beden` : ''}</span>${v.ph ? `<a href="${RATINGS[p.id].url}" target="_blank" rel="noopener">Fotoğraflı yorum</a>` : ''}</figcaption>
      </div>`).join('')}
      <div class="snip-nav">${list.length > 1 ? `<button type="button" data-rev="-1" aria-label="Önceki yorum">${arrow(-1)}</button><button type="button" data-rev="1" aria-label="Sonraki yorum">${arrow(1)}</button>` : ''}<button type="button" class="link" data-jump="yorum">Tüm yorumlar</button></div>
    </figure>`;
  }
  function pdpReviews(p) {
    const r = RATINGS[p.id];
    if (!r) return `<section class="band" id="yorum"><div class="wrap block narrow"><h2>Alıcı yorumları</h2><p>Bu ürün için henüz yayınlanan bir değerlendirme yok. Beden ya da kullanım sorun varsa <a href="${WA}" target="_blank" rel="noopener">WhatsApp’tan yazabilirsin</a>.</p></div></section>`;
    const list = REVIEWS.filter(v => v.p === p.id);
    return `<section class="band" id="yorum"><div class="wrap block rev-wrap">
      <div class="rsum">
        <h2>Alıcı yorumları</h2>
        <p class="rsum-score"><b>${num(r.score)}</b><span>${stars(r.score)}${r.total} değerlendirme</span></p>
        <p class="small">Yazılı ${r.comments} yorumun puan dağılımı</p>
        <ul class="dist">${[5, 4, 3, 2, 1].map(n => `<li><span>${n} ★</span><i><em style="width:${r.dist[n - 1] / r.comments * 100}%"></em></i><span>${r.dist[n - 1]}</span></li>`).join('')}</ul>
        <a class="btn" href="${r.url}" target="_blank" rel="noopener">Tümünü Trendyol’da gör</a>
        <p class="source">Kaynak: Trendyol, Rasafine mağazası · 16.12.2026. ${r.photos} yorumda alıcı fotoğrafı var. Burada seçilmiş yorumlar gösterilir.</p>
      </div>
      <ul class="rgrid">${list.map(v => reviewCard(v)).join('')}</ul>
    </div></section>`;
  }
  const galleryHtml = media => `<div class="gallery">
      <div class="slides" id="slides" tabindex="0" aria-label="Ürün görselleri">
        ${media.map((m, i) => m.video
          ? `<figure><video controls muted playsinline preload="none" poster="${m.video.poster}" src="${m.video.src}" aria-label="${m.alt}"></video></figure>`
          : `<figure><img src="${m.src}" alt="${m.alt}" ${i ? 'loading="lazy"' : ''}></figure>`).join('')}
      </div>
      <button type="button" class="nav-arrow prev" data-slide="-1" aria-label="Önceki görsel">‹</button>
      <button type="button" class="nav-arrow next" data-slide="1" aria-label="Sonraki görsel">›</button>
      <span class="slide-count" id="slideCount">1 / ${media.length}</span>
      <div class="thumbs">${media.map((m, i) => `<button type="button" data-thumb="${i}" aria-label="${m.video ? 'Videoyu göster' : (i + 1) + '. görsel'}" aria-current="${i === 0}"><img src="${m.video ? m.video.poster : m.src}" alt="" loading="lazy">${m.video ? '<span class="play">▶</span>' : ''}</button>`).join('')}</div>
    </div>`;
  const crumbs = p => `<nav class="wrap crumbs" aria-label="Sayfa yolu"><a href="#ana">Ana Sayfa</a> / <a href="#${p.region}">${REGIONS.find(r => r.id === p.region).name}</a></nav>`;
  const related = p => `<section class="wrap block"><div class="section-head"><h2>Bunlara da bak</h2></div><div class="grid three">${PRODUCTS.filter(x => x.id !== p.id && !x.soldOut && !x.pending).sort((a, b) => (b.region === p.region) - (a.region === p.region)).slice(0, 3).map(x => card(x)).join('')}</div></section>`;
  const trustMini = () => `<ul class="trust-mini"><li>${ICON.kargo}<span>Aras Kargo</span></li><li>${ICON.iade}<span>14 gün cayma hakkı</span></li><li>${ICON.kart}<span>PayTR güvenli ödeme</span></li></ul>`;

  const PCOLOR = {};
  function pdpPending(p) {
    const color = p.colors.find(c => c.n === PCOLOR[p.id]) || p.colors[0];
    const ask = waText(`Merhaba, ${p.name} satışa çıkınca haber verir misiniz?`);
    return `${crumbs(p)}
    <section class="wrap pdp">
      ${galleryHtml((color.gallery || p.gallery).map((src, i) => ({ src, alt: `${p.short}, ${color.n.toLocaleLowerCase('tr')}, görsel ${i + 1}` })))}
      <div class="buy">
        <span class="flag">Yakında</span>
        <h1>${p.name}</h1>
        <p class="lede">${p.line}</p>
        <ul class="benefits">${p.features.map(f => `<li>${f[0]}</li>`).join('')}</ul>
        <div class="price-row"><span class="price big tbd">Fiyat yakında</span></div>
        <div class="tbd-box"><b>Renk: ${color.n}</b><span class="swatches" role="group" aria-label="Renk">${p.colors.map(c => `<button type="button" data-pcolor="${c.n}" aria-pressed="${c.n === color.n}" aria-label="${c.n}" title="${c.n}" style="--c:${c.hex}"></button>`).join('')}</span></div>
        <div class="tbd-box"><b>Beden</b><span class="chips">${p.sizeNames.map(z => `<button type="button" disabled>${z}</button>`).join('')}</span><small>Satışa açılınca seçilebilecek. Ölçü tablosu ürün görsellerinde.</small></div>
        <div id="buyAnchor"><a class="btn btn-primary btn-block btn-buy" href="${ask}" target="_blank" rel="noopener">Satışa çıkınca haber ver</a></div>
        <p class="small">WhatsApp üzerinden yazılır.</p>
        ${trustMini()}
      </div>
    </section>
    <section class="band" id="ozellik"><div class="wrap block">
      <h2>Öne çıkan yapısı</h2>
      <ul class="feats">${p.features.map((f, i) => `<li><span>${i + 1}</span><h3>${f[0]}</h3><p>${f[1]}</p></li>`).join('')}</ul>
    </div></section>
    <section class="wrap block narrow" id="takma"><h2>Nasıl kullanılır</h2>
      <ol class="simple-steps">${p.steps2.map(t => `<li>${t}</li>`).join('')}</ol>
      <dl class="specs">${Object.entries(p.facts).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
    </section>
    ${p.chart ? `<section class="wrap block narrow" id="olcu" style="padding-top:0"><h2>Ölçü ve beden</h2><p>${SIZE_CHARTS[p.chart].how}</p><table class="size-table"><thead><tr><th>Beden</th><th>${SIZE_CHARTS[p.chart].label} (${SIZE_CHARTS[p.chart].unit})</th></tr></thead><tbody>${SIZE_CHARTS[p.chart].bands.map(b => `<tr><td>${b.n}</td><td>${range(b)}</td></tr>`).join('')}</tbody></table></section>` : ''}
    <section class="wrap block narrow" id="sorular" style="padding-top:0"><h2>Sık sorulanlar</h2>${faq(p.faq)}</section>
    ${pdpReviews(p)}
    ${related(p)}`;
  }

  function pdp(p) {
    if (p.pending) return pdpPending(p);
    const s = sel(p.id);
    const color = p.colors.find(c => c.n === s.color);
    const gallery = color.gallery || p.gallery;
    const media = gallery.map((src, i) => ({ src, alt: `${p.short}, ${i ? 'görsel ' + (i + 1) : color.n.toLocaleLowerCase('tr') + ' renk'}` }));
    if (p.video) media.splice(1, 0, { video: p.video, alt: p.short + ' giyilişi, sessiz video' });
    const bar = p.bundle.bars[s.bar];
    const needSize = p.sizes.length > 1;
    const addon = s.addon && bar.addon ? bar.addon : null;
    const price = bar.price + (addon ? addon.price : 0);
    const vids = pdpVideos(p);
    const chart = p.chart && SIZE_CHARTS[p.chart];
    const sizeBox = !needSize && chart ? `<div class="sizebox">
        <div><span>Beden</span><p>${p.id === 'bambu-dizlik' ? 'Tek beden · diz çevresi <strong>55 cm’ye kadar</strong>' : 'Tek beden · <strong>36–44 numara</strong>'}</p></div>
        <button type="button" class="btn btn-small" data-measure="${p.id}">Bana uyar mı?</button></div>` : '';
    return `
    ${crumbs(p)}
    <section class="wrap pdp">
      ${galleryHtml(media)}

      <div class="buy">
        ${ratingLine(p)}
        <h1>${p.name}</h1>
        <p class="lede">${p.line}</p>
        <ul class="benefits d-only">${BENEFITS[p.id].map(t => `<li>${t}</li>`).join('')}</ul>
        <div class="price-row" aria-live="polite"><span class="price big">${tl(bar.price)}</span><span class="unit">${bar.n} ${NOUN[p.bundle.unit]}${bar.n > 1 ? `, adedi ${tl(perUnit(bar))}` : ''}</span>${saving(p, bar) > 0 ? `<span class="save-chip">${tl(saving(p, bar))} avantaj</span>` : ''}</div>
        <p class="small">KDV dahil.</p>
        ${snippet(p)}
        ${sizeBox}
        <div class="buybox">
          ${bundlePicker(p, s)}
          <div id="buyAnchor">
            <button type="button" class="btn btn-primary btn-block btn-buy" data-add="${p.id}" ${p.soldOut ? 'disabled' : ''}>${p.soldOut ? 'Stokta yok' : `Sepete ekle · ${tl(price)}`}</button>
            ${p.soldOut ? '' : `<button type="button" class="btn btn-cod btn-block" data-cod="${p.id}">${ICON.kapida}<span>Şimdi Sipariş Ver – Kapıda Ödeme</span></button><p class="cod-note">Ödeme kapıda, teslimat sırasında yapılır. Kapıda ödeme hizmet bedeli teyit edilince burada gösterilecek.</p>`}
            ${p.soldOut ? `<a class="btn btn-block" href="${waText(`Merhaba, ${p.name} stoğa girince haber verir misiniz?`)}" target="_blank" rel="noopener">Gelince haber ver (WhatsApp)</a>` : ''}
          </div>
        </div>
        <ul class="benefits m-only">${BENEFITS[p.id].map(t => `<li>${t}</li>`).join('')}</ul>
        ${p.soldOut ? '' : `<ol class="timeline" aria-label="Teslimat adımları"><li><b>Sipariş</b><span>Ödeme onayı</span></li><li><b>1–2 iş günü</b><span>Hazırlık</span></li><li><b>1–5 iş günü</b><span>Teslimat (ort.)</span></li></ol>`}
        ${trustMini()}
        <div class="faq acc">
          <details><summary>Teslimat ve kargo</summary><p>Siparişler ödeme onayından sonra 1–2 iş günü içinde hazırlanır; teslimat bölgeye göre ortalama 1–5 iş günüdür. <a href="#yasal-teslimat">Teslimat bilgileri</a></p></details>
          <details><summary>İade ve cayma hakkı</summary><p>Teslimden itibaren 14 gün içinde cayma hakkın var. Hijyen ürünlerindeki istisnalar ve iade kargo koşulu için <a href="#yasal-iade">İade Politikası</a>.</p></details>
          ${chart ? `<details><summary>Beden rehberi</summary><p>${chart.how}</p><table class="size-table"><thead><tr><th>Beden</th><th>${chart.label} (${chart.unit})</th></tr></thead><tbody>${chart.bands.map(b => `<tr><td>${b.n}</td><td>${range(b)}</td></tr>`).join('')}</tbody></table></details>` : ''}
          <details><summary>Pakette ne var?</summary><p>Ürün paketi: ${p.facts['Pakette']}. Seçtiğin kampanya paketi: ${bar.n} ${NOUN[p.bundle.unit]}.</p></details>
        </div>
        <a class="wa" href="${waText(`Merhaba, ${p.short} hakkında bilgi almak istiyorum.`)}" target="_blank" rel="noopener">Emin değil misin? Ölçünü WhatsApp’tan gönder</a>
      </div>
    </section>

    <div class="wrap tabs">${vids ? '<button type="button" data-jump="video">Video</button>' : ''}<button type="button" data-jump="yorum">Yorumlar</button><button type="button" data-jump="ozellik">Özellikler</button>${p.chart || p.facts['Ölçü'] ? '<button type="button" data-jump="olcu">Ölçü</button>' : ''}${p.steps ? '<button type="button" data-jump="takma">Takılışı</button>' : ''}<button type="button" data-jump="sorular">Sorular</button></div>

    ${pdpReviews(p)}
    ${vids}

    <section class="wrap block" id="ozellik">
      <h2>Yapısı</h2>
      ${p.parts ? `<div class="parts">
        <div class="parts-media"><div class="parts-inner"><img src="img/p-flat.jpg" alt="Dizliğin açık hâlde görünümü">${p.parts.map((pt, i) => `<button type="button" class="dot" data-part="${i}" style="left:${pt.x}%;top:${pt.y}%" aria-pressed="${i === 0}" aria-label="${i + 1}. ${pt.t}">${i + 1}</button>`).join('')}</div></div>
        <ul>${p.parts.map((pt, i) => `<li class="${i === 0 ? 'on' : ''}" data-partli="${i}"><button type="button" data-part="${i}"><b>${i + 1}. ${pt.t}</b><span>${pt.d}</span></button></li>`).join('')}</ul>
      </div>` : ''}
      <dl class="specs">${Object.entries(p.facts).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
    </section>

    ${p.chart || p.facts['Ölçü'] ? `<section class="band" id="olcu"><div class="wrap block narrow">
      <h2>Ölçü ve beden</h2>
      ${p.chart ? `<p>${SIZE_CHARTS[p.chart].how}</p>${tape(p.id, 'p-range')}
        <table class="size-table"><thead><tr><th>Beden</th><th>${SIZE_CHARTS[p.chart].label} (${SIZE_CHARTS[p.chart].unit})</th></tr></thead><tbody>${SIZE_CHARTS[p.chart].bands.map(b => `<tr><td>${b.n}</td><td>${range(b)}</td></tr>`).join('')}</tbody></table>`
        : `<p>${p.facts['Ölçü']}. Emin değilsen kol çevreni ölçüp WhatsApp’tan sor.</p>`}
    </div></section>` : ''}

    ${p.steps ? `<section class="wrap block" id="takma"><h2>Nasıl takılır</h2>${steps(p)}</section>` : ''}

    ${p.region === 'dizlik' ? `<section class="wrap block"><h2>Diğer dizlikle farkı</h2>${compareTable(['patella', 'bambu-dizlik'], true)}<p><a href="#karsilastir">Tüm farkları gör</a></p></section>` : ''}

    <section class="wrap block narrow" id="sorular"><h2>Sık sorulanlar</h2>${faq(p.faq.concat([['İade edebilir miyim?', 'Teslimden itibaren 14 gün içinde cayma hakkın var. Koruyucu ambalajı açılmış, hijyen açısından uygun olmayan ürünlerde istisna uygulanabilir; koşullar İade Politikası sayfasında.']]))}</section>

    ${related(p)}

    <div class="stickybuy" id="stickybuy">
      <div><b>${tl(price)}</b><span>${bar.title}${needSize && s.size ? ', ' + s.size : ''}</span></div>
      <button type="button" class="btn btn-primary" data-add="${p.id}" ${p.soldOut ? 'disabled' : ''}>${p.soldOut ? 'Stokta yok' : needSize && !s.size ? 'Beden seç' : 'Sepete ekle'}</button>
    </div>`;
  }

  const quiz = { r: null, b: null };
  function guide() {
    const opt = (k, v, t) => `<button type="button" data-quiz="${k}" data-val="${v}" aria-pressed="${quiz[k] === v}">${t}</button>`;
    let result = [];
    if (quiz.r === 'dizlik' && quiz.b) result = { bant: ['patella'], orgu: ['bambu-dizlik', 'jel-pedli-dizlik'], cevirme: ['cevirmeli-dizlik'] }[quiz.b].map(P);
    if (quiz.r === 'ayak-bilegi' && quiz.b) result = [P({ bant: 'bileklik', orgu: 'ayak-corabi', dirsek: 'dirseklik' }[quiz.b])];
    if (quiz.r === 'bel') result = [P('korse'), P('yelek-korse')];
    return `<article class="wrap block article">
      <h1>Dizlik nasıl seçilir ve ölçülür?</h1>
      <p class="lede">Önce neresi için ve nasıl bir yapı istediğine karar ver, sonra ölç. Bu sayfa ürün seçimine yardım eder; sağlık tavsiyesi değildir.</p>

      <section class="quiz" aria-label="Ürün seçici">
        <h2>Neresi için arıyorsun?</h2>
        <div class="chips">${REGIONS.map(r => opt('r', r.id, r.name)).join('')}</div>
        ${quiz.r === 'dizlik' || quiz.r === 'ayak-bilegi' ? `<h2>Nasıl bir yapı istiyorsun?</h2><div class="chips">${opt('b', 'bant', 'Sıkılığını ayarlayayım')}${opt('b', 'orgu', 'İnce olsun, giyip çıkayım')}${quiz.r === 'dizlik' ? opt('b', 'cevirme', 'Düğmeyle ayarlayayım') : opt('b', 'dirsek', 'Dirsek için')}</div>` : ''}
        <div class="quiz-result" aria-live="polite">${result.length ? `<h2>Sana uyan</h2><div class="grid three">${result.map(x => card(x)).join('')}</div>` : ''}</div>
      </section>

      <h2>1. Ölçüyü doğru yerden al</h2>
      <div class="measure-how">
        <figure class="knee"><img src="img/p-s1.jpg" alt="Diz kapağının ortasından geçen ölçüm çizgisi"><span aria-hidden="true"></span></figure>
        <div><p>Oturmadan, dizin hafif bükülüyken terzi mezurasını diz kapağının tam ortasından geçir. Mezura tene değsin ama sıkmasın.</p>
        <p>Mezuran yoksa bir ip sar, uçların birleştiği yeri işaretle, ipi cetvelle ölç.</p></div>
      </div>
      <h2>2. Ölçünü bedene çevir</h2>
      ${tape('patella', 'g-range')}
      <h2>3. Yapıyı kullanımına göre seç</h2>
      ${compareTable(['patella', 'bambu-dizlik'])}
      <h2>4. Kullanmadan önce</h2>
      <p>Diz ağrın, yakın zamanda geçirdiğin bir yaralanma veya ameliyat varsa önce hekimine danış. Kullanırken uyuşma, renk değişikliği veya rahatsızlık olursa çıkar.</p>
    </article>`;
  }

  function contact() {
    return `<section class="wrap block narrow">
      <h1>İletişim</h1>
      <p class="lede">Beden seçimi, sipariş ve değişim için en hızlı yol WhatsApp.</p>
      <p><a class="btn btn-primary" href="${WA}" target="_blank" rel="noopener">WhatsApp: 0541 580 30 40</a></p>
      <dl class="specs">
        <div><dt>E-posta</dt><dd>rasafinetr@gmail.com</dd></div>
        <div><dt>Instagram</dt><dd><a href="https://www.instagram.com/rasafine/" target="_blank" rel="noopener">@rasafine</a></dd></div>
        <div><dt>Adres</dt><dd>Akçaburgaz Mah. 1584. Sok. TEM34 Esenyurt-2, Kat Z No 73-2, Esenyurt / İstanbul</dd></div>
      </dl>
      <h2>Mesaj bırak</h2>
      <form id="contactForm" novalidate>
        <label>Adın<input name="ad" autocomplete="name" required></label>
        <label>E-posta<input type="email" name="eposta" autocomplete="email" required></label>
        <label>Mesajın<textarea name="mesaj" rows="4" required></textarea></label>
        <button class="btn btn-primary">Gönder</button>
        <p class="small" id="formMsg" role="status"></p>
      </form>
    </section>`;
  }

  function about() {
    return `<section class="wrap block narrow article">
      <h1>Hakkımızda</h1>
      <p class="lede">Rasafine, günlük yaşamı daha konforlu hâle getiren, hareket özgürlüğünü ve yaşam kalitesini destekleyen medikal destek ürünlerini kullanıcılarla buluşturmak amacıyla kurulmuştur.</p>
      <p>İhtiyaca yönelik ürünleri sade, anlaşılır ve güvenilir bir alışveriş deneyimiyle sunmayı hedefliyoruz. Ürün seçiminden siparişin teslimine, satış sonrası destekten iade süreçlerine kadar her aşamada müşterilerimizin yanında olmaya önem veriyoruz.</p>
      <p>Ürünlerimizi belirlerken kullanım kolaylığı, fonksiyonellik, dayanıklılık ve kullanıcı konforunu ön planda tutuyoruz. Amacımız yalnızca ürün satmak değil; insanların günlük hayatlarını daha rahat, bağımsız ve konforlu geçirmelerine yardımcı olmaktır.</p>
      <p>Rasafine’de sunulan ürünlere ilişkin açıklamalar genel bilgilendirme amacı taşımaktadır. Ürünler herhangi bir hastalığın teşhisi veya tedavisi amacıyla doktor muayenesi, tıbbi görüş ya da profesyonel sağlık hizmetinin yerine geçmez. Sağlık problemi bulunan kullanıcıların ürün kullanmadan önce doktorlarına veya ilgili sağlık uzmanına danışmaları önerilir.</p>
      <p><a class="btn btn-dark" href="#urunler">Ürünleri gör</a> <a class="btn" href="#iletisim">İletişim</a></p>
    </section>`;
  }

  const LEGAL_NAV = [['gizlilik', 'Gizlilik Politikası'], ['kvkk', 'KVKK / Yasal Bildirim'], ['mesafeli', 'Mesafeli Satış Sözleşmesi'], ['iade', 'İade ve İptal Politikası'], ['teslimat', 'Teslimat Bilgileri'], ['kargo', 'Kargo Politikası'], ['kosullar', 'Kullanım Koşulları']];
  function legalPage(k) {
    const name = LEGAL_NAV.find(x => x[0] === k)[1];
    const body = LEGAL[k].html.replace(/^\s*<h[12]>[^<]*<\/h[12]>/, '').replace(/<h1>/g, '<h2>').replace(/<\/h1>/g, '</h2>');
    return `<section class="wrap block legal-page">
      <nav aria-label="Yasal sayfalar">${LEGAL_NAV.map(([id, t]) => `<a href="#yasal-${id}" ${id === k ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
      <article><h1>${name}</h1>${body}</article>
    </section>`;
  }

  /* ---------- yönlendirme ---------- */
  let current = '';
  const ALIAS = { diz: 'dizlik', dirsek: 'ayak-bilegi', iade: 'yasal-iade' };
  function route(keep) {
    let h = location.hash.slice(1) || 'ana';
    h = ALIAS[h] || h;
    let html, title = 'Rasafine';
    const region = REGIONS.find(r => r.id === h);
    const legal = h.startsWith('yasal-') && LEGAL_NAV.find(x => x[0] === h.slice(6));
    if (h.startsWith('urun-') && P(h.slice(5))) { const p = P(h.slice(5)); html = pdp(p); title = p.short; }
    else if (region || h === 'urunler') { if (!keep || current !== h) { filters.region = region ? region.id : 'hepsi'; filters.build = 'hepsi'; } html = collection(); title = region ? region.name : 'Tüm Ürünler'; }
    else if (h === 'karsilastir') { html = comparePage(); title = 'Karşılaştır'; }
    else if (h === 'rehber') { html = guide(); title = 'Nasıl seçilir'; }
    else if (h === 'iletisim') { html = contact(); title = 'İletişim'; }
    else if (h === 'hakkimizda') { html = about(); title = 'Hakkımızda'; }
    else if (legal) { html = legalPage(legal[0]); title = legal[1]; }
    else { h = 'ana'; html = home(); }
    const changed = current !== h; current = h;
    main.innerHTML = html;
    document.title = title === 'Rasafine' ? 'Rasafine Yeni Site Prototipi' : `${title} | Rasafine prototipi`;
    const navKey = h.startsWith('urun-') ? P(h.slice(5))?.region : h;
    $$('.nav a, .menu-list a').forEach(a => a.toggleAttribute('aria-current', a.hash === '#' + navKey));
    initTapes(main); updateCompareBar(); initGallery(); initSticky(); initVideos(); initHero();
    if (changed && !keep) { window.scrollTo(0, 0); }
  }
  function rerender(focusSel) {
    const y = window.scrollY, sl = $('#slides'), x = sl ? sl.scrollLeft : 0;
    route(true); window.scrollTo(0, y);
    const s2 = $('#slides'); if (s2) s2.scrollLeft = focusSel && focusSel.startsWith('[data-color') && focusSel.endsWith('[data-i="0"]') ? 0 : x;
    if (focusSel) $(focusSel, main)?.focus({ preventScroll: true });
  }

  function initGallery() {
    const s = $('#slides'); if (!s) return;
    s.addEventListener('scroll', () => {
      const i = Math.round(s.scrollLeft / s.clientWidth);
      $('#slideCount').textContent = `${i + 1} / ${s.children.length}`;
      $$('[data-thumb]').forEach((t, n) => t.setAttribute('aria-current', n === i));
      $$('video', s).forEach((v, n) => { if (v.closest('figure') !== s.children[i]) v.pause(); });
    }, { passive: true });
    s.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); goSlide(1, true); } if (e.key === 'ArrowLeft') { e.preventDefault(); goSlide(-1, true); } });
  }
  function goSlide(v, relative) {
    const s = $('#slides'); const i = Math.round(s.scrollLeft / s.clientWidth);
    const n = Math.max(0, Math.min(s.children.length - 1, relative ? i + v : v));
    s.scrollTo({ left: n * s.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  let vio;
  const vidIndex = row => { let k = 0, best = 1e9; [...row.children].forEach((li, i) => { const d = Math.abs(li.offsetLeft - row.offsetLeft - row.scrollLeft); if (d < best) { best = d; k = i; } }); return k; };
  function initVideos() {
    vio && vio.disconnect();
    const row = $('#vids'); if (!row) return;
    const dots = $$('.vdots i');
    row.dataset.n = row.children.length;
    row.addEventListener('scroll', () => { const k = vidIndex(row); dots.forEach((d, i) => d.classList.toggle('on', i === k)); }, { passive: true });
    row.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); goVid(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); goVid(-1); } });
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    vio = new IntersectionObserver(es => es.forEach(e => {
      const v = e.target, box = v.closest('.vid-box');
      if (e.isIntersecting) { if (!calm && !v.dataset.userPaused) startVid(v); else box.classList.add('stopped'); }
      else if (!v.paused) v.pause();
    }), { threshold: 0.5 });
    $$('video', row).forEach(v => {
      const box = v.closest('.vid-box');
      v.addEventListener('play', () => { box.classList.add('playing'); box.classList.remove('stopped'); });
      v.addEventListener('pause', () => { box.classList.remove('playing'); if (v.dataset.userPaused || calm) box.classList.add('stopped'); });
      vio.observe(v);
    });
  }
  function startVid(v) {
    const p = v.play();
    if (p) p.catch(() => v.closest('.vid-box').classList.add('stopped'));
  }
  function goVid(dir) {
    const row = $('#vids'); if (!row) return;
    const n = Math.max(0, Math.min(row.children.length - 1, vidIndex(row) + dir));
    row.scrollTo({ left: row.children[n].offsetLeft - row.offsetLeft, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  function playVideo(i) {
    const v = $('#vid-' + i); if (!v) return;
    delete v.dataset.userPaused; startVid(v);
  }
  function pauseVideo(i) {
    const v = $('#vid-' + i); if (!v) return;
    v.dataset.userPaused = '1'; v.pause(); v.closest('.vid-box').classList.add('stopped');
  }
  function soundVideo(i, btn) {
    const v = $('#vid-' + i); if (!v) return;
    v.muted = !v.muted;
    btn.setAttribute('aria-pressed', String(!v.muted));
    btn.setAttribute('aria-label', v.muted ? 'Videonun sesini aç' : 'Videonun sesini kapat');
    btn.innerHTML = v.muted ? ICON_MUTED : ICON_SOUND;
  }

  let io;
  function initSticky() {
    io && io();
    const a = $('#buyAnchor'), bar = $('#stickybuy');
    document.body.classList.toggle('has-sticky', !!bar);
    if (!a || !bar) return;
    const check = () => { const r = a.getBoundingClientRect(); bar.classList.toggle('on', r.bottom < 0 || r.top > innerHeight - 40); };
    window.addEventListener('scroll', check, { passive: true }); check();
    io = () => window.removeEventListener('scroll', check);
  }

  /* ---------- olaylar ---------- */
  document.addEventListener('input', e => {
    const box = e.target.closest('[data-tape]'); if (box && e.target.type === 'range') measured(box);
    if (box && e.target.type === 'number') { const n = +e.target.value; if (n >= +e.target.min && n <= +e.target.max) { $('input[type=range]', box).value = n; measured(box); } }
  });
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.matches('[data-compare]')) {
      if (t.checked) { if (compare.size >= 3) { t.checked = false; toast('En fazla 3 ürün karşılaştırılır.'); return; } compare.add(t.dataset.compare); }
      else compare.delete(t.dataset.compare);
      updateCompareBar();
    }
    if (t.matches('[data-stock]')) { filters.stock = t.checked; rerender('[data-stock]'); }
    if (t.matches('[data-sort]')) { filters.sort = t.value; rerender('[data-sort]'); }
    if (t.name === 'bar') { sel(current.slice(5)).bar = +t.value; rerender(`input[name="bar"][value="${t.value}"]`); }
    if (t.matches('[data-addon]')) { sel(current.slice(5)).addon = t.checked; rerender('[data-addon]'); }
  });
  document.addEventListener('submit', e => {
    if (e.target.id === 'popForm') return popSubmit(e);
    if (e.target.id !== 'contactForm') return;
    e.preventDefault();
    const f = e.target, msg = $('#formMsg');
    if (!f.checkValidity()) { msg.textContent = 'Ad, geçerli bir e-posta ve mesaj gerekli.'; f.querySelector(':invalid').focus(); return; }
    msg.textContent = 'Prototip: mesaj hiçbir yere gönderilmedi.'; f.reset();
  });
  document.addEventListener('click', e => {
    const t = e.target.closest('button, a, #scrim'); if (!t) return;
    const d = t.dataset;
    if (t.id === 'scrim' || 'close' in d) return closePanel();
    if (t.matches('.drawer a, [data-close-link]')) { closePanel(true); return; }
    if (t.classList.contains('skip')) { e.preventDefault(); main.focus(); return; }
    if (t.id === 'menuBtn') return openPanel($('#menu'));
    if (t.id === 'cartBtn') return openPanel($('#cart'));
    if (d.hero !== undefined) return goHero(+d.hero, true);
    if (d.rev) return goReview(t, +d.rev);
    if (d.scroll) { const r = $('#' + d.scroll); r.scrollBy({ left: +d.dir * r.clientWidth * .8, behavior: calm() ? 'auto' : 'smooth' }); return; }
    if (t.id === 'checkout') { $('#boundary').hidden = false; return; }
    if (d.measure) return openMeasure(d.measure);
    if (d.mtab) { openMeasure(d.mtab); $(`[data-mtab="${d.mtab}"]`).focus(); return; }
    if (d.step) { const box = t.closest('[data-tape]'), inp = $('input[type=range]', box); inp.value = +inp.value + +d.step; $('.tape-num', box).value = inp.value; return measured(box); }
    if (d.pick) {
      const p = P(d.pick), s = sel(p.id);
      const gone = off(p, s.color, d.size);
      if (p.sizes.includes(d.size) && !gone) s.size = d.size;
      const other = gone && p.colors.find(c => !c.off.includes(d.size));
      const msg = gone ? `${s.color} renkte ${d.size} beden tükendi.${other ? ' ' + other.n + ' renkte var.' : ''}` : `${d.size}${d.size === 'Standart' ? '' : ' beden'} seçildi.`;
      closePanel(true);
      if (current === 'urun-' + p.id) { rerender(); $('#buyAnchor').scrollIntoView({ block: 'center' }); } else location.hash = 'urun-' + p.id;
      toast(msg);
      return;
    }
    if (d.acolor || d.asize) {
      const s = sel(current.slice(5));
      if (d.acolor) { s.addonColor = d.acolor; if (s.addonSize && off(P('patella'), d.acolor, s.addonSize)) s.addonSize = null; } else s.addonSize = d.asize;
      return rerender(d.acolor ? `[data-acolor="${d.acolor}"]` : `[data-asize="${d.asize}"]`);
    }
    if (d.color || (d.size && d.i !== undefined)) {
      const p = P(current.slice(5)), s = sel(p.id), i = +d.i;
      if (i === 0) { if (d.color) s.color = d.color; else s.size = d.size; }
      else { s.units[i] = s.units[i] || {}; s.units[i][d.color ? 'color' : 'size'] = d.color || d.size; }
      const u = unit(p, s, i);
      if (u.size && off(p, u.color, u.size)) { if (i === 0) s.size = null; else s.units[i].size = null; toast(`${u.color} renkte ${u.size} beden tükendi.`); }
      return rerender(d.color ? `[data-color="${d.color}"][data-i="${i}"]` : `[data-size="${d.size}"][data-i="${i}"]`);
    }
    if (d.pcolor) {
      PCOLOR[current.slice(5)] = d.pcolor;
      rerender(`[data-pcolor="${d.pcolor}"]`);
      $('#slides').scrollLeft = 0;
      return;
    }
    if (d.add || d.cod) {
      payMode = d.cod ? 'cod' : 'card';
      const pid = d.add || d.cod;
      const p = P(pid), s = sel(p.id), bar = p.bundle.bars[s.bar];
      const units = Array.from({ length: bar.n }, (_, i) => unit(p, s, i));
      const fail = (msg, sel2) => { const err = $('#sizeError'); err.textContent = msg; err.hidden = false; const el = $(sel2); el.scrollIntoView({ block: 'center' }); el.focus({ preventScroll: true }); };
      const bad = units.findIndex(u => !u.size || off(p, u.color, u.size));
      if (bad >= 0) return fail(units[bad].size ? `${bad + 1}. ${p.bundle.unit}: ${units[bad].color} renkte ${units[bad].size} beden tükendi, başka seçim yap.` : `Önce ${bar.n > 1 ? bad + 1 + '. ' + p.bundle.unit + ' için ' : ''}beden seç.`, `[data-unit="${bad}"] .chips button:not([disabled])`);
      let addon = null;
      if (s.addon && bar.addon) {
        const q = P(bar.addon.id), color = s.addonColor || q.colors[0].n;
        if (!s.addonSize) return fail('Ek ürün için beden seç.', '[data-asize]:not([disabled])');
        addon = { id: q.id, price: bar.addon.price, save: q.price - bar.addon.price, label: `${q.short} (${color}, ${s.addonSize})` };
      }
      const names = units.map(u => [p.colors.length > 1 ? u.color : null, p.sizes.length > 1 ? u.size + ' beden' : null].filter(Boolean).join(', ')).filter(Boolean);
      const items = [...new Set(names)].map(v => `${names.filter(x => x === v).length} × ${v}`);
      return addToCart({ id: p.id, title: bar.title, n: bar.n, items, price: bar.price, save: Math.max(0, saving(p, bar)), ship: !!bar.ship, addon, img: p.colors.find(c => c.n === s.color).img, qty: 1 });
    }
    if (d.pay) { payMode = d.pay; renderCart(); const b = $(`[data-pay="${d.pay}"]`); if (b) b.focus(); return; }
    if (d.qty !== undefined) { const l = cart[+d.qty]; l.qty = Math.max(1, Math.min(10, l.qty + +d.d)); save(); renderCart(); $(`[data-qty="${d.qty}"][data-d="${d.d}"]`).focus(); return; }
    if (d.remove !== undefined) { cart.splice(+d.remove, 1); save(); renderCart(); $('#cart [data-close]').focus(); toast('Ürün sepetten çıkarıldı.'); return; }
    if ('notify' in d) return toast('Prototip: stok bildirimi kaydedilmedi.');
    if (d.filter) { filters[d.filter] = d.val; return rerender(`[data-filter="${d.filter}"][data-val="${d.val}"]`); }
    if ('reset' in d) { filters.region = 'hepsi'; filters.build = 'hepsi'; filters.stock = false; return rerender(); }
    if (d.quiz) { quiz[d.quiz] = d.val; if (d.quiz === 'r') quiz.b = null; return rerender(`[data-quiz="${d.quiz}"][data-val="${d.val}"]`); }
    if (d.vplay !== undefined) return playVideo(+d.vplay);
    if (d.vpause !== undefined) return pauseVideo(+d.vpause);
    if (d.vsound !== undefined) return soundVideo(+d.vsound, t);
    if (d.vnav) return goVid(+d.vnav);
    if (d.slide) return goSlide(+d.slide, true);
    if (d.thumb !== undefined) return goSlide(+d.thumb, false);
    if (d.part !== undefined) { $$('.dot').forEach(x => x.setAttribute('aria-pressed', x.dataset.part === d.part)); $$('[data-partli]').forEach(x => x.classList.toggle('on', x.dataset.partli === d.part)); return; }
    if (d.jump) { const el = document.getElementById(d.jump); el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); return; }
  });

  window.addEventListener('hashchange', () => { closePanel(true); route(); main.focus({ preventScroll: true }); });
  /* ---------- banner ---------- */
  let heroT;
  const heroIndex = t => Math.round(t.scrollLeft / t.clientWidth);
  function heroMark(t) {
    const i = heroIndex(t);
    $$('.hn-dot').forEach((d, n) => d.classList.toggle('on', n === i));
    [...t.children].forEach((c, n) => c.inert = n !== i);
  }
  function goHero(v, user) {
    const t = $('#heroTrack'); if (!t) return;
    if (user) clearInterval(heroT);
    const len = t.children.length, i = heroIndex(t);
    const n = v === -1 ? (i + len - 1) % len : v === -2 ? (i + 1) % len : v;
    t.scrollTo({ left: n * t.clientWidth, behavior: calm() ? 'auto' : 'smooth' });
  }
  function initHero() {
    clearInterval(heroT);
    const t = $('#heroTrack'); if (!t) return;
    t.addEventListener('scroll', () => heroMark(t), { passive: true });
    ['pointerdown', 'focusin'].forEach(ev => t.closest('.hero').addEventListener(ev, () => clearInterval(heroT)));
    heroMark(t);
    if (!calm()) heroT = setInterval(() => { if (!document.hidden && !openEl && !t.closest('.hero').matches(':hover') && scrollY < 300) goHero(-2); }, 7000);
  }

  /* ---------- ürün yorum kutusu ---------- */
  function goReview(btn, dir) {
    const items = $$('.snip-item', btn.closest('.snip'));
    const i = items.findIndex(x => !x.hidden), n = (i + dir + items.length) % items.length;
    items[i].hidden = true; items[n].hidden = false;
  }

  /* ---------- ilk giriş penceresi ---------- */
  let popT;
  function initPopup() {
    if (store.get('rf-pop')) return;
    const show = () => {
      if (openEl || document.hidden || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) { popT = setTimeout(show, 5000); return; }
      openPanel($('#popup'));
    };
    popT = setTimeout(show, 9000);
  }
  function popSubmit(e) {
    e.preventDefault();
    const f = e.target, msg = $('#popMsg');
    if (!f.eposta.value || !f.eposta.checkValidity()) { msg.textContent = 'Geçerli bir e-posta adresi yaz.'; f.eposta.focus(); return; }
    if (!f.izin.checked) { msg.textContent = 'Kodu gönderebilmemiz için ileti izni gerekli.'; f.izin.focus(); return; }
    store.set('rf-pop', '1');
    f.innerHTML = `<p class="pop-code">HOSGELDIN50</p><p>Prototip: e-posta kaydedilmedi. Gerçek sitede kod ödeme adımında kullanılır.</p><button type="button" class="btn btn-dark btn-block" data-close>Alışverişe devam et</button>`;
    $('[data-close]', f).focus();
  }

  renderCart(); route(); initPopup();
})();
