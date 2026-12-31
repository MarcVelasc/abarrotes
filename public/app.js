/* Demo de punto de venta para tienda de abarrotes · Sistek
   Todo se guarda en este navegador (localStorage). Es una demo: los usuarios no protegen datos reales. */
(function () {
  'use strict';
  const { CATS, DIBUJO_CAT, dibujo, barras } = window.DATOS;
  const E = window.ESCANER;
  const LLAVE = 'sistek-abarrotes-1';
  const USUARIOS = {
    dueno: { clave: '1234', n: 'Rosa', rol: 'dueno', cargo: 'Dueña' },
    cajero: { clave: '1234', n: 'Wilson', rol: 'cajero', cargo: 'Cajero' },
  };
  const FONDO_CAJA = 200;

  /* ---------- utilidades ---------- */
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const r2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
  const bs = (n) => 'Bs ' + r2(n).toLocaleString('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const num = (v) => { const n = parseFloat(String(v).trim().replace(',', '.')); return Number.isFinite(n) ? n : NaN; };
  const coma = (n) => String(n).replace('.', ',');
  const suma = (a, f) => a.reduce((s, x) => s + f(x), 0);
  const hoyTxt = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  const hora = (t) => { const d = new Date(t); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  const cuando = (t) => {
    const a = new Date(t), b = new Date(); a.setHours(0, 0, 0, 0); b.setHours(0, 0, 0, 0);
    const d = Math.round((b - a) / 864e5);
    return d <= 0 ? 'Hoy, ' + hora(t) : d === 1 ? 'Ayer' : 'Hace ' + d + ' días';
  };
  const iniciales = (n) => n.split(/\s+/).filter((w) => /^\p{Lu}/u.test(w)).slice(-2).map((w) => w[0]).join('') || n[0].toUpperCase();
  const IC = {
    inicio: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
    vender: '<path d="M3 4h2.200l2.300 11h10.800l2.200-8H6.300"/><circle cx="9" cy="19.500" r="1.400"/><circle cx="17" cy="19.500" r="1.400"/>',
    productos: '<path d="M3 7.500L12 3l9 4.500v9L12 21l-9-4.500z"/><path d="M3 7.500L12 12l9-4.500M12 12v9"/>',
    fiados: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M9 9h6M9 13h4"/>',
    caja: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10.500h18M7 15h3"/>',
    escanear: '<path d="M4 8V5h3M17 5h3v3M20 16v3h-3M7 19H4v-3M8 9v6M11 9v6M13.500 9v6M16 9v6"/>',
    busca: '<circle cx="11" cy="11" r="6.500"/><path d="M20 20l-4.200-4.200"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>', mas: '<path d="M12 5v14M5 12h14"/>', menos: '<path d="M5 12h14"/>',
    efectivo: '<rect x="2.500" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.500"/><path d="M6 9.500v5M18 9.500v5"/>',
    qr: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2h-2zM18 18h2v2h-2zM14 19h1M19 14h1"/>',
    ver: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>',
    ocultar: '<path d="M4 4l16 16M9.500 6A9 9 0 0 1 12 5.500c6 0 9.500 6.500 9.500 6.500a17 17 0 0 1-3 3.700M6 8a17 17 0 0 0-3.500 4S6 18.500 12 18.500a9 9 0 0 0 3.500-.700"/>',
    ok: '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
    foto: '<path d="M4 8h3.500L9 5.500h6L16.500 8H20v11H4z"/><circle cx="12" cy="13" r="3.500"/>',
    luz: '<path d="M13 3L6 13.500h5L10 21l8-11h-5.500z"/>',
    tecla: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 10h.01M11 10h.01M15 10h.01M8 14h8"/>',
    enviar: '<path d="M4 12l16-7-6 16-3-6.500z"/>',
    marca: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 8"/>',
    salir: '<path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h9"/>',
    repetir: '<path d="M4 12a8 8 0 1 0 2.500-5.800M4 4v4h4"/>',
    bolsa: '<path d="M6 8h12l-1 12H7z"/><path d="M9 8a3 3 0 0 1 6 0"/>',
  };
  const ic = (k) => '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + IC[k] + '</svg>';
  const ESE = (c, p) => '<path d="M520 170A180 180 0 0 0 520 530Z" fill="' + c + '"/><path d="M480 470A180 180 0 0 1 480 830Z" fill="' + c + '"/><circle cx="740" cy="260" r="55" fill="' + p + '"/>';
  const SISTEK = '<svg viewBox="0 0 1000 1000" role="img" aria-label="Sistek"><rect width="1000" height="1000" fill="#ff5a3c"/>' + ESE('#fff4e8', '#1f1a17') + '</svg>';
  const SISTEK_CLARO = '<svg viewBox="0 0 1000 1000" role="img" aria-label="Sistek"><rect width="1000" height="1000" fill="#fff4e8"/>' + ESE('#ff5a3c', '#1f1a17') + '</svg>';

  /* ---------- datos guardados ---------- */
  let D;
  function nuevo() {
    const prods = window.DATOS.productos();
    return { dia: hoyTxt(), nombre: 'Abarrotes Doña Rosa', logo: '', qr: '', prods, clientes: window.DATOS.clientes(), ventas: window.DATOS.ventas(prods), pagos: [], conteo: {}, qrDecl: '', cierre: null, abre: 0, carro: [], sesion: '' };
  }
  function abrirDatos() {
    try { D = JSON.parse(localStorage.getItem(LLAVE)); } catch { D = null; }
    if (!D || !Array.isArray(D.prods) || !Array.isArray(D.ventas)) D = nuevo();
    if (D.dia !== hoyTxt()) Object.assign(D, { dia: hoyTxt(), ventas: window.DATOS.ventas(D.prods), pagos: [], conteo: {}, qrDecl: '', cierre: null, abre: 0, carro: [] });
    D.carro = D.carro.filter((c) => prod(c.id));
    window.DATOS.productos().forEach((n) => { const p = prod(n.id); if (p && p.n === n.n && p.foto === undefined) p.foto = n.foto; }); // demos abiertas antes de tener fotos
  }
  function guardar() { try { localStorage.setItem(LLAVE, JSON.stringify(D)); return true; } catch { return false; /* sin espacio o sin almacenamiento: sigue en memoria */ } }
  const imagen = (p) => (p.foto ? '<img alt="" src="' + esc(p.foto) + '">' : dibujo(p));

  const prod = (id) => D.prods.find((p) => p.id === id);
  const porCodigo = (c) => D.prods.find((p) => p.cod && p.cod === c);
  const deuda = (c) => r2(suma(c.mov, (m) => m.m));
  const enCarro = (id) => (D.carro.find((c) => c.id === id) || { c: 0 }).c;
  const totalCarro = () => r2(suma(D.carro, (c) => c.c * prod(c.id).precio));
  const unidades = () => suma(D.carro, (c) => c.c);
  const yo = () => USUARIOS[D.sesion];
  const esDueno = () => yo().rol === 'dueno';
  const turno = () => D.ventas.filter((v) => v.t >= D.abre);
  const estado = (p) => (p.stock <= 0 ? ['mal', 'Agotado'] : p.stock <= p.min ? ['ojo', 'Queda poco'] : ['ok', 'Bien']);
  const marca = (clara) => (D.logo ? '<img alt="" src="' + esc(D.logo) + '">' : clara ? SISTEK_CLARO : SISTEK);

  const U = { vista: 'inicio', cat: 'Todos', q: '', catP: 'Todos', qP: '', hoja: null, pago: 'efectivo', recibe: '', cli: '' };

  /* ---------- ingreso ---------- */
  function vIngreso(error, usuario) {
    $('#capa').innerHTML = '';
    $('#raiz').innerHTML = '<main class="ingreso"><div class="ing-marca"><svg class="fondo" viewBox="260 120 560 760" aria-hidden="true">' + ESE('#f2482a', '#f2482a') + '</svg>' +
      '<div class="ing-logo">' + marca(true) + '</div><h1>' + esc(D.nombre) + '</h1></div>' +
      '<div class="ing-hoja"><form id="fIng" autocomplete="off"><p class="sub">Ingrese con su usuario y contraseña</p>' +
      (error ? '<div class="ing-error" role="alert">' + esc(error) + '</div>' : '') +
      '<label class="campo"><span>Usuario</span><input class="ent" id="iu" autocapitalize="none" autocorrect="off" spellcheck="false" value="' + esc(usuario || '') + '"></label>' +
      '<div class="campo clave"><label class="et" for="ic">Contraseña</label><input class="ent" id="ic" type="password"><button type="button" data-a="verclave" aria-label="Mostrar contraseña">' + ic('ver') + '</button></div>' +
      '<button class="btn pri xl ancho">Ingresar</button>' +
      '<div class="ing-demo">Usuarios de la demo:<button type="button" class="btn suave chico" data-a="llenar" data-u="dueno">Dueña</button><button type="button" class="btn suave chico" data-a="llenar" data-u="cajero">Cajero</button></div>' +
      '<p class="ing-ayuda">Cada persona entra con su propio usuario; el sistema sabe si es la dueña o el cajero.</p>' +
      '<div class="firma"><span style="display:block;line-height:0">' + SISTEK + '</span><b>sistek</b></div></form></div></main>';
    document.title = D.nombre;
  }
  function ingresar() {
    const u = $('#iu').value.trim().toLowerCase().replace('ñ', 'n'), c = $('#ic').value;
    if (!USUARIOS[u] || USUARIOS[u].clave !== c) { vIngreso('El usuario o la contraseña no coinciden. Revise e intente otra vez.', $('#iu').value.trim()); $('#ic').focus(); return; }
    D.sesion = u; guardar();
    ir(USUARIOS[u].rol === 'dueno' ? 'inicio' : 'vender');
  }

  /* ---------- marco ---------- */
  const MENU = () => (esDueno()
    ? [['inicio', 'Inicio'], ['vender', 'Vender'], ['productos', 'Productos'], ['fiados', 'Fiados'], ['caja', 'Caja']]
    : [['vender', 'Vender'], ['productos', 'Productos'], ['fiados', 'Fiados'], ['caja', 'Caja']]);
  function ir(v) {
    if (!MENU().some((m) => m[0] === v)) v = MENU()[0][0];
    U.vista = v; quitarAviso(); cerrarHoja();
    try { history.replaceState(null, '', '#' + v); } catch { /* sin historial */ }
    pintar(); const s = $('#vista'); if (s) s.scrollTop = 0;
  }
  function pintar() {
    if (!D.sesion || !USUARIOS[D.sesion]) { vIngreso(); return; }
    const m = MENU(), cel = m.slice(0, 4), act = (k) => (U.vista === k ? ' aria-current="page"' : '');
    const bot = ([k, l]) => '<button data-a="ir" data-v="' + k + '"' + act(k) + '>' + ic(k) + l + '</button>';
    const n = unidades(), viejo = $('#vista'), alto = viejo ? viejo.scrollTop : 0;
    $('#raiz').innerHTML = '<div class="app"><header class="cab"><div class="logo">' + marca(true) + '</div><div class="tx"><b>' + esc(D.nombre) + '</b><span>' + yo().n + ', ' + yo().cargo.toLowerCase() + '</span></div><button class="av" data-a="menu" aria-label="Abrir menú">' + yo().n[0] + '</button></header>' +
      '<aside class="lado"><div class="mar"><div class="logo">' + marca(true) + '</div><div><b>' + esc(D.nombre) + '</b><span>' + yo().n + ', ' + yo().cargo.toLowerCase() + '</span></div></div>' +
      '<button class="ir grande" data-a="escanear">' + ic('escanear') + 'Escanear</button>' + m.map(([k, l]) => '<button class="ir" data-a="ir" data-v="' + k + '"' + act(k) + '>' + ic(k) + l + '</button>').join('') +
      '<div class="pie"><button class="ir" data-a="menu" style="width:100%">' + ic('marca') + 'Opciones</button></div></aside>' +
      '<main class="vista" id="vista"></main>' +
      (n && U.vista === 'vender' ? '<button class="barra" data-a="cobrar"><em class="num">' + n + '</em><span>Ver y cobrar</span><b class="num">' + bs(totalCarro()) + '</b></button>' : '') +
      '<nav class="nav" aria-label="Secciones">' + cel.slice(0, 2).map(bot).join('') + '<button class="esc" data-a="escanear"><i>' + ic('escanear') + '</i>Escanear</button>' + cel.slice(2).map(bot).join('') + '</nav></div>';
    ({ inicio: vInicio, vender: vVender, productos: vProductos, fiados: vFiados, caja: vCaja })[U.vista]();
    $('#vista').scrollTop = alto;
    document.title = D.nombre;
  }
  const vista = (h) => { $('#vista').innerHTML = h; };

  /* ---------- inicio ---------- */
  function vInicio() {
    const V = D.ventas, tot = suma(V, (v) => v.total), gan = suma(V, (v) => suma(v.lineas, (l) => l.c * (l.precio - l.costo)));
    const debe = suma(D.clientes, deuda), bajos = D.prods.filter((p) => p.stock <= p.min);
    const h0 = Math.min(7, ...V.map((v) => new Date(v.t).getHours())), hs = [];
    for (let h = h0; h <= Math.max(20, new Date().getHours()); h++) hs.push({ h, t: 0 });
    V.forEach((v) => { hs[new Date(v.t).getHours() - h0].t += v.total; });
    const mx = Math.max(1, ...hs.map((x) => x.t)), top = hs.find((x) => x.t === mx);
    const ag = {}; V.forEach((v) => v.lineas.forEach((l) => { const a = ag[l.id] = ag[l.id] || { n: l.n, c: 0, t: 0 }; a.c += l.c; a.t += l.c * l.precio; }));
    const mejores = Object.entries(ag).sort((a, b) => b[1].t - a[1].t).slice(0, 4);
    const faltan = 'Lista de compras de ' + D.nombre + ':\n' + bajos.map((p) => '- ' + p.n + ' (quedan ' + p.stock + ', pedir ' + Math.max(p.min * 3 - p.stock, p.min) + ')').join('\n');
    vista('<section class="hoy"><div class="ancho"><div><span class="et">Vendido hoy</span><div class="total num">' + bs(tot) + '</div></div>' +
      '<div class="tres"><div><span>Ganancia</span><b class="num">' + bs(gan) + '</b></div><div><span>Ventas</span><b class="num">' + V.length + '</b></div><div><span>Le deben</span><b class="num">' + bs(debe) + '</b></div></div></div></section>' +
      '<div class="ancho"><div class="acc"><button data-a="ir" data-v="vender"><i>' + ic('vender') + '</i>Nueva venta</button><button data-a="nuevoP"><i>' + ic('mas') + '</i>Agregar producto</button><button data-a="ir" data-v="caja"><i>' + ic('caja') + '</i>Cerrar caja</button><button data-a="marca"><i>' + ic('marca') + '</i>Poner mi logo</button></div>' +
      '<div class="col2"><section class="sec"><div class="sech"><h2>Ventas por hora</h2>' + (top && top.t > 0 ? '<span class="nota">Más fuerte: ' + top.h + ':00, ' + bs(top.t) + '</span>' : '') + '</div>' +
      '<div class="horas" aria-hidden="true">' + hs.map((x) => '<div class="' + (x === top ? 'top' : '') + '" style="height:' + (x.t / mx * 100).toFixed(1) + '%"></div>').join('') + '</div><div class="hx num">' + hs.map((x, i) => '<span>' + (i % 3 === 0 ? x.h : '') + '</span>').join('') + '</div></section>' +
      '<section class="sec"><div class="sech"><h2>Se está acabando</h2>' + (bajos.length ? '<a class="btn suave chico" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(faltan) + '">' + ic('enviar') + 'Enviar lista</a>' : '') + '</div>' +
      (bajos.map((p) => '<button class="fila" data-a="editar" data-id="' + p.id + '"><span class="foto">' + imagen(p) + '</span><span class="g"><span class="t">' + esc(p.n) + '</span><br><span class="m">' + (p.stock > 0 ? 'Quedan ' + p.stock : 'No queda ninguno') + '</span></span><span class="pz ' + estado(p)[0] + '">' + estado(p)[1] + '</span></button>').join('') || '<p class="nota">Todo tiene stock suficiente.</p>') + '</section></div>' +
      '<div class="col2"><section class="sec"><h2>Lo que más se vende</h2>' + mejores.map(([id, a]) => '<div class="fila">' + (prod(id) ? '<span class="foto">' + imagen(prod(id)) + '</span>' : '') + '<div class="g"><div class="t">' + esc(a.n) + '</div><div class="m">' + a.c + ' vendidos</div></div><div class="d"><b class="num">' + bs(a.t) + '</b></div></div>').join('') + '</section>' +
      '<section class="sec"><h2>Últimas ventas</h2>' + V.slice(-5).reverse().map((v) => '<div class="fila"><div class="g"><div class="t">' + esc(v.lineas.map((l) => l.c + ' ' + l.n).join(', ')) + '</div><div class="m">' + hora(v.t) + ', ' + esc(v.quien) + (v.cli ? ', a ' + esc(v.cli) : '') + '</div></div><div class="d"><b class="num">' + bs(v.total) + '</b><br><span class="pz ' + (v.pago === 'fiado' ? 'ojo' : '') + '">' + ({ efectivo: 'Efectivo', qr: 'QR', fiado: 'Fiado' })[v.pago] + '</span></div></div>').join('') + '</section></div>' +
      '<p class="nota">Las ventas y los clientes que aparecen al empezar son de ejemplo.</p></div>');
  }

  /* ---------- vender ---------- */
  const filtra = (q, cat) => { const t = q.trim().toLowerCase(); return D.prods.filter((p) => (cat === 'Todos' || p.cat === cat) && (!t || p.n.toLowerCase().includes(t) || (p.cod || '').includes(t))); };
  const chips = (on, a) => '<div class="cats">' + ['Todos'].concat(CATS).map((c) => '<button data-a="' + a + '" data-c="' + esc(c) + '" class="' + (c === on ? 'on' : '') + '" aria-pressed="' + (c === on) + '">' + esc(c) + '</button>').join('') + '</div>';
  function rejilla() {
    return filtra(U.q, U.cat).map((p) => {
      const c = enCarro(p.id), q = p.stock - c;
      return '<button class="prod' + (c ? ' on' : '') + '" data-a="sumar" data-id="' + p.id + '"' + (p.stock <= 0 ? ' disabled' : '') + '><span class="im">' + imagen(p) + '</span><span class="t">' + esc(p.n) + '</span><span class="p num">' + bs(p.precio) + '</span><span class="s ' + (p.stock <= 0 ? 'mal' : q <= p.min ? 'ojo' : '') + '">' + (p.stock <= 0 ? 'Agotado' : 'Quedan ' + q) + '</span>' + (c ? '<span class="c num">' + c + '</span>' : '') + '</button>';
    }).join('') || '<div class="vacio" style="grid-column:1/-1">' + ic('busca') + '<p>No hay productos con ese nombre o código.</p></div>';
  }
  const lineas = () => D.carro.map((c) => { const p = prod(c.id); return '<div class="lin"><div class="g"><div class="t">' + esc(p.n) + '</div><div class="m num">' + bs(p.precio) + '</div></div><div class="cant"><button data-a="restar" data-id="' + p.id + '" aria-label="Quitar uno de ' + esc(p.n) + '">' + ic('menos') + '</button><b class="num">' + c.c + '</b><button data-a="sumar" data-id="' + p.id + '" aria-label="Agregar uno de ' + esc(p.n) + '">' + ic('mas') + '</button></div><div class="s num">' + bs(c.c * p.precio) + '</div></div>'; }).join('');
  function vVender() {
    vista('<div class="ancho pos"><div><div class="busca"><label>' + ic('busca') + '<input id="q" type="search" enterkeyhint="search" placeholder="Buscar producto o código" aria-label="Buscar producto o código" value="' + esc(U.q) + '"></label></div>' + chips(U.cat, 'cat') + '<div class="prods" id="rej">' + rejilla() + '</div></div>' +
      '<aside class="carro"><div class="sech"><h2>Venta actual</h2>' + (D.carro.length ? '<button class="btn chico" data-a="vaciar">Vaciar</button>' : '') + '</div>' + (D.carro.length ? lineas() + '<div class="tot"><span>Total</span><b class="num">' + bs(totalCarro()) + '</b></div><button class="btn pri xl ancho" data-a="cobrar">Cobrar</button>' : '<div class="vacio">' + ic('bolsa') + '<p>Toque un producto o escanéelo para empezar.</p></div>') + '</aside></div>');
  }
  function sumar(id, silencio) {
    const p = prod(id), x = D.carro.find((c) => c.id === id), c = x ? x.c : 0;
    if (c + 1 > p.stock) { if (!silencio) avisar(p.stock > 0 ? 'Solo quedan ' + p.stock + ' de ' + p.n : p.n + ' está agotado'); return false; }
    if (x) x.c++; else D.carro.push({ id, c: 1 });
    guardar(); return true;
  }
  function restar(id) { const x = D.carro.find((c) => c.id === id); if (!x) return; x.c--; if (x.c <= 0) D.carro = D.carro.filter((c) => c !== x); guardar(); }
  function repintarVenta() {
    if (U.vista === 'vender') pintar();
    if (U.hoja && U.hoja.k === 'cobro') { if (D.carro.length) hoja(); else cerrarHoja(); }
  }

  /* ---------- productos ---------- */
  const listaP = () => filtra(U.qP, U.catP).map((p) => '<button class="fila" data-a="editar" data-id="' + p.id + '"><span class="foto">' + imagen(p) + '</span><span class="g"><span class="t">' + esc(p.n) + '</span><br><span class="m num">' + (p.cod ? esc(p.cod) : 'Sin código') + '</span></span><span class="d"><b class="num">' + bs(p.precio) + '</b><br><span class="pz ' + estado(p)[0] + '">' + (p.stock > 0 ? 'Quedan ' + p.stock : 'Agotado') + '</span></span></button>').join('') || '<div class="vacio">' + ic('productos') + '<p>No hay productos con ese nombre o código.</p></div>';
  function vProductos() {
    const val = suma(D.prods, (p) => Math.max(0, p.stock) * p.costo);
    vista('<div class="ancho"><div class="sech"><div><h2>' + D.prods.length + ' productos</h2>' + (esDueno() ? '<span class="nota num">' + bs(val) + ' en mercadería</span>' : '') + '</div><button class="btn pri" data-a="nuevoP">' + ic('mas') + 'Agregar</button></div>' +
      '<div class="busca" style="margin-top:12px"><label>' + ic('busca') + '<input id="qP" type="search" enterkeyhint="search" placeholder="Buscar producto o código" aria-label="Buscar producto o código" value="' + esc(U.qP) + '"></label></div>' + chips(U.catP, 'catP') + '<div id="lisP">' + listaP() + '</div></div>');
  }

  /* ---------- fiados ---------- */
  function vFiados() {
    const cs = D.clientes.slice().sort((a, b) => deuda(b) - deuda(a)), t = suma(cs, deuda);
    vista('<div class="ancho"><div class="sech"><div><span class="nota">Total por cobrar</span><h2 class="num" style="font-size:34px;line-height:1.1">' + bs(t) + '</h2></div><button class="btn pri" data-a="nuevoC">' + ic('mas') + 'Cliente</button></div>' +
      cs.map((c) => { const d = deuda(c), u = c.mov[c.mov.length - 1]; return '<button class="fila" data-a="cliente" data-id="' + c.id + '"><span class="ini">' + esc(iniciales(c.n)) + '</span><span class="g"><span class="t">' + esc(c.n) + '</span><br><span class="m">' + (u ? cuando(u.t) : 'Sin movimientos') + '</span></span><span class="d">' + (d > 0 ? '<b class="num">' + bs(d) + '</b>' : '<span class="pz ok">Al día</span>') + '</span></button>'; }).join('') +
      '<p class="nota" style="margin-top:14px">Toque un cliente para ver qué llevó, registrar un pago o recordarle por WhatsApp.</p></div>');
  }

  /* ---------- caja ---------- */
  const DEN = [200, 100, 50, 20, 10, 5, 2, 1, 0.5, 0.2, 0.1];
  const contado = () => r2(suma(DEN, (x) => x * (parseInt(D.conteo[x], 10) || 0)));
  function esperado() {
    const V = turno(), pg = D.pagos.filter((p) => p.t >= D.abre), s = (k) => suma(V.filter((v) => v.pago === k), (v) => v.total);
    return { ventas: V.length, ef: r2(s('efectivo')), qr: r2(s('qr')), fi: r2(s('fiado')), pagos: r2(suma(pg, (p) => p.m)) };
  }
  function vCaja() {
    if (!D.cierre) {
      const e = esperado();
      vista('<div class="ancho"><section class="sec"><div class="sech"><h2 style="font-size:24px">Cerrar caja</h2><button class="btn suave chico" data-a="ejemplo">Llenar ejemplo</button></div><p class="nota">Cuente el dinero que hay. Recién al final verá si cuadra: así nadie acomoda la cuenta.</p></section>' +
        '<div class="col2"><section class="sec"><h2>Billetes y monedas</h2><div class="bil">' + DEN.map((x) => '<label><b>' + (x < 1 ? Math.round(x * 100) + ' ctv' : 'Bs ' + x) + '<small>' + (x >= 10 ? 'billetes' : 'monedas') + '</small></b><input class="num" id="den-' + String(x).replace('.', '_') + '" data-den="' + x + '" inputmode="numeric" placeholder="0" value="' + esc(D.conteo[x] || '') + '"></label>').join('') + '</div><div class="tot"><span>Efectivo contado</span><b class="num" id="cont">' + bs(contado()) + '</b></div></section>' +
        '<section class="sec"><h2>Pagos por QR</h2><label class="campo"><span>Lo que llegó según la app del banco (Bs)</span><input class="ent gr num" id="qrd" inputmode="decimal" placeholder="0" value="' + esc(D.qrDecl) + '"></label><p class="nota" style="margin-bottom:16px">' + e.ventas + ' ventas en este turno. La caja abrió con ' + bs(FONDO_CAJA) + '.</p><button class="btn pri xl ancho" data-a="cerrarCaja">Cerrar caja</button></section></div></div>');
      return;
    }
    const c = D.cierre, dE = r2(c.ef - c.debeEf), dQ = r2(c.qr - c.debeQr), falta = r2(-Math.min(dE, 0) - Math.min(dQ, 0)), sobra = r2(Math.max(dE, 0) + Math.max(dQ, 0));
    const est = falta > 0 ? 'mal' : sobra > 0 ? 'ojo' : 'ok', dif = (x) => (x === 0 ? '<span class="pz ok">Cuadra</span>' : '<span class="pz ' + (x < 0 ? 'mal' : 'ojo') + '">' + (x < 0 ? 'Faltan ' : 'Sobran ') + bs(Math.abs(x)) + '</span>');
    const fila = (t, m, v) => '<div class="fila"><div class="g"><div class="t">' + t + '</div>' + (m ? '<div class="m num">' + m + '</div>' : '') + '</div><div class="d">' + v + '</div></div>';
    vista('<div class="ancho"><div class="resu ' + est + '"><h2>' + (est === 'ok' ? 'La caja cuadra' : est === 'mal' ? 'Faltan ' + bs(falta) : 'Sobran ' + bs(sobra)) + '</h2><p>Cerró ' + esc(c.quien) + ' a las ' + hora(c.t) + '.</p></div><div class="col2"><section class="sec"><h2>Resultado</h2>' +
      fila('Efectivo', 'Debía haber ' + bs(c.debeEf) + ', contó ' + bs(c.ef), dif(dE)) + fila('QR', 'Debía haber ' + bs(c.debeQr) + ', declaró ' + bs(c.qr), dif(dQ)) + '</section><section class="sec"><h2>De dónde sale el efectivo</h2>' +
      fila('Caja abierta con', '', '<b class="num">' + bs(FONDO_CAJA) + '</b>') + fila('Ventas en efectivo', '', '<b class="num">' + bs(c.ventasEf) + '</b>') + fila('Pagos de fiados', '', '<b class="num">' + bs(c.pagos) + '</b>') + fila('Vendido al fiado', 'No entra en la caja', '<b class="num">' + bs(c.fi) + '</b>') + '</section></div><button class="btn pri xl ancho" data-a="abrirCaja">Abrir caja nueva</button></div>');
  }

  /* ---------- hojas ---------- */
  let foco = null;
  function abrir(h) { quitarAviso(); if (!U.hoja) foco = document.activeElement; U.hoja = h; hoja(true); }
  function cerrarHoja() { U.hoja = null; $('#capa').innerHTML = ''; if (foco && document.contains(foco)) foco.focus({ preventScroll: true }); foco = null; }
  const cab = (t) => '<div class="hcab"><h2 id="ht">' + t + '</h2><button class="cerrar" data-a="cerrar" aria-label="Cerrar">' + ic('x') + '</button></div>';
  const campo = (id, t, v, mas) => '<label class="campo"><span>' + t + '</span><input class="ent" id="' + id + '" value="' + esc(v == null ? '' : v) + '" ' + (mas || '') + '></label>';
  const wa = (cel, txt) => 'https://wa.me/' + (/^\d{8}$/.test(cel || '') ? '591' + cel : '') + '?text=' + encodeURIComponent(txt);
  const HOJAS = {
    cobro() {
      const t = totalCarro(), r = num(U.recibe) || 0, rap = [10, 20, 50, 100, 200].filter((x) => x > t).slice(0, 3);
      return cab('Cobrar') + lineas() + '<div class="tot"><span>Total</span><b class="num">' + bs(t) + '</b></div>' +
        '<div class="modos">' + [['efectivo', 'Efectivo', 'efectivo'], ['qr', 'QR', 'qr'], ['fiado', 'Fiado', 'fiados']].map(([k, l, i]) => '<button data-a="pago" data-p="' + k + '" class="' + (U.pago === k ? 'on' : '') + '" aria-pressed="' + (U.pago === k) + '">' + ic(i) + l + '</button>').join('') + '</div>' +
        (U.pago === 'efectivo' ? '<label class="campo"><span>¿Con cuánto paga?</span><input class="ent gr num" id="rec" inputmode="decimal" placeholder="' + r2(t).toFixed(2).replace('.', ',') + '" value="' + esc(U.recibe) + '"></label><div class="rap"><button data-a="billete" data-m="' + t + '">Exacto</button>' + rap.map((x) => '<button data-a="billete" data-m="' + x + '">Bs ' + x + '</button>').join('') + '</div><div id="vue">' + vuelto(r, t) + '</div>' : '') +
        (U.pago === 'qr' ? (D.qr ? '<div class="qrv"><img alt="QR para pagar a ' + esc(D.nombre) + '" src="' + esc(D.qr) + '"><p>Que el cliente pague <b class="num">' + bs(t) + '</b>. Revise que llegó a su cuenta y recién confirme.</p></div>' : '<div class="qr"><i>' + ic('qr') + '</i><div><p><b>Todavía no hay QR de la tienda.</b> ' + (esDueno() ? 'Súbalo una vez y saldrá aquí en cada cobro.' : 'Pida a la dueña que lo suba en Opciones.') + '</p>' + (esDueno() ? '<button class="btn pri chico" style="margin-top:10px" data-a="ponerQr" data-volver="1">Subir QR</button>' : '') + '</div></div>') : '') +
        (U.pago === 'fiado' ? '<label class="campo"><span>¿A quién se le fía?</span><select class="ent" id="cli"><option value="">Elegir cliente</option>' + D.clientes.map((c) => '<option value="' + c.id + '"' + (U.cli === c.id ? ' selected' : '') + '>' + esc(c.n) + (deuda(c) > 0 ? ' (debe ' + bs(deuda(c)) + ')' : '') + '</option>').join('') + '<option value="nuevo"' + (U.cli === 'nuevo' ? ' selected' : '') + '>Cliente nuevo</option></select></label>' + (U.cli === 'nuevo' ? campo('ncn', 'Nombre del cliente', '', 'placeholder="Ej.: Don Mario de la esquina"') : '') : '') +
        '<button class="btn pri xl ancho" id="conf" data-a="confirmar"' + (puedeCobrar() ? '' : ' disabled') + '>Confirmar venta</button>';
    },
    listo() {
      const v = U.hoja.v, c = U.hoja.cambio, cl = D.clientes.find((x) => x.id === v.cliId);
      const rec = D.nombre + '\nVenta ' + v.n + ', ' + new Date(v.t).toLocaleDateString('es-BO') + ' ' + hora(v.t) + '\n' + v.lineas.map((l) => l.c + ' x ' + l.n + ': ' + bs(l.c * l.precio)).join('\n') + '\nTotal: ' + bs(v.total) + '\nGracias por su compra.';
      return '<div class="listo"><div class="ck">' + ic('ok') + '</div><h2 id="ht">' + (c > 0 ? 'Dé de cambio' : v.pago === 'fiado' ? 'Anotado a ' + esc(v.cli) : 'Venta guardada') + '</h2><div class="gr num">' + bs(c > 0 ? c : v.total) + '</div></div>' +
        '<div class="pila"><button class="btn pri xl" data-a="otra">Nueva venta</button><a class="btn xl" target="_blank" rel="noopener" href="' + esc(wa(cl && cl.cel, rec)) + '">' + ic('enviar') + 'Enviar recibo por WhatsApp</a></div>';
    },
    producto() {
      const h = U.hoja, p = h.id ? prod(h.id) : { n: '', cat: CATS[0], precio: '', costo: '', stock: '', min: 5, cod: h.cod || '' }, b = p.cod ? barras(p.cod) : '';
      return cab(h.id ? esc(p.n) : 'Producto nuevo') + (h.cod && !h.id ? '<p style="margin-bottom:14px">Este código todavía no está registrado. Póngale nombre y precio una sola vez.</p>' : '') +
        '<div class="subir"><span class="foto gde" id="pfoto">' + (h.id ? imagen({ ...p, foto: h.foto === undefined ? p.foto : h.foto }) : h.foto ? imagen({ foto: h.foto }) : ic('foto')) + '</span><div class="g"><b>Foto del producto</b><div class="fbts"><label class="btn pri chico" for="pfcam" tabindex="0">' + ic('foto') + 'Tomar</label><label class="btn chico" for="pfgal" tabindex="0">Galería</label></div></div><input type="file" id="pfcam" accept="image/*" capture="environment" hidden><input type="file" id="pfgal" accept="image/*" hidden></div>' +
        '<div class="campo"><label class="et" for="fcod">Código de barras</label><div class="fcod"><input class="ent num" id="fcod" inputmode="numeric" value="' + esc(p.cod || '') + '" placeholder="Opcional"><button class="btn suave" data-a="escanCampo">' + ic('escanear') + 'Leer</button></div></div>' +
        campo('fn', 'Nombre', p.n, 'placeholder="Ej.: Cerveza lata 350 ml"') +
        '<label class="campo"><span>Categoría</span><select class="ent" id="fcat">' + CATS.map((c) => '<option' + (c === p.cat ? ' selected' : '') + '>' + esc(c) + '</option>').join('') + '</select></label>' +
        '<div class="dos">' + campo('fpre', 'Precio de venta (Bs)', coma(p.precio), 'inputmode="decimal" placeholder="0"') + (esDueno() ? campo('fcos', 'Le cuesta (Bs)', coma(p.costo), 'inputmode="decimal" placeholder="0"') : '') + campo('fsto', 'Cuántos hay', p.stock, 'inputmode="numeric" placeholder="0"') + campo('fmin', 'Avisar si quedan', p.min, 'inputmode="numeric"') + '</div>' +
        '<div class="pila">' + (h.id ? '<button class="btn pri xl" data-a="guardarP">Guardar cambios</button>' : '<button class="btn pri xl" data-a="guardarP" data-vender="1">Guardar y agregar a la venta</button><button class="btn xl" data-a="guardarP">Solo guardar</button>') + '</div>' +
        (b ? '<div class="codig" style="margin:18px 0 12px">' + b + '<span class="nota num">' + esc(p.cod) + '</span></div>' : '') + (h.id && esDueno() ? '<button class="btn mal ancho" style="margin-top:8px" data-a="borrarP">' + (h.seguro ? 'Toque otra vez para eliminar' : 'Eliminar producto') + '</button>' : '');
    },
    cliente() {
      const c = D.clientes.find((x) => x.id === U.hoja.id), d = deuda(c);
      const txt = 'Buenas, le saluda ' + D.nombre + '. Le recordamos que tiene una cuenta pendiente de ' + bs(d) + '. Puede pasar cuando guste. ¡Gracias!';
      return cab(esc(c.n)) + '<div class="tot" style="padding-top:0"><span>' + (d > 0 ? 'Debe' : 'No debe nada') + '</span><b class="num">' + bs(d) + '</b></div>' +
        (d > 0 ? '<label class="campo"><span>¿Cuánto paga ahora? (Bs)</span><input class="ent gr num" id="pag" inputmode="decimal" placeholder="0"></label><div class="rap"><button data-a="abono" data-m="' + d + '">Todo</button><button data-a="abono" data-m="' + r2(d / 2) + '">La mitad</button></div><div class="pila" style="margin-bottom:18px"><button class="btn pri xl" data-a="cobrarF">Registrar pago</button><a class="btn xl" target="_blank" rel="noopener" href="' + esc(wa(c.cel, txt)) + '">' + ic('enviar') + 'Recordar por WhatsApp</a></div>' : '') +
        campo('ccel', 'Celular', c.cel, 'inputmode="numeric" maxlength="8" placeholder="8 dígitos"') +
        '<h2 style="font:700 18px/1.2 var(--tit);margin:4px 0 4px">Movimientos</h2>' + (c.mov.slice().reverse().map((m) => '<div class="fila"><div class="g"><div class="t">' + esc(m.d) + '</div><div class="m">' + cuando(m.t) + '</div></div><div class="d"><b class="num"' + (m.m < 0 ? ' style="color:var(--ok)"' : '') + '>' + (m.m < 0 ? '− ' : '') + bs(Math.abs(m.m)) + '</b></div></div>').join('') || '<p class="nota">Todavía no llevó nada fiado.</p>');
    },
    clienteNuevo: () => cab('Cliente nuevo') + campo('cn', 'Nombre', '', 'placeholder="Ej.: Don Mario de la esquina"') + campo('cc', 'Celular (opcional)', '', 'inputmode="numeric" maxlength="8" placeholder="8 dígitos"') + '<button class="btn pri xl ancho" data-a="guardarC">Guardar cliente</button>',
    menu: () => cab(yo().n + ', ' + yo().cargo.toLowerCase()) + '<div class="pila"><button class="btn xl" data-a="ir" data-v="caja">' + ic('caja') + 'Cerrar caja</button>' + (esDueno() ? '<button class="btn xl" data-a="marca">' + ic('marca') + 'Nombre y logo del negocio</button><button class="btn xl" data-a="ponerQr">' + ic('qr') + 'QR para cobrar</button>' : '') + '<button class="btn xl" data-a="reiniciar">' + ic('repetir') + (U.hoja.seguro ? 'Toque otra vez para borrar todo' : 'Volver a los datos de ejemplo') + '</button><button class="btn xl" data-a="creditos">' + ic('foto') + 'Créditos de las fotos</button><button class="btn xl" data-a="salir">' + ic('salir') + 'Cerrar sesión</button></div><div class="firma"><span style="line-height:0">' + SISTEK + '</span><b>sistek</b> sistemas a medida</div>',
    ponerQr: () => cab('QR para cobrar') + (D.qr ? '<div class="qrv"><img alt="QR guardado" src="' + esc(D.qr) + '"></div>' : '<div class="qr"><i>' + ic('qr') + '</i><p>Descargue el QR desde la app de su banco y elíjalo aquí.</p></div>') +
      '<p class="nota" style="margin-bottom:16px">Use un QR <b>sin monto fijo</b>, así sirve para cualquier venta, y fíjese hasta qué fecha vale. Pruébelo con otro celular antes de cobrar.</p><div class="pila"><label class="btn pri xl" for="fqr" tabindex="0">' + (D.qr ? 'Cambiar imagen' : 'Elegir imagen del QR') + '</label><input type="file" id="fqr" accept="image/*" hidden>' + (U.hoja.volver ? '<button class="btn xl" data-a="volverCobro">Volver al cobro</button>' : '') + (D.qr ? '<button class="btn mal" data-a="quitarQr">Quitar QR</button>' : '') + '</div>',
    creditos: () => cab('Créditos de las fotos') + '<p class="nota" style="margin-bottom:8px">Fotos de ejemplo de Wikimedia Commons, recortadas. Las marcas pertenecen a sus dueños.</p>' + window.DATOS.CREDITOS.map(([n, a, l, u]) => '<a class="fila" style="color:inherit;text-decoration:none" target="_blank" rel="noopener" href="' + esc(u) + '"><span class="g"><span class="t">' + esc(n) + '</span><br><span class="m">' + esc(a) + '</span></span><span class="pz">' + esc(l) + '</span></a>').join(''),
    marca: () => cab('Nombre y logo') + '<div class="subir"><div class="logo">' + marca() + '</div><div class="g"><b>Logo del negocio</b><div class="nota">Una foto o imagen cuadrada.</div></div><label class="btn pri" for="flogo" tabindex="0">Elegir</label><input type="file" id="flogo" accept="image/*" hidden></div>' + campo('fnom', 'Nombre del negocio', D.nombre, 'maxlength="40"') + '<div class="pila"><button class="btn pri xl" data-a="guardarM">Guardar</button>' + (D.logo ? '<button class="btn xl" data-a="quitarLogo">Volver al logo de Sistek</button>' : '') + '</div>',
    codigo: () => cab('Escribir código') + '<form id="fCod">' + '<label class="campo"><span>Números debajo de las barras</span><input class="ent gr num" id="cman" inputmode="numeric" autocomplete="off"></label><button class="btn pri xl ancho">Buscar</button></form>',
  };
  function hoja(nueva) {
    const v = $('.hoja'), alto = !nueva && v ? v.scrollTop : 0;
    if (nueva || !v) $('#capa').innerHTML = '<div class="velo" data-velo><div class="hoja" role="dialog" aria-modal="true" aria-labelledby="ht" tabindex="-1"></div></div>';
    const n = $('.hoja'); n.innerHTML = HOJAS[U.hoja.k](); n.scrollTop = alto;
    if (nueva) n.focus({ preventScroll: true });
  }
  const vuelto = (r, t) => (!r ? '<div class="vuelto"><span>Cambio</span><b class="num">' + bs(0) + '</b></div>' : r + 1e-9 >= t ? '<div class="vuelto ok"><span>Cambio</span><b class="num">' + bs(r - t) + '</b></div>' : '<div class="vuelto mal"><span>Le falta</span><b class="num">' + bs(t - r) + '</b></div>');
  function puedeCobrar() {
    if (!D.carro.length) return false;
    if (U.pago === 'qr') return true;
    if (U.pago === 'fiado') return U.cli === 'nuevo' ? !!($('#ncn') && $('#ncn').value.trim()) : !!U.cli;
    return (num(U.recibe) || 0) + 1e-9 >= totalCarro();
  }
  function confirmar() {
    if (!puedeCobrar()) return;
    const t = totalCarro(), ahora = Date.now();
    let cl = null;
    if (U.pago === 'fiado') {
      if (U.cli === 'nuevo') { cl = { id: 'c' + ahora, n: $('#ncn').value.trim().slice(0, 60), cel: '', mov: [] }; D.clientes.push(cl); } else cl = D.clientes.find((c) => c.id === U.cli);
    }
    const v = { n: suma(D.ventas.slice(-1), (x) => x.n) + 1, t: ahora, pago: U.pago, cli: cl ? cl.n : '', cliId: cl ? cl.id : '', quien: yo().n, total: t, lineas: D.carro.map((c) => { const p = prod(c.id); return { id: p.id, n: p.n, c: c.c, precio: p.precio, costo: p.costo }; }) };
    v.lineas.forEach((l) => { prod(l.id).stock -= l.c; });
    if (cl) cl.mov.push({ t: ahora, m: t, d: v.lineas.map((l) => l.c + ' ' + l.n).join(', ') });
    const cambio = U.pago === 'efectivo' ? r2(num(U.recibe) - t) : 0;
    D.ventas.push(v); D.carro = []; guardar();
    Object.assign(U, { pago: 'efectivo', recibe: '', cli: '' });
    pintar(); abrir({ k: 'listo', v, cambio });
  }
  function guardarP(vender) {
    const h = U.hoja, cod = E.normal($('#fcod').value.replace(/\s/g, '')), n = $('#fn').value.trim(), precio = num($('#fpre').value);
    const costo = $('#fcos') ? num($('#fcos').value) || 0 : h.id ? prod(h.id).costo : 0, stock = Math.floor(num($('#fsto').value) || 0), min = Math.floor(num($('#fmin').value) || 0);
    if (!n) { avisar('Falta el nombre del producto'); $('#fn').focus(); return; }
    if (!(precio > 0)) { avisar('Falta el precio de venta'); $('#fpre').focus(); return; }
    if (stock < 0 || min < 0 || costo < 0) { avisar('Las cantidades no pueden ser negativas'); return; }
    const otro = cod && porCodigo(cod);
    if (otro && otro.id !== h.id) { avisar('Ese código ya es de ' + otro.n); return; }
    if (vender && stock < 1) { avisar('Ponga cuántos hay para poder venderlo'); $('#fsto').focus(); return; }
    const cat = $('#fcat').value, datos = { cod, n: n.slice(0, 60), cat, precio: r2(precio), costo: r2(costo), stock, min };
    if (h.foto) datos.foto = h.foto;
    let id = h.id; const previa = id ? prod(id).foto : undefined;
    if (id) {
      Object.assign(prod(id), datos);
      const c = D.carro.find((x) => x.id === id); if (c) { c.c = Math.min(c.c, stock); if (c.c < 1) D.carro = D.carro.filter((x) => x !== c); }
    } else { id = 'n' + Date.now(); D.prods.unshift({ id, ...datos, dib: DIBUJO_CAT[cat] || 'bolsa', color: '#ff5a3c' }); }
    if (!guardar() && h.foto) { prod(id).foto = previa; guardar(); cerrarHoja(); pintar(); avisar('Se guardó sin la foto: este equipo ya no tiene espacio', 4200); return; }
    cerrarHoja();
    if (vender) { sumar(id); U.q = ''; U.cat = 'Todos'; ir('vender'); avisar(n + ' guardado y en la venta'); } else { pintar(); avisar(n + ' guardado'); }
  }

  /* ---------- escáner ---------- */
  let cam = null;
  const ocupado = () => { avisar('La caja está cerrada. Abra una caja nueva para vender.'); };
  function escanear(modo) {
    if (modo === 'venta' && D.cierre) { ocupado(); ir('caja'); return; }
    cam = { modo, foco: document.activeElement, luz: false, ultimo: null };
    $('#camara').innerHTML = '<div class="cam" role="dialog" aria-modal="true" aria-label="Escanear código de barras"><div class="ar"><h2>' + (modo === 'venta' ? 'Escanear productos' : 'Leer código') + '</h2><button class="luz" id="luz" data-a="luz" aria-label="Linterna" hidden>' + ic('luz') + '</button><button class="cerrar" data-a="cerrarCam" aria-label="Cerrar escáner">' + ic('x') + '</button></div>' +
      '<div class="vid"><video id="vid" playsinline muted></video><div class="marco" id="marco"></div><p class="av2" id="avc" role="status">Encendiendo la cámara…</p><div class="sin" id="sin" hidden></div></div>' +
      '<div class="ab"><div class="ult" id="ult"></div><div class="bts"><button class="btn" data-a="codigo" aria-label="Escribir código">' + ic('tecla') + 'Escribir</button><label class="btn" for="fcam" tabindex="0">' + ic('foto') + 'Foto</label><input type="file" id="fcam" accept="image/*" capture="environment" hidden><button class="btn pri" data-a="terminarCam">' + (modo === 'venta' ? 'Listo' : 'Cancelar') + '</button></div></div></div>';
    ultimo();
    encender();
  }
  async function encender() {
    try {
      const c = await E.encender($('#vid'), leido);
      if (!c || !cam) return;
      $('#avc').textContent = 'Apunte a las barras del producto';
      cam.linterna = c.linterna; if (c.linterna) $('#luz').hidden = false;
    } catch (e) {
      if (!cam) return;
      const m = e.message === 'sin-motor' ? 'No se pudo cargar el lector. Revise su conexión y vuelva a intentar.'
        : e.name === 'NotAllowedError' ? 'La cámara no tiene permiso aquí. Puede permitirla en el navegador, o tomar una foto del código.'
          : e.name === 'NotFoundError' || e.name === 'OverconstrainedError' ? 'Este equipo no tiene cámara. Puede usar un lector USB o escribir el código.'
            : e.name === 'NotReadableError' ? 'Otra aplicación está usando la cámara. Ciérrela y vuelva a intentar.'
              : 'La cámara no está disponible aquí. Tome una foto del código o escríbalo.';
      const s = $('#sin'); s.hidden = false; $('#avc').textContent = '';
      s.innerHTML = '<p>' + m + '</p><label class="btn pri xl" for="fcam" tabindex="0">' + ic('foto') + 'Tomar foto del código</label><button class="btn" data-a="reintentar">Reintentar cámara</button>';
    }
  }
  function ultimo() {
    const u = cam.ultimo, p = u && prod(u);
    $('#ult').innerHTML = cam.modo !== 'venta' ? '<div class="g"><div class="t">El código se llenará solo</div></div>'
      : p ? '<span class="foto">' + imagen(p) + '</span><div class="g"><div class="t">' + esc(p.n) + '</div><div class="nota num">Total ' + bs(totalCarro()) + '</div></div><div class="cant"><button data-a="camRestar" aria-label="Quitar uno">' + ic('menos') + '</button><b class="num">' + enCarro(u) + '</b><button data-a="camSumar" aria-label="Agregar uno">' + ic('mas') + '</button></div>'
        : '<div class="g"><div class="t">' + (D.carro.length ? unidades() + ' en la venta, ' + bs(totalCarro()) : 'Cada producto que lea entra a la venta') + '</div></div>';
  }
  function apagarCam() { if (!cam) return; const f = cam.foco; E.apagar($('#vid')); cam = null; $('#camara').innerHTML = ''; if (f && document.contains(f)) f.focus({ preventScroll: true }); }
  function leido(cod) {
    if (cam && cam.modo === 'campo') { apagarCam(); E.pitido(true); const f = $('#fcod'); if (f) { f.value = cod; const n = $('#fn'); if (n && !n.value) n.focus(); } return; }
    if (D.cierre) { E.pitido(false); ocupado(); return; }
    const p = porCodigo(cod);
    if (!p) { E.pitido(false); apagarCam(); pintar(); abrir({ k: 'producto', cod }); return; }
    const ok = sumar(p.id); E.pitido(ok);
    if (cam) {
      cam.ultimo = p.id; ultimo();
      if (ok) { const m = $('#marco'); m.classList.add('si'); clearTimeout(cam.t); cam.t = setTimeout(() => m.classList.remove('si'), 450); }
      const a = $('#avc'); if (a) a.textContent = ok ? 'Agregado. Pase el siguiente' : 'No hay más en stock';
    } else { if (U.vista !== 'vender') ir('vender'); else repintarVenta(); if (ok) avisar(p.n + ' agregado'); }
  }
  async function foto(f) {
    avisar('Leyendo la foto…');
    try {
      const c = await E.leerFoto(f);
      if (c) { quitarAviso(); leido(c); } else { E.pitido(false); avisar('No se ve bien el código. Acérquese más, con buena luz, y pruebe otra vez.', 4200); }
    } catch { avisar('No se pudo leer la foto. Revise su conexión y pruebe otra vez.', 4200); }
  }

  let reloj;
  function quitarAviso() { clearTimeout(reloj); const a = $('.aviso'); if (a) a.remove(); }
  function avisar(t, ms) { quitarAviso(); const a = document.createElement('div'); a.className = 'aviso'; a.setAttribute('role', 'status'); a.textContent = t; document.body.appendChild(a); reloj = setTimeout(quitarAviso, ms || 2600); }

  /* ---------- acciones ---------- */
  const A = {
    ir: (b) => ir(b.dataset.v),
    verclave: (b) => { const i = $('#ic'), v = i.type === 'password'; i.type = v ? 'text' : 'password'; b.innerHTML = ic(v ? 'ocultar' : 'ver'); b.setAttribute('aria-label', v ? 'Ocultar contraseña' : 'Mostrar contraseña'); },
    llenar: (b) => { $('#iu').value = b.dataset.u; $('#ic').value = USUARIOS[b.dataset.u].clave; },
    cat: (b) => { U.cat = b.dataset.c; const x = $('.cats').scrollLeft; vVender(); $('.cats').scrollLeft = x; },
    catP: (b) => { U.catP = b.dataset.c; const x = $('.cats').scrollLeft; vProductos(); $('.cats').scrollLeft = x; },
    sumar: (b) => { if (D.cierre) { ocupado(); return; } if (sumar(b.dataset.id)) repintarVenta(); },
    restar: (b) => { restar(b.dataset.id); repintarVenta(); },
    vaciar: () => { D.carro = []; guardar(); pintar(); },
    cobrar: () => { if (D.cierre) { ocupado(); ir('caja'); return; } if (D.carro.length) { U.recibe = ''; abrir({ k: 'cobro' }); } },
    pago: (b) => { U.pago = b.dataset.p; hoja(); },
    billete: (b) => { U.recibe = String(b.dataset.m).replace('.', ','); hoja(); },
    confirmar,
    otra: () => { cerrarHoja(); ir('vender'); },
    cerrar: cerrarHoja,
    nuevoP: () => abrir({ k: 'producto' }),
    editar: (b) => abrir({ k: 'producto', id: b.dataset.id }),
    guardarP: (b) => guardarP(!!b.dataset.vender),
    borrarP: () => { const h = U.hoja; if (!h.seguro) { h.seguro = true; const b = $('[data-a=borrarP]'); b.textContent = 'Toque otra vez para eliminar'; return; } D.prods = D.prods.filter((p) => p.id !== h.id); D.carro = D.carro.filter((c) => c.id !== h.id); guardar(); cerrarHoja(); pintar(); avisar('Producto eliminado'); },
    cliente: (b) => abrir({ k: 'cliente', id: b.dataset.id }),
    nuevoC: () => abrir({ k: 'clienteNuevo' }),
    guardarC: () => { const n = $('#cn').value.trim(); if (!n) { avisar('Falta el nombre'); $('#cn').focus(); return; } D.clientes.push({ id: 'c' + Date.now(), n: n.slice(0, 60), cel: $('#cc').value.replace(/\D/g, ''), mov: [] }); guardar(); cerrarHoja(); pintar(); avisar('Cliente guardado'); },
    abono: (b) => { $('#pag').value = String(b.dataset.m).replace('.', ','); },
    cobrarF: () => { const c = D.clientes.find((x) => x.id === U.hoja.id), m = r2(num($('#pag').value)); if (D.cierre) { ocupado(); return; } if (!(m > 0)) { avisar('Escriba cuánto paga'); $('#pag').focus(); return; } if (m > deuda(c)) { avisar('Debe solo ' + bs(deuda(c))); return; } const t = Date.now(); c.mov.push({ t, m: -m, d: m === deuda(c) ? 'Pagó todo' : 'Pagó una parte' }); D.pagos.push({ t, m }); guardar(); pintar(); hoja(); avisar('Pago de ' + bs(m) + ' registrado'); },
    ejemplo: () => { const e = esperado(); let x = r2(FONDO_CAJA + e.ef + e.pagos - 10); D.conteo = {}; DEN.forEach((d) => { const k = Math.floor(r2(x) / d + 1e-9); if (k) { D.conteo[d] = String(k); x = r2(x - k * d); } }); D.qrDecl = String(e.qr).replace('.', ','); guardar(); vCaja(); avisar('Ejemplo con Bs 10 menos, para ver la diferencia'); },
    cerrarCaja: () => { const e = esperado(); D.cierre = { t: Date.now(), quien: yo().n, ef: contado(), qr: r2(num(D.qrDecl) || 0), debeEf: r2(FONDO_CAJA + e.ef + e.pagos), debeQr: e.qr, ventasEf: e.ef, pagos: e.pagos, fi: e.fi }; guardar(); ir('caja'); },
    abrirCaja: () => { Object.assign(D, { cierre: null, conteo: {}, qrDecl: '', abre: Date.now() }); guardar(); ir('vender'); avisar('Caja abierta con ' + bs(FONDO_CAJA)); },
    menu: () => abrir({ k: 'menu' }),
    marca: () => abrir({ k: 'marca' }),
    creditos: () => abrir({ k: 'creditos' }),
    ponerQr: (b) => abrir({ k: 'ponerQr', volver: !!b.dataset.volver }),
    volverCobro: () => abrir({ k: 'cobro' }),
    quitarQr: () => { D.qr = ''; guardar(); hoja(); avisar('QR quitado'); },
    guardarM: () => { D.nombre = $('#fnom').value.trim() || D.nombre; guardar(); cerrarHoja(); pintar(); avisar('Listo, ya tiene la marca del negocio'); },
    quitarLogo: () => { D.logo = ''; guardar(); pintar(); hoja(); },
    reiniciar: () => { if (!U.hoja.seguro) { U.hoja.seguro = true; hoja(); return; } const s = D.sesion; D = nuevo(); D.sesion = s; guardar(); ir(MENU()[0][0]); avisar('Datos de ejemplo otra vez'); },
    salir: () => { D.sesion = ''; guardar(); U.hoja = null; vIngreso(); },
    escanear: () => { cerrarHoja(); escanear('venta'); },
    escanCampo: () => escanear('campo'),
    cerrarCam: () => { const v = cam.modo === 'venta'; apagarCam(); if (v) pintar(); },
    terminarCam: () => { const v = cam.modo === 'venta'; apagarCam(); if (v) { ir('vender'); if (D.carro.length) A.cobrar(); } },
    reintentar: () => { $('#sin').hidden = true; $('#avc').textContent = 'Encendiendo la cámara…'; encender(); },
    luz: async (b) => { cam.luz = !cam.luz; try { await cam.linterna(cam.luz); b.classList.toggle('on', cam.luz); } catch { cam.luz = false; b.hidden = true; } },
    camSumar: () => { if (!sumar(cam.ultimo)) avisar('No hay más en stock'); ultimo(); },
    camRestar: () => { restar(cam.ultimo); if (!enCarro(cam.ultimo)) cam.ultimo = null; ultimo(); },
    codigo: () => { const m = cam.modo; apagarCam(); if (m === 'campo') { $('#fcod').focus(); return; } pintar(); abrir({ k: 'codigo' }); $('#cman').focus(); },
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]');
    if (b) { if (!b.disabled) A[b.dataset.a](b); return; }
    if (e.target.hasAttribute('data-velo')) cerrarHoja();
  });
  document.addEventListener('submit', (e) => {
    e.preventDefault();
    if (e.target.id === 'fIng') ingresar();
    if (e.target.id === 'fCod') { const c = E.normal($('#cman').value.replace(/\D/g, '')); if (c.length < 4) { avisar('Escriba el código completo'); return; } cerrarHoja(); leido(c); }
  });
  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t.id === 'q') { U.q = t.value; $('#rej').innerHTML = rejilla(); }
    else if (t.id === 'qP') { U.qP = t.value; $('#lisP').innerHTML = listaP(); }
    else if (t.id === 'rec') { U.recibe = t.value; $('#vue').innerHTML = vuelto(num(t.value) || 0, totalCarro()); $('#conf').disabled = !puedeCobrar(); }
    else if (t.id === 'ncn') $('#conf').disabled = !puedeCobrar();
    else if (t.dataset.den) { t.value = t.value.replace(/\D/g, ''); D.conteo[t.dataset.den] = t.value; $('#cont').textContent = bs(contado()); guardar(); }
    else if (t.id === 'qrd') { D.qrDecl = t.value; guardar(); }
    else if (t.id === 'ccel') { D.clientes.find((c) => c.id === U.hoja.id).cel = t.value.replace(/\D/g, ''); guardar(); }
  });
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.id === 'cli') { U.cli = t.value; hoja(); if (U.cli === 'nuevo') $('#ncn').focus(); }
    else if (t.id === 'fcam' && t.files[0]) { const f = t.files[0]; t.value = ''; foto(f); }
    else if ((t.id === 'pfcam' || t.id === 'pfgal') && t.files[0]) {
      const f = t.files[0], h = U.hoja, url = URL.createObjectURL(f), im = new Image(); t.value = '';
      im.onload = () => { // recorte cuadrado de 280 px: unos 15 KB por foto
        const l = Math.min(im.naturalWidth, im.naturalHeight), c = document.createElement('canvas'), x = c.getContext('2d');
        c.width = c.height = 280; x.fillStyle = '#fff'; x.fillRect(0, 0, 280, 280);
        x.drawImage(im, (im.naturalWidth - l) / 2, (im.naturalHeight - l) / 2, l, l, 0, 0, 280, 280); URL.revokeObjectURL(url);
        h.foto = c.toDataURL('image/jpeg', 0.8);
        if (U.hoja === h && $('#pfoto')) $('#pfoto').innerHTML = imagen({ foto: h.foto });
      };
      im.onerror = () => { URL.revokeObjectURL(url); avisar('No se pudo abrir esa imagen'); };
      im.src = url;
    }
    else if (t.id === 'fqr' && t.files[0]) {
      const h = U.hoja, url = URL.createObjectURL(t.files[0]), im = new Image(); t.value = '';
      im.onload = () => { // se guarda entero, sin recortar, para que el banco lo pueda leer
        const c = document.createElement('canvas'), x = c.getContext('2d'), w = im.naturalWidth || 800, a = im.naturalHeight || 800, k = Math.min(1, 1000 / Math.max(w, a));
        c.width = Math.round(w * k); c.height = Math.round(a * k); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        const antes = D.qr; D.qr = c.toDataURL('image/jpeg', 0.92);
        if (!guardar()) { D.qr = antes; guardar(); avisar('No se pudo guardar: este equipo ya no tiene espacio', 4200); return; }
        if (U.hoja !== h) return;
        if (h.volver) abrir({ k: 'cobro' }); else hoja();
        avisar('QR guardado');
      };
      im.onerror = () => { URL.revokeObjectURL(url); avisar('No se pudo abrir esa imagen'); };
      im.src = url;
    }
    else if (t.id === 'flogo' && t.files[0]) {
      const nombre = $('#fnom').value, url = URL.createObjectURL(t.files[0]), im = new Image();
      im.onload = () => { // se achica a 320 px para que quepa en el celular
        const c = document.createElement('canvas'), k = Math.min(1, 320 / Math.max(im.naturalWidth || 320, im.naturalHeight || 320));
        c.width = Math.max(1, Math.round((im.naturalWidth || 320) * k)); c.height = Math.max(1, Math.round((im.naturalHeight || 320) * k));
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        D.logo = c.toDataURL('image/png'); guardar(); pintar(); hoja(); $('#fnom').value = nombre;
      };
      im.onerror = () => { URL.revokeObjectURL(url); avisar('No se pudo abrir esa imagen'); };
      im.src = url;
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (cam) A.cerrarCam(); else if (U.hoja) cerrarHoja(); }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('label[tabindex]')) { e.preventDefault(); e.target.click(); }
    if (e.key === 'Enter' && e.target.id === 'rec' && puedeCobrar()) confirmar();
    if (e.key === 'Enter' && e.target.id === 'q') { const p = porCodigo(E.normal(U.q.trim())); if (p) { U.q = ''; leido(p.cod); } }
    if (e.key === 'Tab' && (U.hoja || cam)) { // el foco no sale de la ventana abierta
      const z = document.querySelectorAll((cam ? '.cam' : '.hoja') + ' :is(a,button,input,select,label[tabindex]):not([disabled]):not([hidden])');
      if (!z.length) return; const a = z[0], u = z[z.length - 1];
      if (e.shiftKey && (document.activeElement === a || document.activeElement.classList.contains('hoja'))) { e.preventDefault(); u.focus(); } else if (!e.shiftKey && document.activeElement === u) { e.preventDefault(); a.focus(); }
    }
  });
  // Lector USB: funciona en cualquier pantalla mientras haya sesión.
  E.teclado((cod, crudo, en) => {
    if (!D.sesion) return false;
    if (en && en.id === 'fcod') { en.value = cod; return true; }
    if (U.hoja && U.hoja.k !== 'cobro') return false;
    if (en && 'value' in en && en.value.endsWith(crudo)) { en.value = en.value.slice(0, -crudo.length); if (en.id === 'q') U.q = en.value; if (en.id === 'qP') U.qP = en.value; if (en.id === 'rec') U.recibe = en.value; }
    leido(cod); return true;
  });
  document.addEventListener('visibilitychange', () => { if (!cam || cam.modo !== 'venta') return; if (document.hidden) E.apagar($('#vid')); else encender(); });
  window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (D.sesion && h !== U.vista && MENU().some((m) => m[0] === h)) ir(h); });

  abrirDatos();
  const h = location.hash.slice(1);
  if (D.sesion && USUARIOS[D.sesion]) ir(h || MENU()[0][0]); else { D.sesion = ''; vIngreso(); }
})();
