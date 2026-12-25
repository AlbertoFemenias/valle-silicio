// El guion: todo lo que dicen los vecinos. Se puede retocar sin saber programar: basta con cambiar lo que va entre comillas.
//
// Una línea es [quién, 'texto']. Los nombres internos vienen de la base (levels.js, CAST): amparo es Reme; hertha, Hedy; walter, Tino;
// julia, Margarita; celsa, Jaime; omar, Lino; pascual, Ángela; farah, Gracia; candela, Ada; kelvin, Claudio; becky, Radia. narr es quien narra.
// Cuando contesta quien juega: { id, tu: [['Lo que dice', [líneas de respuesta]], …] }. Con «id» se recuerda lo elegido (de 0 en adelante).
// Una línea también puede ser una función: s => línea (o nada). s.dice[id] es lo que se contestó entonces.
//
// CÓMO HABLA CADA CUAL
//   Reme       Seca, con retranca. Los elogios le salen con forma de queja. Nunca explica dos veces ni dice que está contenta.
//   Nerea      Mucha soledad y mucho humor. Habla deprisa y mide lo que sea: cuando se asusta, da números. Su estufa se llama Benita.
//   Hedy       Irónica y elegante. Habla como si siempre hubiera un micrófono abierto. Lo oye todo.
//   Tino       Entusiasmo sin frenos y excusas inmediatas. Nunca es culpa suya hasta que lo es. Siete es su robot.
//   Margarita  Se disculpa por existir, habla a borbotones y esconde lo que dibuja.
//   Jaime      Antipático de verdad. Pocas palabras y todas con precio. Lo bueno lo hace a escondidas y le molesta que se note.
//   Lino       Retransmite su propia vida para 23 personas. Debajo del ruido, vergüenza.
//   Ángela     Maestra hasta en los mensajes. Exige pruebas y corrige las comas.
//   Gracia     Enfermera de noche. Humor de quien no ha dormido, dicho sin mover una ceja.
//   Ada        Todo le recuerda a una película. Melancólica, con mucha clase.
//   Claudio    No calla. Empieza una frase y acaba en otra.
//   Radia      Conductora. Habla en distancias. Impaciente con quien no sabe dónde está el norte.
//   Simón      Vende. Siempre vende.
//   Bruno      Sonrisa de folleto. Trata a todo el mundo como si fuera un cliente de seis años.
//
// Reglas: sin marcar el género de quien juega, sin dobles sentidos, y ningún dato técnico que no sea cierto.

