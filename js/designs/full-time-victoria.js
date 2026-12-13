/**
 * DISEÑO · FULL TIME · VICTORIA
 * Cartel de resultado para los días que se gana: fondo oro liso, marcador gigante en colores planos
 * (gana = negro, pierde = crema) y el jugador en blanco y negro —salvo el dorsal dorado— entre los dos números. Debajo, los
 * escudos y los goleadores con un balón por gol. Sin degradados, sin líneas.
 * Goleadores: separados por comas; «Habib x2» o «Habib 2» = 2 goles.
 */
import { use, f, width, text, wrap, slug, GOLD, ANTON } from "../core/draw.js";

const W = 1080, H = 1350, M = 64;
const INK = "#0B0B0A", CREAM = "#F6F1E4";
const NUM_TOP = 176, NUM_H = 770, FEET = 1008;

/** "Oier, Habib x2" → [{ name: "OIER", n: 1 }, { name: "HABIB", n: 2 }] (junta repetidos) */
function scorers(s){
  const out = [];
  for (const raw of String(s || "").split(/[,;\n]+/)){
    const t = raw.trim(); if (!t) continue;
    const m = t.match(/^(.*?)\s*(?:[x×(]\s*(\d+)\s*\)?|\s(\d+))$/i);
    const name = (m ? m[1] : t).trim().toUpperCase(), n = m ? Number(m[2] || m[3]) : 1;
    const prev = out.find(o => o.name === name);
    if (prev) prev.n += n; else out.push({ name, n });
  }
  return out;
}

/** Balón plano: disco negro con pentágonos y costuras del color del fondo, sin romper el contorno. */
function ball(ctx, x, y, r){
  const pent = (cx, cy, rad, rot) => { ctx.beginPath(); for (let i = 0; i < 5; i++){ const a = rot + i * Math.PI * .4; ctx.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad); } ctx.closePath(); ctx.fill(); };
  ctx.save();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(x, y, r * .86, 0, Math.PI * 2); ctx.fill(); ctx.clip();
  ctx.fillStyle = ctx.strokeStyle = INK; ctx.lineWidth = r * .13;
  pent(x, y, r * .37, -Math.PI / 2);
  for (let i = 0; i < 5; i++){
    const a = -Math.PI / 2 + i * Math.PI * .4;
    ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * .3, y + Math.sin(a) * r * .3); ctx.lineTo(x + Math.cos(a) * r * .7, y + Math.sin(a) * r * .7); ctx.stroke();
    pent(x + Math.cos(a) * r * .96, y + Math.sin(a) * r * .96, r * .34, a + Math.PI);
  }
  ctx.restore();
}

/**
 * Tono del jugador: blanco y negro con contraste, salvo lo dorado (nombre y dorsal de la segunda
 * equipación), que pasa al oro exacto del cartel. Se calcula una vez por imagen.
 */
const toned = new WeakMap();
function tone(img){
  if (toned.has(img)) return toned.get(img);
  const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
  const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0);
  const id = g.getImageData(0, 0, c.width, c.height), d = id.data, G = [0xD3, 0xB5, 0x2A];
  const st = (p, q, x) => { const t = Math.min(1, Math.max(0, (x - p) / (q - p))); return t * t * (3 - 2 * t); };
  for (let i = 0; i < d.length; i += 4){
    if (!d[i + 3]) continue;
    const r = d[i], gr = d[i + 1], b = d[i + 2], mx = Math.max(r, gr, b), mn = Math.min(r, gr, b), sat = mx ? (mx - mn) / mx : 0;
    const hue = mx === r && mx > mn ? 60 * (gr - b) / (mx - mn) : 999;           // la piel ronda 15-30; el oro, 40-60
    const k = st(35, 41, hue) * (1 - st(62, 70, hue)) * st(.3, .42, sat) * st(62, 105, mx);
    const l = .3 * r + .59 * gr + .11 * b, y = Math.min(250, Math.max(6, (l - 124) * 1.28 + 118));
    for (let n = 0; n < 3; n++) d[i + n] = y * (1 - k) + G[n] * k;
  }
  g.putImageData(id, 0, 0); toned.set(img, c); return c;
}

/** Silueta de la imagen en un color plano (firma en negro, filo del jugador). */
const flats = new WeakMap();
function flat(img, color){
  const m = flats.get(img) || {}; flats.set(img, m);
  if (m[color]) return m[color];
  const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
  const g = c.getContext("2d"); g.drawImage(img, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height);
  return (m[color] = c);
}

