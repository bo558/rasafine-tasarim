/* Prototip verisi. Shopify'da karşılığı: ürün + varyant + ürün metafield'ları + "beden_tablosu" metaobject'i.
   Kaynak: rasafine.com /products.json ve ürün görselleri, 14.12.2026. */
/* Ürün görselleri: müşterinin Drive klasörü (16.12.2026), 4:5. r('korse', 1, 2) → img/r-korse-1.jpg, img/r-korse-2.jpg */
const r = (p, ...n) => n.map(i => `img/r-${p}-${i}.jpg`);
const dugme = c => [...r(`dugme-${c}-sag`, 5, 1), ...r(`dugme-${c}-sol`, 1), ...r(`dugme-${c}-sag`, 4), ...r(`dugme-${c}-sol`, 4), ...r(`dugme-${c}-sag`, 2, 3, 6)];

const SIZE_CHARTS = {
  dizCevresi: {
    label: 'Diz çevresi', unit: 'cm', min: 30, max: 60, start: 42,
    how: 'Dizin hafif bükülüyken (yaklaşık 30°), diz kapağının tam ortasından çevreyi ölç.',
    bands: [{ n: 'S', min: 34, max: 38 }, { n: 'M', min: 39, max: 44 }, { n: 'L', min: 45, max: 49 }, { n: 'XL', min: 50, max: 55 }],
    between: 'İki beden arasında kalırsan, daha güçlü destek için küçük bedeni seç.'
  },
  kilo: {
    label: 'Kilon', unit: 'kg', min: 40, max: 110, start: 65,
    how: 'Korse bedeni kilo aralığına göre veriliyor.',
    bands: [{ n: 'S/M', min: 45, max: 69 }, { n: 'L/XL', min: 70, max: 84 }, { n: '2/3XL', min: 85, max: 99 }]
  },
  ayakNo: {
    label: 'Ayak numaran', unit: 'numara', min: 34, max: 48, start: 39,
    how: 'Tek beden. Markanın verdiği aralık 36–44 numara.',
    bands: [{ n: 'Standart', min: 36, max: 44 }]
  },
  bambuDiz: {
    label: 'Diz çevresi', unit: 'cm', min: 30, max: 62, start: 40,
    how: 'Diz kapağının ortasından ölç. Tek beden örgü yaklaşık <b class="cm">55 cm’ye kadar</b> esniyor.',
    bands: [{ n: 'Standart', min: 30, max: 55, text: 'yaklaşık 55 cm’ye kadar' }]
  }
};

