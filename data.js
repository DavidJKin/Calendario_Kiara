/* =====================================================================
   data.js  —  CONTENIDO DEL CALENDARIO
   Aquí reemplazas textos, imágenes y enlaces. No necesitas tocar app.js.

   ✏️ QUÉ REEMPLAZAR:
   - Spotify: en los días 10, 15 y 20 cambia `spotifyUrl` por el enlace de la
     canción (Spotify → Compartir → Copiar enlace). Se acepta el formato
     https://open.spotify.com/track/XXXX  (se convierte solo a embed).
     Mientras diga "REEMPLAZA_ID" se mostrará un botón que busca la canción.
   - Imágenes: pon tus archivos en la carpeta /assets con los nombres exactos
     (dia11-shooky.jpg, dia13-luna.jpg, dia18-recuerdo.jpg, dia19-wallpaper.png)
     o cambia el campo `imagen`.
   - Trivia (día 14): edita preguntas, opciones y `correcta` (índice desde 0).
   - Carta final (día 24): edita `carta`.
   ===================================================================== */

const CALENDAR_YEAR = 2026;
const CALENDAR_MONTH = 12;           // diciembre
const CALENDAR_TITLE = "Nuestras Estrellas de Diciembre";
const RECIPIENT = "Kiara";

const DAYS = [
  { dia: 9, tipo: "vale", icono: "fa-ticket",
    imagen: "assets/dia09-bienvenida.jpg",                       // 👈 imagen de bienvenida (opcional en cualquier vale)
    titulo: "Bienvenida, Kiara ✨",
    texto: "Este calendario es mi forma de regalarte una estrella cada día hasta Navidad. Empezamos con algo dulce:",
    vale: "Vale por un helado o un café esta semana" },

  { dia: 10, tipo: "cancion", icono: "fa-music",
    titulo: "Heartbeat",
    spotifyUrl: "https://open.spotify.com/track/4ZISkGo0j60iyLbme2rAkC",
    busqueda: "Heartbeat BTS",
    texto: "Brillas igual que las estrellas, y cada vez que pienso en ti mi corazón late más fuerte. 🌟" },

  { dia: 11, tipo: "imagen", icono: "fa-image",
    titulo: "Shooky Navideño",
    imagen: "assets/dia11-shooky.jpg",                           // 👈 REEMPLAZA con tu dibujo
    texto: "Shooky se puso su gorrito para desearte una Navidad llena de galletas. 🍪" },

  { dia: 12, tipo: "minijuego", icono: "fa-cookie-bite",
    titulo: "¡Atrapa a Shooky! 🍪",
    texto: "Atrapa 7 galletitas mágicas antes de que caigan para ganar tu carta secreta ✨",
    meta: 7,
    carta: "Eres lo más lindo que tengo, mi estrella que ilumina mi día.\n\nGracias, y voy a estar contigo hasta el día que me permitas. ✨💛",
    firma: "Para ti, mi estrella 🌙" },

  { dia: 13, tipo: "estrella", icono: "fa-star",
    titulo: "Mi estrella",
    imagen: "assets/dia13-estrella.jpg",                         // 👈 foto del collar de estrellas
    texto: "Eres mi estrella que ilumina mi camino. ✨" },

  { dia: 14, tipo: "esfera", icono: "fa-wand-sparkles",
    titulo: "Esfera Lunar de los Deseos 🔮",
    texto: "Toca la esfera de cristal para agitar su polvo de estrellas, escuchar su cajita musical y descubrir un deseo para ti ✨",
    placa: "Kiara ★ 14 Dic",
    deseos: [                                                    // 👈 EDITA o agrega deseos (salen al agitar la esfera)
      "Mi deseo de hoy es que nunca se apague esa luz tan linda que tienes y que me encanta ver brillar. ✨",
      "Pido seguir compartiendo momentos bonitos contigo, risas sinceras y noches mirando las estrellas. 🌙",
      "Que cada vez que mires al cielo recuerdes que para mí tú eres la estrella más bonita de todas. 💛",
      "Deseo que esta Navidad te abrace con toda la alegría y dulzura que tú le das a mis días. 🌟"
    ] },

  { dia: 15, tipo: "video", icono: "fa-film",
    titulo: "Un video para ti",
    video: "assets/dia15-video.mp4",                             // 👈 tu video (puedes cambiar el archivo)
    texto: "Dale play y quédate un ratito conmigo. 🌙" },

  { dia: 16, tipo: "flor", icono: "fa-spa",
    titulo: "Una flor de luz para ti",
    etiqueta: "16 DE DICIEMBRE · PARA KIARA",
    serie: "NOCTURNA / 016",
    tituloA: "Hasta en la noche,",
    tituloCursiva: "tú eres luz.",
    subtitulo: "Para ti, Kiara.\nUna flor de estrellas que no se marchita.\nDesliza despacito para verla florecer.",
    reveladoA: "Y entre todas las flores y estrellas…",
    reveladoCursiva: "te elegiría a ti.",
    mensajeFinal: "Qué bonito es coincidir contigo y verte brillar. ✨",
    firma: "♡ Con todo mi cariño" },

  { dia: 17, tipo: "dibujo_vinilo", icono: "fa-palette",
    titulo: "Te dibujé con mi canción favorita 🎨",
    texto: "Hice este dibujo para ti con mis propias manos, acompañado de mi canción favorita en el mundo.",
    audio: "assets/dia17-iwannabeyours.mp3",
    inicioSeg: 18,                                               // empieza en 0:18 ("I wanna be your...")
    cancion: "I Wanna Be Yours",
    artista: "Arctic Monkeys",
    etiquetaVinilo: "MI FAVORITA · PARA TI",
    selloDisco: "KIARA ♥",
    descargaNombre: "dibujo-para-kiara.jpg",
    fotos: [
      {
        etiqueta: "✨ El dibujo completo",
        src: "assets/dia17-dibujo.jpg",
        pie: "Cada detalle lo dibujé pensando en ti (hasta tu collarcito de estrellas ✨)."
      },
      {
        etiqueta: "🖊️ Cómo lo dibujé",
        src: "assets/dia17-proceso.jpg",
        pie: "Trazo por trazo y capa por capa, hecho por mí con todo mi cariño."
      }
    ] },

  { dia: 18, tipo: "constelacion", icono: "fa-star",
    titulo: "Lo que me pone feliz",
    imagen: "assets/dia18-recuerdo.jpg",                         // 👈 foto
    proporcion: "9 / 16",                                        // forma de la foto en la polaroid (1 = cuadrada)
    pie: "Verte a ti me pone feliz 💛",                          // 👈 texto a mano
    texto: "",
    estrella: {                                                   // ★ Canción al completar
      spotifyId: "0FDzzruyVECATHXKHFs9eJ",
      titulo: "A Sky Full of Stars",
      artista: "Coldplay"
    },
    constelacion: {                                               // Osa Mayor: cola y cuenco
      estrellas: [
        { x: 38, y: 55, nombre: "Alkaid" },
        { x: 76, y: 79, nombre: "Mizar" },
        { x: 116, y: 103, nombre: "Alioth" },
        { x: 160, y: 116, nombre: "Megrez" },
        { x: 226, y: 73, nombre: "Dubhe" },
        { x: 224, y: 163, nombre: "Merak" },
        { x: 162, y: 158, nombre: "Phecda" }
      ],
      orden: [0, 1, 2, 3, 4, 5, 6, 3]
    } },

  { dia: 19, tipo: "descargable", icono: "fa-mobile-screen",
    titulo: "Un fondo para ti",
    imagen: "assets/dia19-wallpaper.jpg",                        // 👈 REEMPLAZA con tu wallpaper
    archivo: "fondo-kiara.jpg",
    texto: "Para que lleves un pedacito de cielo en tu celular." },

  { dia: 20, tipo: "bloom", icono: "fa-spa",
    titulo: "DavidJ · Flores para Kiara 🌷",
    url: "bloom/site/index.html?mode=historia&v=23",
    texto: "Seis flores y una historia que apenas comienza contigo.",
    etiqueta: "Kiara · 20 Dic",
    promesas: [                                                  // 👈 EDITA o agrega promesas
      "Prometo escucharte con calma siempre, hasta cuando solo necesites desahogarte un ratito.",
      "Prometo celebrar contigo cada logro tuyo, por más chiquito que parezca.",
      "Prometo seguir haciéndote reír en los días pesados y acompañarte en los días bonitos.",
      "Prometo no soltarte en los momentos difíciles y estar ahí para darte paz.",
      "Prometo guardar tus ocurrencias, tus gustos y cada detalle que te hace única.",
      "Prometo mirar las estrellas contigo y recordarte siempre cuánto vales y lo linda que eres.",
      "Prometo quererte bonito, con paciencia, respeto y mucha sinceridad.",
      "Prometo seguir construyendo recuerdos lindos contigo, uno a uno, sin prisa."
    ] },

  { dia: 21, tipo: "bloom", icono: "fa-spa",
    titulo: "DavidJ · Crea tu ramo 💐",
    url: "bloom/site/index.html?mode=ramo&v=23",
    texto: "Armé un estudio de flores para ti: elige tus favoritas, pon nuestra frase y descárgalo." },

  { dia: 22, tipo: "bloom", icono: "fa-spa",
    titulo: "DavidJ · Lluvia de pétalos 🌸",
    url: "bloom/site/index.html?mode=petalos&v=25",
    texto: "Una lluvia de flores y mensajes para Kiara.",
    frases: [                                                    // 👈 EDITA o agrega mensajes para Kiara
      "Por tu sonrisa que ilumina cualquier lugar.",
      "Por lo tierna que eres sin darte cuenta.",
      "Por cómo te emocionas con lo que amas.",
      "Por tu risa, que es mi canción favorita.",
      "Por ser tan tú, siempre.",
      "Por hacerme sentir en casa.",
      "Por tus ojos cuando algo te encanta.",
      "Por cómo cuidas a quienes quieres.",
      "Por las tonterías que nos hacen reír.",
      "Por ser mi estrella favorita de este cielo.",
      "Por hacer especial hasta un día normal."
    ] },

  { dia: 23, tipo: "medianoche", icono: "fa-clock",
    titulo: "Reloj de medianoche · Para Kiara 🕰️",
    audio: "assets/dia23-heavenly.mp3",
    cancion: "Heavenly",
    artista: "Cigarettes After Sex",
    sorpresa: "Cuando llegue la medianoche, te espera mi último regalo de Navidad.",
    momentos: [                                                   // 👈 Solo 3 momentos (edita los textos si quieres)
      { hora: 0,  titulo: "Mañana",     texto: "Buenos días, mi estrella ✨\nHoy empieza la víspera de Navidad. Gracias por haber abierto cada día conmigo; que este día te abrace con calma y cosas bonitas." },
      { hora: 12, titulo: "Tarde",      texto: "Ya es la mitad del día y sigo pensando en ti. Me encanta tu risa, tu ternura y la forma tan bonita en que haces especial hasta lo más sencillo." },
      { hora: 22, titulo: "Medianoche", texto: "Ya casi termina este 23 de diciembre, Kiara. Guarda esta canción entre nuestros recuerdos bonitos; muy pronto se abre mi último regalo para ti. 🌙" }
    ] },

  { dia: 24, tipo: "bloom", icono: "fa-film",
    titulo: "DavidJ · Un video para Kiara 🎞️",
    url: "bloom/site/index.html?mode=final&v=32",
    texto: "Mi último regalo de Navidad, hecho con todo mi cariño.",
    videoFinal: "assets/dia24-video.mp4", // 👈 Pon aquí la ruta de tu video del día 24
    carta: "Mi querida Kiara,\n\nLlegó mi último regalo de Navidad. Preparé este video pensando en ti, con mucho cariño y poniendo todo mi esfuerzo en cada detalle de la edición.\n\nEspero que, al verlo, puedas sentir todo el tiempo y la dedicación que puse en hacerlo para ti. Quería que supieras lo especial que eres para mí y regalarte un recuerdo hecho con mis propias manos.\n\nGracias por dejarme compartir contigo tantos momentos bonitos.\n\nFeliz Navidad, mi estrella. ♡",
    firma: "Con todo mi cariño ✨" }
];