export const MISIONES = {
  // ───────────────────────── CAPÍTULO 1 ─────────────────────────
  1.1: {
    intro: [
      [
        'narr',
        'La campanilla de la puerta no suena: tose. Detrás del mostrador, una mujer escribe en una ficha de cartón y no levanta la vista.',
      ],
      ['amparo', 'Cerrado.'],
      ['amparo', 'Ah. Que vienes por lo del anuncio. Entonces abierto, pero poco.'],
      [
        'amparo',
        'Reme. Treinta y cinco años en este mostrador. Me jubilo. Lo digo todos los inviernos, pero este he comprado la maleta.',
      ],
      {
        id: 'llegada',
        tu: [
          ['Mucho gusto.', [['amparo', 'Eso ya lo veremos. De momento me has metido nieve en el felpudo.']]],
          [
            'En el anuncio no ponía qué hay que arreglar.',
            [['amparo', 'Ponía «Se Arregla». El resto es averiguarlo. Primera lección, y esta va gratis.']],
          ],
          ['¿Siempre recibes así?', [['amparo', 'No. Hoy estoy de buenas.']]],
        ],
      },
      [
        'amparo',
        'Tienes un cuarto arriba, con mantas, una estufa y una gotera que no molesta si no la miras. Un mes a prueba. Tú y yo.',
      ],
      [
        'amparo',
        'Pero antes, esto. El ordenador del mostrador. La semana pasada le quité el polvo y desde entonces sopla, gira y hace de todo menos dar imagen.',
      ],
      [
        'amparo',
        'No te voy a ayudar. Te voy a mirar, que es distinto. Haz como si yo no estuviera. Nadie lo consigue, pero inténtalo.',
      ],
    ],
    say: [
      [
        ['amparo', '¿Ves esa lucecita que se ha quedado encendida en la placa? Pone DRAM.'],
        [
          'amparo',
          'Al arrancar pasa lista, siempre en el mismo orden. Ha llamado a la memoria, no le ha contestado nadie y ahí se ha plantado.',
        ],
        ['amparo', 'Es lo más parecido a hablar que sabe hacer, la pobre. Conozco gente que con más palabras dice menos.'],
      ],
      [
        [
          'amparo',
          'La pulsera no es un adorno. Llevas encima electricidad estática: no la ves, no la notas, y un día le sueltas a una pieza una descarga que tú ni sientes.',
        ],
        [
          'amparo',
          'Casi nunca pasa nada. Es verdad. Por eso la gente deja de ponérsela, y por eso a mí nunca me ha faltado trabajo.',
        ],
      ],
      [
        [
          'amparo',
          'Clic… y clic. ¿Los has oído? Dos pestañas, dos clics. Con uno solo, la memoria no está puesta: está de visita.',
        ],
      ],
      [
        ['amparo', 'Míralo. Una semana cobrando con lápiz y papel por medio milímetro.'],
        [
          'amparo',
          'Sí, la dejé mal yo. Treinta y cinco años, y se me quedó una pestaña abierta. Le pasa a cualquiera. Lo que no hace cualquiera es volver a mirar.',
        ],
      ],
    ],
    end: [
      ['amparo', 'No has soplado. No has rezado. No le has dado un golpe en un lado «a ver si así». Vas mejor que medio valle.'],
      ['amparo', 'Toma. Es una libreta. Ya sé que hacen más ilusión los destornilladores.'],
      [
        'amparo',
        'Con el destornillador arreglas este. Con la libreta arreglas el siguiente, que será igual, un martes, cuando ya no te acuerdes de nada.',
      ],
      ['narr', 'Desde la puerta se ve la montaña. Muy arriba, donde ya no hay casas, tiembla una lucecita.'],
      {
        id: 'luz',
        tu: [
          [
            '¿Quién vive ahí arriba?',
            [
              ['amparo', 'Nerea. Hace el parte del tiempo. Subió para un invierno y lleva cuatro.'],
              ['amparo', 'No le pregunté por qué. Todavía me arrepiento.'],
            ],
          ],
          ['Esa luz se está apagando.', [['amparo', 'No. Tiembla. Mientras tiemble, es que hay alguien.']]],
        ],
      },
      ['amparo', 'Hala, a dormir. Se abre a las nueve. Yo bajo a las siete, pero eso es problema mío.'],
    ],
  },

  1.2: {
    intro: [
      ['narr', 'La radio está donde se acaba la cuesta. Vas a llamar a la puerta. Se abre antes.'],
      [
        'hertha',
        'Cuarenta y un pasos desde la antena. En el treinta te has parado a mirar las vistas. Todo el mundo se para en el treinta.',
      ],
      ['hertha', 'Hedy. Soy la voz del valle. El resto de mí suele decepcionar: por la radio parezco más alta.'],
      {
        id: 'hedy',
        tu: [
          ['Te imaginaba exactamente así.', [['hertha', 'Qué mentira tan bien dicha. Tienes futuro en antena.']]],
          [
            '¿Me has contado los pasos?',
            [['hertha', 'Se los cuento a todo el mundo. Reme arrastra el izquierdo cuando algo le preocupa. Hoy lo arrastraba.']],
          ],
          ['…', [['hertha', 'Ah. Alguien que sabe callarse. Siéntate, por favor. Siéntate mucho rato.']]],
        ],
      },
      [
        'hertha',
        'Te llaman del refugio. Lleva once días sin hablar con nadie que no sea una estufa, así que no la interrumpas al principio.',
      ],
      [
        'nerea',
        '¿Hola? ¿Hola, hola? ¡Hay alguien! Perdón. Soy Nerea. Refugio. Tres grados bajo cero, viento del norte y una zapatilla perdida. El parte lo hago yo.',
      ],
      [
        'nerea',
        'Bueno, lo hacía. Mi ordenador tarda nueve minutos en arrancar. Lo he cronometrado. Siete veces. Aquí hay tiempo.',
      ],
      ['nerea', 'Reme me subió una caja con piezas para montar uno nuevo. Esa misma noche nevó y se cortó el camino.'],
      ['amparo', 'Y yo me quedé otra caja igual aquí abajo, para enseñar a quien viniera.'],
      ['nerea', 'Ya, Reme. Es que en la mía está todo menos los manuales.'],
      ['amparo', '…'],
      ['amparo', 'Están en la mía. Los dos.'],
      [
        'hertha',
        'Valle, lo que acabáis de oír es a Reme equivocándose. Lo repetiremos a las ocho, a las diez y a petición del público.',
      ],
      [
        'nerea',
        'Tengo una idea. Yo te cuento lo que veo, sin nombres, porque no me los sé. Y tú me dices qué es. Tengo un metro, una linterna y ninguna prisa.',
      ],
    ],
    say: [
      [
        ['nerea', 'Cinco de cinco. Le he pegado un papelito a cada uno.'],
        [
          'nerea',
          'Ahora al revés: yo leo lo que pone, que está en inglés y escrito para hormigas, y tú me dices dónde está y qué es.',
        ],
      ],
      null,
      [
        ['nerea', 'Pues ahí se queda la tapa.'],
        ['nerea', 'Oye, me caes bien. Te he hecho nueve preguntas y no has dicho «es fácil» ni una vez.'],
        ['nerea', 'La gente dice mucho «es fácil». Suele ser gente que no lo está haciendo.'],
      ],
    ],
    end: [
      ['nerea', 'Ahora la placa parece la puerta de una nevera. Pero sé lo que tengo delante, y aquí arriba eso no es poco.'],
      ['nerea', 'Con el viejo aguanto unos días. Os dejo, que se apaga Benita. Es la estufa. Sí, le hablo. Empezó ella.'],
      [
        'hertha',
        '¿Ves la luz de su ventana? La miro todas las noches antes de cerrar la emisión. Si está encendida, me voy a dormir.',
      ],
      {
        tu: [
          ['¿Y si un día no está?', [['hertha', 'Entonces no duermo. ¿Alguna otra pregunta alegre?']]],
          [
            'Yo también la vi, la primera noche.',
            [
              ['hertha', 'Lo sé. La puerta de Reme chirría, y tardaste cuatro minutos en cerrarla.'],
              ['hertha', 'Bueno. Pues ya somos dos mirando.'],
            ],
          ],
        ],
      },
    ],
  },

  1.3: {
    intro: [
      ['narr', 'El tren silba dos veces. En el andén hay una caja enorme y alguien intentando que no se vea. No lo consigue.'],
      ['julia', '¡Hola! ¡Tú eres quien está con Reme! Qué bien. Qué vergüenza. Soy Margarita. ¿Una magdalena?'],
      [
        'julia',
        'Esto es mío. Un ordenador entero, en piezas. Estaba todo de oferta, cada cosa en una tienda distinta. Me ha salido redondo.',
      ],
      ['amparo', 'Redondo es lo que rueda cuesta abajo.'],
      [
        'julia',
        'Es para una cosa mía. Unos dibujos. No, nada, garabatos. De cuadraditos. Los hago a las cinco, mientras sube el pan.',
      ],
      {
        id: 'dibujos',
        tu: [
          ['¿Me enseñas uno?', [['julia', '¡No! O sea, sí. O sea, otro día. Cuando estén bien. Que no lo van a estar.']]],
          [
            'Dibujar no es ninguna tontería.',
            [
              ['julia', '…'],
              ['julia', 'Toma. Otra magdalena.'],
            ],
          ],
          [
            '¿Has mirado si las piezas van juntas?',
            [['julia', '¿Cómo que si van juntas? Claro que van juntas. Han venido en el mismo tren.']],
          ],
        ],
      },
      [
        'amparo',
        'Se mira aquí mismo, en el andén, y sin romper un precinto. Lo que no valga se vuelve en el próximo tren. Lo que abras, te lo quedas.',
      ],
    ],
    say: [
      [
        ['julia', 'Pedí DDR5 y ha venido DDR4. ¿Tanto cambia un numerito?'],
        ['amparo', 'Pregúntaselo a quien confundió la sal con el azúcar.'],
        ['julia', 'Eso fue UNA vez, Reme.'],
        ['amparo', 'Fueron cuarenta ensaimadas. Y ya que estamos, vamos a mirar el resto, que tampoco me convence.'],
      ],
      [
        ['julia', '¿Y si en una tienda pone otra medida?'],
        ['amparo', 'Manda quien lo fabrica. Las tiendas copian la ficha, y copiando, copiando, un seis acaba siendo un ocho.'],
      ],
      [
        ['julia', 'Tres. Y yo que te traía por si faltaba un tornillo.'],
        [
          'julia',
          'He pagado {pagado} €. Puedo llegar a {tope}, ni un euro más: es lo que hay en la hucha. Y necesito 16 GB por lo menos, que los garabatos pesan.',
        ],
        ['amparo', 'El procesador está bien elegido. De casualidad, pero bien. Ese no se toca.'],
        ['amparo', 'Lo demás, a PcCumpunentes. Es una web con muchos colores y poca vergüenza, pero tiene de todo.'],
        [
          'amparo',
          'El título de un anuncio lo escribe alguien con prisa. La referencia de fabricante, no. Tú lee la referencia.',
        ],
      ],
      [
        ['amparo', 'Había más de una forma de hacerlo bien. Lo que importa es que sepas decir por qué has elegido esta.'],
        ['julia', '¿Y por qué ha elegido esa?'],
        ['amparo', 'No me lo preguntes a mí. A mí me lo van a preguntar ya muy poco tiempo.'],
      ],
      [
        ['amparo', 'Si sale cero, cabe en el papel y roza en la vida. Si sale negativo, no cabe ni en el papel.'],
        ['julia', 'Como la mesa que me compré para el obrador. Sigue en la calle.'],
      ],
    ],
    end: [
      ['julia', 'O sea, que si lo llego a montar yo en casa, con toda mi ilusión…'],
      ['amparo', '…te enteras en la tercera pieza. Con las dos primeras abiertas y sin poder devolverlas.'],
      ['julia', 'Os debo una hornada.'],
      ['amparo', 'Dos.'],
      ['julia', 'Dos.'],
      [
        'narr',
        'Al levantar la caja se le cae un papel cuadriculado. Es un gato hecho a cuadraditos, dormido, precioso. Lo recoge tan deprisa que lo arruga.',
      ],
      ['julia', 'Eso no es mío.'],
    ],
  },

  1.4: {
    intro: [
      ['narr', 'Se oye un «clac». Silencio. Otro «clac». Luego, una voz que le habla con cariño a algo que no contesta.'],
      ['walter', '¡Pasa, pasa! Cuidado con eso. Y con eso. Eso no lo pises, que es el almuerzo.'],
      ['walter', 'Tino. Inventor. Once inventos tengo. ¿Terminados? Bueno, define «terminados».'],
      [
        'narr',
        'En una pantalla vieja se ve el gallinero de la granja. En la puerta hay un robot con ruedas, apagado. Las gallinas lo miran a él, luego a la puerta, y otra vez a él.',
      ],
      [
        'walter',
        'Ese es Siete, porque es el séptimo. Abre, cierra, echa el pienso y les da las buenas noches. Cuando tiene cerebro. El cerebro es este ordenador.',
      ],
      [
        'walter',
        'Lo he montado yo enterito. Le das al botón, hace «clac» y se apaga. Es la corriente del valle, que viene floja.',
      ],
      ['amparo', 'Con esa corriente se enciende el pueblo entero, Tino.'],
      ['walter', 'Pues entonces es el frío.'],
      {
        id: 'tino',
        tu: [
          [
            '¿Has mirado el manual?',
            [
              ['walter', 'El manual es para cuando algo sale mal.'],
              ['amparo', '…'],
              ['walter', 'Sí. Yo también lo he oído según lo decía.'],
            ],
          ],
          ['¿Qué has tocado?', [['walter', 'Nada. Bueno, todo. Es que lo he montado yo.']]],
          ['¿Aquí siempre huele a tostado?', [['walter', 'No, no. Solo cuando va bien.']]],
        ],
      },
      [
        'walter',
        'Y firme, ¿eh? Esa placa no la mueve ni un terremoto. Hasta le puse un separador de más por debajo. Por si acaso.',
      ],
    ],
    say: [
      [
        ['walter', '¿Lo ves? Clac. Y siempre en la misma nota.'],
        ['amparo', 'Eso es la fuente salvándote el invento. Hay un cortocircuito y ha preferido apagarse.'],
        ['amparo', 'Mira debajo de la placa. Donde Tino puso el «por si acaso».'],
      ],
      [
        ['amparo', 'Ahora cuenta. La placa tiene nueve agujeros. ¿Cuántos separadores hay en la bandeja?'],
        ['walter', 'Diez. Uno de regalo.'],
      ],
      [
        ['walter', 'Pues le había cogido cariño.'],
        ['amparo', 'Por detrás, la placa está llena de soldaduras, y ese separador tocaba una. Metal con metal. Clac.'],
      ],
      [
        ['amparo', 'Firme, pero no apretado a muerte. Cuando cruje ya es tarde, y ese crujido vale lo que vale la placa.'],
        ['walter', 'Yo aprieto hasta que me duele la muñeca.'],
        ['amparo', 'Se nota.'],
      ],
      [['walter', '¡Arranca! ¡Siete! ¡Siete, hijo, que ya piensas!']],
    ],
    end: [
      ['walter', 'O sea, que el problema era el «por si acaso».'],
      ['amparo', 'Casi siempre lo es.'],
      ['walter', 'Esto lo escribo en la pared.'],
      ['amparo', 'Escríbelo en una libreta.'],
      ['walter', 'No tengo.'],
      ['amparo', 'Ya lo sé.'],
      [
        'walter',
        'Bueno, pues conecto a Siete y lo ves trabajar desde aquí, por la pantalla. Mira qué suavidad. Mira cómo gira. Mira cómo… uy.',
      ],
      [
        'narr',
        'En la pantalla, Siete rueda hasta el gallinero, saluda a la cámara con la pinza y abre la puerta. De par en par. Las gallinas no se lo piensan.',
      ],
    ],
  },

  1.5: {
    intro: [
      ['hertha', 'Vienes sobre ruedas y una chirría. No la engrases, hazme el favor: así sé que eres tú.'],
      ['nerea', '¡Hola! Antes de nada: me da muchísima vergüenza.'],
      [
        'nerea',
        'Le he quitado el polvo al viejo. He sacado las memorias, las he dejado guapísimas y, al ir a ponerlas, no me acordaba de dónde estaban.',
      ],
      [
        'nerea',
        'Hay cuatro ranuras y encajan en todas. Las he puesto en dos, ha arrancado y he dicho: «¡Bien!». Y no. Va como quien sube el puerto de espaldas.',
      ],
      [
        'nerea',
        'Tengo un programa que mide la memoria. Antes daba cincuenta y pico. Ahora, 25,6. No sé de qué, pero es la mitad.',
      ],
      {
        tu: [
          [
            'Has hecho bien en medirlo.',
            [['nerea', 'Yo mido todo. Ayer medí un copo: doce milímetros. Era enorme. Le hice una foto.']],
          ],
          ['Limpiar está bien. Apuntar, mejor.', [['nerea', 'Has sonado igual que Reme. Da un poco de miedo.']]],
        ],
      },
      ['amparo', 'Ese ordenador es hermano del de mi mostrador. Lo he subido en brazos. O ha engordado él, o he menguado yo.'],
      [
        'amparo',
        'El suyo no lo puedes tocar. Pero el tuyo lo puedes estropear hasta que haga lo mismo. Cuando sepas romperlo, sabrás arreglarlo.',
      ],
    ],
    say: [
      [
        ['nerea', '¿Cincuenta y uno? ¡El mío da la mitad justa! ¡Y son iguales!'],
        ['amparo', 'Mismas piezas y distinto resultado. Entonces no son las piezas: es cómo están puestas.'],
      ],
      [
        ['amparo', 'Ahí lo tienes, igual de mal que el suyo. Enhorabuena, y no es broma: acabas de entender una avería.'],
        [
          'amparo',
          'Cada letra es un camino hasta el procesador. Con las dos memorias en el mismo, van en fila y se turnan. Con una en cada uno, van a la par.',
        ],
      ],
      [
        ['nerea', '¡25,6! ¡Justo lo que marca el mío! O sea, que con dos caminos, el doble: 51,2.'],
        ['nerea', 'Perdón. Me emociono con las cuentas que salen. Aquí no hay tele.'],
      ],
      [
        [
          'amparo',
          'El tuyo ya lo sabes arreglar. Ahora viene lo difícil: que lo arregle ella, que no te ve y solo tiene lo que escribas.',
        ],
        ['nerea', 'Haré exactamente lo que ponga. Exactamente. Si pone «con cariño», le pongo cariño y no toco nada.'],
      ],
      [
        ['nerea', '¡51,2! ¡El doble! Esto ya no va a pie: esto esquía.'],
        ['amparo', 'Guarda esa línea. Lo que está escrito se puede repetir. Lo demás son anécdotas.'],
      ],
    ],
    end: [
      ['nerea', 'Os quiero mucho. Al ordenador también. Me voy, que a las ocho sale el parte, y hoy lo pienso dar con adornos.'],
      ['hertha', 'Tres, dos, uno… Buenas noches, valle. Desde el refugio, con todos ustedes, el tiempo.'],
      ['hertha', '…'],
      ['hertha', 'Nerea. Estás en antena.'],
      ['narr', 'Nadie contesta. Arriba, en la montaña, la luz parpadea dos veces. Y se apaga.'],
      ['hertha', 'No se vayan, por favor. Ponemos una canción.'],
      ['hertha', 'Vamos, Nerea. Di algo. Un número. El que sea.'],
      ['nerea', '…Once grados. Aquí dentro. Estoy bien. Tengo una linterna.'],
      ['nerea', 'Ha hecho «pop» y huele a quemado. Ha sido la fuente del viejo. Ese ya no arranca más.'],
      ['amparo', 'Desenchúfalo y ventila.'],
      ['nerea', 'Fue lo primero que hice.'],
      ['amparo', 'Bien.'],
      ['amparo', 'Pues se acabó esperar. Mañana empezamos a montar el nuevo. A la vez: tú aquí y ella allí.'],
      ['hertha', 'Yo esta noche no apago la radio. Que nadie saque conclusiones: es por la humedad.'],
    ],
  },

  // ───────────────────────── CAPÍTULO 2 ─────────────────────────
  2.1: {
    intro: [
      [
        'narr',
        'Amanece con nieve en los tejados. En el banco cerrado, alguien ha colgado un cartel: «TodoListo. Muy pronto». Y ese alguien está entrando.',
      ],
      ['bruno', '¡Muy buenos días! Bruno, de TodoListo. Informática sin complicaciones. ¿Quién manda aquí?'],
      ['amparo', 'Depende. ¿Quién pregunta?'],
      [
        'bruno',
        '¡Me encanta! Y me encanta el local. Tan… de antes. Mirad, yo vendo una cajita cerrada, con su precinto. Se enchufa y listo. De ahí el nombre.',
      ],
      {
        id: 'bruno',
        tu: [
          [
            '¿Qué lleva dentro?',
            [
              ['bruno', 'Tecnología.'],
              ['amparo', '¿Cuál?'],
              ['bruno', 'De la buena.'],
            ],
          ],
          [
            '¿Y si se estropea?',
            [
              ['bruno', '¡Te damos otra! Igualita.'],
              ['amparo', '¿Y lo que había guardado?'],
              ['bruno', '¿Guardado dónde?'],
            ],
          ],
          ['Aquí las cosas se arreglan.', [['bruno', '¡Ay, qué bonito! Yo de pequeño también quería ser bombero.']]],
        ],
      },
      [
        'bruno',
        'Os dejo mi tarjeta. Cuando os canséis del destornillador, me dais un toque. Sin compromiso, ¿eh? Sin compromiso.',
      ],
      ['amparo', 'Buen cartón. Irá perfecto para la mesa que cojea.'],
      [
        'amparo',
        'A lo nuestro. Se empieza por la pieza más cara: así, si te va a temblar la mano, que te tiemble pronto. Entra de una sola forma y sin apretar.',
      ],
    ],
    say: [
      [
        [
          'amparo',
          'Eso que brilla dentro son contactos. Más de mil setecientos, finos como pelos. Toca uno con el dedo y te acuerdas toda la vida.',
        ],
      ],
      [['amparo', 'Ha caído solo. Con un procesador no hay más misterio: o cae, o está girado.']],
      [
        ['amparo', '¿Has visto? La tapa ha saltado sola. Por eso no se quita antes: hasta el último segundo está trabajando.'],
        ['amparo', 'Ya que estás, las memorias. Esa parte te la sabes.'],
      ],
      [
        ['amparo', 'Y sin mirar el manual.'],
        ['amparo', 'Bueno, míralo igual. De memoria solo me fío de la que va en una ranura.'],
        [
          'amparo',
          'Falta el disipador. Tiene que ser el mismo que el de Nerea. No parecido: el mismo. Si no, sus grados y los tuyos no se pueden comparar.',
        ],
      ],
      [
        ['amparo', 'Una letra, un número. Entre BK006 y BK007 hay un color. En otras piezas hay un zócalo entero.'],
        ['amparo', 'Llega en el tren de la tarde. O eso pone. La web también pone que quedan dos, y lo pone desde 2019.'],
      ],
    ],
    end: [
      ['nerea', 'Aquí, hecho también. He tenido el procesador en la mano y he dejado de respirar once segundos.'],
      ['amparo', '¿Los has contado?'],
      ['nerea', '¿Tú qué crees?'],
      [
        'amparo',
        'La tapa negra, a la caja. No es basura. Si un día hay que mandar la placa a reparar, sin tapa puede que ni la cojan.',
      ],
      s =>
        s.dice.bruno === 2 ? ['amparo', 'Por cierto. Lo de «aquí las cosas se arreglan»… Bien dicho. No te acostumbres.'] : null,
    ],
  },

  2.2: {
    intro: [
      [
        'amparo',
        'Mira la tapa del procesador. Lisa, ¿verdad? Pues con un microscopio es una cordillera. Y la base del disipador, otra.',
      ],
      [
        'amparo',
        'Junta dos cordilleras. ¿Qué queda en medio? Aire. Y el aire es un abrigo estupendo, que es justo lo que no queremos.',
      ],
      ['amparo', 'Para eso está la pasta: rellena los huecos. ¿Cuánta? Ay. Por esa pregunta se han roto amistades.'],
      [
        'amparo',
        'Tino dice que «generosa». Simón vende un tubo de medio kilo. Y Claudio lleva cuarenta minutos explicándolo y aún no ha dicho cuánta.',
      ],
      {
        id: 'cafe',
        tu: [
          ['Cuanta más, mejor.', [['amparo', 'Con qué seguridad lo dices. Me gusta. Me va a salir gratis el café.']]],
          ['Muy poca, casi nada.', [['amparo', 'Bien. Ya tienes una opinión. Ahora falta saber si vale algo.']]],
          ['No lo sé.', [['amparo', 'La primera persona del valle que lo reconoce. Me estoy viendo pagar.']]],
        ],
      },
      ['amparo', 'Me juego un café a que no aciertas. Y no me digas lo que crees: mídelo. Las opiniones no tienen grados.'],
    ],
    say: [
      [
        [
          'amparo',
          'Ahora a tope, y a ver qué marca. Aquí dentro hay 21 grados. Apúntalo, que luego se olvida y es media respuesta.',
        ],
      ],
      [
        ['amparo', 'Un número solo no dice nada. Es como decir «mide siete». ¿Siete qué? ¿Comparado con quién?'],
        ['amparo', 'Prueba con menos y con más. Entre una y otra limpio yo, que el trapo ya me conoce.'],
      ],
      [
        ['amparo', 'Poca, mal: quedan huecos. De más, casi igual que la justa… y mira cómo me has dejado el trapo.'],
        ['amparo', 'Medio valle jura que pasarse es un desastre. Tú ya no tienes que jurar nada: tienes tres números.'],
        s => (s.dice.cafe === 2 ? ['amparo', 'Y fíjate: «no lo sé» era la única respuesta que no había que corregir.'] : null),
      ],
      [
        [
          'amparo',
          'Esa resta vale más que el disipador. En la cocina de Nerea hay 12 grados. Si no restas, no comparas ordenadores: comparas cocinas.',
        ],
      ],
      null,
    ],
    end: [
      ['amparo', 'Un café. Toma. Yo pago lo que apuesto.'],
      ['narr', 'Está buenísimo. Reme finge que no mira cómo te lo bebes.'],
      ['amparo', 'Tu informe ya va para arriba. Ahora toca lo peor del oficio: esperar a que llamen.'],
    ],
  },

  2.3: {
    intro: [
      ['narr', 'Al entrar tú, la cafetería se queda en silencio. No había nadie hablando, pero se queda en silencio igual.'],
      ['celsa', 'Está cerrado.'],
      ['amparo', 'Jaime, tienes a seis personas merendando.'],
      ['celsa', 'Para ellas también. Que acaben.'],
      ['celsa', 'A ver. No me gustan los ordenadores. No me gusta que me pregunten por qué. Este cobra cafés y con eso vale.'],
      ['celsa', 'Hacía ruido. Tiré de aquí para limpiarlo y ha salido el cacharro con un trozo pegado debajo.'],
      ['narr', 'El trozo pegado es el procesador. En la pared, una pizarra escrita con tiza: «Sol hasta las cinco. Luego, no».'],
      {
        id: 'jaime',
        tu: [
          ['¿Has tirado en frío?', [['celsa', 'He tirado. No sabía que hubiera estilos.']]],
          ['Eso tiene mala pinta.', [['celsa', 'La mala pinta ya la veo yo. A ti te he llamado para lo otro.']]],
          [
            'Bonita pizarra.',
            [
              ['celsa', 'No se toca.'],
              ['amparo', 'Si no la ha tocado.'],
              ['celsa', 'La ha mirado muy de cerca.'],
            ],
          ],
        ],
      },
      ['amparo', 'A ver esos pines. Este es de los de antes: los lleva el procesador, no la placa.'],
      ['celsa', '¿Va para largo? Lo digo por ir cobrándote la silla.'],
    ],
    say: [
      [
        ['amparo', 'Con una tarjeta de plástico, despacio y una sola vez. El metal perdona un susto. Dos, no.'],
        ['amparo', 'Aquí te ha salido fácil. En un taller de verdad, respira antes. Y durante.'],
        ['celsa', '¿Ya?'],
        ['amparo', 'No.'],
        ['celsa', 'Ya.'],
      ],
      [['amparo', 'Igual que el otro, pero al revés: aquí los pines van en el procesador y los agujeritos, en la placa.']],
      [
        ['celsa', '¿Eso qué es? ¿Dentífrico?'],
        ['amparo', 'Pasta térmica.'],
        ['celsa', 'Más cara será.'],
      ],
      [
        ['celsa', 'No suena.'],
        ['amparo', 'No suena.'],
        ['celsa', '…'],
        ['celsa', '¿Y si vuelve a sonar?'],
      ],
      [['celsa', 'Templar, apagar, girar. Pues la próxima vez no lo toco. Y quien lo toque, paga.']],
    ],
    end: [
      ['celsa', 'Cobra. No suena. Cinco cafés gratis.'],
      {
        tu: [
          ['Que sean diez.', [['celsa', 'Que sean cuatro.']]],
          ['No hacía falta, Jaime.', [['celsa', 'Ya lo sé. Por eso no son diez.']]],
        ],
      },
      ['narr', 'El reloj de la pared da las cinco. En ese momento, una nube tapa el sol.'],
      ['amparo', 'Jaime. ¿Cómo lo sabías?'],
      ['celsa', 'Miro por la ventana.'],
      ['narr', 'La ventana da a la pared de enfrente.'],
      ['narr', 'Jaime se mete en el almacén. Se oye caer algo. Se oye que no lo recoge. Vuelve con una caña de pescar.'],
      ['celsa', 'Toma. Es la de repuesto. Yo tengo la buena.'],
      {
        tu: [
          [
            '¿Me la regalas?',
            [
              ['celsa', 'Te la presto. Sin fecha.'],
              ['amparo', 'Eso, en el idioma de Jaime, es un abrazo.'],
            ],
          ],
          [
            '¿Tú pescas?',
            [
              ['celsa', 'Treinta años. En el embarcadero, pasado el muelle.'],
              ['celsa', 'Los peces no hablan. Es lo mejor que tienen.'],
            ],
          ],
          [
            'No sé pescar.',
            [
              ['celsa', 'Echa el anzuelo cerca de una sombra. No encima, que la asustas.'],
              ['celsa', 'Si tira, aflojas. Si descansa, recoges. Igual que con los clientes.'],
            ],
          ],
        ],
      },
      ['celsa', 'Si sale una bota del 42, es de Tino. Que no me la traigas.'],
    ],
  },

  '2.3b': {
    intro: [
      [
        'narr',
        'Los recreativos, a media tarde. Lino está delante de una pantalla negra, hablándole a una cámara que no graba nada.',
      ],
      ['omar', 'Y aquí, amigos, llega la caballería. No, no estamos en directo. Es por no perder la costumbre.'],
      ['omar', 'Resumen: ayer limpié el equipo de los directos. Con un pincel. Quedó precioso. Quedó muerto.'],
      ['amparo', 'Otro con un pincel. Os voy a prohibir la sección de pinceles.'],
      [
        'omar',
        'Pero ojo, que la placa es de las caras. Me tocó en un sorteo. El resto, no. ¡Tiene pantallita! Pone 55. O sea, cincuenta y cinco grados. O sea, que está sano. Tibio, pero sano.',
      ],
      {
        id: 'lino55',
        tu: [
          ['¿Y si no son grados?', [['omar', 'Entonces llevo dos años presumiendo de termómetro delante de 23 personas.']]],
          ['¿Has mirado el manual?', [['omar', 'El manual es para gente con problemas. …Ya. Ya lo oigo, según lo digo.']]],
          ['Cincuenta y cinco es mi número.', [['omar', '¡Y el mío! Bueno, el mío es el 23. Por los 23.']]],
        ],
      },
      ['amparo', 'Un número en una placa no es una nota. Es un recado. Vamos a ver qué dice.'],
    ],
    say: [
      [
        ['omar', '¿Has visto cómo corren los números? Yo pensaba que se estaba poniendo nervioso.'],
        ['amparo', 'Los que corren dan igual. Mira el que se queda.'],
      ],
      [
        ['omar', 'Memoria. Pone «memoria». Lo pone en la segunda página.'],
        ['amparo', 'La primera también se lee, Lino.'],
      ],
      [
        ['narr', 'Clic. Clic. Lino hace un ruido parecido con la lengua, por acompañar.'],
        ['omar', '¿Ya está? ¿Era eso? Dime que ha sido difícil. Necesito contarlo como si hubiera sido difícil.'],
      ],
      [
        ['omar', '¡IMAGEN! ¡Tenemos imagen! Pero… sigue poniendo algo. Pone «AA». ¿Le faltan pilas?'],
        ['amparo', 'Contéstale tú. Yo ya me he reído por dentro.'],
      ],
      [['omar', 'AA: ha arrancado. O sea, que cuando grita es que está bien. Como yo.']],
    ],
    end: [
      ['omar', 'Voy a hacer un directo entero solo con el manual. «Lino lee». Lo veo.'],
      {
        tu: [
          ['Yo lo vería.', [['omar', '¡Veinticuatro! Reme, apunta: ¡veinticuatro!']]],
          ['Léelo antes. Luego, en directo.', [['omar', 'Eso es trampa. Eso es… ensayar. ¿La gente ensaya?']]],
        ],
      },
      ['amparo', 'Fecha, código y lo que era. En una pegatina, por dentro de la tapa. Así la próxima vez no buscas: lees.'],
      ['narr', 'En la pegatina, Lino escribe: «55 = memoria (no grados)». Y debajo, más pequeño: «gracias».'],
    ],
  },

  2.4: {
    intro: [
      ['hertha', 'Pasa y cierra, que se me escapa el silencio.'],
      [
        'hertha',
        'La tengo en la radio de emergencia, y le queda poca batería. Hoy no hay sitio para charlas. Me duele más a mí que a nadie.',
      ],
      ['nerea', '¡HA ARRANCADO! He gritado. Me ha contestado un zorro.'],
      [
        'nerea',
        'Lo he montado entero. ¡Yo! Con tu informe en una mano, el destornillador en la otra y la linterna entre los dientes.',
      ],
      ['nerea', 'Y luego lo he puesto a tope, como tú… y se ha ido a 95 grados en veinte segundos. Dime la verdad. ¿Lo he roto?'],
      {
        tu: [
          ['No. No lo has roto.', [['nerea', '¿Seguro? Vale. Te creo. Benita no te cree, pero ella es así con todo el mundo.']]],
          [
            'Vamos a averiguarlo.',
            [['nerea', 'Eso me gusta más que «tranquila». Cuando me dicen «tranquila», me pongo a medir cosas.']],
          ],
        ],
      },
      ['hertha', 'Pregunta poco y pregunta bien. Cada pregunta gasta batería, y a la manivela le doy yo.'],
    ],
    say: [
      [
        ['nerea', '¿Justo 95? ¿El límite y lo que marca son el mismo número? Vaya casualidad.'],
        ['amparo', 'Ninguna. No puede pasar de ahí, así que se frena él solo. Como tú bajando el puerto con hielo.'],
      ],
      [
        ['nerea', '¡51 grados! ¡Cincuenta y uno!'],
        ['nerea', 'Un momento. El tuyo marca 60. ¿El mío es mejor? Dime que el mío es mejor.'],
      ],
      [
        ['nerea', '39 y 39. Son gemelos de verdad.'],
        ['nerea', 'Qué rabia. Y qué bien.'],
      ],
      [
        [
          'amparo',
          'Ese número no entiende de inviernos. Haga frío o calor, sale el mismo. Dice lo bien montado que está, y punto.',
        ],
        ['amparo', 'Y están bien montados. Los dos. Lo digo una vez.'],
      ],
    ],
    end: [
      ['nerea', 'He vuelto a encender la luz de la ventana. Para el ordenador no hace falta. Es que… hacía días.'],
      ['narr', 'Hedy se acerca al cristal. Arriba, en la montaña, hay una luz. Se apaga y se enciende dos veces, despacio.'],
      ['hertha', 'Eso es para ti.'],
      {
        id: 'senal',
        tu: [
          ['¿Cómo lo sabes?', [['hertha', 'Porque a mí me hace tres.']]],
          [
            '(Apagar y encender la lámpara. Dos veces.)',
            [['narr', 'Esperas. Arriba, la luz contesta. Nadie dice nada por la radio. Ni siquiera Hedy.']],
          ],
        ],
      },
      ['hertha', 'Buenas noches, valle. Mañana, el tiempo lo vuelve a dar quien sabe.'],
    ],
  },
};