const PRODUCTS = [
  {
    id: 'patella', region: 'dizlik', build: 'bant',
    name: 'Ayarlanabilir Patella Destekli Sporcu Dizliği', short: 'Ayarlanabilir dizlik',
    line: 'Açık diz kapağı, çapraz cırt bantlar ve yan yaylar. Sıkılığı sen ayarlarsın.',
    price: 1345, chart: 'dizCevresi',
    card: 'img/r-patella-siyah-1.jpg', cardAlt: 'img/r-patella-beyaz-1.jpg',
    gallery: r('patella-siyah', 1, 2, 3, 4, 5, 6),
    colors: [{ n: 'Siyah', hex: '#161616', off: [], img: 'img/r-patella-siyah-1.jpg' }, { n: 'Beyaz', hex: '#f3f3f1', off: ['S', 'M'], img: 'img/r-patella-beyaz-1.jpg', gallery: r('patella-beyaz', 1, 2, 3, 4, 5, 6) }],
    sizes: ['S', 'M', 'L', 'XL'],
    bundle: {
      unit: 'dizlik', start: 0,
      bars: [
        { title: '1 Alana 1 Bedava', n: 2, price: 1345, ship: true },
        { title: '2 Alana 2 Bedava', n: 4, price: 2690, ship: true, badge: 'En Çok Satan' },
        { title: '3 Alana 3 Bedava', n: 6, price: 4035 }
      ]
    },
    facts: { 'Yapı': 'Sarmalı, çapraz cırt bantlı', 'Diz kapağı': 'Açık', 'Yan destek': '4 esnek yay', 'Kumaş': 'Nefes alabilen file', 'Beden': 'S, M, L, XL', 'Taraf': 'Sağ ve sol dizde kullanılır', 'Pakette': '1 adet' },
    under: 'Kumaşı ve bantları nedeniyle bol kıyafetle daha rahat', adjust: 'Cırt bantla ayarlanır',
    parts: [
      { x: 21.3, y: 50.5, t: 'V biçimli kayışlar', d: 'Uçları cırtlı kayışlar dizin üstünden ve altından çaprazlanıp yapıştırılır.' },
      { x: 36.2, y: 27.7, t: 'Yan yaylar', d: 'Dizin iki yanında, toplam 4 esnek yay.' },
      { x: 82.2, y: 21.2, t: 'File kumaş', d: 'Delikli örgü hava geçirir.' },
      { x: 86.6, y: 63.4, t: 'Cırt bant', d: 'Sıkılık, bandın yapıştırıldığı noktaya göre ayarlanır.' }
    ],
    steps: [
      { img: 'img/p-s1.jpg', t: 'Dizliği aç, diz kapağı açıklığını dizine ortala.' },
      { img: 'img/p-s2.jpg', t: 'Üst ve alt kayışları çekip sabitle.' },
      { img: 'img/p-s3.jpg', t: 'Yan kayışları çaprazlayıp arkaya yapıştır.' },
      { img: 'img/p-s4.jpg', t: 'Yanları sık, birkaç adım atıp ayarı kontrol et.' }
    ],
    faq: [
      ['Hangi bedeni almalıyım?', 'Diz kapağının ortasından çevreni ölç: S 34–38, M 39–44, L 45–49, XL 50–55 cm. İki beden arasında kalırsan daha güçlü destek için küçük bedeni seç. Yaşa göre değil, ölçüye göre seçilir.'],
      ['Sağ dize mi sol dize mi?', 'İki dizde de kullanılır; ayrı sağ/sol seçeneği yoktur.'],
      ['Diz kapağı neden açık?', 'Diz kapağının çevresi sarılırken ön yüzü serbest kalsın diye.'],
      ['Yanlarda destek var mı?', 'Yanlarda esnek yaylar bulunuyor.'],
      ['Pantolon altından belli olur mu?', 'Sarmalı ve bantlı yapıda olduğu için ince örgü dizliklere göre daha belirgindir. İnce bir seçenek arıyorsan bambu dizliğe bak.'],
      ['Ameliyat veya rahatsızlık sonrası uygun mu?', 'Bunu ürün sayfası söyleyemez. Kullanmadan önce hekimine danış.']
    ]
  },
  {
    id: 'bambu-dizlik', region: 'dizlik', build: 'orgu',
    name: 'Bambu Sporcu Dizliği, 2’li', short: 'Bambu dizlik',
    line: 'Çorap gibi giyilen ince örgü. Kıyafetin altında kalır.',
    price: 795, chart: 'bambuDiz', soldOut: true,
    bundle: {
      unit: 'çift', start: 1,
      bars: [
        { title: '1 Çift Bambu Dizlik', n: 1, price: 795 },
        { title: '2 Çift Bambu Dizlik', n: 2, price: 1431, badge: 'En Popüler', sub: 'İndirimli fiyat', addon: { id: 'patella', price: 1210.5, off: 10 } },
        { title: '3 Çift Bambu Dizlik', n: 3, price: 2027.25, badge: 'En Avantajlı Tercih', sub: 'İndirimli fiyat', addon: { id: 'patella', price: 1143.25, off: 15 } }
      ]
    },
    card: 'img/r-bambu-1.jpg', cardAlt: 'img/r-bambu-2.jpg', gallery: r('bambu', 1, 2, 3, 4, 5),
    video: { src: 'img/bambu-tak.mp4', poster: 'img/bambu-tak.jpg' },
    colors: [{ n: 'Gri', hex: '#a9aaab', off: [], img: 'img/r-bambu-1.jpg' }], sizes: ['Standart'],
    facts: { 'Yapı': 'Tüp örgü, bantsız', 'Diz kapağı': 'Kapalı', 'Yan destek': 'Yok', 'Kumaş': 'Bambu içerikli esnek örgü', 'Beden': 'Tek beden, <b class="cm">yaklaşık 55 cm’ye kadar</b>', 'Taraf': 'Sağ ve sol, 2 adet', 'Pakette': '2 adet' },
    under: 'İnce yapısıyla kıyafet altına uygun', adjust: 'Ayar yok, örgü esner',
    faq: [
      ['Tek beden bana olur mu?', 'Örgü yaklaşık <b class="cm">55 cm</b> diz çevresine kadar esniyor. Üzerindeysen ayarlanabilir dizliğin XL bedeni de 55 cm’de bitiyor; WhatsApp’tan sor.'],
      ['Nasıl yıkanır?', 'Ilık suda, hafif sabunla elde; açık havada kurutulur.']
    ]
  },
  {
    id: 'cevirmeli-dizlik', region: 'dizlik', build: 'cevirme', pending: true,
    name: 'Düğmeli Ayarlı Dizlik', short: 'Düğmeli dizlik',
    line: 'Örgü dizlik; sıkılığı yandaki tek düğmeyle ayarlanır.',
    price: null, chart: null,
    card: 'img/r-dugme-siyah-sag-5.jpg', cardAlt: 'img/r-dugme-beyaz-sag-5.jpg', gallery: dugme('siyah'),
    colors: [{ n: 'Siyah', hex: '#161616', off: [], gallery: dugme('siyah') }, { n: 'Beyaz', hex: '#f3f3f1', off: [], gallery: dugme('beyaz') }], sizes: [], sizeNames: ['S', 'M', 'L', 'XL'],
    facts: { 'Yapı': 'Tüp örgü + yan düğmeli ayar', 'Diz kapağı': 'Kapalı, pedli', 'Yan destek': 'Düğmeye bağlı yan bağlar', 'Beden': 'S, M, L, XL', 'Taraf': 'Sağ ve sol ayrı', 'Pakette': '1 adet' },
    under: 'Onay bekliyor', adjust: 'Yandaki düğme',
    features: [['Çevir, sık', 'Yandaki düğme çevrilerek sıkılık ayarlanır.'], ['Giyilen örgü gövde', 'Ayaktan geçirilir, diz kapağı pede ortalanır.'], ['Yan bağlar', 'Düğme, yandaki bağları sıkar.']],
    steps2: ['Dizliği ayağından geçir, pedi diz kapağına ortala.', 'Sıkılık hissine göre yandaki düğmeyi çevir.', 'Gevşetmek için düğmeyi geri çöz.'],
    faq: [['Fiyatı ne zaman belli olacak?', 'Marka onayından sonra bu sayfaya eklenecek. Haber almak için WhatsApp’tan yazabilirsin.'], ['Bedenimi nasıl seçerim?', 'Bacağın düz ve gevşekken ölç. Üst diz çevresi: S 30–40, M 32–48, L 36–56, XL 42–64 cm. Alt diz çevresi: S 25–30, M 28–38, L 32–45, XL 37–51 cm. İki beden arasındaysan büyük bedeni seç.'], ['Hangi renkler var?', 'Siyah ve beyaz.'], ['Sağ ve sol ayrı mı?', 'Evet, sağ ve sol ayrı; 1 adet gönderilir.']]
  },
  {
    id: 'jel-pedli-dizlik', region: 'dizlik', build: 'orgu', pending: true,
    name: 'Silikon Pedli Yan Destekli Dizlik', short: 'Silikon pedli dizlik',
    line: 'Diz kapağı bölgesi silikon pedli, yanlarında destek çubukları olan örgü dizlik.',
    price: null, chart: null,
    card: 'img/r-silikon-1.jpg', cardAlt: 'img/r-silikon-5.jpg', gallery: r('silikon', 1, 2, 3, 4, 5, 6),
    colors: [{ n: 'Siyah', hex: '#161616', off: [] }], sizes: [], sizeNames: ['S', 'M', 'L', 'XL'],
    facts: { 'Yapı': 'Tüp örgü', 'Diz kapağı': 'Silikon pedli', 'Yan destek': 'Destek çubukları', 'Beden': 'S, M, L, XL', 'Taraf': 'Onay bekliyor', 'Pakette': 'Onay bekliyor' },
    under: 'Onay bekliyor', adjust: 'Ayar yok, örgü esner',
    features: [['Silikon ped', 'Diz kapağının çevresinde.'], ['Yan çubuklar', 'Örgünün yanlarında destek çubukları.'], ['Kaydırmaz silikon bant', 'Kullanım sırasında dizliği yerinde tutmaya yardımcı olur.']],
    steps2: ['Dizliği bacağına geçir.', 'Diz kapağını ortadaki desteğin merkezine getir.', 'Bandın tam oturduğunu kontrol et.'],
    faq: [['Fiyatı ne zaman belli olacak?', 'Marka onayından sonra bu sayfaya eklenecek. Haber almak için WhatsApp’tan yazabilirsin.'], ['Bedenimi nasıl seçerim?', 'Diz kapağının ortasından 14 cm yukarısını ölç: S 31–35, M 35–39, L 39–45, XL 45–52 cm. İki beden arasındaysan büyük bedeni seç.'], ['Hangi renk var?', 'Siyah.']]
  },
  {
    id: 'bileklik', region: 'ayak-bilegi', build: 'bant',
    name: 'Bambu Ayak Bilekliği Bandajı', short: 'Bantlı bileklik',
    line: 'Örgü gövde üzerine çapraz cırt bant. Sargıyı kendin ayarlarsın.',
    price: 1250, chart: 'ayakNo',
    bundle: {
      unit: 'bileklik', start: 0,
      bars: [
        { title: '1 Alana 1 Bedava', n: 2, price: 1250, ship: true },
        { title: '2 Alana 2 Bedava', n: 4, price: 2500, ship: true, badge: 'En Çok Satan' },
        { title: '3 Alana 3 Bedava', n: 6, price: 3750 }
      ]
    },
    card: 'img/r-bileklik-1.jpg', cardAlt: 'img/r-bileklik-2.jpg', gallery: r('bileklik', 1, 2, 3, 4, 5, 6, 7, 8),
    colors: [{ n: 'Gri', hex: '#a9aaab', off: [] }], sizes: ['Standart'],
    facts: { 'Yapı': 'Örgü + çapraz cırt bant', 'Parmak ucu': 'Açık', 'Beden': 'Tek beden, 36–44', 'Taraf': 'Sağ ve sol uyumlu', 'Pakette': '1 adet' },
    under: 'Spor ayakkabıyla kullanılır', adjust: 'Cırt bantla ayarlanır',
    faq: [['Pakette kaç tane var?', '1 adet; sağ ve sol ayağa uyar.'], ['Ayakkabı içine girer mi?', 'İnce yapılı; geniş kalıp spor ayakkabıyla daha rahat.']]
  },
  {
    id: 'ayak-corabi', region: 'ayak-bilegi', build: 'orgu',
    name: 'Bambu Ayak Destek Çorabı, 2’li', short: 'Bambu ayak çorabı',
    line: 'Parmak ucu açık örgü çorap. Bileği ve ayak kemerini sarar.',
    price: 745.75, chart: 'ayakNo',
    bundle: {
      unit: 'çift', start: 0,
      bars: [
        { title: '1 Alana 1 Bedava', n: 2, price: 745.75, ship: true },
        { title: '2 Alana 2 Bedava', n: 4, price: 1491.5, ship: true, badge: 'En Çok Satan' },
        { title: '3 Alana 3 Bedava', n: 6, price: 2237.25 }
      ]
    },
    card: 'img/r-corap-5.jpg', gallery: r('corap', 5, 1, 2, 3, 4, 6, 7),
    colors: [{ n: 'Gri', hex: '#a9aaab', off: [] }], sizes: ['Standart'],
    facts: { 'Yapı': 'Çorap tipi örgü', 'Parmak ucu': 'Açık', 'Ölçü': 'Boy 26 cm, taban genişliği 11,5 cm', 'Beden': 'Tek beden, 36–44', 'Pakette': '2 adet' },
    under: 'Ayakkabı içinde kullanılır', adjust: 'Ayar yok, örgü esner',
    faq: [['Sağ ve sol ayrı mı?', '2 adet gelir, iki ayakta da kullanılır.']]
  },
  {
    id: 'dirseklik', region: 'ayak-bilegi', build: 'orgu',
    name: 'Bambu Dirseklik, 2’li', short: 'Bambu dirseklik',
    line: 'Dirseği saran esnek örgü. Antrenmanda ve gün içinde.',
    price: 745.75, chart: null,
    bundle: {
      unit: 'çift', start: 0,
      bars: [
        { title: '1 Alana 1 Bedava', n: 2, price: 745.75, ship: true },
        { title: '2 Alana 2 Bedava', n: 4, price: 1491.5, ship: true, badge: 'En Çok Satan' },
        { title: '3 Alana 3 Bedava', n: 6, price: 2237.25 }
      ]
    },
    card: 'img/r-dirseklik-1.jpg', cardAlt: 'img/r-dirseklik-3.jpg', gallery: r('dirseklik', 1, 2, 3, 4, 5, 6, 7, 8),
    colors: [{ n: 'Gri', hex: '#a9aaab', off: [] }], sizes: ['Standart'],
    facts: { 'Yapı': 'Tüp örgü', 'Ölçü': 'Boy 20 cm, düz genişlik 11,5 cm', 'Beden': 'Tek beden', 'Pakette': '2 adet' },
    under: 'Kıyafet altında kullanılır', adjust: 'Ayar yok, örgü esner',
    faq: [['Bana olur mu?', 'Tek beden. Boyu 20 cm, düz genişliği 11,5 cm. Emin değilsen kol çevreni ölçüp WhatsApp’tan sor.']]
  },
  {
    id: 'korse', region: 'bel', build: 'korse',
    name: 'Termal Bel Korsesi, Agraflı', short: 'Termal bel korsesi',
    line: 'Fermuar ve agraflı çift kapama, balenli uzun gövde.',
    price: 685, chart: 'kilo',
    bundle: {
      unit: 'korse', start: 0,
      bars: [
        { title: 'Termal Bel Korsesi', n: 1, price: 685, sub: 'Bedeninizi seçin' },
        { title: '2’li Paket', n: 2, price: 1250, sub: '2 adet termal bel korsesi' },
        { title: '3’lü Paket', n: 3, price: 1950, sub: '3 adet termal bel korsesi' }
      ]
    },
    card: 'img/c-korse-1.jpg', gallery: ['img/c-korse-1.jpg', 'img/c-korse-5.jpg', 'img/c-korse-4.jpg', 'img/c-korse-6.jpg', 'img/c-korse-2.jpg'],
    colors: [{ n: 'Siyah', hex: '#161616', off: [] }], sizes: ['S/M', 'L/XL', '2/3XL'],
    facts: { 'Model': 'Askısız bel korsesi', 'Kapama': 'İçte agraf, dışta fermuar', 'Gövde': 'Balenli, uzun', 'Kumaş': 'Termal', 'Beden': 'S/M, L/XL, 2/3XL', 'Pakette': '1 adet' },
    under: 'Kıyafet altında kullanılır', adjust: 'Agraf sırasıyla ayarlanır',
    faq: [['Bedenimi nasıl seçerim?', 'S/M 45–69 kg, L/XL 70–84 kg, 2/3XL 85–99 kg. Yelek korse ile aynı beden tablosu.']]
  },
  {
    id: 'yelek-korse', region: 'bel', build: 'korse', pending: true,
    name: 'Bel Toparlayıcı Fitness Yelek Korsesi', short: 'Fitness yelek korsesi',
    line: 'Geniş omuz askılı; dışta agraflı panel ve içte fermuarlı çift kapamalı termal korse.',
    price: null, chart: 'kilo',
    card: 'img/r-korse-1.jpg', gallery: ['img/r-korse-1.jpg', 'img/r-korse-3.jpg', 'img/r-korse-4.jpg', 'img/r-korse-5.jpg', 'img/r-korse-6.jpg'],
    colors: [{ n: 'Siyah', hex: '#161616', off: [] }], sizes: [], sizeNames: ['S/M', 'L/XL', '2/3XL'],
    facts: { 'Model': 'Askılı yelek korse', 'Kapama': 'Dışta agraflı panel, içte fermuar', 'Omuz': 'Geniş omuz askıları', 'Kumaş': 'Termal iç yüzey', 'Beden': 'S/M, L/XL, 2/3XL', 'Pakette': 'Onay bekliyor' },
    under: 'Onay bekliyor', adjust: 'Agraf sırasıyla ayarlanır',
    features: [['Çift kapama', 'Önce içteki fermuar kapatılır, ardından dıştaki agraflı panel sıkılığı ayarlar.'], ['Geniş omuz askıları', 'Gövdeyle birlikte dengeli durmasına yardımcı olur.'], ['Termal iç yüzey', 'Balenli, uzun gövdeli yapı.']],
    steps2: ['Korseyi yelek gibi giy, omuz askılarını yerleştir.', 'Önce içteki fermuarı kapat.', 'Dıştaki agraflı paneli rahat hissettiğin sıraya kadar kapat.'],
    faq: [['Fiyatı ne zaman belli olacak?', 'Marka onayından sonra bu sayfaya eklenecek. Haber almak için WhatsApp’tan yazabilirsin.'], ['Bedenimi nasıl seçerim?', 'S/M 45–69 kg, L/XL 70–84 kg, 2/3XL 85–99 kg. Termal bel korsesiyle aynı beden tablosu.'], ['Termal bel korsesinden farkı ne?', 'Yelek korse omuz askılıdır; bel korsesi askısızdır. İkisi ayrı üründür.']]
  }
];

