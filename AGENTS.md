# Cómo trabajar en este proyecto

Guía para personas y asistentes de IA. JavaScript sin frameworks, three.js y esbuild. Sale un único HTML sin nada externo.

**Antes de escribir código, lee:** [docs/diseno.md](docs/diseno.md) (el juego: historia, misiones y modelo), [docs/produccion.md](docs/produccion.md) (cómo se construye y por dónde va), [docs/plan.md](docs/plan.md) (fases), [docs/valoracion.md](docs/valoracion.md) (qué se enseña y qué no) y [docs/contenidos.md](docs/contenidos.md) (el temario oficial de la unidad).

## Privado hasta nuevo aviso

El repositorio es **privado** hasta que el juego esté pulido y probado por una persona. No lo hagas público, no actives GitHub Pages, no subas el juego a ninguna otra parte y no crees enlaces para compartirlo. Lo decide Alberto, no una prueba en verde. Antes de abrirlo hay que preguntarle también si `docs/contenidos.md` puede ser público.

## Empezar

```bash
npm ci
npm test          # rápido: las misiones se pueden resolver
npm run build     # dist/index.html
npm run dev       # http://localhost:5173, recompila al recargar
```

Pruebas de navegador (`pip install playwright && playwright install chromium`), después de compilar:

```bash
python3 test/partida.py              # las misiones de ejemplo, con ratón y teclado
python3 test/fichero.py              # la partida pasa de un navegador a otro en un fichero
python3 test/pueblo.py               # se llega andando a todos los sitios
python3 test/foto.py 0.1 cafeteria   # fotos de misiones y sitios en fotos/, para mirarlas
```

## Mapa

| Archivo | Qué hay |
|---|---|
| `src/config.js` | Nombre del juego, del pueblo y clave del guardado |
| `src/lab.js` | **El laboratorio sin dibujo**: piezas, huecos, normas, lecturas y etapas. Es un ejemplo que hay que ampliar |
| `src/equipo.js` · `src/catalogo.js` · `src/informe.js` | **El modelo nuevo**: el equipo y sus lecturas, las fichas de las piezas y el informe que sigue Nerea. Aún sin conectar: sustituirá a `lab.js` en el hito 2 |
| `src/partida.js` | El guardado: qué se guarda, cómo se limpia y cómo viaja en un fichero. Si cambias su forma, sube `VERSION` y añade un escalón en `sube()` |
| `src/labview.js` | Vista 3D del laboratorio: modelos, cámara y gestos. No decide nada |
| `src/levels.js` | Misiones, capítulos y vecinos |
| `src/story.js` | Trama y diálogos |
| `src/jobs.js` | Avisos sueltos del pueblo (vacío) |
| `src/extras.js` | Ejercicios de la libreta y mensajes del móvil |
| `src/main.js` | Estados, diálogos, interfaz, guardado y bucle |
| `src/terrain.js` · `src/town.js` · `src/map.js` | Relieve, edificios y sitios, mapa (es una foto del propio valle) |
| `src/world.js` · `src/scenery.js` · `src/life.js` · `src/water.js` | Quien juega, cámara, paisaje, lo que se mueve y el agua |
| `src/build3d.js` · `src/models.js` · `src/bust.js` · `src/drawn.js` · `src/kit3d.js` | Casas, personas y vehículos, retratos, dibujos y piezas de modelado |
| `src/fun.js` · `src/finds.js` · `src/guinos.js` | Carreras, pesca, logros, cosas escondidas y rincones |
| `src/hueco.js` | Abre un hueco en lo que tapa a quien juega |
| `src/audio.js` | Sonido y música, sintetizados |

`equipo`, `catalogo`, `informe`, `lab`, `levels`, `story`, `jobs`, `extras`, `terrain`, `town`, `finds` y `util` no importan three.js: corren en Node y así se prueban. Que siga siendo así.

`window.__cdw` da acceso al juego desde la consola y las pruebas.

## Una misión

La lista de campos está en las dos de ejemplo de `src/levels.js` y su parte de historia en `src/story.js`. El recorrido es siempre: mensaje del móvil (si lo hay) → ir al sitio → diálogo → laboratorio por etapas → despedida → ejercicio de la libreta → siguiente.

- `test` mira el **estado**, no los pasos: vale cualquier solución correcta.
- `sol` resuelve la etapa. La usan las pruebas y la última pista. Sin `sol` no hay misión.
- `predict` pide apostar antes de probar. `ask` hace una pregunta. `manual` abre un manual.
- Una acción nueva se añade en `act()` y `hecha()` de `lab.js`, y en el texto de `hint()` de `main.js`.

## Reglas de Alberto

Salen de muchas rondas de pruebas con Wattville. Saltárselas es la forma más rápida de tener que rehacer.

**Aprender**
1. Primero se descubre y luego se nombra. El concepto se explica cuando ya se ha visto.
2. Un concepto nuevo cada vez, y cada misión se apoya en la anterior. Se empieza de cero.
3. Cada misión existe porque la historia la necesita, y se entiende para qué.
4. Libreta y móvil son obligatorios y variados. Si solo sirven para preguntar cuentas, aburren.
5. Nadie se queda bloqueado: siempre hay pista, y la última lo enseña.
6. Los datos técnicos se comprueban en una fuente fiable antes de escribirlos.

**Acabado**
7. Minimalista, pero nunca cutre. Un objeto a medias se nota más que uno que falta.
8. La mesa, ordenada: piezas alineadas, etiquetas legibles y nada encima de nada, también después de resolver.
9. Lo que se ve tiene que tener sentido. Una presa necesita agua detrás; un camino que cruza un río, un puente.
10. Guiños y detalles que apetezca descubrir, sin estorbar. Pasear y divertirse nunca frena la historia.
11. A todo sitio se llega y de todo sitio se vuelve.

**Texto**
12. Español claro y de tú (o el idioma que se decida). Frases cortas. Sin marcar el género de quien juega.
13. Son chavales: evita palabras con doble sentido o que den risa fuera de lugar. Revisa con ese ojo los términos técnicos.
14. Marcas y modelos, inventados. Estándares, con su nombre real.

**Técnica**
15. Solo ordenador, con teclado y ratón. Hay un aviso para móviles y tabletas.
16. Nada externo en tiempo de ejecución.
17. No cambies `CLAVE` cuando ya haya partidas guardadas.

## Antes de dar algo por hecho

- Pasa las pruebas y **mira fotos**. Casi todos los fallos gordos de Wattville pasaban las pruebas y se veían en una foto: cables cruzados, objetos girados, etiquetas tapadas.
- Prueba también a hacerlo mal: soltar piezas donde no van, tocar con el equipo encendido, irte a medias.
- Mira cada misión al empezar y al terminar, de día y de noche, y a 1280×720.
- Si cambias terreno, calles o edificios, pasa `test/pueblo.py`.
- Con cada mecánica nueva, amplía las pruebas. Al sustituir las misiones de ejemplo, reescribe `test/partida.py`.
- Di qué no has podido comprobar. Sin tarjeta gráfica no se puede juzgar la fluidez, y el sonido tiene que oírlo alguien.
