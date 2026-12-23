# Plan de producción

Cómo se convierte [el diseño](diseno.md) en un juego acabado. Este documento se actualiza al cerrar cada hito.

**Por dónde va:** capítulos 1 y 2 jugables de principio a fin, a falta de que los pruebe Alberto. No se sigue con el 3 hasta entonces.

Hecho: nueve misiones, dos exámenes con práctica, modo estudio, agenda, informe que cambia una misión posterior, búsquedas en internet, monopatín, gallinas, bolas de nieve y recreativa, nieve y luz del refugio según la historia.

Pendiente de estos capítulos: el bulto bajo la lona del taller, el camino cortado, el archivo de Reme como sitio (el modo estudio se abre desde la portada y el menú) y los interiores. La bici, la minimoto y la parcela llegan más adelante.

---

## 1. Qué significa «de estudio»

No es más contenido: es que **nada delate que está a medias**. Cinco pilares, y cómo se comprueba cada uno:

| Pilar | Se nota en | Está cuando |
| --- | --- | --- |
| **Las manos** | Coger, encajar y atornillar da gusto | Cada gesto tiene anticipación, contacto y remate: imagen, sonido y un pelín de cámara |
| **El lugar** | El pueblo cuenta la historia | Alguien que pasea sin leer adivina qué ocurre |
| **La gente** | Te acuerdas de ellos | Tras el capítulo 1, quien ha jugado nombra a tres vecinos y qué les pasa |
| **La verdad** | Lo que aprendes sirve | Ninguna lectura está escrita a mano, y cada dato tiene fuente |
| **El ritmo** | No apetece parar | Ningún tramo repite tipo de reto, y siempre se sabe a qué se va |

**La regla de corte.** Si algo no llega al nivel, se quita entero. Un juego de 12 cosas redondas gana a uno de 20 con aristas. Lo que nunca se corta es materia obligatoria: se cambia la forma de contarla.

---

## 2. De dónde partimos

Medido sobre la base, a 1280×720:

| Sitio | Llamadas de dibujo | Triángulos |
| --- | ---: | ---: |
| Radio | 139 | 159.000 |
| Tienda | 436 | 376.000 |
| Plaza | 1.017 | 820.000 |
| Estación | 1.060 | 867.000 |
| Faro | 1.555 | 1.049.000 |

Cuenta todas las pasadas (sombras y efectos incluidos).

**Bueno:** movimiento, paisaje, agua, tren, retratos, guardado, un solo HTML de 1,3 MB y pruebas que juegan de verdad.
**Hay que resolver:**
- `main.js` tiene 2.042 líneas y lo hace todo. Con 38 misiones no se sostiene.
- El laboratorio solo sabe de memorias. Hay un botón de «Encender» y arrastrar; faltan herramientas, tornillos, cables y girar la vista.
- La base da la bici desde el principio y todos los laboratorios ocurren en la misma mesa.
- El dibujo ya va cargado **antes** de añadir nieve.

---

## 3. Cómo se organiza el código

`main.js` se parte **conforme se toca**, no de golpe: cada trozo sale con sus pruebas en verde.

```
src/
  equipo.js  catalogo.js  informe.js     el modelo          (sin dibujo, en Node)
  cuentas.js                             fórmulas y repaso  (sin dibujo, en Node)
  estudio/                               teoría, plantillas de preguntas, exámenes (sin dibujo, en Node)
  partida.js                             guardado y fichero (sin dibujo, en Node) · hecho
  capitulos/c1.js … c8.js                misiones, diálogos, mensajes y fichas de cada capítulo
  mesa/      vista, piezas 3D, gestos, herramientas, sitios (panadería, taller…)
  ui/        diálogo, móvil, agenda, libreta, informe, radio, UEFI
  juegos/    un archivo por juego, todos con el mismo contrato
  pueblo/    refugio, estaciones del año, escaparates, estado por capítulo
  main.js    solo estados, bucle y guardado
```

**Contratos que no se rompen**
- El modelo no sabe que existe la pantalla. Devuelve claves (`no-encaja`), y la interfaz pone las palabras.
- Un capítulo es **datos**. Añadir una misión no toca el motor.
- El pueblo se dibuja a partir de `capítulo + misiones hechas`. Se puede saltar a cualquier momento de la historia, y así se fotografían todos.
- Un juego recibe el mundo y devuelve `{ puntos, abandonado }`. La historia sigue con cualquier resultado.
- El guardado lleva versión. Una partida empezada nunca se pierde por una actualización, y hay una prueba con partidas antiguas.