// ───────────────────────── EL MÓVIL ─────────────────────────
/** text: lo que llega antes de la pregunta (el último sale como aviso). bye: lo que contestan cuando aciertas. */
export const MENSAJES = {
  c12: {
    text: [
      'Buenos días, o noches. En la radio da lo mismo.',
      'Soy Hedy, la voz que sale del aparato de la cocina de Reme. Tu número me lo ha dado ella. Me ha costado dos canciones dedicadas.',
      'Tengo una llamada para ti, de muy arriba. Antes de que subas la cuesta, una comprobación rutinaria:',
    ],
    bye: 'Correcto. Reme me dijo que contestarías justo eso. Sube: es la casa morada del monte. No llames, ya te oiré.',
  },
  c13: {
    text: [
      '¡¡Holaaa!! Soy Margarita, la de la panadería',
      'Perdona que te moleste, estarás a mil cosas',
      'Me llega un paquetón en el tren y me he metido en un lío yo sola. ¿Me ayudas? Y explícame esto como si fuera una barra de pan:',
    ],
    bye: 'Aaah, vale. Así lo entiende hasta la masa. ¡Te espero en el andén! Llevo magdalenas. Muchas. Son los nervios',
  },
  c14: {
    text: [
      'Buenas. Tino. Inventor',
      'Dice Reme que vengas al taller. Que conste que no hace falta. Lo tengo todo controlado',
      'Ya que estás, una duda técnica. Es para un amigo:',
    ],
    bye: 'Eso es. Yo ya lo sabía. Era por ver si lo sabías tú. Trae destornillador. El mío lo tiene una gallina',
  },
  c15: {
    text: [
      'Tengo a Nerea en la línea. Dice que ha limpiado el polvo.',
      'Lo ha dicho bajito, como quien confiesa algo.',
      'Ve calentando mientras subes:',
    ],
    bye: 'Impecable. Sube cuando puedas, y en monopatín. La cuesta es un castigo, pero la bajada es una obra de arte.',
  },
  c21: {
    text: [
      'Buenos días. Soy Ángela, la maestra. Reme afirma que aprendes deprisa.',
      'Toda afirmación necesita una prueba. Contesta con calma, por favor:',
    ],
    bye: 'Correcto. ¿Y cómo lo sabes? No, no me lo digas: enséñaselo a otra persona. Mi clase te reta a bolas de nieve. Les he explicado la parábola.',
  },
  c22: {
    text: [
      '¡¡EEEY!! Soy Lino, el de los recreativos. Tengo un canal. 23 seguidores. Me sé sus nombres',
      'Estoy EN DIRECTO y me han preguntado una cosa de ordenadores',
      'He dicho «buena pregunta» y he puesto música. Tengo treinta segundos. AYUDA:',
    ],
    bye: 'Lo he soltado tal cual y ha quedado de experto total. ¡¡24 seguidores!! …Espera. 23. Se había equivocado de canal',
  },
  c23: {
    text: ['Jaime. Cafetería.', 'La caja no cobra. No corre prisa. Es para hoy.', 'Mis cosas no las toca cualquiera. Contesta:'],
    bye: 'Vale. Ven. Límpiate los pies. No toques la pizarra.',
  },
  c24: {
    text: [
      'Nerea ha montado el disipador con tu informe.',
      'Primero se ha reído. Luego se ha callado. Lo segundo no me gusta nada.',
      'Sube, y sube pensando en esto:',
    ],
    bye: 'Eso es. He puesto agua para el té. Con lo que tiene ella encima de la mesa, podríamos haberla hervido allí.',
  },
};

