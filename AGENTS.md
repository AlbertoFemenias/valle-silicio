# Cómo trabajar en este proyecto

Guía para personas y asistentes de IA. JavaScript sin frameworks, three.js y esbuild. Sale un único HTML sin nada externo.

**Antes de escribir código, lee:** [docs/diseno.md](docs/diseno.md) (el juego: historia, misiones y modelo), [docs/produccion.md](docs/produccion.md) (cómo se construye y por dónde va), [docs/plan.md](docs/plan.md) (fases) y [docs/valoracion.md](docs/valoracion.md) (qué se enseña y qué no).

## Público

El repositorio y la web son públicos desde el 23 de diciembre de 2026, por decisión de Alberto. Cada subida a `main` que pasa las pruebas se publica sola en https://albertofemenias.github.io/valle-silicio/ (`.github/workflows/pruebas.yml`).

- El temario oficial (`contenidos.md`) **no** se sube: lo tiene Alberto. Si hace falta, se le pide. Tampoco se copian aquí datos de la programación del centro.
- Nada de datos de alumnado, claves ni nombres de personas reales.

## Empezar

```bash
npm ci
npm test          # rápido: las misiones se pueden resolver
npm run build     # dist/index.html
npm run dev       # http://localhost:5173, recompila al recargar
```

Pruebas de navegador (`pip install playwright && playwright install chromium`), después de compilar:

```bash
python3 test/partida.py --fotos      # la partida entera con ratón y teclado; deja fotos en fotos/
python3 test/partida.py 2.2          # solo esa misión
python3 test/perder.py               # juega mal a propósito: se pierde y se vuelve
python3 test/posado.py               # nada flota ni estorba en la calzada (si se toca el pueblo)
python3 test/mesa.py                 # pulsa todo lo de la mesa en cada paso, y comprueba que se dibuja lo que hay (si se toca el laboratorio)
python3 test/caras.py                # caras pegadas que parpadean (si se toca el pueblo)
python3 test/trasto.py 6 220         # pulsa al azar y busca errores y pantallas sin salida; con «doble» al final, a doble clic
python3 test/manias.py               # doble clic, Escape en mal momento, Ctrl+R, salir a media conversación
python3 test/explora.py              # usa todos los sitios a pie y en moto y mezcla actividades; con «ir», manda «Ir solo» a todas partes; INICIO=1, partida recién empezada
python3 test/sonido.py               # mide en dB(A) la mezcla: la música manda sobre el río, el viento y la moto, y ningún efecto asusta; con -v, la lista entera
python3 test/suelo.py                # compara lo que se pisa con lo que se ve, palmo a palmo: ni pies hundidos ni flotando; pásala si tocas terreno, calles, puentes o vía
python3 test/pestanas.py             # dos pestañas a la vez, sin permiso para guardar, gráfica que se reinicia, pantalla táctil
PANTALLA=1000x500 VIGILA=1 python3 test/partida.py   # otro tamaño de pantalla, y avisa si un botón queda tapado o fuera (vale para todas)
python3 test/ganado.py               # caña, ruedas y bazar: cada cosa cuando te la has ganado; pesca una de cada
python3 test/fichero.py              # la partida pasa de un navegador a otro en un fichero
python3 test/pueblo.py               # se llega andando a todos los sitios
python3 test/foto.py 0.1 cafeteria   # fotos de misiones y sitios en fotos/, para mirarlas
```

## Mapa