---

## 4. Capítulo 1, hito a hito

Es la muestra vertical: pequeño y con acabado final, para decidir si el juego es este. Cada hito acaba en algo que se puede ver.

| | Hito | Está cuando |
| --- | --- | --- |
| **1** ✅ | **El modelo.** Piezas, encajes con asiento, corriente, separadores, tornillos, compatibilidad, memoria e informe | Resuelve en Node las situaciones de 1.1, 1.3, 1.4 y 1.5, aguanta 60.000 acciones al azar y las pruebas cazan fallos puestos a propósito |
| **2** | **La mesa.** Vista nueva unida al modelo: girar y acercar, coger herramienta, encajar y asentar, tornillos, lupa. Piezas 3D definitivas | Montar una memoria apetece repetirlo. Fotos de cada pieza de cerca, sin nada cruzado ni flotando |
| **3** | **1.1 entera**, de la llegada en tren a la libreta, con sonido y textos finales | Es la vara de medir: ninguna misión posterior puede ser peor |
| **4** | **El pueblo del capítulo 1.** Tienda, refugio con su luz, camino cortado, panadería, gallinero, andén, primera nieve | Fotos de día y de noche. No se superan las cifras del punto 6 |
| **5** | **La radio y el informe.** Pantalla de emisora, voz de Nerea, líneas del informe | 1.2 y 1.5 funcionan con informe bueno, vago y vacío, y las tres conversaciones suenan distintas |
| **6** | **1.3 y 1.4**, con el paquete del tren y la mesa del taller | Las soluciones distintas del pedido de Margarita se aceptan todas |
| **7** | **Gallinas y monopatín** | Se repite la fuga por gusto. La bajada de la radio saca una sonrisa |
| **8** | **Agenda, móvil, libreta y repaso** de las primeras cuentas | Seis fichas. El repaso termina aunque se falle todo |
| **9** | **Estudio y examen** del capítulo 1: plantillas de preguntas, teoría, tarjetas, test, taller libre y la ficha de Reme | Miles de preguntas generadas con una sola solución correcta, calculada por el modelo. Cada idea del capítulo, en tres formatos |
| **10** | **Pulido y rotura.** Transiciones, música, textos, accesibilidad, intento de romperlo todo | La lista del punto 7, completa |
| **→** | **Lo juega Alberto.** Y, si puede ser, dos personas que no sepan nada | Apunto lo que pase y no sigo hasta tener su visto bueno |

**Lo que ya ha enseñado el hito 1.** El pedido de Margarita cuesta 523 € y, con el catálogo de ahora, tiene 21 arreglos posibles. El que cambia menos piezas (dos) sale por 555 €. El más barato son 267 €, pero cambia **las cinco** y la deja con la mitad de memoria y un procesador más viejo. Así que «gástate lo menos posible» no basta: la misión tiene que decir **qué necesita ella** para dibujar y qué piezas le admiten devolver. Se ajusta en el hito 6.

**Pendiente antes de dibujarlo:** la posición real de los agujeros de cada formato. El modelo usa un esquema de filas y columnas; en 3D tiene que ser exacta.

---

## 5. Una misión, de la idea al final

La misma cadena para todas, en este orden:

1. **Dato.** Se contrasta en una fuente fiable y se apunta.
2. **Modelo.** La avería existe porque está montada así. Prueba en Node.
3. **En gris.** Se juega con textos provisionales. Si no tiene gracia, se cambia **aquí**, que es barato.
4. **Texto.** Diálogos, pistas, manual en inglés, libreta, móvil. Leído en voz alta. Repaso de palabras con doble sentido.
5. **Imagen y sonido.** Piezas, sitio, gestos, efectos.
6. **Hacerlo mal.** Cada error típico, soltar donde no va, irse a medias, recargar la página, pulsar deprisa.
7. **Fotos.** Al empezar y al acabar, de día y de noche, a 1280×720.
8. **Partida.** Un robot la juega con ratón y teclado, y otro la juega fatal a propósito.

---

## 6. Calidad que se puede medir