// ───────────────────────── DESPUÉS DE LOS JUEGOS ─────────────────────────
export const DESPUES = {
  gallinas: s => [
    ['walter', `¡${s} segundos! Yo, la última vez, tres minutos. Y porque una se cansó.`],
    ['walter', 'Siete pide perdón. Bueno, pita. Pero pita bajito, que no es lo mismo.'],
    [
      'walter',
      'Toma, esto es para ti: mi monopatín de los quince años. Las ruedas son nuevas. Las pegatinas son de un grupo que dio un solo concierto. Yo fui.',
    ],
    ['narr', 'Tienes un monopatín. Se saca y se guarda con la tecla B.'],
  ],
  nieve: n => [
    [
      'pascual',
      n >= 20
        ? `${n} aciertos. Y ellos entrenan. Enhorabuena, supongo. Tendré que cambiar el temario.`
        : `${n} ${n === 1 ? 'acierto' : 'aciertos'}. La clase propone que vuelvas. Alguien ha dicho «pobre», pero con cariño.`,
    ],
    [
      'pascual',
      'Podrían estar dentro, con los ordenadores. Pero no hay ordenadores. Hay una mesa muy larga y quince años de cartas pidiéndolos.',
    ],
    ['pascual', 'Las respuestas las guardo todas. Corregidas, naturalmente. La última traía cuatro faltas.'],
  ],
  arcade: n => [
    [
      'omar',
      n > 400
        ? '¡¿QUÉ?! ¡En directo! ¡Delante de los veintitrés! …Que nadie guarde el vídeo. No, espera, guardadlo. Es lo mejor que ha pasado en el canal.'
        : `¡${Math.floor(n)}! Chat, un aplauso. …Bueno, cuando podáis. Mi marca es 400. La tengo enmarcada.`,
    ],
    [
      'omar',
      'Algún día tendré un ordenador a la altura de esa placa y emitiré sin que se me congele la cara. Siempre se congela con la boca abierta. SIEMPRE.',
    ],
    ['omar', 'Cuando ahorre, te llamo. Llevo once euros y un vale de patatas.'],
  ],
};

