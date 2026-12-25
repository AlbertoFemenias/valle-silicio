"""Mide la mezcla del sonido, sin oírlo: genera el audio real del juego y compara niveles en dB(A), que es como los percibe el oído.
El ambiente (río, viento, moto) tiene que quedar por debajo de la música, y ningún efecto puede dar un susto. Con «-v» saca la lista entera."""
import asyncio, base64, os, re, sys
import numpy as np
from playwright.async_api import async_playwright

FUENTE = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'audio.js')).read(); SR = 44100; V = '-v' in sys.argv
GENERA = r"""async ([F, cod, seg]) => { const O = new OfflineAudioContext(1, 44100 * seg, 44100); window.AudioContext = function () { return O; }; const sigue = O.resume.bind(O); O.resume = () => {};
  const M = await import('data:text/javascript;charset=utf-8,' + encodeURIComponent(F + '\n//' + Math.random())); const [antes, luego] = cod.split('//'); (new Function('M', antes))(M); if (luego) O.suspend(.5).then(() => { (new Function('M', luego))(M); sigue(); });
  const u = new Uint8Array((await O.startRendering()).getChannelData(0).buffer); let t = ''; for (let i = 0; i < u.length; i += 8192) t += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(t); }"""


def nivel(x):
    X = np.abs(np.fft.rfft(x)) ** 2; f2 = np.fft.rfftfreq(len(x), 1 / SR) ** 2 + 1e-9
    a = (12194**2 * f2**2) / ((f2 + 20.6**2) * np.sqrt((f2 + 107.7**2) * (f2 + 737.9**2)) * (f2 + 12194**2))
    return 10 * np.log10((X * (a * 1.2589) ** 2).sum() * 2 / len(x) ** 2 + 1e-12)


async def main():
    mal = []
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); await pg.goto('about:blank')

        async def suena(cod, seg=6, desde=0.0): return np.frombuffer(base64.b64decode(await pg.evaluate(GENERA, [FUENTE, cod, seg])), dtype=np.float32)[int(desde * SR):]
        N = {}
        for n, cod, seg, desde in [('piano', 'M.start()', 5, 0), ('swing', 'M.station(1); M.start()', 2, 0.1), ('electrónica', 'M.station(2); M.start()', 2.3, 0.1)] + [
            (n, f'M.setMusic(false); M.start(); M.ambient({a}, .5)', 8, 3) for n, a in [('río al lado', '1, 0, 0'), ('río a 10 m', '.6, 0, 0'), ('viento arriba', '0, 1, 0'), ('moto a tope', '0, 0, 1'), ('silencio', '0, 0, 0')]]:
            x = await suena(cod, seg, desde); N[n] = nivel(x); print(f'{n:16}{N[n]:7.1f} dB(A)   pico {np.abs(x).max():.2f}')
        for n in ('río al lado', 'viento arriba', 'moto a tope'):
            if N[n] > N['piano'] - 6: mal.append(f'{n} tapa la música: {N[n]:.1f} frente a {N["piano"]:.1f}')
        if N['silencio'] > -90: mal.append('se oye algo cuando no debería sonar nada')
        for n in ('swing', 'electrónica'):
            if abs(N[n] - N['piano']) > 5: mal.append(f'{n} suena muy distinto del piano: {N[n]:.1f} frente a {N["piano"]:.1f}')
        for k in re.findall(r'^  (\w+)\((?:\w+ = [\d.]+)?\) \{', FUENTE[FUENTE.index('export const play'):FUENTE.index('// Música de fondo')], re.M):
            x = await suena(f'M.setMusic(false); M.start(); // M.play.{k}()', 3); m = max(nivel(x[i:i + 4410]) for i in range(0, len(x) - 4410, 2205)); pico = np.abs(x).max()
            if V: print(f'  {k:12}{m:7.1f}   pico {pico:.2f}')
            if m > N['piano'] + 14 or pico > 0.75: mal.append(f'el efecto «{k}» da un susto: {m:.1f} dB(A), pico {pico:.2f}')
            if m < N['piano'] - 22: mal.append(f'el efecto «{k}» no se oye: {m:.1f} dB(A)')
        await b.close()
    print('\n'.join('MAL ' + x for x in mal) or 'La música manda y nada chirría')
    if mal: sys.exit(1)

asyncio.run(main())
