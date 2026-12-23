// Utilidades comunes (sin dependencias: también las usan las pruebas en Node).
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Número en formato español: coma decimal y punto de miles. */
export function fmt(x, dec = 2) {
  if (!isFinite(x)) return '—';
  const s = Math.abs(x).toFixed(dec);
  let [i, d] = s.split('.');
  if (i.length > 3) i = i.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const zero = Number(s) === 0;
  return (x < 0 && !zero ? '−' : '') + i + (d ? ',' + d : '');
}

/** Magnitud con prefijo cómodo: 0,02 A → 20 mA. */
export function eng(x, unit) {
  const a = Math.abs(x);
  if (unit === 'A') {
    if (a < 0.0005) return '0 A';
    if (a < 1) return fmt(x * 1000, a < 0.01 ? 1 : 0) + ' mA';
    return fmt(x, a < 100 ? 2 : 0) + ' A';
  }
  if (unit === 'V') return a >= 1000 ? fmt(x / 1000, 2) + ' kV' : fmt(x, a < 100 ? 2 : 0) + ' V';
  if (unit === 'W') return a >= 1000 ? fmt(x / 1000, 2) + ' kW' : fmt(x, a < 10 ? 2 : 0) + ' W';
  if (unit === 'Ω')
    return a >= 1e6 ? fmt(x / 1e6, 2) + ' MΩ' : a >= 1000 ? fmt(x / 1000, 2) + ' kΩ' : fmt(x, a < 100 ? 1 : 0) + ' Ω';
  return fmt(x) + ' ' + unit;
}

/** Lee lo que escribe el jugador: «2,5», «1.150», «0.75», «8,7 A». */
export function readNum(s) {
  s = String(s)
    .trim()
    .replace(/−/g, '-')
    .replace(/\s+/g, ' ')
    .replace(/(\d) (?=\d{3}(?!\d))/g, '$1');
  const m = s.match(/-?(?:\d|[.,](?=\d))[\d.,]*/);
  if (!m) return NaN;
  let t = m[0].replace(/[.,]$/, '');
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  else if (/^-?[1-9]\d{0,2}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
  return parseFloat(t);
}

/** Dinero del pueblo: 512 B, 1,5 KB, 2,25 MB. De 1.024 en 1.024, como la memoria. */
export function bytes(n) {
  let i = 0;
  while (n >= 1024 && i < 3) {
    n /= 1024;
    i++;
  }
  // Hacia abajo, para que nunca parezca que tienes más de lo que hay.
  return String(Math.floor(n * 100 + 1e-6) / 100).replace('.', ',') + ' ' + ['B', 'KB', 'MB', 'GB'][i];
}