// ───────────────────────── PASEANDO ─────────────────────────
/** Lo que manda hacer Reme si te plantas delante con algo pendiente. {x} es el sitio o el nombre. */
export const RECADO = {
  seal: [
    'Antes de seguir, a la libreta. Lo que no se apunta, se olvida.',
    'Eso que llevas en la cabeza, al papel. Ahora. Yo espero.',
  ],
  chat: [
    'Te vibra el bolsillo. Es {x}. Contesta, que luego me llaman a mí.',
    'Contesta a {x}. En este pueblo, dejar en visto es delito.',
  ],
  juego: ['Te están esperando, y no es para trabajar. Anda, ve.', 'Fuera. A que te dé el aire. Es una orden.'],
  go: [
    'Nos vemos en {x}. Yo voy por el atajo.',
    'En {x} te esperan. Aquí solo estás gastando suelo.',
    '¿Sigues aquí? {x}. Por la puerta, a mano derecha. Más o menos.',
  ],
};

/** Por capítulo, varias conversaciones. Salen en orden y luego vuelven a empezar. Cada una es un texto suelto o una lista de líneas. */
export const CHARLA = {
  amparo: {
    1: [
      'Lo que no se apunta, se olvida. Y lo que se olvida, se cobra dos veces.',
      [
        ['amparo', '¿Ves este destornillador? Es prestado.'],
        {
          tu: [
            ['¿De quién?', [['amparo', 'Ya no me acuerdo. Ese es el problema de no apuntar.']]],
            ['¿Desde cuándo?', [['amparo', 'Desde hace treinta y cinco años. Cualquier día lo devuelvo.']]],
          ],
        },
      ],
      [
        ['amparo', 'La maleta es esa. La compré azul para no confundirla.'],
        ['narr', 'La maleta aún lleva la etiqueta puesta.'],
      ],
    ],
    2: [
      'El calor no tiene prisa. Por eso gana.',
      [
        [
          'amparo',
          '¿TodoListo? Qué nombre tan valiente. Yo en treinta y cinco años no he visto nada que estuviera todo y listo a la vez.',
        ],
      ],
      [
        ['amparo', 'He puesto la tarjeta de Bruno debajo de la mesa. Ya no cojea.'],
        ['amparo', 'Va a resultar que sí vende soluciones.'],
      ],
    ],
  },
  walter: {
    1: [
      [
        ['walter', '¿Qué hay debajo de la lona? Nada.'],
        ['walter', 'No mires.'],
        ['walter', '¿Has mirado?'],
        {
          tu: [
            ['No.', [['walter', 'Vaya. Pues es muy interesante.']]],
            ['Un poco.', [['walter', '¿Y? ¿A que impresiona? Pues aún no hace nada.']]],
          ],
        },
      ],
      'Mi tostadora también da la hora. Mal, pero la da.',
      'El invento número cuatro era un paraguas que avisaba de la lluvia. Mojándose.',
    ],
    2: [
      'Siete ha aprendido a pedir perdón. Yo no se lo he enseñado. Me tiene preocupado.',
      [
        ['walter', 'He empezado una libreta. Por lo que dijo Reme.'],
        ['walter', 'Página uno: «Comprar libreta». Hecho. Llevo un ritmo buenísimo.'],
      ],
      'Lo de la lona ya tiene… no. Nada. No tiene nada. ¿Qué lona?',
    ],
  },
  julia: {
    1: [
      [
        ['julia', 'Hoy hay cruasanes, hogaza y galletas. Las galletas las ha dibujado… alguien.'],
        {
          tu: [
            ['¿Alguien que conozco?', [['julia', 'Uy, no creo. Es una persona muy tímida. ¿Quieres un cruasán?']]],
            ['Son preciosas.', [['julia', '¿Sí? ¿De verdad? Se lo diré. A esa persona. Que no soy yo.']]],
          ],
        },
      ],
      'Me levanto a las cuatro. A esa hora solo estamos despiertas la masa, Gracia y yo. Y la masa es la más habladora.',
    ],
    2: [
      'Me han dicho que en las galletas de hoy hay un dibujo tuyo, con la caja de herramientas. Yo no sé nada.',
      [
        ['julia', 'Vino el de los ordenadores cerrados. Le pregunté si servían para dibujar.'],
        ['julia', 'Me dijo: «Sirven para todo». ¿Tú te fías de un cuchillo que sirva para todo?'],
      ],
    ],
  },
  farah: {
    1: [
      [
        ['farah', '¿Has desayunado? ¿Has dormido? ¿Te has puesto la pulsera esa?'],
        {
          tu: [
            ['Sí a todo.', [['farah', 'Mientes en una. Lo noto en las ojeras. Pero bien.']]],
            ['Dos de tres.', [['farah', 'Es la media del valle. Yo llevo cero y aquí estoy, con las agujas.']]],
          ],
        },
      ],
      'Esta noche habrá un cielo estupendo. O nevará. Si nieva, también le hago fotos: salen todas blancas y son muy relajantes.',
    ],
    2: [
      'Abrígate. Te lo digo como enfermera y como la persona que tendría que levantarse.',
      [
        ['farah', 'He descubierto una mancha en el cielo. Está siempre en el mismo sitio de la foto.'],
        ['farah', 'Le he puesto nombre. Si resulta que es polvo en el objetivo, no me lo cuentes.'],
      ],
    ],
  },
  hertha: {
    1: [
      [
        ['hertha', 'Shhh. ¿Lo oyes?'],
        {
          tu: [
            ['No oigo nada.', [['hertha', 'Exacto. Es precioso. Lo estoy grabando. Bueno, lo estaba.']]],
            ['¿El río?', [['hertha', 'El río está en la otra punta del valle. Pero ha sido un buen intento, y muy poético.']]],
          ],
        },
      ],
      'La nevera de la cafetería da un si bemol. Llevo dos años pidiéndole a Jaime que la cambie por una en do.',
    ],
    2: [
      'Con nieve, el valle suena más bajo. Como si alguien le hubiera echado una manta por encima.',
      [
        ['hertha', 'Ayer entrevisté al señor de TodoListo. Dijo «solución» catorce veces y «ordenador» ninguna.'],
        ['hertha', 'Las conté. Para eso estoy.'],
      ],
    ],
  },
  omar: {
    1: [
      '¡Ey! ¡Luego hago directo! Si te pasas somos veinticuatro. Me pongo nervioso solo de pensarlo.',
      [
        ['omar', 'Chat, está aquí la persona nueva de Se Arregla. Saluda al chat.'],
        {
          tu: [
            ['Hola, chat.', [['omar', '¡Ha saludado! Han puesto un corazón. UNO. Pero grande.']]],
            ['¿Dónde está el chat?', [['omar', 'Está… Ahora mismo está cenando. Pero luego lo ve.']]],
          ],
        },
      ],
    ],
    2: [
      'Mi madre pregunta quién ve esto. Alguien, mamá. Alguien lo ve. Ayer se conectaron cuatro y uno se quedó hasta el final.',
      [
        ['omar', 'Hay una seguidora que nunca falla. Siempre pone «muy bien, abrígate».'],
        ['omar', 'No tengo ni idea de quién es. Me anima un montón.'],
      ],
    ],
  },
  cine: {
    1: [
      'Hoy ponemos una de 1998. No sale nadie famoso. Sale el pueblo, comiendo pipas. Es mi favorita.',
      [
        ['candela', 'Entras, dudas un segundo en la puerta y te sacudes la nieve. Muy buena entrada en escena.'],
        {
          tu: [
            [
              '¿Repetimos la toma?',
              [['candela', 'Nunca. La buena es siempre la primera, que es cuando aún no sabes que te miran.']],
            ],
            [
              '¿Hay palomitas?',
              [['candela', 'Hay palomitas, hay butacas y hay silencio. Últimamente, sobre todo, hay butacas.']],
            ],
          ],
        },
      ],
    ],
    2: [
      'Anoche vino una sola persona. Le puse la película entera, con intermedio. El intermedio no era por ella: era por respeto.',
      'Las cintas se están borrando. Cada año se ve un poco menos. Es como olvidar, pero con ruido de proyector.',
    ],
  },
  barberia: {
    1: [
      'Siéntate, siéntate. ¿Lo de siempre? Claro, si no has venido nunca. Pues lo de nunca. Que es lo que pide la gente cuando no sabe, y yo siempre digo… ¿qué decía?',
      'Aquí uno se entera de todo sin preguntar. Bueno, preguntando un poco. Bueno, pregunto muchísimo. ¿Y tú cuánto te quedas? ¿Y Reme se va de verdad? ¿Y la gotera?',
    ],
    2: [
      'Con este frío el pelo crece más despacio. Eso es ciencia. O lo leí en un almanaque. O se lo dije yo a alguien y me lo contaron de vuelta, que en este pueblo pasa mucho.',
      [
        ['kelvin', 'Ha venido Bruno a cortarse. Le he preguntado qué llevan sus ordenadores por dentro.'],
        ['kelvin', 'Y se ha quedado callado. ¡Callado! ¡En MI silla! No me había pasado en la vida.'],
      ],
    ],
  },
  gasolinera: {
    1: [
      [
        ['becky', '¿Adónde vas?'],
        {
          tu: [
            ['A dar una vuelta.', [['becky', 'Eso no es un sitio. Norte, sur, este u oeste.']]],
            ['No lo sé muy bien.', [['becky', 'Pues sal recto, y a los veinte metros ya lo sabrás. O te habrás caído al río.']]],
          ],
        },
      ],
      'Hay tres caminos al lago. El bueno no sale en el mapa. No, no te lo voy a decir: para eso está bien perderse.',
    ],
    2: [
      'El puerto está cortado. Cuatro metros de nieve en la segunda curva. Lo he visto con el dron. Muy bonito. No se pasa.',
      'Ese de la furgoneta me pidió una ruta «rápida y sin baches». Le mandé por el río. Ha llegado antes.',
    ],
  },
  cafeteria: {
    1: [
      [
        ['celsa', '¿Qué?'],
        {
          tu: [
            ['Un café, por favor.', [['celsa', 'Uno veinte. El «por favor» no descuenta.']]],
            ['Solo miraba.', [['celsa', 'Mirar es gratis. De momento.']]],
          ],
        },
      ],
      'Si vienes a hablar de ordenadores, la puerta es eso de ahí con bisagras.',
    ],
    2: [
      'La pizarra es para mirar. Con los ojos. Desde ahí.',
      [
        ['celsa', 'Te queda un café gratis menos que ayer.'],
        {
          tu: [
            ['Si ayer no vine.', [['celsa', 'Por eso. Caducan.']]],
            [
              '¿Los llevas apuntados?',
              [
                ['celsa', 'Yo lo apunto todo.'],
                ['narr', 'Debajo del mostrador hay una pila de libretas. Muchas. Jaime se pone delante.'],
              ],
            ],
          ],
        },
      ],
    ],
  },
  escuela: {
    1: [
      [
        ['pascual', 'Pasa. En esta aula tendría que haber ordenadores. ¿Ves alguno?'],
        {
          tu: [
            [
              'No.',
              [
                [
                  'pascual',
                  'Muy bien observado. Llevo quince años enseñando informática con tizas. Se dibuja estupendamente un ratón.',
                ],
              ],
            ],
            [
              '¿Y qué hacéis?',
              [
                [
                  'pascual',
                  'Programamos en papel. Unos dan órdenes y otros las cumplen. Ayer un niño entró en bucle y hubo que ir a buscarle al patio.',
                ],
              ],
            ],
          ],
        },
      ],
      'En el cartel de la plaza han escrito «haber quien gana». Lo he corregido en rojo. Tres veces. Alguien lo borra y yo vuelvo.',
    ],
    2: [
      '¿Has hecho una afirmación? ¿No? Qué lástima. Tenía preparado el «¿y cómo lo sabes?».',
      [
        ['pascual', 'El señor Bruno ofrece veinte ordenadores iguales para el aula. Le pregunté cómo se reparan.'],
        ['pascual', 'Me contestó: «No se reparan». Con orgullo. Le puse un cero, pero mentalmente.'],
      ],
    ],
  },
  bazar: {
    1: [
      'Todo universal, oiga. Cables universales, mandos universales, fundas universales. Ahora, si me pregunta para qué universo…',
    ],
    2: ['Todo universal. Menos eso. Y eso. Y lo de la estantería. El rótulo es de cuando era optimista.'],
  },
  bruno: {
    2: [
      [
        ['bruno', '¡Hombre, la competencia! Que es broma, ¿eh? Aquí cabemos todos. Yo más, que llevo furgoneta.'],
        {
          tu: [
            [
              '¿Has abierto alguno?',
              [
                [
                  'bruno',
                  '¿Abrir? ¿Para qué? Si ya vienen… listos. Además, anula la garantía. Y no sabría volver a… En fin. ¡Bonito gorro!',
                ],
              ],
            ],
            [
              '¿Se venden bien?',
              [['bruno', 'Muchísimo interés. Muchísimo. Ventas, lo que se dice ventas… Interés, hay muchísimo.']],
            ],
          ],
        },
      ],
      [
        ['bruno', 'Un consejo de profesional: a la gente no le cuentes lo que lleva dentro. Se asusta.'],
        [
          'narr',
          'Detrás del asiento hay una manta, una almohada y una caja con el precinto intacto. Bruno cierra la puerta despacio.',
        ],
      ],
    ],
  },
};

