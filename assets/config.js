// Configuración del calendario de adviento de Feminario (30 nov al 4 dic de 2026). Solo cosas públicas: aquí NUNCA van datos de las mujeres.
// Lo que escribe cada mujer se guarda en su dispositivo y en el panel de Feminario (con su permiso), para que el equipo y Emi la acompañen.
window.CAL_CFG = {
  // Primer día (año, mes 1-12, día). Cada puerta se abre en su fecha y queda abierta: se hace a su ritmo.
  INICIO: [2026, 11, 30],
  // Panel: guarda las respuestas y dice hasta qué día está abierto (lo controla el equipo en el panel, página «Adviento»)
  API: "https://femi-panel.vercel.app/api/adviento",
  // Enlace del grupo de WhatsApp de la dinámica (lo envía Caro). Vacío = muestra «llega muy pronto».
  GRUPO_WA: "https://chat.whatsapp.com/BGQ1akFdvSz0zVQtjgZFxN",
  // Sesión en conjunto con Andre y Tina (día 4).
  SESION: { cuando: "Jueves 3 de diciembre, de 6:00 a 7:00 p. m. (hora de Colombia)", enlace: "https://meet.google.com/mpf-piuu-kuc", inicio: "20261203T230000Z", fin: "20261204T000000Z", titulo: "Sesión Calendario de adviento · Feminario" },
  CLUB_URL: "https://www.feminario.co/store",
  // Regalo opcional de la carta del día 5 (súper descuento del calendario de adviento)
  DESCUENTO_URL: "https://www.feminario.co/offers/rrUBVp2v",
  CALC110_URL: "https://feminario.github.io/calculadora-feminario/",
  MAPA_URL: "https://feminario.github.io/Tu-mapa-de-dinero/",
  INSTAGRAM: "https://www.instagram.com/feminario.co/",
  // Supuestos EDUCATIVOS del simulador del día 3 (rentabilidad efectiva anual). Pendiente que el equipo los confirme.
  TASAS: { ahorros: 0.01, cdt: 0.09, portafolio: 0.11 },
  // Tasas típicas (efectiva anual) para estimar una deuda cuando ella no sabe su tasa. Siempre se dice que es estimada.
  TASA_TIPICA: [0.28, 0.22, 0.13, 0.17, 0.13, 0, 0.2],
  // Para probar sin esperar las fechas: abre cualquier página con ?preview=1
};
