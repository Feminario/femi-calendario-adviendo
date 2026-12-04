/* Contenido de los 5 días del calendario de adviento (30 nov al 4 dic de 2026). Para cambiar un texto, edita aquí. Ningún día lleva video.
   Tipos de bloque: reflex (texto libre), nums (montos), tabla (filas con categoría, para las metas), bal (balance con las mismas opciones del artefacto
   de diciembre: ingreso fijo/variable, gasto fijo/variable, tipo de inversión, tipo de deuda, bien «ya es mío / lo estoy pagando»), embudo (dos caminos), link, wa, custom. */
window.ACTOS = [
  { id: 1, nombre: "Empezamos por ti", sub: "Lo que sueñas y lo que tienes hoy", color: "#C2CBFF" },
  { id: 2, nombre: "Tu plata en movimiento", sub: "Pasar de guardar a hacerla crecer", color: "#DFF3AF" },
  { id: 3, nombre: "Juntas", sub: "Tu yo del futuro y las mujeres que te inspiran", color: "#F9E1FF" }
];

var CAT_METAS = ["Fondo de emergencia", "Casa o vivienda", "Un viaje", "Estudio", "Emprender", "Mi retiro", "Salir de deudas", "Un carro", "Otra"];
// Las mismas opciones del artefacto de diciembre
window.TIPOS_INV = ["CDT y renta fija", "Fondos de inversión", "Acciones y ETF", "Criptomonedas", "Finca raíz", "Pensión voluntaria o cesantías invertidas", "Dólares u oro", "Otra inversión"];
window.TIPOS_DEUDA = ["Tarjeta de crédito", "Crédito de libre inversión", "Crédito de vivienda", "Crédito de vehículo", "Crédito educativo", "Familia o amigas", "Fiado u otra deuda"];