/** Lo que se lee al mirar un sitio sin vecino. */
export const MIRAR = {
  cuadro: [
    'El gato duerme encima, donde da calorcito. Abre un ojo, te pone nota y lo cierra.',
    'El gato sigue ahí. Ha cambiado de lado. Es su ejercicio de hoy.',
  ],
  farola: [
    'Una farola. Desde aquí se ve la montaña entera, de los pies a la luz.',
    'Alguien ha pegado un papel: «Se busca zapatilla. Preguntar en el refugio».',
  ],
  caseta: ['Una caseta cerrada. Dentro se oye un ventilador. Alguien tendría que mirarlo. Alguien que no lleve prisa.'],
  cartel: [
    'Un aviso en el cartel del pueblo: «La Muestra. Cada cual enseña lo suyo. Este año se vota quién equipa el aula». Debajo pone «haber quien gana», y alguien lo ha corregido en rojo. Tres veces.',
  ],
  deposito: ['El depósito de agua. Alguien ha pintado en él un gato a cuadraditos. Está dormido. Te suena de algo.'],
};

/**
 * La gente que pasea y los puestos de la feria. n: nombre (dicho deprisa suena a otra cosa) · L: comentarios, por orden.
 * v1 y v4 llevan perro. Salen en un bocadillo, sin parar el juego: una frase corta cada vez.
 */