const REGIONS = [
  { id: 'dizlik', name: 'Dizlik', img: 'img/t-dizlik.jpg' },
  { id: 'ayak-bilegi', name: 'Ayak & Bilek', img: 'img/t-ayak.jpg' },
  { id: 'bel', name: 'Bel', img: 'img/t-bel.jpg' }
];

/* Yılbaşı kar efekti (gz-snow.js, Gemlikzade motoru). Kapatmak için enabled:false; "end" gününün sonunda kendiliğinden durur.
   z: menü/sepet çekmecesi ve açılır pencerenin altında kalır. */
window.GZ_SNOW = { enabled: true, density: 166, speed: 168, mobile: true, end: '2027-01-07', z: 35 };

/* Markanın gerçek videoları. Ürünü olmayan video ürün sayfasında gösterilmez. */
const VIDEOS = [
  { n: 2, product: 'patella', label: 'Ayarlanabilir dizlik', dur: '0:24', alt: 'Ayarlanabilir dizliğin takılışını gösteren kısa video' },
  { n: 1, product: 'bambu-dizlik', label: 'Bambu dizlik', dur: '0:24', sound: true, alt: 'Bambu dizliğin giyilişini gösteren kısa video' },
  { n: 3, product: null, label: 'Günlük kullanım', dur: '0:35', alt: 'Günlük kullanımda ayak desteğini gösteren kısa video' }
];

