/* Contenido del dosier digital · Vivienda Vallines */
window.CONTENIDO = {

  estancias_actual: [
    ["Salón comedor", "27,60"], ["Cocina", "7,81"], ["Dormitorio I", "13,11"],
    ["Dormitorio II", "10,33"], ["Dormitorio III", "14,97"], ["Baño I", "4,18"],
    ["Baño II", "5,05"], ["Distribuidor", "7,58"], ["Entrada", "1,44"]
  ],

  galeria_actual: [
    { src: "img/fotos/salon.webp", mini: "img/fotos/salon-640.webp", titulo: "Salón", espacio: "Interior" },
    { src: "img/fotos/dormitorio.webp", mini: "img/fotos/dormitorio-640.webp", titulo: "Dormitorio bajo cubierta", espacio: "Interior" },
    { src: "img/fotos/bano.webp", mini: "img/fotos/bano-640.webp", titulo: "Baño", espacio: "Interior" }
  ],

  programa: {
    noche: [
      ["Dormitorio 5 · noroeste", "9,05", "Nuevo"], ["Dormitorio 4 · suroeste", "10,60", "Nuevo"],
      ["Baño noroeste", "5,50", "Nuevo"], ["Baño suroeste", "4,64", "Nuevo"],
      ["Dormitorio I", "9,55", "13,11"], ["Dormitorio II (Dormitorio 2 en plano)", "11,16", "10,33"],
      ["Dormitorio III", "14,36", "14,97"], ["Baño I", "4,18", "4,18"],
      ["Baño II", "5,04", "5,05"], ["Distribuidor (Habitación en plano)", "11,28", "7,58"]
    ],
    dia: [
      ["Salón comedor", "27,24", "27,60"],
      ["Ampliación del estar", "10,68", "Nuevo"],
      ["Cocina", "8,81", "7,81"], ["Ampliación de cocina", "1,98", "Nuevo"],
      ["Hall", "1,06", "1,44"]
    ]
  },

  variante: [
    { src: "img/reforma/porche.webp", titulo: "Porche de obra con cubierta de teja y zona de estar" },
    { src: "img/modelo-2026-12-16/porche.webp", titulo: "Porche sur en el modelo 3D del 16.12.2026" }
  ],

  /* Series de imágenes (maquetación tomada de la web de referencia: una imagen a sangre y filas de dos) */
  modelo: [
    { id: "exteriores", titulo: "Exteriores", nota: "Imágenes orientativas de la reforma, ambientadas. No son fotografías de obra.", imagenes: [
      { src: "img/reforma/exterior-general.webp", titulo: "Vista general desde el jardín" },
      { src: "img/reforma/foto-lateral.webp", titulo: "Fachada con el porche al fondo" },
      { src: "img/reforma/fachada-entrada.webp", titulo: "Fachada de la entrada" },
      { src: "img/reforma/foto-porche.webp", titulo: "Porche y ventanal del estar" }
    ]},
    { id: "interiores", titulo: "Interiores", nota: "Estar y comedor bajo la cubierta de madera vista. Imágenes orientativas.", imagenes: [
      { src: "img/reforma/estar-ambientado.webp", titulo: "Estar y comedor, ambientado" },
      { src: "img/reforma/estar.webp", titulo: "Estar y comedor sin decorar" }
    ]},
    { id: "capturas", titulo: "Modelo 3D", nota: "Capturas del modelo del 16.12.2026, en maqueta blanca, con la cámara a 1,50 m y las verticales corregidas.", imagenes: [
      { src: "img/modelo-2026-12-16/sureste.webp", titulo: "Vista aérea desde el sureste" },
      { src: "img/modelo-2026-12-16/suroeste.webp", titulo: "Vista aérea desde el suroeste" },
      { src: "img/modelo-2026-12-16/porche.webp", titulo: "Porche sur" },
      { src: "img/modelo-2026-12-16/terraza.webp", titulo: "Bajo el porche, hacia el estar" },
      { src: "img/modelo-2026-12-16/cocina.webp", titulo: "Cocina" },
      { src: "img/modelo-2026-12-16/salon.webp", titulo: "Salón hacia el comedor" },
      { src: "img/modelo-2026-12-16/comedor.webp", titulo: "Estar ampliado hacia el este" },
      { src: "img/modelo-2026-12-16/corte.webp", titulo: "Planta en corte a 1,50 m" }
    ]}
  ],

  /* Estado actual: proyecto reformado (visado 19.02.2021). */
  paqueteA: [
    { grupo: "Índice", planos: [
      ["000PIND", "Índice de planos", "000PIND_Indice_de_planos.pdf"] ]},
    { grupo: "Arquitectura", planos: [
      ["01_01PU01", "Situación y normativa", "01_01PU01_SITUACION_Y_NORMATIVA.pdf"],
      ["02_01PU_02", "Urbanización", "02_01PU_02_URBANIZACION.pdf"],
      ["03_02PA_01", "Planta baja · mobiliario", "03_02PA_01_PLANTA_BAJA_MOBILIARIO.pdf"],
      ["04_02PA_02", "Planta baja · cotas", "04_02PA_02_PLANTA_BAJA_COTAS.pdf"],
      ["05_02PA 03", "Planta de cubierta", "05_02PA_03_PLANTA_CUBIERTA.pdf"],
      ["06_02PA 0401", "Alzados sur y oeste", "06_02PA_0401_ALZADOS_SUR_Y_OESTE.pdf"],
      ["07_02PA 0402", "Alzados norte y este", "07_02PA_0402_ALZADOS_NORTE_Y_ESTE.pdf"],
      ["08_02PA 0403", "Secciones", "08_02PA_0403_SECCIONES.pdf"],
      ["09_11PMG 01", "Memoria de carpintería", "09_11PMG_01_MEMORIA_DE_CARPINTERIA.pdf"] ]},
    { grupo: "Instalaciones", planos: [
      ["10_09PINS 01", "Instalación de electricidad", "10_09PINS_01_INSTALACION_DE_ELECTRICIDAD.pdf"],
      ["11_09PINS 02", "Instalación de fontanería", "11_09PINS_02_INSTALACION_DE_FONTANERIA.pdf"],
      ["12_09PINS 03", "Instalación de saneamiento", "12_09PINS_03_INSTALACION_DE_SANEAMIENTO.pdf"],
      ["13_09PINS 04", "Instalación de ventilación", "13_09PINS_04_INSTALACION_VENTILACION.pdf"],
      ["14_09PINS 05", "Instalación de calefacción", "14_09PINS_05_INSTALACION_DE_CALEFACCION.pdf"] ]},
    { grupo: "Construcción y estructura", planos: [
      ["15_05PDC", "Detalle constructivo", "15_05PDC_DETALLE_CONSTRUCTIVO.pdf"],
      ["16_16PO", "Gestión de residuos", "16_16PO_GESTION_DE_RESIDUOS.pdf"],
      ["17_08PSE01", "Cimentación", "17_08PSE01_CIMENTACION.pdf"],
      ["18_08PSE03", "Forjado I", "18_08PSE03_FORJADO_I.pdf"],
      ["19_08PSE03", "Forjado II", "19_08PSE03_FORJADO_II.pdf"],
      ["20_08PSE03", "Forjado III", "20_08PSE03_FORJADO_III.pdf"] ]}
  ],

  /* Propuesta: PDF de 8 láminas A2 (16.12.2026). */
  paqueteB: {
    archivo: "261216_vallines_PROPUESTA.pdf",
    nombreOriginal: "Vivienda_Vallines_Propuesta_2026-12-06.pdf",
    miniPrefijo: "img/miniaturas/B7_p",
    laminas: [
      ["02_01PU_02", "Urbanización", 1],
      ["03_02PA_01", "Planta baja · mobiliario y distribución", 2],
      ["04_02PA_02", "Planta baja · cotas y superficies", 3],
      ["05_02PA 03", "Planta de cubierta", 4],
      ["06_02PA 0401", "Alzados sur y oeste", 5],
      ["07_02PA 0402", "Alzados norte y este", 6],
      ["08_02PA 0403", "Secciones · axonometría", 7],
      ["08_02PA 0403", "Secciones · sección BB", 8]
    ],
    pendientes: []
  }
};
