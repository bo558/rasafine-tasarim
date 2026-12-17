/*!
 * gz-snow v1.0.0 — Yılbaşı kar efekti (Gemlikzade'deki canlı motorun birebir aynısı, "Orta" ayar tabanı)
 * Tek, sabit, tıklama almayan <canvas>. Dış kütüphane yok. Bağımsız (vanilla JS), Shopify dışında da çalışır.
 *
 * Yapılandırma: window.GZ_SNOW = {
 *   enabled: true, density: 166, speed: 168, mobile: true, end: "", z: 90
 * }
 *  - density / speed yüzde (166 = %166). Sınırlar: yoğunluk %25–200, hız %50–200.
 *  - end: "gg.aa.yyyy" veya "yyyy-aa-gg" → o günün sonunda durur. Boş = bitiş yok.
 *  - mobile: false ise 640 px altında gösterilmez.
 *  - z: tuvalin z-index değeri (varsayılan 90; mağazanın menü/sepet çekmecesinin ALTINDA kalmalı).
 * Hareket azaltma tercihi açıkken çalışmaz; sekme gizliyken durur;
 * kare maliyeti yüksekse tane sayısı kendiliğinden azalır. Sayfa başına tek tuval.
 */
(function () {
  "use strict";
  if (typeof window === "undefined" || window.__gzSnowLoaded) return;
  window.__gzSnowLoaded = true;

  var cfg = window.GZ_SNOW || {};
  if (cfg.enabled === false || cfg.enabled === "false") return;
  var showOnMobile = !(cfg.mobile === false || cfg.mobile === "false");

  var BASE = { n: 170, v: 1.1, min: 4, max: 11 };
  var LAYERS = [
    { s: 0.7, v: 0.55, a: 0.7, sw: 0.35, share: 0.45, h: 0.74 },
    { s: 1, v: 0.85, a: 0.88, sw: 0.55, share: 0.38, h: 0.62 },
    { s: 1.55, v: 1.3, a: 0.95, sw: 0.8, share: 0.17, h: 0.4 }
  ];

  /** "gg.aa.yyyy" veya "yyyy-aa-gg" → o günün sonu (ms). Geçersiz/boşsa null. */
  function parseEnd(v) {
    var s = String(v || "").trim();
    if (!s) return null;
    var d, m, y, r = /^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/.exec(s);
    if (r) { d = +r[1]; m = +r[2]; y = +r[3]; }
    else if ((r = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s))) { y = +r[1]; m = +r[2]; d = +r[3]; }
    else return null;
    return new Date(y, m - 1, d, 23, 59, 59).getTime();
  }

  var end = parseEnd(cfg.end);
  if (end !== null && Date.now() > end) return;
  var mq = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  if (mq && mq.matches) return;

  var dens = Math.min(2, Math.max(0.25, (Number(cfg.density) || 166) / 100));
  var spd = Math.min(2, Math.max(0.5, (Number(cfg.speed) || 168) / 100));
  var zIndex = parseInt(cfg.z, 10);
  if (!(zIndex >= 0)) zIndex = 90;

  var canvas = null, ctx = null;
  var raf = 0, idle = 0, stopped = false, running = false;
  var W = 1, H = 1, last = 0, windT = 0, cnt = 0, fl = 0, adapt = 1;
  var flakes = [], sprites = [];

  function mkSprites() {
    sprites = LAYERS.map(function (L, li) {
      var row = [];
      for (var k = 0; k < 4; k++) {
        var r = 8 + k * 2, sz = (r + 14) * 2;
        var c = document.createElement("canvas");
        c.width = c.height = sz;
        var x = c.getContext("2d");
        x.shadowColor = "rgba(30,70,95," + 0.6 * L.a + ")";
        x.shadowBlur = li === 2 ? 10 : 6;
        var g = x.createRadialGradient(sz / 2, sz / 2, 0, sz / 2, sz / 2, r);
        g.addColorStop(0, "rgba(255,255,255," + L.a + ")");
        g.addColorStop(L.h, "rgba(255,255,255," + L.a * 0.96 + ")");
        g.addColorStop(1, "rgba(255,255,255,0)");
        x.fillStyle = g;
        x.beginPath();
        x.arc(sz / 2, sz / 2, r, 0, 7);
        x.fill();
        row.push({ c: c, sz: sz, r: r });
      }
      return row;
    });
  }

  function target() {
    var area = Math.min(1.25, Math.max(0.32, (W * H) / (1440 * 900)));
    var mob = W < 640 ? 0.8 : 1;
    return Math.max(8, Math.round(BASE.n * area * mob * dens * adapt));
  }
  function make(top) {
    var u = Math.random();
    var li = u < LAYERS[0].share ? 0 : u < LAYERS[0].share + LAYERS[1].share ? 1 : 2;
    var L = LAYERS[li];
    var size = (BASE.min + Math.random() * (BASE.max - BASE.min)) * L.s;
    var sp = sprites[li][Math.floor(Math.random() * 4)];
    return {
      x: Math.random() * W, y: top ? -Math.random() * 30 - 6 : Math.random() * H, li: li, sp: sp, sc: size / (2 * sp.r),
      vy: (38 + Math.random() * 46) * L.v * BASE.v, ph: Math.random() * 6.28, fr: 0.35 + Math.random() * 0.8,
      am: (6 + Math.random() * 14) * L.sw
    };
  }
  function sync() {
    var n = target();
    while (flakes.length < n) flakes.push(make(false));
    if (flakes.length > n) flakes.length = n;
  }
  function resize() {
    if (!canvas || !ctx) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var w = Math.max(1, canvas.clientWidth), h = Math.max(1, canvas.clientHeight);
    if (w === W && h === H && canvas.width === Math.round(w * dpr)) return;
    W = w; H = h;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (running) sync();
  }

  function stop() {
    stopped = true;
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    if (canvas) canvas.style.display = "none";
  }

  function frame(t) {
    raf = 0;
    if (stopped || !ctx) return;
    if (document.hidden) { last = 0; raf = requestAnimationFrame(frame); return; }
    if (end !== null && Date.now() > end) { stop(); return; }
    var t0 = performance.now();
    var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016;
    last = t;
    windT += dt;
    var wind = Math.sin(windT * 0.25) * 9 + Math.sin(windT * 0.07) * 5;
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.vy * spd * dt;
      f.ph += f.fr * dt * spd;
      f.x += (Math.cos(f.ph) * f.am * 0.5 + wind * (0.3 + f.li * 0.35)) * dt * spd;
      if (f.y > H + 14) { f.y = -10; f.x = Math.random() * W; }
      if (f.x < -20) f.x = W + 10; else if (f.x > W + 20) f.x = -10;
      var sz = f.sp.sz * f.sc;
      ctx.drawImage(f.sp.c, f.x - sz / 2, f.y - sz / 2, sz, sz);
    }
    fl += performance.now() - t0;
    cnt++;
    if (cnt >= 45) {
      var ms = fl / cnt;
      if (ms > 5 && adapt > 0.45) { adapt = Math.max(0.45, adapt * 0.8); sync(); }
      else if (ms < 1.6 && adapt < 1) { adapt = Math.min(1, adapt * 1.1); sync(); }
      cnt = 0; fl = 0;
    }
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (stopped) return;
    if (document.querySelector("canvas[data-gz-snow]")) return; // sayfa başına tek tuval
    if (!showOnMobile && window.innerWidth < 640) {
      // Mobilde gizli; ekran büyürse (döndürme) başlat.
      var wake = function () {
        if (window.innerWidth >= 640) { window.removeEventListener("resize", wake); start(); }
      };
      window.addEventListener("resize", wake, { passive: true });
      return;
    }
    canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.setAttribute("data-gz-snow", "");
    canvas.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:" + zIndex + ";display:block;contain:strict";
    document.body.appendChild(canvas);
    ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) { canvas.remove(); canvas = null; return; }
    mkSprites();
    running = true;
    resize();
    flakes = [];
    sync();
    raf = requestAnimationFrame(frame);
    window.addEventListener("resize", function () {
      if (!showOnMobile && window.innerWidth < 640) { if (canvas) canvas.style.display = "none"; }
      else if (canvas && !stopped) canvas.style.display = "block";
      resize();
    }, { passive: true });
  }

  if (mq && mq.addEventListener) mq.addEventListener("change", function () { if (mq.matches) stop(); });

  // Sayfa yüklendikten ve tarayıcı boştayken başla: ilk görünümü/etkileşimi etkilemez.
  function boot() {
    if (window.requestIdleCallback) idle = window.requestIdleCallback(start, { timeout: 2500 });
    else idle = window.setTimeout(start, 1200);
  }
  if (document.body) boot();
  else document.addEventListener("DOMContentLoaded", boot);
})();
