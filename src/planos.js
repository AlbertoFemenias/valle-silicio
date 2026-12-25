// Dónde está cada cosa en una placa, en milímetros desde la esquina de arriba a la izquierda (borde trasero a la izquierda).
// Lo usan la vista 3D, el dibujo del manual y las pruebas: si se mueve aquí, se mueve en todas partes.

import { AGUJEROS } from './catalogo.js';

/** Agujeros de fijación con las letras de la norma ATX / microATX / mini-ITX. x: desde el borde trasero; y: desde el de arriba.
 *  Comunes a ATX y microATX: C F H J L M. Solo ATX: A G K. Solo microATX: B R S. Mini-ITX usa C F H J. */
export const AGUJERO = {
  F: [10.16, 29.21],
  J: [165.1, 6.35],
  M: [237.49, 6.35],
  C: [10.16, 163.83],
  H: [165.1, 163.83],
  L: [237.49, 163.83],
  B: [10.16, 209.55],
  R: [165.1, 209.55],
  S: [237.49, 209.55],
  A: [10.16, 288.29],
  G: [165.1, 288.29],
  K: [237.49, 288.29],
};
export const FORMATO = { ATX: [244, 305], 'micro-ATX': [244, 244], 'mini-ITX': [170, 170] };

/** Conectores: centro y medidas. en: como lo llama el manual. es: qué es. */
export const PLANO = {
  CPU: { x: 97, y: 74, w: 58, h: 58, en: 'CPU socket', es: 'Zócalo del procesador' },
  A1: { x: 151, y: 76, w: 7, h: 136, en: 'DIMM_A1', es: 'Ranura de memoria A1' },
  A2: { x: 164, y: 76, w: 7, h: 136, en: 'DIMM_A2', es: 'Ranura de memoria A2' },
  B1: { x: 177, y: 76, w: 7, h: 136, en: 'DIMM_B1', es: 'Ranura de memoria B1' },
  B2: { x: 190, y: 76, w: 7, h: 136, en: 'DIMM_B2', es: 'Ranura de memoria B2' },
  ATX24: { x: 225, y: 82, w: 12, h: 54, en: 'ATX_PWR', es: 'Alimentación de la placa, 24 pines' },
  EPS: { x: 40, y: 9, w: 20, h: 11, en: 'ATX_12V', es: 'Alimentación del procesador, 8 pines' },
  CPU_FAN: { x: 138, y: 10, w: 11, h: 6, en: 'CPU_FAN', es: 'Ventilador del procesador' },
  CHA_FAN: { x: 214, y: 150, w: 11, h: 6, en: 'CHA_FAN1', es: 'Ventilador de la caja' },
  M2: { x: 92, y: 131, w: 86, h: 24, en: 'M.2_1', es: 'Ranura M.2 para un SSD' },
  PCIE: { x: 80, y: 157, w: 90, h: 9, en: 'PCIEX16_1', es: 'Ranura de la tarjeta gráfica' },
  PCIE1: { x: 48, y: 181, w: 26, h: 8, en: 'PCIEX1', es: 'Ranura de expansión corta' },
  SATA: { x: 233, y: 188, w: 16, h: 26, en: 'SATA6G_1', es: 'Discos SATA' },
  PANEL: { x: 213, y: 236, w: 26, h: 7, en: 'PANEL', es: 'Panel frontal: botón y luces' },
};
/** Luces de aviso, en el orden en que la placa comprueba. */
export const LUCES = { CPU: [214, 14], DRAM: [214, 21], VGA: [214, 28], BOOT: [214, 35] };

/** Pantallita de dos cifras, en las placas que la llevan: centro y medidas. */
export const CIFRAS = { x: 235.6, y: 24, w: 15, h: 11, en: 'Q_CODE' };

/** Dibujo del manual, en SVG. marca: conector que se resalta. */
export function dibujo(formato = 'micro-ATX', { marca = [], ranuras = [], cifras = false } = {}) {
  const [w, h] = FORMATO[formato],
    c = (k, o) => {
      const on = marca.includes(k) || ranuras.includes(k);
      return `<rect x="${o.x - o.w / 2}" y="${o.y - o.h / 2}" width="${o.w}" height="${o.h}" rx="1.5" fill="${on ? '#ffc06a' : '#fffaf0'}" stroke="#141c27" stroke-width="1.4"/>`;
    },
    t = (x, y, s, a = 'middle', r = 0) =>
      `<text x="${x}" y="${y}" font-size="7.4" font-weight="700" text-anchor="${a}" fill="#141c27"${r ? ` transform="rotate(${r} ${x} ${y})"` : ''}>${s}</text>`,
    P = PLANO;
  // la pantallita de dos cifras, en las placas que la llevan
  const visor = cifras
    ? `<rect x="${CIFRAS.x - CIFRAS.w / 2}" y="${CIFRAS.y - CIFRAS.h / 2}" width="${CIFRAS.w}" height="${CIFRAS.h}" rx="1.5" fill="#ffc06a" stroke="#141c27" stroke-width="1.4"/>${t(CIFRAS.x, CIFRAS.y + 2.8, '88')}${t(224, 27, 'Q_CODE', 'end')}`
    : '';
  return `<svg viewBox="-6 -6 ${w + 12} ${h + 12}" style="display:block;width:100%;max-height:340px;font-family:'Barlow Condensed'"><rect width="${w}" height="${h}" rx="4" fill="#e6d8bd" stroke="#141c27" stroke-width="2"/><rect x="0" y="40" width="26" height="112" fill="#cdbb98" stroke="#141c27" stroke-width="1.4"/>${t(13, 98, 'REAR I/O', 'middle', -90)}${AGUJEROS[
    formato
  ]
    .map(k => AGUJERO[k])
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="#fffaf0" stroke="#141c27"/>`)
    .join('')}${Object.entries(P)
    .map(([k, o]) => c(k, o))
    .join(
      '',
    )}${t(97, 77, 'CPU')}${['A1', 'A2', 'B1', 'B2'].map(k => t(P[k].x, 153, k)).join('')}${t(214, 82, 'ATX_PWR', 'middle', -90)}${t(54, 12, 'ATX_12V', 'start')}${t(133, 24, 'CPU_FAN', 'end')}${t(214, 162, 'CHA_FAN1')}${t(92, 134, 'M.2_1')}${t(80, 171, 'PCIEX16_1')}${t(48, 194, 'PCIEX1')}${t(218, 191, 'SATA6G', 'end')}${t(196, 239, 'PANEL', 'end')}${visor}</svg>`;
}
