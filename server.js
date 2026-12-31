// Servidor de archivos de la demo. No necesita instalar nada: solo Node.
const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const RAIZ = path.join(__dirname, 'public');
const PUERTO = process.env.PORT || 3000;
const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.txt': 'text/plain; charset=utf-8',
};
const cache = new Map();

function leer(archivo) {
  const { mtimeMs } = fs.statSync(archivo);
  const guardado = cache.get(archivo);
  if (guardado && guardado.mtimeMs === mtimeMs) return guardado;
  const cuerpo = fs.readFileSync(archivo);
  const ext = path.extname(archivo);
  const nuevo = { mtimeMs, cuerpo, gzip: ext === '.png' || ext === '.jpg' ? null : zlib.gzipSync(cuerpo), tipo: TIPOS[ext] || 'application/octet-stream' };
  cache.set(archivo, nuevo);
  return nuevo;
}

http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405).end(); return; }
  let ruta;
  try { ruta = decodeURIComponent(req.url.split('?')[0]); } catch { res.writeHead(400).end(); return; }
  if (ruta === '/salud') { res.writeHead(200, { 'Content-Type': 'text/plain' }).end('ok'); return; }
  if (ruta.endsWith('/')) ruta += 'index.html';
  const archivo = path.normalize(path.join(RAIZ, ruta));
  if (!archivo.startsWith(RAIZ + path.sep)) { res.writeHead(403).end(); return; }
  let a;
  try { a = leer(archivo); } catch { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('No encontrado'); return; }
  const cab = {
    'Content-Type': a.tipo,
    'Cache-Control': ruta.startsWith('/vendor/') ? 'public, max-age=604800' : 'no-cache',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'no-referrer',
    'Permissions-Policy': 'camera=(self), microphone=(), geolocation=()',
    Vary: 'Accept-Encoding',
  };
  let cuerpo = a.cuerpo;
  if (a.gzip && /\bgzip\b/.test(req.headers['accept-encoding'] || '')) { cuerpo = a.gzip; cab['Content-Encoding'] = 'gzip'; }
  cab['Content-Length'] = cuerpo.length;
  res.writeHead(200, cab);
  res.end(req.method === 'HEAD' ? undefined : cuerpo);
}).listen(PUERTO, () => console.log('Demo de abarrotes en el puerto ' + PUERTO));
