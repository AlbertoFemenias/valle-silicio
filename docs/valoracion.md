# Qué enseñar en el juego y qué dejar para el taller

Valoración de [contenidos.md](contenidos.md) (UD5, RA2). Es una propuesta de partida: Alberto tiene la última palabra.

## La idea

El juego enseña bien lo que consiste en **decidir**: qué pieza, en qué orden, por qué, y qué significa un número. Enseña mal lo que está en las **manos** (la fuerza justa, abrir una pestaña de plástico) y lo que exige manejar un **programa real**.

Por eso no sustituye al taller. Sirve para llegar habiendo cometido ya los errores caros, y para practicar lo que cuesta repetir con piezas de verdad: incompatibilidades, averías de montaje y lectura de resultados. Lo que se demuestra con las manos se demuestra en el taller, y el informe, escribiendo. El juego prepara las dos cosas y no acredita ninguna.

## Resumen

| Criterio | En el juego | Papel |
| --- | --- | --- |
| CA2.1 Herramientas | A medias | Apoyo dentro de otras misiones, sin capítulo propio |
| CA2.2 Documentación técnica | **Muy bien** | Eje de todo el juego |
| CA2.3 Chasis y fijaciones | A medias | Separadores y tornillos, sí; abrir equipos, no |
| CA2.4 Placa, CPU y refrigeración | Bien, simplificado | Capítulo propio |
| CA2.5 RAM, discos y resto | **Muy bien** | Capítulo propio, el más largo |
| CA2.6 UEFI | Bien, con una UEFI inventada | Capítulo propio |
| CA2.7 Diagnóstico y pruebas | **Muy bien** | Capítulo propio; es donde más puede destacar |
| CA2.8 Informe | Bien como preparación | Atraviesa el juego y lo cierra |

## Criterio a criterio

### CA2.1 · Herramientas
- **Dentro:** elegir la herramienta de cada operación y ver la consecuencia de equivocarse; pulsera y alfombrilla antes de tocar; apagar y desenchufar; manipular por los bordes; dejar el puesto recogido.
- **Fuera:** aprenderse el catálogo completo, el manejo físico, el polímetro y el probador de fuentes (son de la UD3).
- **Aviso:** la electricidad estática no se ve. Si cada olvido rompe algo, el juego miente: en la realidad es un riesgo, no una certeza. Mejor que quede anotado y que a veces pase factura.

### CA2.2 · Documentación técnica en inglés
- **Dentro:** manuales cortos de piezas inventadas, en inglés sencillo, con lo justo: ranuras de doble canal, M.2 que comparte líneas con SATA, panel frontal, conectores de ventilador, lista de CPU y versión de BIOS, medidas del chasis. La información necesaria **solo** está en el manual: así se consulta porque hace falta.
- **Dentro:** detectar la incompatibilidad antes de montar. Es el mejor tipo de reto del juego.
- **Fuera:** buscar y descargar manuales reales. Se propone como tarea de clase.

### CA2.3 · Chasis y fijaciones
- **Dentro:** separadores según el formato de placa (uno de más, cortocircuito); tornillo 6-32 o M3 según dónde va; fotos antes de desmontar; que no sobre ninguno.
- **Fuera:** abrir portátiles y mini PC, pestañas y púas. Es tacto puro, y los portátiles se ven en la UD8.

### CA2.4 · Placa, procesador y refrigeración
- **Dentro:** orientar la CPU por el triángulo; pines en la placa (LGA) o en la CPU (PGA); pasta de menos, justa y de más, con su efecto en la temperatura; apretar en cruz; CPU_FAN; TDP frente a disipador; dibujar el flujo de aire y verlo.
- **Dentro, una sola vez:** refrigeración líquida (bomba, radiador y dónde se conecta).
- **Fuera:** la fuerza real de la palanca y repetir lo mismo en muchos chasis. Bastan dos formatos que obliguen a decidir distinto.

### CA2.5 · RAM, almacenamiento, fuente, gráfica y cableado
- **Dentro:** todo lo que se decide con el manual: doble canal, M.2 en la ranura buena, PCIe de la CPU o del chipset, ATX de 24, EPS, PCIe o 12V-2x6 metido hasta el fondo, SATA y panel frontal.
- **Simplificado:** ordenar cables como elección de recorrido que cambia el aire y el acceso, no como pasar bridas.
- **Fuera:** lector óptico y lector de tarjetas (una mención), Molex, captura.

### CA2.6 · UEFI
- **Dentro:** una UEFI inventada y pequeña: comprobar que se detecta todo, activar XMP/EXPO, orden de arranque, curva de ventiladores, y recuperarse con un borrado de CMOS después de un ajuste que no arranca.
- **Dentro, una misión:** la CPU que exige actualizar la BIOS, y por qué no se corta la luz a mitad.
- **Fuera:** imitar la de una marca. Secure Boot, TPM y AHCI: saber qué son y dónde se miran, sin misión propia.

### CA2.7 · Diagnóstico y pruebas
- **Dentro:** leer pantallas simplificadas e inventadas y compararlas con una referencia. Del número a la causa: canal simple, RAM sin perfil, gráfica en x4, M.2 en la ranura lenta, pasta mal puesta, disco con SMART en rojo. Y volver a medir después de arreglarlo.
- **Dentro:** divide y vencerás, con el montaje mínimo y pieza a pieza.
- **Fuera:** manejar CPU-Z, HWiNFO, OCCT y compañía. Se nombran en «En la vida real» de cada misión para reconocerlas en el taller. Los pitidos no se memorizan: se consultan.

### CA2.8 · Informe de montaje
- **Dentro:** un informe que se va llenando con lo que hace quien juega: piezas, orden, incidencias, ajustes y medidas. En cada punto se elige la justificación, y una floja se nota. También comparar dos informes y decir cuál permitiría repetir el montaje.
- **Dentro, al final:** poder descargarlo para continuarlo en clase.
- **Fuera:** corregir texto libre. El juego no sabe si una redacción es buena, y fingirlo sería peor que no hacerlo. Los apartados «Incidencias» y «Conclusión» los escribe el alumnado y los corrige una persona.

## Lo que se repasa sin enseñarlo de cero
Buses, líneas PCIe, camino del calor (UD1), seguridad (UD2), potencia y conectores de la fuente (UD3), códigos POST (UD4). Pueden salir en ejercicios de libreta y mensajes del móvil.

## Cuidado con los datos
- Zócalos, medidas y conectores son estándares reales y tienen que ser correctos. Se comprueban en una fuente antes de escribirlos.
- Marcas y modelos, inventados, sin logotipos ni parecidos. Los estándares sí llevan su nombre (DDR5, M.2, LGA, ATX, XMP/EXPO).
- Temperaturas, puntuaciones y velocidades del juego son **de ejemplo**, creíbles, y se dice.
- Si el documento de contenidos y una fuente fiable no coinciden, se avisa a Alberto. No se corrige por libre.