| Archivo | Qué hay |
|---|---|
| `src/config.js` | Nombre del juego, del pueblo y clave del guardado |
| `src/equipo.js` · `src/catalogo.js` · `src/planos.js` · `src/informe.js` | **El modelo**: el equipo y sus lecturas, las fichas de las piezas (reales), dónde va cada conector y el informe que sigue Nerea |
| `src/lab.js` | Una misión en marcha: etapas, acciones y textos de error y de última pista. Sin dibujo |
| `src/capitulos/c1.js` · `c2.js` | Las misiones, sus diálogos y los mensajes del móvil, por capítulo |
| `src/guion.js` | **Todo lo que se dice**: diálogos, móvil, radio, charlas, paseantes, portada y final. Arriba explica cómo habla cada personaje. Se toca sin saber programar |
| `src/levels.js` · `src/extras.js` · `src/habla.js` | Vecinos, capítulos y juegos; lista de mensajes; quien une el guion con las misiones |
| `src/estudio/` | Ideas (teoría), plantillas de preguntas, motor que las fabrica y corrige, averías al azar y datos que se buscan en internet |
| `src/mesa.js` · `src/piezas3d.js` | La mesa en 3D: piezas, cámara y gestos. No decide nada |
| `src/ui/` | Paneles de la mesa, preguntas, modo estudio y examen |
| `src/escena.js` · `src/juegos.js` | Lo que cambia en el pueblo con la historia (nieve, refugio, gallinero, carteles) y los juegos entre misiones |
| `src/partida.js` | El guardado: qué se guarda, cómo se limpia y cómo viaja en un fichero. Si cambias su forma, sube `VERSION` y añade un escalón en `sube()` |
| `src/jobs.js` | Avisos sueltos del pueblo (vacío) |
| `src/main.js` | Estados, diálogos, interfaz, guardado y bucle |
| `src/terrain.js` · `src/town.js` · `src/map.js` | Relieve, edificios y sitios, mapa (es una foto del propio valle) |
| `src/world.js` · `src/scenery.js` · `src/life.js` · `src/water.js` | Quien juega, cámara, paisaje, lo que se mueve y el agua |
| `src/tienda.js` · `src/ui/tienda.js` | PcCumpunentes: artículos con su referencia de fabricante **real y comprobada**, y la web. Para encargar una pieza en una etapa: `panel: 'tienda'`, `pide: '<id>'` y `acc: ENCARGO` |
| `src/tomas.js` | Los planos de cine: a dónde va la cámara al mirar cada sitio |
| `src/flores.js` | Flores de prado y de jardinera: tallo, hojas y pétalos |
| `src/red.js` · `src/calles.js` | La red de calles como una sola pieza: distancia al borde (sin dibujo) y su malla. Los caminos de tierra no llevan malla: son el propio terreno, pintado en su material (`mascara`, `suelo`) |
| `src/obras.js` | Obras grandes: túneles, presa, torrente, puente del tren, sendero y refugio, El Barrizal, puente del lago, glorieta y casa del farero. Su relieve se prepara al final de `terrain.js` (`despeja`) |
| `src/posar.js` | Apoyar cosas en la cuesta (`inclina`, `cimiento`), formas de los árboles y sombra de contacto |
| `src/build3d.js` · `src/models.js` · `src/drawn.js` · `src/kit3d.js` | Casas, vehículos, animales, dibujos y piezas de modelado |
| `src/escultor.js` · `src/cabezas.js` · `src/gente.js` | Personas: volúmenes que se funden en una sola superficie, caras (`P`), ropa (`FOLKS`), esqueleto, retratos y versión ligera de lejos |
| `src/terrain.js` · `src/red.js` · `src/alisa.js` | Relieve, red de calles y la última pasada que quita baches. Si algo tiene que estar a una altura exacta, se protege en `alisa.js` |
| `src/pesca.js` · `src/peces.js` · `src/bazar.js` | La pesca, lo que se pesca y el bazar (`SHOP`: cada cosa se vende solo cuando sirve, campo `si`) |
| `src/fun.js` · `src/finds.js` · `src/guinos.js` | Carreras, pesca, logros, cosas escondidas y rincones |
| `src/hueco.js` | Abre un hueco en lo que tapa a quien juega |
| `src/audio.js` | Sonido y música, sintetizados |

`equipo`, `catalogo`, `planos`, `informe`, `lab`, `capitulos/*`, `estudio/*`, `partida`, `levels`, `story`, `jobs`, `extras`, `terrain`, `town`, `finds` y `util` no importan three.js: corren en Node y así se prueban. Que siga siendo así.

`window.__cdw` da acceso al juego desde la consola y las pruebas.

## Una misión

Mira cualquiera de `src/capitulos/c1.js`. El recorrido es siempre: mensaje del móvil (si lo hay) → ir al sitio → diálogo → mesa por etapas → despedida → ejercicio de la libreta → juego (si lo hay) → siguiente. Al acabar el capítulo, examen: diez preguntas (7 para aprobar) y un equipo averiado.

- `test` mira el **estado**, no los pasos: vale cualquier solución correcta.
- `sol` resuelve la etapa. La usan las pruebas y la última pista. Sin `sol` no hay misión.
- `predict` pide apostar antes de probar. `ask` hace una pregunta. `manual` abre un manual.
- Una acción nueva se añade en `ACC` de `lab.js` (qué hace, si está hecha y qué dice la última pista), en `donde()` de `mesa.js` y, si suena, en `SON` de `main.js`.
- `ideas` dice qué se pregunta después. Un mensaje no puede preguntar algo que aún no ha salido: lo comprueba `test/misiones.mjs`.
- `ask: investiga('…')` manda a buscar un dato en internet. Siempre hay salida para quien no tenga: la ficha de Reme. El dato tiene que estar comprobado en la web del fabricante.