/** Filo del color del fondo alrededor del jugador, con los huecos cerrados (entre brazo y cuerpo) rellenos. */
const rims = new WeakMap();
function rim(img, rad){
  if (rims.has(img)) return rims.get(img);
  const HR = 1800, P = 60, w = Math.round(img.width * HR / img.height) + P * 2, h = HR + P * 2, r2 = rad * 2;
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d", { willReadFrequently: true }), sil = flat(img, GOLD);
  for (let i = 0; i < 24; i++){ const a = i * Math.PI / 12; g.drawImage(sil, P + Math.cos(a) * r2, P + Math.sin(a) * r2, w - P * 2, HR); }
  const id = g.getImageData(0, 0, w, h), d = id.data, out = new Uint8Array(w * h), st = [0]; out[0] = 1;
  while (st.length){                                                   // lo que se alcanza desde fuera
    const q = st.pop(), x = q % w, y = q / w | 0;
    for (const [X, Y] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]){
      if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
      const r = Y * w + X; if (!out[r] && d[r * 4 + 3] < 128){ out[r] = 1; st.push(r); }
    }
  }
  for (let q = 0; q < w * h; q++) d[q * 4 + 3] = out[q] ? 0 : 255;
  g.putImageData(id, 0, 0);
  const soft = document.createElement("canvas"); soft.width = w; soft.height = h;   // borde suavizado y color exacto
  const sg = soft.getContext("2d"); sg.filter = "blur(1.2px)"; sg.drawImage(c, 0, 0); sg.filter = "none";
  sg.globalCompositeOperation = "source-in"; sg.fillStyle = GOLD; sg.fillRect(0, 0, w, h);
  const r = { c: soft, P: P / HR }; rims.set(img, r); return r;             // P: margen en alturas de jugador
}

/** Caja real de tinta de un texto en Anton (a 400 px), medida por píxeles. */
const inks = {};
function ink(t){
  if (inks[t]) return inks[t];
  const c = document.createElement("canvas"); c.width = 300 + 260 * t.length; c.height = 600;
  const g = c.getContext("2d", { willReadFrequently: true }); g.font = f(400, 400, ANTON); g.textBaseline = "alphabetic"; g.fillText(t, 100, 500);
  const d = g.getImageData(0, 0, c.width, 600).data; let x0 = 1e4, x1 = 0, y0 = 1e4, y1 = 0;
  for (let y = 0; y < 600; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 127){ x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); }
  return (inks[t] = { l: x0 - 100, r: x1 - 100, t: y0 - 500, b: y1 - 500 });
}

/** Número con la altura exacta pedida, alineado por su tinta a la izquierda o a la derecha. */
function numeral(ctx, t, x, right, color, maxW){
  const b = ink(t), sy = NUM_H / (b.b - b.t), sx = Math.min(sy, maxW / (b.r - b.l));   // con dos cifras se estrecha, no se sale
  ctx.save(); ctx.translate(right ? x - b.r * sx : x - b.l * sx, NUM_TOP - b.t * sy); ctx.scale(sx, sy);
  ctx.font = f(400, 400, ANTON); ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; ctx.fillStyle = color; ctx.fillText(t, 0, 0);
  ctx.restore();
}