window.DIAS = [
  // DÍA 1 (Andrea, 30 nov 2026): cómo estoy frente al 50/30/20 en un mes normal: ingresos, necesidades, gustos y lo que ahorro o invierto
  { n: 1, acto: 1, img: "nav-arbolito.png", titulo: "Conozcamos tu punto de partida",
    bloques: [
      { t: "custom", k: "duende_intro" },
      { t: "bal", id: "d1_ing", titulo: "Lo que entra cada mes", tipo: "ingreso", una: "ingreso", ph: "Salario, negocio, arriendo, pensión…", calc: "ingresos" },
      { t: "bal", id: "d1_nec", titulo: "Necesidades del mes", una: "necesidad", ph: "Vivienda, servicios, mercado, transporte, salud, cuotas de deudas…" },
      { t: "bal", id: "d1_gus", titulo: "Gustos del mes", una: "gusto", ph: "Salidas, ropa, suscripciones, viajes, antojos…" },
      { t: "nums", titulo: "Ahorro e inversión", campos: [{ id: "d1_aho_mes", label: "¿Cuánto ahorras o inviertes en un mes normal?", moneda: true, ph: "$" }] },
      { t: "bal", id: "d1_ahorros", titulo: "Lo que tengo ahorrado hoy", una: "ahorro", ph: "Cuenta de ahorros, efectivo, fondo de emergencia…", calc: "ahorro" },
      { t: "tabla", id: "d1_metas", titulo: "Tus metas", cats: CAT_METAS, una: "meta", cols: [{ k: "n", l: "¿Qué quieres lograr?" }, { k: "a", l: "Costo", moneda: true }, { k: "b", l: "Para cuándo", fecha: true }] },
      { t: "wa", k: 1 }
    ] },

  // DÍA 2: primero si ha tenido deudas; si tiene, simulador de aporte extra conectado con lo que le queda libre del día 1 (si no alcanza → puerta a invertir)
  { n: 2, acto: 1, img: "nav-dinero-poder.png", titulo: "Tus deudas, sin miedo ni culpa",
    bloques: [
      { t: "embudo", id: "d2_tuvo", titulo: "¿Has tenido deudas?", ops: [
        { v: "si", t: "Tengo deudas hoy", sub: "Veamos cómo salir más rápido", img: "nav-dinero-poder.png", bloques: [
          { t: "bal", id: "d2_deudas", titulo: "Lo que debo", tipo: "deuda", una: "deuda", ph: "¿A quién o dónde? (opcional)", cuota: true, tasa: true, calc: "deudas" },
          { t: "custom", k: "sim_deuda" } ] },
        { v: "nunca", t: "Nunca he tenido", sub: "Cuidemos esa tranquilidad", img: "nav-autonomia.png", bloques: [
          { t: "custom", k: "puerta_inversion" } ] } ] },
      { t: "bal", id: "d2_bienes", titulo: "Mis bienes", tipo: "bien", una: "bien", ph: "Casa, carro, negocio, terreno…" },
      { t: "reflex", id: "d2_sorpresa", label: "¿Qué te sorprendió al verlo todo junto?", ph: "Lo que sea es válido." },
      { t: "wa", k: 2 }
    ] },

  // DÍA 3: simulador de inversión: cuánto puede invertir, en qué se convierte, a qué edad podría retirarse, cuenta de ahorros vs CDT vs portafolio diversificado
  { n: 3, acto: 2, img: "nav-autonomia.png", titulo: "Que tu plata trabaje por ti",
    bloques: [
      { t: "embudo", id: "d3_camino", titulo: "¿Dónde estás hoy?", ops: [
        { v: "si", t: "Ya invierto", sub: "Revisemos tu portafolio", img: "nav-autonomia.png", bloques: [
          { t: "bal", id: "d3_activos", titulo: "Mis inversiones", tipo: "inversion", una: "inversión", ph: "¿Dónde la tienes? (opcional)", calc: "portafolio" },
          { t: "bal", id: "d3_aportes", titulo: "Lo que ahorro o invierto cada mes", una: "aporte", ph: "Cuota del fondo, CDT mensual, ahorro programado…" } ] },
        { v: "no", t: "Nunca he invertido", sub: "Demos tu primer paso", img: "nv-arbol.png", bloques: [
          { t: "nums", titulo: "Tu primer paso", campos: [{ id: "d3_aporte", label: "¿Cuánto podrías apartar al mes para empezar?", moneda: true, ph: "$" }] } ] } ] },
      { t: "custom", k: "sim_inv" },
      { t: "wa", k: 3 }
    ] },

  { n: 4, acto: 3, img: "nv-arbol.png", titulo: "Una carta para tu yo del futuro",
    bloques: [
      { t: "custom", k: "sesion" },
      { t: "reflex", id: "d4_carta", label: "Querida yo de diciembre de 2027…", ph: "Qué le quieres contar, qué le prometes y qué le agradeces por adelantado." },
      { t: "wa", k: 4 }
    ] },

  // DÍA 5: Feminario hace de duende de Navidad: Emi le entrega la carta por WhatsApp a quien ella escoja, con un regalo para unirse a Feminario
  { n: 5, acto: 3, img: "nav-arbolito.png", titulo: "Gracias, mujer que me inspiró",
    bloques: [
      { t: "custom", k: "duende" },
      { t: "linea", id: "d5_para", label: "¿A quién le escribes? (su nombre)", ph: "Su nombre" },
      { t: "tel", id: "d5_cel", label: "Su celular (WhatsApp)", ph: "300 000 0000" },
      { t: "reflex", id: "d5_carta", label: "Tu carta: cuéntale qué aprendiste en estos días, por qué le entregas esta carta y por qué te inspira tanto", ph: "Querida…, en estos días aprendí que… Te entrego esta carta porque… Me inspiras tanto porque…" },
      { t: "custom", k: "enviar_carta" },
      { t: "wa", k: 5 }
    ] }
];