## Reglas de Alberto

Salen de muchas rondas de pruebas con Wattville. Saltárselas es la forma más rápida de tener que rehacer.

**Aprender**
1. Primero se descubre y luego se nombra. El concepto se explica cuando ya se ha visto.
2. Un concepto nuevo cada vez, y cada misión se apoya en la anterior. Se empieza de cero.
3. Cada misión existe porque la historia la necesita, y se entiende para qué.
4. Libreta y móvil son obligatorios y variados. Si solo sirven para preguntar cuentas, aburren.
5. Nadie se queda bloqueado: siempre hay pista, y la última lo enseña. Si es la respuesta a una pregunta, cuesta un fallo.
6. Los datos técnicos se comprueban en una fuente fiable antes de escribirlos.

**Que no se pase sin aprender** (pedido por Alberto tras conocer a su alumnado)
- Las opciones de una pregunta miden parecido y todas son creíbles: cada falsa sale de un error que alguien comete de verdad. Ni la más larga ni la más corta suelen ser la buena, y nunca hay solo dos. Lo vigila `test/estudio.mjs`.
- No se pide redactar: el informe se compone eligiendo.
- Una misión **se puede perder**. Tres fallos, dos veces mal la misma pregunta o tocar con corriente (menos en la 1.1, que avisa). Se vuelve contestando bien algo sobre ese fallo, y desde el paso donde se falló, con dos fallos de margen. Medir y experimentar no cuenta como fallo: probar suerte, sí. Las causas están en `CAUSA`, en `lab.js`; `test/perder.py` juega mal a propósito.
- Nada se da por bueno solo: lo que se elige (un pedido) se presenta cuando se cree que está bien, y el juego no avisa antes.
- Una página de la libreta se sella con dos respuestas buenas seguidas y los apuntes tapados. Nunca se enseña una pregunta al lado de su respuesta.

**Acabado**
7. Minimalista, pero nunca cutre. Un objeto a medias se nota más que uno que falta.
8. La mesa, ordenada: piezas alineadas, etiquetas legibles y nada encima de nada, también después de resolver.
9. Lo que se ve tiene que tener sentido. Una presa necesita agua detrás; un camino que cruza un río, un puente.
10. Guiños y detalles que apetezca descubrir, sin estorbar. Pasear y divertirse nunca frena la historia.
11. A todo sitio se llega y de todo sitio se vuelve.

**Texto**
12. Español claro y de tú (o el idioma que se decida). Frases cortas. Sin marcar el género de quien juega.
13. Son chavales: evita palabras con doble sentido o que den risa fuera de lugar. Revisa con ese ojo los términos técnicos.
14. Piezas, marcas y modelos **reales, con sus datos reales**, para poder buscarlos en internet. Cada dato, comprobado en la ficha del fabricante. Sin logotipos ni textos copiados de sus manuales. Precios y rendimiento del disipador son de ejemplo, y se dice.

**Técnica**
15. Solo ordenador, con teclado y ratón. Hay un aviso para móviles y tabletas.
16. Nada externo en tiempo de ejecución. Los enlaces al buscador solo se abren si alguien los pulsa.
17. No cambies `CLAVE`: ya hay partidas guardadas y se perderían.

## Antes de dar algo por hecho

- Pasa las pruebas y **mira fotos**. Casi todos los fallos gordos de Wattville pasaban las pruebas y se veían en una foto: cables cruzados, objetos girados, etiquetas tapadas.
- Prueba también a hacerlo mal: soltar piezas donde no van, tocar con el equipo encendido, irte a medias.
- Mira cada misión al empezar y al terminar, de día y de noche, y a 1280×720.
- Si cambias terreno, calles o edificios, pasa `test/pueblo.py`.
- Con cada mecánica nueva, amplía las pruebas y el robot de `test/partida.py`: hace cada gesto de verdad y ha cazado fallos que las pruebas sin dibujo no veían.
- Di qué no has podido comprobar. Sin tarjeta gráfica no se puede juzgar la fluidez, y el sonido tiene que oírlo alguien.