/* Instagram @rasafine gönderileri (16.12.2026). product: ilgili ürün. */
const IG = [
  { img: 'img/ig-1.jpg', url: 'https://www.instagram.com/rasafine/reel/Dg-rajENIlk/', t: 'Patella dizlik', reel: true, product: 'patella' },
  { img: 'img/ig-2.jpg', url: 'https://www.instagram.com/rasafine/p/Dg-WgzBoJOX/', t: 'Patella dizlik, siyah', product: 'patella' },
  { img: 'img/ig-3.jpg', url: 'https://www.instagram.com/rasafine/reel/Dg0ed_iTeIR/', t: 'Bambu dirseklik antrenmanda', reel: true, product: 'dirseklik' },
  { img: 'img/ig-4.jpg', url: 'https://www.instagram.com/rasafine/p/Dgz6IrMoSoM/', t: 'Bambu dirseklik', product: 'dirseklik' },
  { img: 'img/ig-5.jpg', url: 'https://www.instagram.com/rasafine/reel/Dguu2ztua3-/', t: 'Rasafine dizlik', reel: true, product: 'patella' },
  { img: 'img/ig-6.jpg', url: 'https://www.instagram.com/rasafine/p/DgsNVagu6xm/', t: 'Beyaz patella dizlik', product: 'patella' }
];
