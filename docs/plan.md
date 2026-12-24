# Plan

## Qué tiene que ser
Un juego 3D para ordenador que se siente acabado, donde se aprende a elegir, montar, configurar, medir y documentar un PC. No es un cuestionario con decorado: se aprende porque la historia te pone delante un equipo que falla y tienes que averiguar por qué.

## Lo que decide Alberto (preguntar antes de construir)
1. **Nombre e historia.** «Valle Silicio» es provisional. Llevar dos o tres propuestas de trama, cortas y distintas entre sí. No vale repetir la de Wattville (un pueblo que se apaga y hay que encontrar al culpable).
2. **Idioma:** castellano, gallego o los dos.
3. **Uso:** en clase, en casa o ambos, y cuánto debería durar.

## El laboratorio es lo más importante
El de esta base es un ejemplo: placa, memorias y poco más. Tiene que crecer hasta un **modelo del equipo** en `src/lab.js`, sin dibujo:

- **Piezas** con sus datos (zócalo, formato, medidas, TDP, conectores).
- **Montaje**: qué está puesto, dónde, en qué orden, y qué tapa a qué.
- **Compatibilidad** calculada a partir de los datos, no escrita misión a misión.
- **Lecturas** que salen del montaje: temperatura, canales, velocidad de enlace, arranque o código de error. Si la pasta está mal, sube la temperatura; si sube mucho, baja el rendimiento.
- **UEFI y diagnóstico** leen ese mismo modelo.

Así una misión solo dice con qué se empieza y qué hay que conseguir, y vale cualquier solución correcta. Es lo que hace que un reto se pueda resolver de varias formas y que las averías tengan sentido.

## Fases
Cada fase acaba con todo probado, subido, y **Alberto jugándola**. No se empieza la siguiente sin su visto bueno.

| Fase | Qué | Cuándo está hecha |
| --- | --- | --- |
| 0 | Diseño en `docs/diseno.md`: historia, personajes, capítulos, misiones con su CA y su reto, cambios del pueblo | Alberto lo aprueba |
| 1 | Un capítulo entero con acabado final: modelo, piezas 3D, historia, libreta, móvil | Alguien que no sabe nada lo juega sin ayuda |
| 2 | Montaje completo: CPU, refrigeración, RAM, discos, fuente, gráfica, panel frontal | Se monta un PC entero en el orden que se quiera, y el orden malo tiene consecuencias |
| 3 | UEFI, diagnóstico y averías | De un número raro se llega a la causa y se arregla |
| 4 | Informe y reto final: piezas, presupuesto y defensa del resultado | El informe se descarga y sirve en clase |
| 5 | Pueblo: tiendas, rincones, cromos, bromas y avisos con el tema nuevo | No queda nada de la lista de herencia |
| 6 | Pulido y pruebas a fondo, hasta el final y paseando sin rumbo | Alberto lo da por bueno |

**Orden sugerido de aprendizaje:** documentación y compatibilidad → placa, CPU y calor → memoria, discos y gráfica → fuente y cables → UEFI → medir y diagnosticar → informe y encargo final. Las herramientas y la seguridad aparecen desde el primer día.

## Herencia de Wattville que hay que cambiar o decidir
La base viene de [Wattville](https://github.com/AlbertoFemenias/ohm_sweet_ohm), otro juego de Alberto sobre electricidad. Se puede consultar para ver un juego acabado; no se toca.

- [ ] Vecinos (nombres, oficios, ropa): `CAST` en `levels.js`, `FOLKS` en `gente.js`, `P` en `cabezas.js`
- [ ] Edificios, rótulos y escaparates: `town.js`, `drawn.js`
- [ ] Cromos: ahora son de historia de la electricidad (`finds.js`, y los retratos al final de `fun.js`)
- [ ] Bromas con electricidad: muñeco de nieve, faro, camping, manzano, cabina (`fun.js`)
- [ ] La fuente de la plaza, con forma de fuente de alimentación, y la mesa con un PC abierto junto al taller (`guinos.js`). Encajan con el tema: se pueden quedar
- [ ] Armario eléctrico de la plaza con el gato encima, caseta y aerogeneradores (`world.js`, `scenery.js`)
- [ ] Emisoras y frases de la radio: `audio.js` y `QUIPS` en `fun.js`
- [ ] Logros: `ACH` en `fun.js`
- [ ] Dibujo de la recreativa: `fun.js`; tienda: `bazar.js`
- [ ] Atrezo de la mesa del laboratorio (rollo de cable, cinta, taza): `labview.js`
- [ ] Estilos que ya no se usan (polímetro, cables): `index.template.html`
