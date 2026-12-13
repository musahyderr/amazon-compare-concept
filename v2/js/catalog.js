// v2 catalog: laptops from v1 + a variant, a tablet, two fridges, flags and reviews.
// All sample data for the concept prototype.
(function (root) {
  const isNode = typeof module !== 'undefined';
  const D = isNode ? require('../../js/data.js') : root.DATA;
  const { CPUS, GPUS, LAPTOPS } = D;

  CPUS['d7050'] = { name: 'MediaTek Dimensity 7050', year: 2023, cores: 8, score: 30 };
  GPUS['g68'] = { name: 'Mali-G68 (built-in)', score: 10, dedicated: false };

  // Second version of an existing laptop (for the "same laptop, two versions" case).
  const slim3 = LAPTOPS.find((l) => l.id === 'len-slim3');
  if (!LAPTOPS.find((l) => l.id === 'len-slim3-8')) {
    LAPTOPS.push({
      ...slim3, id: 'len-slim3-8', model: 'IdeaPad Slim 3 (8 GB)', price: 37990, mrp: 62990, rating: 4.0, reviews: 410, bought: '500+',
      ramGB: 8, title: 'Lenovo IdeaPad Slim 3 AMD Ryzen 5 7520U 15.6 inch(39.6cm) FHD Thin & Light Laptop (8GB LPDDR5/512GB SSD/Windows 11 Home/Office 2024/Arctic Grey/1.6Kg)',
      topics: { ...slim3.topics, performance: 61 }, pros: ['Good battery life', 'Light and slim'], cons: ['8 GB fills up quickly', 'RAM cannot be upgraded'],
    });
  }

  const FLAGS = {
    'hp-15': { returnsHigh: true },
    'hp-victus': { sponsored: true },
    'len-slim3': { prevPrice: 44190 },
  };
  const FAMILY = { 'len-slim3': 'len-slim3', 'len-slim3-8': 'len-slim3' };

  const laptops = LAPTOPS.map((l) => ({ ...l, category: 'laptop', family: FAMILY[l.id] || l.id, warrantyYrs: l.warrantyYrs, returnDays: 10, ...FLAGS[l.id] }));

  const tablet = {
    id: 'len-tabp12', category: 'tablet', family: 'len-tabp12', brand: 'Lenovo', model: 'Tab P12', color: '#7b8794',
    title: 'Lenovo Tab P12 with Pen | 12.7 Inch 3K Display | 8 GB RAM, 128 GB ROM | MediaTek Dimensity 7050 | WiFi | Android 13 | Storm Grey, 615g',
    price: 26999, mrp: 39999, rating: 4.2, reviews: 1430, bought: '1K+',
    cpu: 'd7050', gpu: 'g68', ramGB: 8, ramType: 'LPDDR4X', storageGB: 128,
    screen: 12.7, res: '3K', panel: 'IPS', hz: 60, weightKg: 0.615, batteryWh: 39,
    os: 'Android 13', office: null, fingerprint: true, backlit: null, warrantyYrs: 1, returnDays: 7,
    pros: ['Huge sharp screen for notes and movies', 'Pen included'], cons: ['Keyboard sold separately', 'Not for heavy multitasking'],
    topics: { performance: 62, battery: 84, display: 92, build: 80, heat: 90 },
  };

  const fridges = [
    {
      id: 'sam-236', category: 'fridge', family: 'sam-236', brand: 'Samsung', model: '236 L Double Door', color: '#9aa3ad',
      title: 'Samsung 236 L, 3 Star, Digital Inverter, Frost Free Double Door Refrigerator (RT28C3053S8/HL, Silver, Convertible)',
      price: 25490, mrp: 33990, rating: 4.3, reviews: 18200, bought: '5K+',
      capacityL: 236, doors: 'Double door', frostFree: true, energyStars: 3, inverter: true, annualKWh: 230, compressorWarrantyYrs: 20, warrantyYrs: 1, returnDays: 10,
      pros: ['Cools quickly', 'Quiet inverter compressor'], cons: ['Freezer is small'], topics: { cooling: 88, noise: 86, space: 70, power: 80 },
    },
    {
      id: 'wp-184', category: 'fridge', family: 'wp-184', brand: 'Whirlpool', model: '184 L Single Door', color: '#b8c4d6',
      title: 'Whirlpool 184 L 2 Star Direct-Cool Single Door Refrigerator (205 WDE CLS 2S, Sapphire Blue)',
      price: 13990, mrp: 17700, rating: 4.2, reviews: 52100, bought: '10K+',
      capacityL: 184, doors: 'Single door', frostFree: false, energyStars: 2, inverter: false, annualKWh: 210, compressorWarrantyYrs: 10, warrantyYrs: 1, returnDays: 10,
      pros: ['Great value', 'Works well with voltage swings'], cons: ['Needs manual defrosting'], topics: { cooling: 84, noise: 72, space: 58, power: 66 },
    },
  ];

  // Gaming: consoles (devices) and controllers (accessories that work WITH a console).
  const gaming = [
    {
      id: 'ps5-disc', category: 'console', family: 'ps5', brand: 'Sony', model: 'PlayStation 5 Slim (Disc)', color: '#e9ecf1',
      title: 'Sony PlayStation 5 Console (Slim) - Disc Edition, 1 TB SSD, Ultra HD Blu-ray, 4K 120Hz, DualSense Wireless Controller included',
      price: 54990, mrp: 54990, rating: 4.6, reviews: 5200, bought: '1K+',
      storageGB: 1024, disc: true, res: '4K', fps: 120, controllersIncluded: 1, weightKg: 3.2, warrantyYrs: 1, returnDays: 10,
      pros: ['Fast loading, quiet in use', 'Controller feels great'], cons: ['Games are expensive', 'Storage fills up fast'],
      topics: { performance: 92, noise: 84, heat: 86, build: 88 },
    },
    {
      id: 'ps5-digital', category: 'console', family: 'ps5', brand: 'Sony', model: 'PlayStation 5 Slim (Digital)', color: '#f3f4f7',
      title: 'Sony PlayStation 5 Console (Slim) - Digital Edition, 1 TB SSD, 4K 120Hz, no disc drive, DualSense Wireless Controller included',
      price: 44990, mrp: 44990, rating: 4.5, reviews: 2100, bought: '500+',
      storageGB: 1024, disc: false, res: '4K', fps: 120, controllersIncluded: 1, weightKg: 2.6, warrantyYrs: 1, returnDays: 10,
      pros: ['Cheaper than the disc version', 'Same performance'], cons: ['Cannot play game discs', 'Digital games cost more'],
      topics: { performance: 92, noise: 82, heat: 84, build: 86 },
    },
    {
      id: 'xbox-x', category: 'console', family: 'xbox-x', brand: 'Microsoft', model: 'Xbox Series X', color: '#1f2a1f',
      title: 'Xbox Series X Console, 1 TB SSD, 4K 120 FPS, Disc Drive, Xbox Wireless Controller included',
      price: 52990, mrp: 55990, rating: 4.5, reviews: 1400, bought: '200+',
      storageGB: 1024, disc: true, res: '4K', fps: 120, controllersIncluded: 1, weightKg: 4.45, warrantyYrs: 1, returnDays: 10,
      pros: ['Game Pass is great value', 'Very quiet'], cons: ['Bulky box shape', 'Fewer exclusives in India'],
      topics: { performance: 90, noise: 90, heat: 88, build: 84 },
    },
    {
      id: 'dualsense', category: 'controller', family: 'dualsense', brand: 'Sony', model: 'DualSense Controller', color: '#f5f6f8',
      title: 'Sony DualSense Wireless Controller for PlayStation 5 (White) - Haptic Feedback, Adaptive Triggers',
      price: 5490, mrp: 6390, rating: 4.6, reviews: 14800, bought: '5K+',
      worksWith: ['ps5-disc', 'ps5-digital'], batteryHrs: 8, connection: 'Bluetooth, USB-C', haptics: true, weightKg: 0.28, warrantyYrs: 1, returnDays: 10,
      pros: ['Haptics feel amazing', 'Comfortable grip'], cons: ['Battery lasts about 8 hours', 'Stick drift reports'],
      topics: { battery: 48, build: 80, comfort: 92 },
    },
    {
      id: 'dualsense-edge', category: 'controller', family: 'dualsense-edge', brand: 'Sony', model: 'DualSense Edge Controller', color: '#e4e6ea',
      title: 'Sony DualSense Edge Wireless Controller for PS5 - Swappable Stick Modules, Back Buttons, Carrying Case',
      price: 18990, mrp: 18990, rating: 4.4, reviews: 1200, bought: '100+',
      worksWith: ['ps5-disc', 'ps5-digital'], batteryHrs: 6, connection: 'Bluetooth, USB-C', haptics: true, weightKg: 0.33, warrantyYrs: 1, returnDays: 10,
      pros: ['Back buttons help in shooters', 'Replaceable sticks'], cons: ['Very expensive', 'Even shorter battery'],
      topics: { battery: 36, build: 90, comfort: 90 },
    },
    {
      id: 'xbox-ctrl', category: 'controller', family: 'xbox-ctrl', brand: 'Microsoft', model: 'Xbox Wireless Controller', color: '#2c3a2c',
      title: 'Xbox Wireless Controller - Carbon Black, for Xbox Series X|S, Xbox One, Windows PC, Android',
      price: 5090, mrp: 5990, rating: 4.5, reviews: 9300, bought: '2K+',
      worksWith: ['xbox-x'], batteryHrs: 40, connection: 'Xbox Wireless, Bluetooth', haptics: false, weightKg: 0.29, warrantyYrs: 1, returnDays: 10,
      pros: ['Battery lasts weeks (AA)', 'Works with PC too'], cons: ['Needs AA batteries', 'No adaptive triggers'],
      topics: { battery: 86, build: 84, comfort: 86 },
    },
  ];

  // Delivery and stock (sample): days from Tue 15 Dec 2026.
  const DELIVERY = { 'mba-m2': 1, 'dell-3530': 3, 'hp-victus': 4, 'asus-tuf': 6, 'len-tabp12': 3, 'wp-184': 4, 'xbox-x': 3, 'dualsense-edge': 3 };
  const STOCK = { 'len-slim5': 'Only 2 left', 'asus-tuf': 'Only 3 left', 'ps5-disc': 'Only 4 left' };
  // Seller, warranty and returns (SAMPLE; seller names are made up). auth = the brand lists this seller as authorised.
  // Unauthorised sellers are the top warranty complaint on Indian forums: the brand may refuse service.
  const SELLERS = {
    official: (p) => ({ name: `${p.brand} Official Store`, rating: 4.7, auth: true }),
    northgate: { name: 'Northgate Retail', rating: 4.6, auth: true },
    quickbyte: { name: 'QuickByte Store', rating: 4.4, auth: true },
    technova: { name: 'TechNova Traders', rating: 4.1, auth: false },
    brightcart: { name: 'BrightCart Retail', rating: 3.8, auth: false },
  };
  const SALE = {
    'acer-a3': { seller: 'brightcart', warrantyBy: 'seller', offers: { banks: ['icici'], exchangeMax: 0, noCostEmi: false } },
    'hp-15': { seller: 'official', offers: { coupon: 1000, banks: ['hdfc', 'sbi', 'icici'], exchangeMax: 4000, noCostEmi: true } },
    'len-slim3': { seller: 'northgate', offers: { coupon: 1500, banks: ['hdfc', 'sbi', 'icici'], exchangeMax: 4500, noCostEmi: true } },
    'len-slim3-8': { seller: 'northgate', offers: { banks: ['hdfc', 'icici'], exchangeMax: 4000, noCostEmi: true } },
    'asus-vb15': { seller: 'quickbyte', offers: { banks: ['hdfc', 'icici'], exchangeMax: 3500, noCostEmi: true } },
    'dell-3530': { seller: 'technova', offers: { coupon: 2000, banks: ['hdfc', 'sbi', 'icici'], exchangeMax: 5000, noCostEmi: true } },
    'acer-lite': { seller: 'quickbyte', offers: { banks: ['sbi', 'icici'], exchangeMax: 3500, noCostEmi: true } },
    'len-slim5': { seller: 'official', returns: 'refund', offers: { banks: ['hdfc', 'sbi', 'icici'], exchangeMax: 6000, noCostEmi: true } },
    'hp-victus': { seller: 'technova', offers: { banks: ['icici'], exchangeMax: 5000, noCostEmi: false } },
    'len-loq': { seller: 'northgate', offers: { coupon: 3000, banks: ['hdfc', 'sbi', 'icici'], exchangeMax: 7000, noCostEmi: true } },
    'asus-tuf': { seller: 'quickbyte', condition: 'Renewed', warrantyBy: 'seller', warrantyYrs: 0.5, offers: { banks: ['hdfc', 'icici'], exchangeMax: 7000, noCostEmi: true } },
    'mba-m2': { seller: 'northgate', returns: 'refund', offers: { banks: ['hdfc', 'sbi', 'icici'], exchangeMax: 8000, noCostEmi: true } },
    'asus-go14': { seller: 'brightcart', offers: { banks: ['icici'], exchangeMax: 0, noCostEmi: false } },
    'len-tabp12': { seller: 'official', offers: { banks: ['hdfc', 'icici'], exchangeMax: 0, noCostEmi: true } },
    'ps5-disc': { seller: 'northgate', returns: 'refund', offers: { banks: ['hdfc', 'sbi', 'icici'], noCostEmi: true } },
    'ps5-digital': { seller: 'northgate', returns: 'refund', offers: { banks: ['hdfc', 'sbi', 'icici'], noCostEmi: true } },
    'xbox-x': { seller: 'technova', offers: { banks: ['hdfc', 'icici'], noCostEmi: true } },
    'dualsense-edge': { seller: 'quickbyte', returns: 'none', offers: { banks: ['icici'] } },
  };
  const withSale = (p) => {
    const s = SALE[p.id] || { seller: 'official', offers: { banks: ['hdfc', 'icici'], noCostEmi: p.price >= 15000 } };
    const sel = typeof SELLERS[s.seller] === 'function' ? SELLERS[s.seller](p) : SELLERS[s.seller];
    return { ...p, seller: sel, warrantyBy: s.warrantyBy || 'brand', warrantyYrs: s.warrantyYrs || p.warrantyYrs, condition: s.condition || 'New', returns: s.returns || 'replacement', offers: s.offers };
  };

  const PRODUCTS = [...laptops, tablet, ...fridges, ...gaming].map((p) => withSale({ ...p, deliveryDays: DELIVERY[p.id] || 2, stock: STOCK[p.id] || 'In stock' }));
  const GROUP = { laptop: 'computing', tablet: 'computing', fridge: 'fridge', console: 'gaming', controller: 'gaming' };
  const CAT_LABEL = { laptop: 'Laptops', tablet: 'Tablets', fridge: 'Refrigerators', console: 'Consoles', controller: 'Controllers' };
  const GROUP_LABEL = { computing: 'laptops & tablets', fridge: 'refrigerators', gaming: 'gaming products' };
  const isAccessory = (p) => Array.isArray(p.worksWith);
  // Real Amazon.in search for this model. A search, not a listing link, so it stays valid as listings change.
  const amazonQuery = (p) => {
    const model = p.model.replace(/\s*\((20\d\d|\d+ GB)\)/, '');
    const cpu = p.cpu && CPUS[p.cpu] ? ' ' + CPUS[p.cpu].name.replace(/^(AMD|Intel|Apple) /, '') : '';
    return `${p.brand} ${model}${p.category === 'laptop' && p.brand !== 'Apple' ? cpu : ''}`.replace(/[()]/g, '');
  };
  const amazonUrl = (p) => 'https://www.amazon.in/s?k=' + encodeURIComponent(amazonQuery(p)).replace(/%20/g, '+');
  // 'bundle' when an accessory sits next to a device: they go together, they are not alternatives.
  const relation = (items) => (items.some(isAccessory) && items.some((p) => !isAccessory(p)) ? 'bundle' : 'compare');
  const deliveryDate = (p) => new Date(Date.UTC(2026, 11, 15 + p.deliveryDays)).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });

  // ---------- reviews ----------
  const BANK = {
    performance: { pos: ['Handles multitasking smoothly.', 'Boots fast and apps open quickly.', 'No lag even with many tabs open.', 'Fast enough for my coding projects.'],
                   neg: ['Gets slow with more than a few tabs.', 'Lags when running heavier apps.', 'Hangs during Windows updates.', 'Struggles with video calls plus browser.'] },
    battery:     { pos: ['Battery easily lasts a full college day.', 'Got around 7 hours on one charge.', 'Battery backup is better than expected.'],
                   neg: ['Battery barely lasts 3-4 hours.', 'Need to carry the charger everywhere.', 'Battery drains fast on video calls.'] },
    display:     { pos: ['Screen is bright and sharp.', 'Colours look great for movies.', 'Display is crisp for reading.'],
                   neg: ['Screen is dim even at full brightness.', 'Viewing angles are poor.', 'Hard to use the screen near a window.'] },
    build:       { pos: ['Feels solid and premium.', 'Keyboard is comfortable to type on.', 'Light enough to carry daily.'],
                   neg: ['Body flexes a little.', 'Plastic feels cheap.', 'Hinge feels loose after a month.'] },
    heat:        { pos: ['Stays cool and quiet.', 'Fan is barely audible.', 'Never gets uncomfortably warm.'],
                   neg: ['Gets hot under load.', 'Fan noise is loud during calls.', 'Palm rest gets warm.'] },
    cooling:     { pos: ['Cools very fast.', 'Vegetables stay fresh for days.'], neg: ['Cooling is uneven at the bottom.'] },
    noise:       { pos: ['Very quiet at night.'], neg: ['Compressor noise is noticeable.'] },
    space:       { pos: ['Plenty of space for a family.'], neg: ['Freezer space is small.'] },
    power:       { pos: ['Electricity bill barely changed.'], neg: ['Uses more power than expected.'] },
    comfort:     { pos: ['Fits my hands perfectly.', 'Comfortable for long sessions.'], neg: ['Hands cramp after an hour.'] },
  };
  // Category-specific phrases where the laptop wording would be wrong.
  const BANK_CAT = {
    console: {
      performance: { pos: ['Games load in seconds.', 'Runs everything smoothly at 4K.'], neg: ['Some games drop frames.'] },
      build: { pos: ['Looks great under the TV.', 'Feels well made.'], neg: ['Bigger than expected.'] },
    },
    controller: {
      build: { pos: ['Buttons feel solid.', 'Well built.'], neg: ['Stick drift after a few months.'] },
      battery: { pos: ['Battery lasts for days.'], neg: ['Needs charging every evening.', 'Battery dies mid-session.'] },
    },
  };

  const HAND = {
    'acer-a3': [
      { stars: 5, date: '2026-12-02', verified: false, text: 'Very good laptop, nice design and light weight. Best in this price.', topics: { build: 1 } },
      { stars: 5, date: '2026-12-02', verified: false, text: 'Good product, fast delivery. Screen is bright.', topics: { display: 1 } },
      { stars: 3, date: '2026-12-02', verified: true, text: 'Okay for basic use but slow when I open many Chrome tabs.', topics: { performance: -1 } },
    ],
    'hp-15': [
      ['2026-09-14', 2, 'Screen is dim even at full brightness. Hard to use near a window.', { display: -1 }],
      ['2026-09-20', 4, 'Snappy for office work and Office 2024 is a bonus.', { performance: 1 }],
      ['2026-09-29', 1, 'Display is very dull, returned it.', { display: -1 }],
      ['2026-10-03', 3, 'Performance is fine, but screen brightness is low.', { performance: 1, display: -1 }],
      ['2026-10-09', 2, 'Box arrived damaged, laptop works though.', {}],
      ['2026-10-15', 4, 'Fingerprint unlock is quick, light to carry.', { build: 1 }],
      ['2026-10-21', 1, 'Dim screen, strains my eyes after an hour.', { display: -1 }],
      ['2026-10-30', 3, 'Battery about 5 hours. Average.', { battery: -1 }],
      ['2026-11-04', 4, 'Good for college, apps open quickly.', { performance: 1 }],
      ['2026-11-11', 2, 'Screen is the weak point, colours look washed out.', { display: -1 }],
      ['2026-11-17', 3, 'Stays cool, but the speakers are weak.', { heat: 1 }],
      ['2026-11-22', 2, 'Delivery was late and packaging poor.', {}],
      ['2026-11-28', 4, 'DDR5 and 512 GB SSD make it feel fast.', { performance: 1 }],
      ['2026-12-03', 1, 'Viewing angles and brightness are bad.', { display: -1 }],
      ['2026-12-08', 4, 'Keyboard is comfortable, decent build.', { build: 1 }],
    ].map(([date, stars, text, topics], i) => ({ date, stars, text, topics, verified: i !== 4 })),
  };

  function rng(seed) {
    let h = 2166136261;
    for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  }

  function reviewsFor(p) {
    if (HAND[p.id]) return HAND[p.id];
    const r = rng(p.id), topics = Object.keys(p.topics), n = Math.min(p.reviews, 24), out = [];
    for (let i = 0; i < n; i++) {
      const picks = [topics[Math.floor(r() * topics.length)]];
      if (r() < 0.45) { const t = topics[Math.floor(r() * topics.length)]; if (!picks.includes(t)) picks.push(t); }
      const tp = {}; let pos = 0;
      const text = picks.map((t) => { const good = r() * 100 < p.topics[t]; tp[t] = good ? 1 : -1; pos += good ? 1 : 0; const b = ((BANK_CAT[p.category] || {})[t] || BANK[t])[good ? 'pos' : 'neg']; return b[Math.floor(r() * b.length)]; }).join(' ');
      const ratio = pos / picks.length;
      const stars = ratio === 1 ? (r() < 0.6 ? 5 : 4) : ratio === 0 ? (r() < 0.5 ? 1 : 2) : 3;
      const d = new Date(Date.UTC(2026, 11, 10) - Math.floor(r() * 300) * 86400000).toISOString().slice(0, 10);
      out.push({ stars, date: d, verified: r() < 0.9, text, topics: tp });
    }
    return out.sort((a, b) => b.date.localeCompare(a.date));
  }

  const byId = (id) => PRODUCTS.find((p) => p.id === id);
  const labelFor = (items) => { const c = new Set(items.map((p) => p.category)); return c.size === 1 ? CAT_LABEL[[...c][0]].toLowerCase() : GROUP_LABEL[GROUP[items[0].category]]; };
  const groupOf = (p) => GROUP[p.category];

  const api = { PRODUCTS, CPUS, GPUS, GROUP, CAT_LABEL, GROUP_LABEL, byId, groupOf, reviewsFor, labelFor, isAccessory, relation, deliveryDate, amazonQuery, amazonUrl };
  if (isNode) module.exports = api; else root.CATALOG = api;
})(this);
