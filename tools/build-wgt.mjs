// Pakuje dist/ jako osobną aplikację telewizora (.wgt). Na podstawie tools/build-wgt.mjs ze Stremio Kai 7M (GPL-3.0).
// Po co: TizenBrew otwiera moduł jako stronę z 127.0.0.1, gdzie nie ma odtwarzacza Samsunga (AVPlay, Dolby 5.1).
// Zainstalowana aplikacja go ma. Program w tle jest zawsze ten z pakietu: niczego nie dociąga z internetu.
//
// npm run build && node tools/build-wgt.mjs   → out/StremioLektor.wgt
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const out = path.join(root, 'out');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

const PACKAGE_ID = 'LektorSt51'; // 10 liter i cyfr (wymóg Tizen)
const APP_ID = PACKAGE_ID + '.StremioLektor';
const SERVICE_ID = PACKAGE_ID + '.Service';
const LEGACY = process.argv.indexOf('--legacy') >= 0;
const version = String(pkg.version || '1.0.0').replace(/[^0-9.].*$/, '') || '1.0.0';

if (JSON.parse(fs.readFileSync(path.join(dist, 'build.json'), 'utf8')).version !== version) throw new Error('inna wersja w appinfo.json i package.json');
const config = `<?xml version="1.0" encoding="UTF-8"?>
<widget xmlns:tizen="http://tizen.org/ns/widgets" xmlns="http://www.w3.org/ns/widgets" id="https://github.com/amaremusica/stremio-lektor-tv" version="${version}" viewmodes="maximized">
    <access origin="*" subdomains="true"></access>
    <tizen:application id="${APP_ID}" package="${PACKAGE_ID}" required_version="3.0"/>
    <content src="index.html"/>
    <feature name="http://tizen.org/feature/screen.size.all"/>
${LEGACY ? '' : '    <feature name="http://tizen.org/feature/web.service"/>' + String.fromCharCode(10)}    <icon src="icon.png"/>
    <name>Stremio z lektorem</name>
    <tizen:metadata key="http://samsung.com/tv/metadata/prelaunch.support" value="false"/>
    <tizen:privilege name="http://tizen.org/privilege/internet"/>
    <tizen:privilege name="http://tizen.org/privilege/tv.inputdevice"/>
${LEGACY ? '' : `    <tizen:privilege name="http://tizen.org/privilege/application.launch"/>
    <tizen:privilege name="http://developer.samsung.com/privilege/network.public"/>
    <tizen:privilege name="http://developer.samsung.com/privilege/productinfo"/>
`}    <tizen:profile name="tv-samsung"/>
${LEGACY ? '' : `    <tizen:service id="${SERVICE_ID}">
        <tizen:content src="service/remote-service.js"/>
        <tizen:name>StremioLektorService</tizen:name>
        <tizen:description>Lektor i pilot w telefonie</tizen:description>
    </tizen:service>
`}    <tizen:setting screen-orientation="landscape" context-menu="disable" background-support="disable" encryption="disable" install-location="auto" hwkey-event="enable"/>
</widget>
`;

const files = [];
function add(name, data) {
  files.push({ name: name, data: Buffer.isBuffer(data) ? data : Buffer.from(data, 'utf8') });
}

add('config.xml', config);
// AVPlay draws through an <object type="application/avplayer">: allow it in the installed app.
const html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8').replace("object-src 'none'", 'object-src *');
add('index.html', html);
['loader.js', 'app.js', 'app.css', 'build.json', 'icon.png', 'largeIcon.png'].forEach((f) => {
  const p = path.join(dist, f);
  if (fs.existsSync(p)) add(f, fs.readFileSync(p));
});
['fonts', 'seasons', 'avatars', 'collections'].forEach((folder) => {
  (function walk(dir, rel) {
    if (!fs.existsSync(dir)) return;
    fs.readdirSync(dir).forEach((f) => {
      const p = path.join(dir, f);
      const r = rel + '/' + f;
      if (fs.statSync(p).isDirectory()) walk(p, r);
      else add(r.slice(1), fs.readFileSync(p));
    });
  })(path.join(dist, folder), '/' + folder);
});
// Program w tle: ten sam plik, który uruchamia TizenBrew, plus wejścia wymagane przez usługę Tizen.
if (!LEGACY) add('service/bundled.js', fs.readFileSync(path.join(dist, 'remote-service.js')));
if (!LEGACY) add('service/remote-service.js', `'use strict';
module.exports.onStart = function () {};
module.exports.onRequest = function () {};
module.exports.onExit = function () {};
require('./bundled.js');
`);

