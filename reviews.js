/* Trendyol'daki Rasafine ürün sayfalarından, 16.12.2026. Metinler değiştirilmedi; adlar Trendyol'un gösterdiği gibi.
   Seçilmiş yorumlardır. */
const TY = 'https://www.trendyol.com/rasafine/';
const RATINGS = {
  patella: { score: 4.1, total: 182, comments: 88, photos: 30, dist: [13, 3, 5, 4, 63], url: TY + 'patella-aciklikli-sporcu-dizlik-ayarlanabilir-cirt-bantli-yan-yayli-diz-bandi-p-1180811885/yorumlar' },
  'bambu-dizlik': { score: 4.1, total: 161, comments: 64, photos: 17, dist: [11, 2, 5, 9, 37], url: TY + 'bambu-sporcu-dizligi-sag-sol-2-li-paket-nefes-alabilen-esnek-p-1180091495/yorumlar' },
  bileklik: { score: 4.2, total: 14, comments: 8, photos: 4, dist: [1, 1, 0, 0, 6], url: TY + 'bambu-ayak-bilekligi-bandaji-ayarlanabilir-cirt-bantli-capraz-destekli-nefes-alabilen-spor-ayak-bilegi-destegi-unisex-gri-p-1221503114/yorumlar' },
  dirseklik: { score: 4.8, total: 6, comments: 3, photos: 2, dist: [0, 0, 0, 0, 3], url: TY + 'bambu-dirseklik-2-li-paket-unisex-kadin-erkek-spor-dirsek-destegi-p-1221487382/yorumlar' },
  korse: { score: 3.8, total: 6, comments: 5, photos: 1, dist: [0, 0, 1, 1, 2], url: TY + 'termal-bel-korsesi-agrafli-terletici-sikilastirici-bel-toparlayici-balenli-fitness-korsesi-p-1187883671/yorumlar' }
};
const rv = (p, r, date, name, text, size, ph) => ({ p, r, date, name, text, size, ph });
const REVIEWS = [
  rv('patella', 5, '11.11.2026', 'g** a**', 's bedenini almıştım dar geldiginicin iade edip m aldım kısa zamanda elime ulaştı kumaş yapısı gayet güzel beğendim dizi güzel kavriyor', 'M', 2),
  rv('patella', 5, '01.12.2026', 'Fatma Y.', 'Eşime aldım çok memnun kaldı.Kullanımı çok rahat kumaşı da rahatsız etmiyor.Yanında gönderdiğiniz hediye için de teşekkürler.', 'M', 2),
  rv('patella', 5, '10.11.2026', 's** C**', 'tereddüt ederek almıştım güzel ürün bence 1 beden küçük alınabilir zamanla esniyo çünkü', 'L'),
  rv('patella', 5, '12.11.2026', 'Yasemin E.', 'ürün çok iyi geldi ama küçük almama rağmen biraz bol geldi sadece', 'S'),
  rv('patella', 5, '26.08.2026', 'F** A**', 'Ürün görseldeki gibi geldi, kullanımı rahat ve kolay. hediye olarak gönderilen küçük jel içinde teşekkürler.', 'M'),
  rv('patella', 5, '13.09.2026', '**** ****', 'Ürünün kalitesi çok güzel, bacağı çok güzel kavrıyor ve yürürken cırtlarda açılma yapmıyor kesinlikle tavsiye ederim', 'L', 2),
  rv('bambu-dizlik', 5, '13.10.2026', 'Binnaz T.', 'ürün gayet kaliteli ve güzel alacak kişilere tavsiye ederim.Kucuk hediyeniz içinde teşekkürler 🙏', '', 2),
  rv('bambu-dizlik', 5, '30.09.2026', 'K** C** Ü**', 'Kumaşı yumuşacık günlük kullanımda rahatsız etmedi memnun kaldım', '', 1),
  rv('bambu-dizlik', 5, '12.11.2026', 'G** C**', 'Ürünü annem için almıştım çok memnun kaldı , 2. Kez teyzem için sipariş etmiştim, hediye de göndermişler çok teşekkür ederim.', '', 2),
  rv('bambu-dizlik', 5, '01.10.2026', '**** ****', 'çok güzel sarıyo kaymıyo rahat hareket alın tavsıyeederim'),
  rv('bileklik', 5, '27.10.2026', 'Eda D.', 'Ürün gayet güzel ve kullanışlı, ayağımı güzel sarıyor ve rahatsız etmiyor. Kalitesi de oldukça iyi, beklentimi karşıladı. Tavsiye ederim.', '', 1),
  rv('bileklik', 5, '27.10.2026', 'k** c**', 'Hızlı ve özenli kargo. Kalitesi mükemmel. Teşekkür ederiz.'),
  rv('dirseklik', 5, '27.10.2026', 'İ** Y**', 'Antremanda kullanmak için aldım kumaşı çok güzel eklemimi kavrıyor kullanışlı tavsiye ederim', '', 1),
  rv('dirseklik', 5, '30.10.2026', 'H** E**', 'Sporda kullanmak için aldım ben memnunum', '', 1),
  rv('korse', 3, '25.11.2026', 'm** a**', 'kalıbı çok çok büyük 80 kiloyum s.m beden aldın büyük geldi', 'S/M'),
  rv('korse', 4, '21.11.2026', '**** ****', 'S-m beden almıştım ama arkasında m beden gösteriyor bu sebeple 1 puan kırdım. Alışma döneminde aşırı sıkmasını istemediğimden bununla devam etmeye karar verdim', 'S/M'),
  rv('korse', 5, '27.10.2026', 'M** T**', 'Kızım için aldım kullanımı kolay', 'S/M')
];