export const PASEANTES = {
  v1: {
    n: 'Paco Nexión',
    L: [
      'Aquí, sacando al perrín. Se llama Píxel. De lejos se le ve mejor.',
      'Píxel no muerde. Píxel lame. Es peor, si llevas pantalón claro.',
      'Hemos dado seis vueltas al pueblo. Una por mí y cinco por él.',
      'No, no es de raza. Es una mezcla. Compatible con todo.',
    ],
  },
  v2: {
    n: 'Alma Cenamiento',
    L: [
      'Vengo del bazar. Iba a por una pila y salgo con tres cables y una lámpara.',
      'En este bolso cabe todo. Otra cosa es encontrarlo después.',
      'Yo no tiro nada. Nunca. Tengo un cajón que ya no cierra y otro que ya no abre.',
      '¿Sabes qué ocupa más que los trastos? Las fotos repetidas de los trastos.',
    ],
  },
  v3: {
    n: 'Elsa Bemás',
    L: [
      'Yo ya sabía que ibas a hablarme. Me lo sé todo. Menos dónde he aparcado.',
      'La locomotora lleva el 80·86 por el Intel 8086, de 1978. De ahí viene lo de «x86». De nada.',
      'Y las matrículas de este pueblo no son números al azar. Búscalas. Yo no te lo pienso decir todo.',
      'Ese ordenador que has arreglado, yo habría empezado por el otro lado. Pero vale.',
      'El tren llega tarde siete segundos. No digo nada. Solo lo apunto.',
      'Una vez me equivoqué. Fue al pensar que me había equivocado.',
    ],
  },
  v4: {
    n: 'Aitor Nillos',
    L: [
      'Paseando al perro. O él a mí. Con los años deja de estar claro.',
      'Este es Bit. Solo sabe dos cosas: sí y no. Casi siempre es que sí.',
      'Tengo un bote con todos los tornillos que me han sobrado. Todo sigue funcionando. No preguntes.',
      'En mis tiempos las cosas pesaban. Y si no pesaban, es que se habían caído.',
    ],
  },
  v5: {
    n: 'Zoila Red',
    L: [
      'Lo sé todo de todos. Soy la red del pueblo, con menos cortes que la otra.',
      'Dicen que Tino ha vuelto a perder una gallina. Dicen que lo dice la gallina.',
      'Yo no soy cotilla. Yo recibo paquetes y los reenvío.',
      '¿Tú eres de la tienda? Ya lo sabía. Era por ver tu cara.',
    ],
  },
  v6: {
    n: 'Armando Equipos',
    L: [
      'La señal pone 10110. Es 22, en binario. Yo leí diez mil ciento diez y me pareció generoso.',
      'Ando siempre montando algo. Hoy, un mueble. Me han sobrado dos patas.',
      'Las instrucciones son para quien se rinde. Yo me rindo a los veinte minutos.',
      'Voy al muelle a mirar la noria. Dieciséis tornillos por cabina. Los he contado.',
      '¿Has subido al circuito? Yo sí. He bajado antes de lo previsto.',
    ],
  },
  v7: {
    n: 'Ventura Dores',
    L: [
      'Yo soy de tomar el aire. Y de soltarlo, que si no se acumula.',
      'Con esta barba no paso frío. Con la sopa sí paso vergüenza.',
      'Treinta años en barco. En este lago. Me lo conozco. Es redondo.',
      'Hoy sopla de norte. Lo sé porque tengo una oreja más fría que la otra.',
    ],
  },
  v8: {
    n: 'Lola Mento',
    L: [
      'Ay, criatura. Perdí todas las fotos del verano por no hacer copia.',
      'Lo lamento muchísimo. No sé el qué, pero lo lamento.',
      'Mi nieto me dijo «está en la nube». Llevo toda la mañana mirando.',
      'Ahora lo guardo todo tres veces. La tercera, impresa y en el horno. No lo uso.',
    ],
  },
  w1: {
    n: 'Elmer Engue',
    L: [
      '¡Churros! Recién hechos. Bueno, recién. Hechos sí están.',
      'El secreto es el aceite. El otro secreto es no contarlo, y ya van dos.',
      'Un churro es un cable que se come. Piénsalo. No, mejor no lo pienses.',
    ],
  },
  w2: {
    n: 'Paloma Íz',
    L: [
      '¡Palomitas! Cada una explota cuando quiere. Me siento muy comprendida.',
      'Con sal o sin sal. Con mantequilla no, que luego tocáis los mandos.',
      'Quedan siempre tres granos sin abrir en el fondo. Yo creo que son los listos.',
    ],
  },
};
/** Aquiles Vuelta, el de la noria. Vende billetes y poca ilusión. */
export const TAQUILLERO = {
  n: 'Aquiles Vuelta',
  hola: [
    '«Una vuelta, treinta y dos bytes. Subes, das la vuelta y bajas donde subiste. Llevo veinte años vendiendo esto y nadie lo ha discutido.»',
    '«¿Otra vez? Te aviso: el final es igual que la última vez.»',
    '«Buenas. Las vistas, muy bien. El que las tiene, también. Yo desde aquí veo una caja registradora.»',
    '«Me llaman mucho para preguntar si da miedo. Al que más, a mí, cuando chirría.»',
  ],
  toma: [
    '«Guarda el billete. No sirve para nada, pero es bonito.»',
    '«Siéntate, agárrate y no saludes a los de abajo. Se creen que os habéis atascado.»',
    '«Si para arriba del todo, es romántico. Si para mucho rato, es una avería.»',
    '«Buen viaje. Aquí te espero. Tampoco tengo dónde ir.»',
  ],
  fia: '«¿Sin bytes? Pasa, anda. Me lo pagas al bajar. De la noria siempre se baja.»',
  oscuro: '«Sin luz no gira. Y a mano no la pienso mover, que ya me lo han pedido.»',
};
/** Helena Nevera, la de los helados. */
export const HELADERA = {
  n: 'Helena Nevera',
  hola: [
    '«En diciembre también se comen. Solo que duran más.»',
    '«Yo no vendo frío. El frío lo ponéis vosotros. Yo le pongo color.»',
    '«El de menta no es pasta térmica. Lo digo porque ya van dos.»',
  ],
  sabores: [
    ['Fresa a 3.200', '#f4b8c4'],
    ['Nata sin ruido', '#fff4d8'],
    ['Chocolatencia', '#8a5134'],
    ['Menta no térmica', '#a8d8b0'],
    ['Frambuesa SATA', '#e58fa6'],
  ],
  fia: 'Hoy te lo fío. No se lo digas a Jaime, que le da algo.',
  toma: ['Aquí tienes. Agárralo bien, que no lleva pestaña.', 'Para ti. Cuidado con el viento, que ese no paga.'],
  ya: 'Ya llevas uno. De uno en uno, que esto no es memoria en doble canal.',
};
/** Nerea, a gritos, desde el balcón. Se está en el sendero, al otro lado de la nieve. */
export const BALCON = {
  antes: [
    'Hay luz en la ventana. Alguien ha escrito «HOLA» en el cristal, con el dedo. Desde dentro.',
    'Se oye una radio y una voz que habla con alguien. Con una estufa, parece.',
  ],
  luego: [
    '¡EH! ¡QUIETO TODO EL MUNDO AHÍ! ¡Entre tú y yo hay cuatro metros de nieve blanda!',
    '¡Has subido andando! ¡A verme! ¡Voy a apuntar la hora!',
    '¡No me tires cosas, que me emociono! ¡Bueno, si es una zapatilla sí!',
    '¡Benita dice hola! ¡Es la estufa! ¡Ya, ya lo sé!',
    '¡Vista bonita, eh! ¡Yo llevo cuatro inviernos y todavía me asomo!',
  ],
  oscuro: ['No hay luz en la ventana. Se mueve una linterna. Dos destellos. Está bien. Hay que darse prisa.'],
};