// Podpis: WGT_AUTOR i WGT_DYSTRYBUTOR wskazują pliki PEM (klucz + certyfikaty), trzymane poza repozytorium.
if (process.env.WGT_AUTOR && process.env.WGT_DYSTRYBUTOR) {
  const { podpis } = await import('./podpis.mjs');
  const wczytaj = (plik) => {
    const pem = fs.readFileSync(plik, 'utf8');
    const klucz = crypto.createPrivateKey(pem);
    const c = pem.match(/-----BEGIN CERTIFICATE-----[\s\S]*?-----END CERTIFICATE-----/g).map((x) => new crypto.X509Certificate(x));
    return { klucz: klucz, certy: c.sort((x, y) => y.checkPrivateKey(klucz) - x.checkPrivateKey(klucz)) };
  };
  const au = wczytaj(process.env.WGT_AUTOR);
  const dy = wczytaj(process.env.WGT_DYSTRYBUTOR);
  files.unshift({ name: 'author-signature.xml', data: Buffer.from(podpis('AuthorSignature', files, au.klucz, au.certy)) });
  files.unshift({ name: 'signature1.xml', data: Buffer.from(podpis('DistributorSignature', files, dy.klucz, dy.certy)) });
}

// ---------- Minimal ZIP writer (deflate) ----------
const CRC = new Int32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c;
});
function crc32(buf) {
  let c = -1;
  for (let i = 0; i < buf.length; i++) c = CRC[(c ^ buf[i]) & 255] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}
const local = [];
const central = [];
let offset = 0;
files.forEach((f) => {
  const name = Buffer.from(f.name, 'utf8');
  const comp = zlib.deflateRawSync(f.data);
  const crc = crc32(f.data);
  const h = Buffer.alloc(30);
  h.writeUInt32LE(0x04034b50, 0);
  h.writeUInt16LE(20, 4);
  h.writeUInt16LE(0x0800, 6); // UTF-8 names
  h.writeUInt16LE(8, 8);
  h.writeUInt32LE(crc, 14);
  h.writeUInt32LE(comp.length, 18);
  h.writeUInt32LE(f.data.length, 22);
  h.writeUInt16LE(name.length, 26);
  local.push(h, name, comp);
  const c = Buffer.alloc(46);
  c.writeUInt32LE(0x02014b50, 0);
  c.writeUInt16LE(20, 4);
  c.writeUInt16LE(20, 6);
  c.writeUInt16LE(0x0800, 8);
  c.writeUInt16LE(8, 10);
  c.writeUInt32LE(crc, 16);
  c.writeUInt32LE(comp.length, 20);
  c.writeUInt32LE(f.data.length, 24);
  c.writeUInt16LE(name.length, 28);
  c.writeUInt32LE(offset, 42);
  central.push(c, name);
  offset += h.length + name.length + comp.length;
});
const cd = Buffer.concat(central);
const end = Buffer.alloc(22);
end.writeUInt32LE(0x06054b50, 0);
end.writeUInt16LE(files.length, 8);
end.writeUInt16LE(files.length, 10);
end.writeUInt32LE(cd.length, 12);
end.writeUInt32LE(offset, 16);
fs.mkdirSync(out, { recursive: true });
const target = path.join(out, LEGACY ? 'StremioLektor-legacy.wgt' : 'StremioLektor.wgt');
fs.writeFileSync(target, Buffer.concat(local.concat([cd, end])));
console.log('[wgt] ' + path.relative(root, target) + ' (' + files.length + ' files, app id ' + APP_ID + ')');
