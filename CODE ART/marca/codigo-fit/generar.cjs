// Dibuja la foto de perfil y las portadas de Código Fit. Uso: node marca/codigo-fit/generar.cjs
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const LIMA = '#C8FF3E', TINTA = '#0C1712', CREMA = '#FFF6E3';
const f = n => fs.readFileSync(path.join(__dirname, '../../letra', n)).toString('base64');
const css = `@font-face{font-family:F;font-weight:800;src:url(data:font/ttf;base64,${f('Figtree-ExtraBold.ttf')})}
@font-face{font-family:F;font-weight:500;src:url(data:font/ttf;base64,${f('Figtree-Medium.ttf')})}*{margin:0}svg{display:block}text{font-family:F}`;

// El símbolo </>: la barra del medio es una mancuerna. Centrado en 0,0; mide unos 850 de ancho.
const simbolo = (chev, pesa) => `
<g fill="none" stroke="${chev}" stroke-width="80" stroke-linecap="round" stroke-linejoin="round">
<path d="M-265-140L-385 0L-265 140"/><path d="M265-140L385 0L265 140"/></g>
<g fill="${pesa}" transform="rotate(20)">
<rect x="-31" y="-150" width="62" height="300"/>
${[-1, 1].map(s => `<g transform="scale(1 ${s})"><rect x="-118" y="104" width="236" height="74" rx="22"/><rect x="-80" y="194" width="160" height="62" rx="20"/><rect x="-31" y="250" width="62" height="42" rx="14"/></g>`).join('')}</g>`;

const rad = (n, fn) => Array.from({ length: n }, (_, i) => fn(i * 360 / n, i)).join('');
const cara = {
  sandia: `<circle r="100" fill="#2FA24A"/><circle r="91" fill="#E9F7C8"/><circle r="84" fill="#FF4D5A"/><circle r="50" fill="#FF6670"/>
    ${rad(14, a => `<ellipse cx="0" cy="-66" rx="3.6" ry="7" fill="#33131A" transform="rotate(${a})"/>`)}`,
  naranja: `<circle r="100" fill="#FF8A1F"/><circle r="92" fill="#FFEBC4"/>
    ${rad(10, a => `<path d="M0-22L15-72Q0-86-15-72Z" fill="#FFA033" stroke="#FFA033" stroke-width="6" stroke-linejoin="round" transform="rotate(${a})"/>`)}`,
  kiwi: `<circle r="100" fill="#8A6236"/><circle r="93" fill="#8FD13B"/><circle r="66" fill="#A9E052"/><circle r="32" fill="#F6F8D2"/>
    ${rad(18, a => `<ellipse cx="0" cy="-47" rx="3.4" ry="7.5" fill="#1F2A12" transform="rotate(${a})"/>`)}`,
};
const canto = { sandia: ['#2FA24A', '#1B6B31'], naranja: ['#FF8A1F', '#C75A08'], kiwi: ['#8A6236', '#5B3E20'] };
const K = .42;
// Un disco de fruta: canto con grosor + cara a la derecha
const disco = (t, x, r, g) => { const rx = r * K; return `<g transform="translate(${x} 0)">
<path d="M${-g}${-r}A${rx} ${r} 0 0 0 ${-g} ${r}L0 ${r}L0 ${-r}Z" fill="url(#c-${t})"/>
<g transform="scale(${r / 100 * K} ${r / 100})">${cara[t]}</g></g>`; };
const tubo = (x1, x2, h) => `<rect x="${x1}" y="${-h / 2}" width="${x2 - x1}" height="${h}" fill="url(#acero)"/>`;
const defs = `<defs><linearGradient id="acero" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FA09A"/><stop offset=".3" stop-color="#F4FAF7"/><stop offset=".6" stop-color="#A9B8B2"/><stop offset="1" stop-color="#4E5E58"/></linearGradient>
${Object.entries(canto).map(([t, [a, b]]) => `<linearGradient id="c-${t}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`).join('')}
<radialGradient id="luz"><stop offset="0" stop-color="#2C6B3F" stop-opacity=".75"/><stop offset="1" stop-color="#2C6B3F" stop-opacity="0"/></radialGradient></defs>`;
// Barra con discos de fruta. De -330 a 330 aprox.
const barra = `${tubo(-352, -300, 26)}${disco('kiwi', -272, 88, 30)}${disco('naranja', -226, 122, 34)}${disco('sandia', -178, 158, 38)}
${tubo(-178, 160, 20)}${disco('sandia', 190, 158, 38)}${disco('naranja', 246, 122, 34)}${disco('kiwi', 296, 88, 30)}${tubo(296, 362, 26)}<ellipse cx="362" rx="6" ry="13" fill="#DCE6E1"/>`;

const portada = (W, H, k, dx) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${defs}
<rect width="100%" height="100%" fill="${TINTA}"/>
<g transform="translate(${W / 2} ${H / 2}) scale(${k})">
<circle cx="${dx}" r="620" fill="url(#luz)"/>
<g transform="translate(${dx} 0) rotate(-14) scale(.98)">${barra}</g>
<text x="-740" y="18" font-weight="800" font-size="150" letter-spacing="-5" fill="${CREMA}">Código <tspan fill="${LIMA}">Fit</tspan></text>
<text x="-733" y="98" font-weight="500" font-size="49" fill="${CREMA}">Descifra cómo funciona tu cuerpo</text></g></svg>`;

const perfil = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080"><rect width="1080" height="1080" fill="${LIMA}"/><g transform="translate(540 540) scale(1.02)">${simbolo(TINTA, TINTA)}</g></svg>`;
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  const sacar = async (svg, w, h, out) => { await p.setViewportSize({ width: w, height: h }); await p.setContent(`<style>${css}</style>${svg}`); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: out }); };
  const d = n => path.join(__dirname, n);
  await sacar(perfil, 1080, 1080, d('foto-de-perfil.png'));
  await sacar(portada(2560, 1440, 1, 400), 2560, 1440, d('portada-youtube.png'));
  await sacar(portada(1640, 924, 1, 400), 1640, 924, d('portada-facebook.png'));
  if (process.argv[2]) { // hoja de control: recortes reales de cada red
    const u = n => 'data:image/png;base64,' + fs.readFileSync(d(n)).toString('base64');
    const c = s => `<img src="${u('foto-de-perfil.png')}" style="width:${s}px;border-radius:50%;margin:10px">`;
    const r = (n, w, a) => `<div style="width:${w}px;aspect-ratio:${a};background:url(${u(n)}) center/cover;margin:10px"></div>`;
    const y = `<div style="width:773px;height:212px;background:url(${u('portada-youtube.png')}) center/1280px;margin:10px"></div>`;
    await sacar(`<div style="background:#fff">${c(260)}${c(96)}${c(40)}${r('portada-facebook.png', 851, '851/315')}${r('portada-facebook.png', 640, '16/9')}${r('portada-youtube.png', 1100, '2560/423')}${y}</div>`, 1140, 1420, process.argv[2]);
  }
  await b.close();
})();