export default {
  id: "full-time-victoria",
  name: "Full Time",
  variant: "Victoria",
  category: "Resultado",
  description: "Para cuando se gana: oro liso, marcador gigante, jugador en blanco y negro y los goleadores.",
  thumb: "assets/thumbs/full-time-victoria.jpg",
  size: { w: W, h: H },
  filename: v => `full_time_${slug(v.nL)}_${v.gL}-${v.gV}_${slug(v.nV)}.png`,

  assets: { firma: "assets/img/firma_futbolge.png" },

  fields: [
    { type: "section", title: "Local", fields: [
      { type: "row", fields: [
        { type: "text", id: "nL", label: "Nombre", value: "La Curva de Sansomendi" },
        { type: "number", id: "gL", label: "Goles", value: 2, min: 0, max: 99, narrow: true }
      ]},
      { type: "text", id: "sL", label: "Goleadores", value: "Jon Huici, Rhuan" },
      { type: "image", id: "cL", label: "Escudo (blanco y negro)", src: "assets/img/escudo_sansomendi_bn_hd.png" }
    ]},
    { type: "section", title: "Visitante", fields: [
      { type: "row", fields: [
        { type: "text", id: "nV", label: "Nombre", value: "Futbolge" },
        { type: "number", id: "gV", label: "Goles", value: 3, min: 0, max: 99, narrow: true }
      ]},
      { type: "text", id: "sV", label: "Goleadores", value: "Oier, Habib x2" },
      { type: "image", id: "cV", label: "Escudo (blanco y negro)", src: "assets/img/escudo_futbolge_bn_hd.png" }
    ]},
    { type: "hint", text: "Goleadores separados por comas. Para varios goles del mismo: «Habib x2»." },
    { type: "section", title: "Competición", fields: [
      { type: "checkbox", id: "showComp", label: "Mostrar logo de la competición", value: true },
      { type: "image", id: "comp", label: "Logo de la competición", src: "assets/img/logo_fvfs.png", visibleIf: v => v.showComp }
    ]},
    { type: "section", title: "Jugador", fields: [
      { type: "image", id: "player", label: "Jugador (sube cualquier foto: se recorta solo)", src: "assets/fotos/jugador_oier.webp", cutout: true, cutoutAuto: true,
        cutoutHint: "Al subir una foto normal se quita el fondo automáticamente con IA. Si ya es un PNG sin fondo, se usa tal cual." },
      { type: "range", id: "plSize", label: "Tamaño", value: 100, min: 60, max: 125 },
      { type: "range", id: "plX", label: "Posición horizontal", value: 0, min: -250, max: 250 }
    ]}
  ],

  render(ctx, m){
    use(ctx);
    const v = m.values, I = m.images;
    ctx.fillStyle = GOLD; ctx.fillRect(0, 0, W, H);

    // ── marcador gigante: quien gana, en negro; quien pierde, en crema
    const gL = Number(v.gL || 0), gV = Number(v.gV || 0), nw = 412;
    numeral(ctx, String(gL), M, false, gL >= gV ? INK : CREAM, nw);
    numeral(ctx, String(gV), W - M, true, gV >= gL ? INK : CREAM, nw);

    // ── jugador en blanco y negro entre los números, con un filo del color del fondo
    const img = I.player;
    if (img){
      const h = 900 * (v.plSize ?? 100) / 100, w = img.width * h / img.height;
      const x = W / 2 - w / 2 + Number(v.plX || 0), y = FEET - h, e = rim(img, 4), p = e.P * h;
      ctx.drawImage(e.c, x - p, y - p, w + p * 2, h + p * 2);
      ctx.drawImage(tone(img), x, y, w, h);
    }

    // ── cabecera: logo de la competición y firma, en negro y centrados a la misma altura
    if (v.showComp && I.comp){ const h = 104, w = I.comp.width * h / I.comp.height; ctx.drawImage(flat(I.comp, INK), M, 97 - h / 2, w, h); }
    if (I.firma){ const h = 50, w = I.firma.width * h / I.firma.height; ctx.drawImage(flat(I.firma, INK), W - M - w, 72, w, h); }

    // ── equipos y goleadores, en espejo y sobre las mismas líneas base
    const CR = 148, TOP = 1088;
    const teams = [{ n: v.nL, s: v.sL, c: I.cL, r: false }, { n: v.nV, s: v.sV, c: I.cV, r: true }].map(t => {
      const edge = t.r ? W - M : M, dir = t.r ? -1 : 1, tx = t.c ? edge + dir * (CR + 26) : edge;
      const maxW = W / 2 - 22 - Math.abs(tx - edge) - M, name = String(t.n || "").trim().toUpperCase();
      let np = 44, lines = wrap(name, maxW, f(400, np, ANTON));
      while (np > 22 && (lines.length > 2 || lines.some(l => width(l, f(400, np, ANTON), 1) > maxW))) lines = wrap(name, maxW, f(400, --np, ANTON));
      // que no quede un «DE» colgando al final de la primera línea
      const hang = lines.length === 2 && lines[0].match(/^(.+) (DE|DEL|LA|LOS|LAS|EL)$/);
      if (hang && width(hang[2] + " " + lines[1], f(400, np, ANTON), 1) <= maxW) lines = [hang[1], hang[2] + " " + lines[1]];
      return { ...t, edge, dir, tx, np, lines, list: scorers(t.s), al: t.r ? "right" : "left" };
    });
    const rows = Math.max(1, ...teams.map(t => t.list.length)), two = teams.some(t => t.lines.length > 1);
    const nameY = TOP + 36 + (two ? 49 : 0), y0 = nameY + 54;              // última línea del nombre y primer goleador
    const lh = Math.min(38, 114 / rows), sp = Math.round(lh * .74), sf = f(700, sp), r = sp * .42;
    teams.forEach(t => {
      if (t.c){
        // los escudos altos (tridente) se igualan por el ancho del círculo, no por la altura total
        const h = t.c.height * CR / t.c.width, tall = t.c.height > t.c.width * 1.15;
        ctx.drawImage(t.c, t.r ? t.edge - CR : t.edge, TOP + CR / 2 - (tall ? h * .6 : h / 2), CR, h);
      }
      t.lines.forEach((l, i) => text(l, t.tx, nameY - (t.lines.length - 1 - i) * t.np * 1.12, f(400, t.np, ANTON), INK, t.al, 1));
      const col = Math.max(0, ...t.list.map(s => width(s.name, sf, 1)));     // los balones, en columna
      t.list.forEach((s, i) => {
        const y = y0 + i * lh;
        text(s.name, t.r ? t.tx + 1 : t.tx, y, sf, INK, t.al, 1);
        for (let k = 0; k < Math.min(s.n, 6); k++) ball(ctx, t.tx + t.dir * (col + 14 + r + k * (r * 2 + 6)), y - sp * .36, r);
      });
    });
  }
};
