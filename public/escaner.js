/* Escáner de códigos de barras: cámara en vivo, foto y lector USB (que escribe como un teclado). */
(function () {
  'use strict';
  const FORMATOS = ['EAN13', 'EAN8', 'UPCA', 'UPCE', 'Code128'];
  // Un UPC de 12 dígitos y su versión EAN con un 0 delante son el mismo producto.
  const normal = (t) => { const c = String(t || '').trim(); return /^0\d{12}$/.test(c) ? c.slice(1) : c; };

  const cargar = (src) => new Promise((ok, mal) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { s.remove(); mal(new Error('No cargó ' + src)); }; document.head.appendChild(s); });
  let motor = null;
  function preparar() {
    if (!motor) {
      motor = (async () => {
        if (!window.ZXingWASM) await cargar('vendor/zxing-lector.js');
        if (!window.ZXING_MOTOR) await cargar('vendor/zxing-motor.js');
        const bin = Uint8Array.from(atob(window.ZXING_MOTOR), (c) => c.charCodeAt(0));
        window.ZXING_MOTOR = null;
        await window.ZXingWASM.prepareZXingModule({ overrides: { wasmBinary: bin.buffer }, fireImmediately: true });
      })();
      motor.catch(() => { motor = null; });
    }
    return motor;
  }
  async function leer(img, afondo) {
    const r = await window.ZXingWASM.readBarcodes(img, { formats: FORMATOS, tryHarder: true, tryRotate: true, tryInvert: false, tryDownscale: !!afondo, maxNumberOfSymbols: 1 });
    return r[0] && r[0].isValid !== false && r[0].text ? normal(r[0].text) : '';
  }

  const lienzo = document.createElement('canvas');
  const cx = lienzo.getContext('2d', { willReadFrequently: true });

  async function leerFoto(archivo) {
    await preparar();
    const url = URL.createObjectURL(archivo);
    try {
      const im = await new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = url; });
      for (const max of [1400, 2400, 800]) {
        const e = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight));
        lienzo.width = Math.round(im.naturalWidth * e); lienzo.height = Math.round(im.naturalHeight * e);
        cx.drawImage(im, 0, 0, lienzo.width, lienzo.height);
        const c = await leer(cx.getImageData(0, 0, lienzo.width, lienzo.height), true);
        if (c) return c;
      }
      return '';
    } finally { URL.revokeObjectURL(url); }
  }

  /* Cámara. Un producto se cuenta una vez; para contarlo de nuevo hay que retirarlo y volver a ponerlo. */
  let sesion = 0, flujo = null;
  async function encender(video, alLeer) {
    const yo = ++sesion;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('sin-camara');
    const listo = preparar();
    listo.catch(() => {});
    const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } });
    if (yo !== sesion) { s.getTracks().forEach((t) => t.stop()); return null; }
    flujo = s;
    video.srcObject = s;
    await video.play().catch(() => {});
    try { await listo; } catch { if (yo === sesion) apagar(video); throw new Error('sin-motor'); }
    if (yo !== sesion) return null;
    const pista = s.getVideoTracks()[0];
    const cap = pista.getCapabilities ? pista.getCapabilities() : {};
    if (cap.focusMode && cap.focusMode.includes('continuous')) pista.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }).catch(() => {});

    let previo = '', enVista = '', ultimaVez = 0;
    (async () => {
      while (yo === sesion) {
        if (video.readyState >= 2 && video.videoWidth) {
          // Solo la franja central: más rápido y evita leer el producto de al lado.
          const w = video.videoWidth, h = video.videoHeight, vertical = h > w;
          const aw = Math.round(w * (vertical ? 0.94 : 0.8)), ah = Math.round(h * (vertical ? 0.42 : 0.7));
          const e = Math.min(1, 960 / aw);
          lienzo.width = Math.round(aw * e); lienzo.height = Math.round(ah * e);
          cx.drawImage(video, (w - aw) / 2, (h - ah) / 2, aw, ah, 0, 0, lienzo.width, lienzo.height);
          let c = '';
          try { c = await leer(cx.getImageData(0, 0, lienzo.width, lienzo.height)); } catch { /* cuadro ilegible */ }
          if (yo !== sesion) return;
          const ya = performance.now();
          if (enVista && ya - ultimaVez > 900) enVista = '';
          if (c) {
            if (c === enVista) ultimaVez = ya;
            else if (c === previo) { enVista = c; ultimaVez = ya; alLeer(c); }
            previo = c;
          }
        }
        await new Promise((r) => setTimeout(r, 60));
      }
    })();
    return { linterna: cap.torch ? (on) => pista.applyConstraints({ advanced: [{ torch: on }] }) : null };
  }
  function apagar(video) {
    sesion++;
    if (flujo) flujo.getTracks().forEach((t) => t.stop());
    flujo = null;
    if (video) video.srcObject = null;
  }

  /* Lector USB o Bluetooth: escribe los números muy rápido y termina con Enter. */
  function teclado(alLeer) {
    let buf = '', t = 0;
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      const ya = performance.now();
      if (ya - t > 80) buf = '';
      t = ya;
      if (/^\d$/.test(e.key)) { buf += e.key; return; }
      if (e.key === 'Enter' && buf.length >= 8) { const c = buf; buf = ''; if (alLeer(normal(c), c, e.target)) { e.preventDefault(); e.stopPropagation(); } } else if (e.key.length === 1) buf = '';
    }, true);
  }

  let audio = null;
  function pitido(bien) {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
      const o = audio.createOscillator(), g = audio.createGain();
      o.frequency.value = bien ? 1180 : 320; o.type = 'square';
      g.gain.setValueAtTime(0.06, audio.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + (bien ? 0.12 : 0.3));
      o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + 0.32);
    } catch { /* sin sonido */ }
    if (navigator.vibrate) try { navigator.vibrate(bien ? 60 : [60, 60, 60]); } catch { /* sin vibración */ }
  }

  window.ESCANER = { preparar, encender, apagar, leerFoto, teclado, pitido, normal };
})();
