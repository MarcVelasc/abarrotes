/* Datos de ejemplo de la tienda. Los códigos empiezan con 200 (rango de uso interno):
   así nunca chocan con el código real de un producto que escanee el cliente. */
(function () {
  'use strict';
  const CATS = ['Abarrotes', 'Bebidas', 'Licores', 'Lácteos', 'Dulces', 'Limpieza'];

  // [nombre, categoría, precio, costo, stock, mínimo, dibujo, color]
  const LISTA = [
    ['Arroz 1 kg', 0, 10, 8, 42, 10, 'bolsa', '#e9b44c'],
    ['Azúcar 1 kg', 0, 9, 7.2, 30, 10, 'bolsa', '#5aa9e6'],
    ['Aceite 900 ml', 0, 19, 15.5, 14, 6, 'botella', '#f2b705'],
    ['Fideo 400 g', 0, 7, 5.3, 36, 10, 'bolsa', '#e4572e'],
    ['Harina 1 kg', 0, 8, 6.2, 6, 8, 'bolsa', '#b08968'],
    ['Huevo', 0, 1.3, 1, 90, 30, 'huevo', '#e8b48a'],
    ['Pan de batalla', 0, 0.6, 0.42, 120, 40, 'pan', '#d08c4a'],
    ['Atún en lata', 0, 13, 10, 18, 6, 'tarro', '#3a7ca5'],
    ['Gaseosa cola 2 L', 1, 16, 12.5, 24, 8, 'botella', '#6b2d1a'],
    ['Agua 2 L', 1, 7, 5, 18, 6, 'botella', '#56b6e9'],
    ['Jugo en caja 1 L', 1, 12, 9, 5, 6, 'carton', '#f28c28'],
    ['Cerveza lata 350 ml', 2, 10, 7.5, 48, 12, 'lata', '#d9a514'],
    ['Vino tinto 750 ml', 2, 45, 33, 11, 4, 'vino', '#7b1e3a'],
    ['Singani 750 ml', 2, 58, 45, 7, 3, 'vino', '#8fb8a8'],
    ['Leche 1 L', 3, 8, 6.4, 20, 8, 'carton', '#4a90d9'],
    ['Yogur 1 L', 3, 15, 11.5, 9, 4, 'botella', '#e87aa4'],
    ['Queso criollo', 3, 22, 17, 6, 3, 'queso', '#f4c542'],
    ['Galletas surtidas', 4, 3, 2.1, 40, 12, 'paquete', '#d1495b'],
    ['Papas fritas', 4, 5, 3.5, 22, 8, 'paquete', '#f2a900'],
    ['Chocolate en barra', 4, 6, 4.2, 26, 10, 'paquete', '#6f4030'],
    ['Chicle', 4, 0.5, 0.3, 0, 20, 'dulce', '#2fa6a0'],
    ['Detergente 1 kg', 5, 20, 15, 11, 4, 'bolsa', '#2f6fd0'],
    ['Jabón de lavar', 5, 5, 3.6, 25, 8, 'jabon', '#6fb98f'],
    ['Papel higiénico x4', 5, 12, 9, 16, 6, 'papel', '#9db4c0'],
  ];
  // Fotos libres de Wikimedia Commons, en el mismo orden que LISTA. Recortadas a cuadrado.
  const FOTOS = 'arroz azucar aceite fideo harina huevo pan atun gaseosa agua jugo cerveza vino singani leche yogur queso galletas papas chocolate chicle detergente jabon papel'.split(' ').map((k) => 'fotos/' + k + '.jpg');
  const CREDITOS = [
    [ "Arroz", "Seb35", "CC BY-SA 3.0", "https://commons.wikimedia.org/wiki/File:Thai_jasmine_rice_uncooked_periodic.jpg" ],
    [ "Azúcar", "Douglas P Perkins", "CC BY 3.0", "https://commons.wikimedia.org/wiki/File:Bowl_of_white_sugar_without_background.jpg" ],
    [ "Aceite", "Exgsp Gmbh LLC", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Bottle_1_liter_Sunflower_refined_oil.jpg" ],
    [ "Fideo", "David Adam Kess", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:(Pasta)_by_David_Adam_Kess_(pic.2).jpg" ],
    [ "Harina", "Veganbaking.net from USA", "CC BY-SA 2.0", "https://commons.wikimedia.org/wiki/File:All-Purpose_Flour_(4107895947).jpg" ],
    [ "Huevo", "Leo219", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:A_brown_chicken_egg_on_white_background.png" ],
    [ "Pan", "FranHogan", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Fresh_made_bread_09.jpg" ],
    [ "Atún", "Pavel Ševela", "CC BY-SA 3.0", "https://commons.wikimedia.org/wiki/File:Tuna_can.jpg" ],
    [ "Gaseosa", "Ralf Roletschek", "Public domain", "https://commons.wikimedia.org/wiki/File:15-09-26-RalfR-WLC-0098_-_Coca-Cola_glass_bottle_(Germany).jpg" ],
    [ "Agua", "OlHoward", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Botella_de_Agua_font_vella.png" ],
    [ "Jugo", "USDA, editada por Arad", "Public domain", "https://commons.wikimedia.org/wiki/File:Orange_juice_1_edit1.jpg" ],
    [ "Cerveza", "Fmvh", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Bavaria_pilsener_beer_can.jpg" ],
    [ "Vino", "Pava", "CC BY-SA 3.0 it", "https://commons.wikimedia.org/wiki/File:%22_15_-_ITALY_-_Red_wine_bottle_Refosco_DOC.jpg" ],
    [ "Singani", "DGFritz", "CC BY-SA 3.0", "https://commons.wikimedia.org/wiki/File:Singani_samples.png" ],
    [ "Leche", "Olgatladi2020", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:A_carton_of_mik_and_cup_on_a_table_at_home.jpg" ],
    [ "Yogur", "Macic7", "CC BY-SA 3.0", "https://commons.wikimedia.org/wiki/File:Dukat_jogurt.jpg" ],
    [ "Queso", "Geoff", "CC BY-SA 3.0", "https://commons.wikimedia.org/wiki/File:Queso_fresco.JPG" ],
    [ "Galletas", "Pudding4brains", "Public domain", "https://commons.wikimedia.org/wiki/File:Koekjestrommel_open.jpg" ],
    [ "Papas fritas", "Evan-Amos", "Public domain", "https://commons.wikimedia.org/wiki/File:Potato-Chips.jpg" ],
    [ "Chocolate", "Ubcule", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Milka_Alpine_Milk_Chocolate_bar_100g.jpg" ],
    [ "Chicle", "Martial BACQUET", "CC BY-SA 3.0", "https://commons.wikimedia.org/wiki/File:Bubble_gum_at_the_Haribo_factory.jpg" ],
    [ "Detergente", "Alf van Beem", "CC0", "https://commons.wikimedia.org/wiki/File:FEWA_washing_powder_pic2.JPG" ],
    [ "Jabón", "DimiTalen", "CC0", "https://commons.wikimedia.org/wiki/File:Marseille_soap_bars_(lemon_verbena_and_lavender).jpg" ],
    [ "Papel higiénico", "Brandon Blinkenberg", "CC BY 2.5", "https://commons.wikimedia.org/wiki/File:Toiletpapier_(Gobran111).jpg" ] ];
  const DIBUJO_CAT = { Abarrotes: 'bolsa', Bebidas: 'botella', Licores: 'vino', 'Lácteos': 'carton', Dulces: 'paquete', Limpieza: 'jabon' };

  function digito(c12) {
    let s = 0;
    for (let i = 0; i < 12; i++) s += +c12[i] * (i % 2 ? 3 : 1);
    return String((10 - (s % 10)) % 10);
  }
  const codigo = (n) => { const c = '200' + String(100000000 + n * 7919).slice(-9); return c + digito(c); };

  function productos() {
    return LISTA.map(([n, cat, precio, costo, stock, min, dib, color], i) =>
      ({ id: 'p' + (i + 1), cod: codigo(i + 1), n, cat: CATS[cat], precio, costo, stock, min, dib, color, foto: FOTOS[i] }));
  }

  function clientes() {
    const hace = (d, h) => { const x = new Date(); x.setDate(x.getDate() - d); x.setHours(h, 20, 0, 0); return x.getTime(); };
    return [
      { id: 'c1', n: 'Don Julio Mamani', cel: '', mov: [{ t: hace(6, 18), m: 54.5, d: 'Arroz, aceite y huevos' }, { t: hace(1, 12), m: 32, d: '2 Gaseosa cola 2 L' }] },
      { id: 'c2', n: 'Señora Carmen', cel: '', mov: [{ t: hace(9, 10), m: 72, d: 'Compra de la semana' }, { t: hace(3, 17), m: -30, d: 'Pagó una parte' }] },
      { id: 'c3', n: 'Profe Gabriela', cel: '', mov: [{ t: hace(8, 19), m: 125, d: 'Vino, queso y galletas' }] },
      { id: 'c4', n: 'Luis, vecino del 12', cel: '', mov: [{ t: hace(2, 8), m: 18.4, d: 'Pan, leche y huevos' }] },
    ];
  }

  function azar(a) {
    return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }

  // Ventas de hoy, repartidas entre las 7:00 y la hora actual (o las últimas horas, si es temprano).
  function ventas(prods) {
    const r = azar(20261231), ahora = new Date(), medianoche = new Date(ahora); medianoche.setHours(0, 0, 0, 0);
    const siete = medianoche.getTime() + 7 * 36e5;
    const desde = Math.max(medianoche.getTime(), Math.min(siete, ahora.getTime() - 3 * 36e5));
    const horas = Math.min((ahora - desde) / 36e5, 14), total = Math.max(6, Math.round(horas * 3.4));
    const tiempos = Array.from({ length: total }, () => desde + r() * (ahora - desde - 6e4)).sort((a, b) => a - b);
    const hay = prods.filter((p) => p.stock > 0);
    return tiempos.map((t, i) => {
      const lineas = [], k = r() < 0.4 ? 1 : r() < 0.6 ? 2 : 3;
      while (lineas.length < k) {
        const p = hay[Math.floor(r() * hay.length)];
        if (lineas.some((l) => l.id === p.id)) continue;
        lineas.push({ id: p.id, n: p.n, c: p.precio < 2 ? 2 + Math.floor(r() * 6) : p.precio > 40 ? 1 : 1 + Math.floor(r() * 2), precio: p.precio, costo: p.costo });
      }
      return { n: i + 1, t: Math.round(t), pago: r() < 0.68 ? 'efectivo' : 'qr', cli: '', quien: 'Rosa', lineas, total: Math.round(lineas.reduce((s, l) => s + l.c * l.precio, 0) * 100) / 100 };
    });
  }

  /* Dibujos de los productos: formas planas con una sombra y un brillo. */
  const S = 'fill="#1f1a17" opacity=".16"', B = 'fill="#fff" opacity=".45"', E = 'fill="#fff" opacity=".92"';
  const DIB = {
    botella: (c) => `<path d="M20 5h8v7l4 6v23a3 3 0 0 1-3 3H19a3 3 0 0 1-3-3V18l4-6z" fill="${c}"/><path d="M26 12l4 6v26h-1a3 3 0 0 0 3-3V18l-4-6z" ${S}/><path d="M16 23h16v11H16z" ${E}/><path d="M20 4h8v4h-8z" fill="#1f1a17"/>`,
    vino: (c) => `<path d="M21 4h6v12c0 2 5 3 5 8v17a3 3 0 0 1-3 3H19a3 3 0 0 1-3-3V24c0-5 5-6 5-8z" fill="${c}"/><path d="M27 16c0 2 5 3 5 8v17a3 3 0 0 1-3 3h-2z" ${S}/><path d="M16 27h16v10H16z" ${E}/><path d="M21 4h6v6h-6z" fill="#ff5a3c"/>`,
    lata: (c) => `<path d="M14 9h20v30a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4z" fill="${c}"/><path d="M28 9h6v30a4 4 0 0 1-4 4h-2z" ${S}/><path d="M16 5h16l2 5H14z" fill="#cfd3d6"/><circle cx="24" cy="26" r="7" ${E}/><path d="M17 13h2v24h-2z" ${B}/>`,
    tarro: (c) => `<path d="M9 16h30v18H9z" fill="${c}"/><ellipse cx="24" cy="34" rx="15" ry="5" fill="${c}"/><path d="M31 16h8v18c0 2-3 4-8 4.600z" ${S}/><path d="M9 21h30v8H9z" ${E}/><ellipse cx="24" cy="16" rx="15" ry="5" fill="#cfd3d6"/><ellipse cx="24" cy="16" rx="10" ry="3" fill="#aeb4b8"/>`,
    bolsa: (c) => `<path d="M12 10h24l2 31a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3z" fill="${c}"/><path d="M30 10h6l2 31a3 3 0 0 1-3 3h-6z" ${S}/><path d="M12 5h24v6H12z" fill="${c}"/><path d="M12 9h24v2H12z" ${S}/><path d="M15 20h18v13H15z" ${E}/>`,
    carton: (c) => `<path d="M13 16h22v28H13z" fill="${c}"/><path d="M13 16l5-9h12l5 9z" fill="${c}"/><path d="M28 16h7v28h-7z" ${S}/><path d="M13 16l5-9h12l5 9z" ${B}/><path d="M18 4h12v4H18z" fill="${c}"/><path d="M13 24h22v11H13z" ${E}/>`,
    paquete: (c) => `<path d="M7 13l3-2 3 2 3-2 3 2 3-2 3 2 3-2 3 2 3-2 4 2v23l-4 2-3-2-3 2-3-2-3 2-3-2-3 2-3-2-3 2-3-2z" fill="${c}"/><path d="M32 12l3-1 6 2v23l-6 2-3-1z" ${S}/><path d="M13 19h20v10H13z" ${E}/>`,
    dulce: (c) => `<path d="M4 16l10 5v7L4 33zM44 16l-10 5v7l10 5z" fill="${c}"/><rect x="12" y="15" width="24" height="19" rx="9" fill="${c}"/><path d="M27 15a9 9 0 0 1 0 19z" ${S}/><path d="M17 20h9v3h-9z" ${B}/>`,
    huevo: (c) => `<path d="M24 6c8 0 14 13 14 22a14 14 0 0 1-28 0C10 19 16 6 24 6z" fill="${c}"/><path d="M28 7c6 3 10 14 10 21a14 14 0 0 1-14 14c10-4 11-22 4-35z" ${S}/><ellipse cx="18" cy="19" rx="3" ry="6" ${B}/>`,
    pan: (c) => `<path d="M24 12c12 0 20 6 20 14 0 7-8 11-20 11S4 33 4 26c0-8 8-14 20-14z" fill="${c}"/><path d="M44 26c0 7-8 11-20 11S4 33 4 26c4 6 12 7 20 7s16-1 20-7z" ${S}/><path d="M15 17l3 9M24 15l2 10M33 17l1 9" stroke="#fff" stroke-opacity=".6" stroke-width="2.500" stroke-linecap="round"/>`,
    queso: (c) => `<path d="M5 27L34 11c6 3 9 9 9 16z" fill="${c}"/><path d="M5 27h38v11H5z" fill="${c}"/><path d="M5 27h38v11H5z" ${S}/><circle cx="16" cy="33" r="2.500" ${E}/><circle cx="31" cy="21" r="3" ${E}/><circle cx="29" cy="33" r="2" ${E}/>`,
    jabon: (c) => `<rect x="6" y="15" width="36" height="21" rx="7" fill="${c}"/><path d="M6 27h36v2a7 7 0 0 1-7 7H13a7 7 0 0 1-7-7z" ${S}/><rect x="13" y="19" width="22" height="9" rx="4.500" ${E}/>`,
    papel: (c) => `<rect x="7" y="8" width="16" height="16" rx="8" fill="${c}"/><rect x="25" y="8" width="16" height="16" rx="8" fill="${c}"/><rect x="7" y="26" width="16" height="16" rx="8" fill="${c}"/><rect x="25" y="26" width="16" height="16" rx="8" fill="${c}"/><circle cx="15" cy="16" r="3" ${E}/><circle cx="33" cy="16" r="3" ${E}/><circle cx="15" cy="34" r="3" ${E}/><circle cx="33" cy="34" r="3" ${E}/>`,
  };
  const dibujo = (p) => `<svg viewBox="0 0 48 48" aria-hidden="true">${(DIB[p.dib] || DIB.bolsa)(/^#[0-9a-f]{6}$/i.test(p.color) ? p.color : '#ff5a3c')}</svg>`;

  /* Código de barras EAN dibujado, para probar el escáner desde otra pantalla. */
  const L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
  const PAR = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];
  function barras(cod) {
    const c = cod.length === 12 ? '0' + cod : cod;
    if (!/^\d{13}$/.test(c) || digito(c) !== c[12]) return '';
    const inv = (s) => s.replace(/./g, (b) => (b === '1' ? '0' : '1'));
    let bits = '101';
    for (let i = 1; i <= 6; i++) bits += PAR[+c[0]][i - 1] === 'L' ? L[+c[i]] : inv(L[+c[i]]).split('').reverse().join('');
    bits += '01010';
    for (let i = 7; i <= 12; i++) bits += inv(L[+c[i]]);
    bits += '101';
    let x = '';
    for (let i = 0; i < bits.length; i++) if (bits[i] === '1') x += `<rect x="${i + 10}" y="4" width="1.02" height="44"/>`;
    return `<svg viewBox="0 0 115 52" class="barras" role="img" aria-label="Código de barras ${c}"><rect width="115" height="52" fill="#fff"/><g fill="#000" shape-rendering="crispEdges">${x}</g></svg>`;
  }

  window.DATOS = { CREDITOS, CATS, DIBUJO_CAT, productos, clientes, ventas, dibujo, barras };
})();