/** Hedy, entre canción y canción. */
export const RADIO = [
  'El tiempo lo da Nerea, desde arriba. Si no dice nada, asómense a la ventana, que es lo que hace Jaime.',
  'Las gallinas de Tino están en su sitio. Me lo ha dicho Tino. Yo solo informo.',
  'Se busca un destornillador prestado hace treinta y cinco años. Quien lo tenga sabe quién es.',
  'Un oyente pide silencio. Se lo dedicamos con cariño… Ya está. Qué bonito.',
  'Hoy en la panadería, galletas con dibujo. Autoría desconocida. Desconocidísima.',
  'Aviso de la escuela: «haber» y «a ver» no son lo mismo. Firmado: quien ustedes saben.',
  'Se recuerda a quien haya visto un enanito que nosotros tampoco sabemos nada.',
  'Claudio, si me estás oyendo: tienes a un cliente en la silla desde las once. Déjale irse.',
];

// ───────────────────────── PRINCIPIO Y FINAL ─────────────────────────
export const PORTADA =
  'Un pueblo donde todo el mundo tiene un proyecto. Una tienda que busca quien se quede con las llaves. Y una luz, muy arriba.';
/** Llegada en tren: [milisegundo, texto]. */
export const LLEGADA = [
  [600, 'El último tren de la tarde. En tu vagón viajáis tú y una caja que pone «frágil», del revés.'],
  [5200, 'Un mes a prueba en una tienda que se llama «Se Arregla». El anuncio no decía qué.'],
];
/** Fin de lo que hay construido por ahora. */
export const FINAL = [
  'Arriba vuelve a haber una luz.',
  'Abajo, en una ficha de cartón, Reme escribe: «Va bien». Lo mira. Tacha «bien». Pone «muy bien». Guarda la ficha donde no la veas.',
  'Ya hay dos equipos gemelos: uno en la tienda y otro en la montaña. Falta casi todo por montar.',
];