| Qué | Límite |
| --- | --- |
| Dibujo en el pueblo | Ningún sitio pasa de lo que hoy cuesta el faro. La plaza y la estación **bajan** para dejar hueco a la nieve |
| Dibujo en la mesa | Menos de 300 llamadas |
| Tamaño del HTML | Menos de 4 MB |
| Memoria | Entrar y salir veinte veces de una misión no la hace crecer |
| Fluidez | 60 imágenes por segundo en un portátil corriente y 30 como mínimo en los del aula. **Se mide en un equipo real** |
| Errores en consola | Cero, también en la partida del robot torpe |
| Texto | Tamaño mínimo legible a 1280×720 y desde el proyector. Contraste comprobado |
| Accesibilidad | Nada depende solo del color ni del oído. Movimiento de cámara reducible. Todo se puede hacer con ratón **y** se ofrece teclado |

Las dos primeras pasan a ser prueba automática en el hito 4: si una cifra se dispara, avisa.

---

## 7. Imagen, sonido y texto

**Imagen.** Se mantiene el estilo de la base: formas limpias, bordes redondeados, atardecer cálido contra nieve azul. Las piezas del laboratorio llevan un escalón más de detalle que el pueblo, porque se miran de cerca. Una sola familia de colores para la interfaz, y el naranja solo para «esto es lo que toca».

**Sonido.** Todo sintetizado, como ahora. Lo que más se nota: el clic de la pestaña al cerrar, el tornillo que entra bien y el que patina, el ventilador al arrancar, la nieve bajo los pies. Cada vecino, un motivo musical corto. La montaña, silencio y viento.

**Texto.** Corto y con gracia. Nadie explica lo que se acaba de ver. Cada vecino se reconoce sin leer su nombre.

**Un capítulo no se entrega si:** queda algo provisional a la vista, hay un botón sin respuesta al pulsarlo, una transición corta en seco, dos etiquetas se pisan o un diálogo no se puede saltar.

---

## 8. Después del capítulo 1

| Orden | Entrega | La dificultad técnica |
| --- | --- | --- |
| 2 | Capítulo 2 | Calor en el modelo. Pasta que se extiende al apretar |
| 3 | Capítulo 3 | Tornillos del portátil. Líneas compartidas. Vuelo del dron |
| 4 | Capítulo 4 | El montaje completo: cables en 3D, qué tapa a qué, humo. **Es el más difícil** |
| 5 | Capítulo 5 | La UEFI entera como pantalla |
| 6 | Capítulo 6 | Ventisca, y el pueblo apagándose ventana a ventana |
| 7 | Capítulo 7 | Tres mesas a la vez. Averías combinadas según lo que falló cada cual |
| 8 | Capítulo 8 | Catálogo y presupuesto. El informe descargable |
| 9 | Cierre | Partida completa de una sentada, y pruebas en clase |

Cada entrega se juega **entera desde el principio**, no solo lo nuevo. Cada una se para hasta tener visto bueno.

---

## 9. Riesgos

| Riesgo | Qué hago |
| --- | --- |
| Es mucho contenido | El capítulo 1 mide el ritmo real. Si no aguanta, se funden misiones **antes** de seguir |
| Los cables en 3D quedan mal | Recorridos fijos y bonitos entre los que elegir, no cables libres. Se prueba en pequeño antes del capítulo 4 |
| Va lento en el aula | Presupuesto desde el hito 4 y calidad ajustable. La nieve es lo primero que se simplifica |
| El examen se hace pesado | Corto, dentro de la historia, y repetirlo no castiga. Si en las pruebas corta el ritmo, se acorta |
| Se vuelve un cuestionario | Si una misión se puede resolver sin mirar el equipo, está mal diseñada |
| Los juegos quedan sosos | Se prueban en gris. El que no apetezca repetir, fuera |
| Un dato técnico falso | Fuente antes de escribir. Lo dudoso se pregunta |

---

## 10. Lo que solo puede comprobar una persona

Trabajo sin tarjeta gráfica y sin oídos. De esto necesito que me digas tú:

- **Fluidez** en tu ordenador y en uno del aula. ¿Qué equipos hay allí?
- **Sonido y música:** si suenan bien y si cansan.
- **La mano:** si el monopatín y encajar piezas se sienten bien.
- **La gracia:** si los diálogos hacen sonreír a tus alumnos o les dan vergüenza ajena.
