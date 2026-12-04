/* Calendario de adviento Feminario — motor compartido (camino, días y Wrapped).
   Privacidad: todo lo que escribe cada mujer se guarda SOLO en su dispositivo (localStorage). No se envía a ningún servidor. */
(function () {
  var CFG = window.CAL_CFG || {};
  // DEMO (?demo=1): todas las puertas abiertas y NADA se guarda de verdad: vive solo en esta pestaña (sessionStorage, otra clave) y se borra al cerrarla.
  var DEMO = /[?&]demo=1/.test(location.search);
  var KEY = DEMO ? "feminario_adviento_demo" : "feminario_adviento_2026_v2";
  var ALM = (function () { try { return DEMO ? window.sessionStorage : window.localStorage; } catch (e) { return null; } })();
  var PREVIEW = DEMO || /[?&]preview=1/.test(location.search) || !!CFG.PREVIEW;
  var S = cargar();
  // DEMO con datos de ejemplo (Sofi, 30 nov 2026): para ver cómo responde Emi sin llenar todo
  if (DEMO && !(S.v && S.v.d1_ing)) S = { id: "cdemo00000", nombre: "Laura", email: "demo@feminario.co", wa: "3000000000", permiso: true, listo: {}, emi: {}, v: {
    d1_ing: [{ v: "4200000" }, { t: "var", n: "Clases", v: "600000" }], d1_nec: [{ n: "Arriendo", v: "1400000" }, { n: "Mercado y servicios", v: "900000" }, { n: "Cuota de la tarjeta", v: "350000" }], d1_gus: [{ n: "Salidas y domicilios", v: "950000" }, { n: "Suscripciones", v: "120000" }],
    d1_aho_mes: "250000", d1_ahorros: [{ v: "2500000" }], d1_metas: [{ c: "Un viaje", n: "Viajar a Europa", a: "12000000", b: "2028-02" }, { c: "Fondo de emergencia", n: "Fondo de emergencia", a: "8000000", b: "2027-06" }],
    d2_tuvo: "si", d2_deudas: [{ tj: "0", n: "Tarjeta", v: "4800000", cuota: "350000", tasa: "28" }, { tj: "1", n: "Libre inversión", v: "6000000", cuota: "420000" }], d2_extra: "150000",
    d3_camino: "no", d3_aporte: "250000", d3_edad: "31", d4_carta: "Querida yo: ojalá ya hayas viajado a Europa sin deudas y con tu fondo completo. Gracias por no rendirte.",
    d5_para: "Mi mamá", d5_cel: "3001234567", d5_carta: "Gracias por enseñarme a ahorrar desde chiquita y por mostrarme que se puede salir adelante." } };

  /* ───────── estado ───────── */
  function cargar() {
    try { var s = JSON.parse(ALM.getItem(KEY)); if (s && s.v) return s; } catch (e) {}
    return { nombre: "", foto: "", v: {}, listo: {} };
  }
  function guardar() { try { ALM.setItem(KEY, JSON.stringify(S)); } catch (e) {} sincronizar(); }

  /* ───────── panel: guardar respuestas y saber qué días abrió el equipo ───────── */
  var HASTA = null;          // hasta qué día abrió el equipo (null = por fecha)
  var tSync = null;
  function sincronizar(ya) {
    if (DEMO || !CFG.API || !S.id || !S.email || !S.permiso) return;
    clearTimeout(tSync);
    tSync = setTimeout(function () {
      var cuerpo = { id: S.id, nombre: S.nombre, email: S.email, whatsapp: S.wa || "", consentimiento: true, v: S.v, listo: S.listo, emi: S.emi || {}, sesionEntro: S.sesionEntro || null };
      if (S.fotoPend && S.foto) cuerpo.foto = S.foto;
      try {
        fetch(CFG.API, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(cuerpo), keepalive: true })
          .then(function (r) { if (r.ok && cuerpo.foto) { S.fotoPend = false; try { ALM.setItem(KEY, JSON.stringify(S)); } catch (e) {} } }).catch(function () {});
      } catch (e) {}
    }, ya ? 0 : 1500);
  }
  function consultarPanel(listo) {
    if (DEMO || !CFG.API) { listo(); return; }
    var hecho = false, fin = function () { if (!hecho) { hecho = true; listo(); } };
    setTimeout(fin, 2500);
    try {
      fetch(CFG.API + (S.id ? "?id=" + encodeURIComponent(S.id) : ""), { cache: "no-store" }).then(function (r) { return r.json(); })
        .then(function (j) { if (j && typeof j.hasta === "number") HASTA = j.hasta; if (j && j.insights) { S.insights = j.insights; try { ALM.setItem(KEY, JSON.stringify(S)); } catch (e) {} } fin(); }).catch(fin);
    } catch (e) { fin(); }
  }
  function nuevoId() { var t = "c"; for (var i = 0; i < 14; i++) t += "abcdefghijklmnopqrstuvwxyz0123456789".charAt(Math.floor(Math.random() * 36)); return t; }
  function setV(k, val) { S.v[k] = val; guardar(); adelantarIA(); }
  function getV(k) { return S.v[k]; }

  /* ───────── utilidades ───────── */
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]; }); }
  function toNum(x) { if (x === undefined || x === "" || x === null) return 0; if (typeof x === "number") return isFinite(x) ? x : 0; var n = parseFloat(String(x).replace(/\./g, "").replace(",", ".").replace(/[^\d.-]/g, "")); return isFinite(n) ? n : 0; }
  function num(k) { return toNum(S.v[k]); }
  function cop(n) { return "$\u00a0" + Math.round(n).toLocaleString("es-CO"); }
  function fechaDia(n) { var i = CFG.INICIO || [2026, 11, 30]; return new Date(i[0], i[1] - 1, i[2] + n - 1); }
  function abierto(n) { if (PREVIEW) return true; if (HASTA !== null) return n <= HASTA; var h = new Date(); h.setHours(0, 0, 0, 0); return h >= fechaDia(n); }
  function fechaTxt(n) { return fechaDia(n).toLocaleDateString("es-CO", { day: "numeric", month: "long" }); }
  function total() { return window.DIAS.length; }
  function hechos() { return Object.keys(S.listo).filter(function (k) { return S.listo[k]; }).length; }
  function confeti(o) { try { window.lanzarConfeti && window.lanzarConfeti(o); } catch (e) {} }
  function pre() { return DEMO ? "?demo=1" : (PREVIEW && !CFG.PREVIEW ? "?preview=1" : ""); }
  function preY() { var p = pre(); return p ? "&" + p.slice(1) : ""; }
  function bandaDemo() { return ""; }
  function urlDe(clave) {
    var map = { calc110: CFG.CALC110_URL, portafolio: "https://feminario.github.io/construye-tu-portafolio/" };
    return map[clave] || clave;
  }
  var ESTRELLA = '<img class="estrella" src="assets/nv-arbol.png" alt="">';
  var REGALO = '<svg class="regalo" viewBox="0 0 64 64" aria-hidden="true"><rect x="10" y="26" width="44" height="32" rx="4" fill="#FBF3E4" stroke="#4C4F68" stroke-width="2.5"/><rect x="6" y="18" width="52" height="11" rx="3" fill="#FBF3E4" stroke="#4C4F68" stroke-width="2.5"/><rect x="28" y="18" width="8" height="40" fill="#B79BE8" stroke="#4C4F68" stroke-width="2"/><path d="M32 18c-6-10-18-10-16-2 1 4 9 3 16 2zM32 18c6-10 18-10 16-2-1 4-9 3-16 2z" fill="#B79BE8" stroke="#4C4F68" stroke-width="2.5" stroke-linejoin="round"/><path d="M14 40q5-4 10 0t10 0 10 0 8 0" fill="none" stroke="#CEA2DD" stroke-width="2.5" stroke-linecap="round"/></svg>';
  var CANDADO = '<svg class="candado" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="3" fill="#7E84AE"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="#7E84AE" stroke-width="2.4" stroke-linecap="round"/></svg>';

  /* ───────── identidad (solo el nombre) ───────── */
  function pedirIdentidad(destino, despues) {
    if (S.nombre && (DEMO || (S.email && S.permiso))) { if (!S.id) { S.id = nuevoId(); guardar(); } despues(); return; }
    destino.innerHTML =
      '<div class="card centro"><h2>Antes de empezar</h2><p class="suave">Con esto guardamos tu avance. Al terminar cada día, Emi te deja una mirada a tus números y una pregunta.</p>' +
      '<label for="id-nombre">¿Cómo te llamas?</label><input type="text" id="id-nombre" autocomplete="given-name" value="' + esc(S.nombre) + '">' +
      '<label for="id-email">Tu correo</label><input type="email" id="id-email" autocomplete="email" value="' + esc(S.email || "") + '">' +
      '<label for="id-wa">Tu WhatsApp</label><input type="tel" id="id-wa" autocomplete="tel" placeholder="+57 300 000 0000" value="' + esc(S.wa || "") + '">' +
      '<label class="check" for="id-ok"><input type="checkbox" id="id-ok"' + (S.permiso ? " checked" : "") + '><span>Acepto que Feminario guarde lo que escribo aquí para acompañarme (solo lo ve el equipo de Feminario).</span></label>' +
      '<div class="error" id="id-err"></div><button class="btn" id="id-go">Empezar</button></div>';
    destino.querySelector("#id-go").onclick = function () {
      var n = destino.querySelector("#id-nombre").value.trim(), em = destino.querySelector("#id-email").value.trim(), wa = destino.querySelector("#id-wa").value.trim(), ok = destino.querySelector("#id-ok").checked, err = destino.querySelector("#id-err");
      if (!n) { err.textContent = "Escribe tu nombre."; return; }
      if (!DEMO && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { err.textContent = "Escribe un correo válido."; return; }
      if (!DEMO && wa.replace(/\D/g, "").length < 7) { err.textContent = "Escribe tu WhatsApp para que Emi te mande tu análisis."; return; }
      if (!DEMO && !ok) { err.textContent = "Marca la casilla para poder guardar tu avance."; return; }
      S.nombre = n; S.email = em; S.wa = wa; S.permiso = ok || DEMO; if (!S.id) S.id = nuevoId(); if (S.foto) S.fotoPend = true;
      guardar(); sincronizar(true); despues();
    };
  }

  /* ───────── tablas (filas con categoría) ───────── */
  function filasDe(id) { var a = getV(id); return Array.isArray(a) && a.length ? a : [{ c: "" }]; }
  function suma(id, k) { return filasDe(id).reduce(function (t, f) { return t + toNum(f[k]); }, 0); }
  var MESES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
  function campoFecha(c, v) {
    var m = /^(\d{4})-(\d{2})$/.exec(v || ""), ym = m ? m[1] : "", mm = m ? m[2] : "";
    var ms = '<select data-fm aria-label="Mes"><option value="">Mes</option>' + MESES.map(function (t, i) { var k = (i < 9 ? "0" : "") + (i + 1); return '<option value="' + k + '"' + (k === mm ? " selected" : "") + ">" + t + "</option>"; }).join("") + "</select>";
    var ys = '<select data-fy aria-label="Año"><option value="">Año</option>' + [2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034, 2035].map(function (y) { return '<option value="' + y + '"' + (String(y) === ym ? " selected" : "") + ">" + y + "</option>"; }).join("") + "</select>";
    return '<div class="fecha" data-tk="' + c.k + '" data-fecha="1" role="group" aria-label="' + esc(c.l) + '">' + ms + ys + "</div>";
  }
  function fmtFecha(v) { var m = /^(\d{4})-(\d{2})$/.exec(v || ""); return m ? MESES[+m[2] - 1] + " " + m[1] : v; }
  function filaTabla(b, f, i) {
    var cats = b.cats, enLista = !f.c || cats.indexOf(f.c) > -1;
    var sel = '<select data-tc aria-label="Categoría"><option value="">Categoría…</option>' + cats.map(function (c) { return '<option' + (f.c === c ? " selected" : "") + ">" + esc(c) + "</option>"; }).join("") + '<option value="__otra"' + (enLista ? "" : " selected") + ">Crear categoría…</option></select>";
    var otra = enLista ? "" : '<input type="text" data-tn placeholder="Nombre de la categoría" value="' + esc(f.c) + '">';
    var cols = b.cols.map(function (c) {
      if (c.fecha) return campoFecha(c, f[c.k]);
      var v = f[c.k]; if (c.moneda && v !== undefined && v !== "") v = Number(toNum(v)).toLocaleString("es-CO");
      return '<input type="text" data-tk="' + c.k + '"' + (c.moneda ? ' inputmode="numeric" data-moneda="1"' : "") + ' placeholder="' + esc(c.l) + '" aria-label="' + esc(c.l) + '" value="' + esc(v == null ? "" : v) + '">';
    }).join("");
    return '<div class="trow" data-i="' + i + '"><div class="tcat">' + sel + otra + '</div><div class="tcols c' + b.cols.length + '">' + cols + '</div><button type="button" class="x" data-del aria-label="Quitar esta fila" title="Quitar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button></div>';
  }
  function pintarTabla(box, b) {
    box.innerHTML = filasDe(b.id).map(function (f, i) { return filaTabla(b, f, i); }).join("") + '<button type="button" class="btn secundario chico" data-mas>+ Agregar ' + (b.una || "categoría") + "</button>" + '<div class="resultado" data-calc="' + (b.calc || "") + '" hidden></div>';
  }
  function leerTabla(box, b) {
    var out = []; box.querySelectorAll(".trow").forEach(function (r) {
      var sel = r.querySelector("[data-tc]"), c = sel.value, o = {};
      if (c === "__otra") { var t = r.querySelector("[data-tn]"); c = t ? t.value.trim() : ""; }
      o.c = c; r.querySelectorAll("[data-tk]").forEach(function (i) { if (i.hasAttribute("data-fecha")) { var fy = i.querySelector("[data-fy]").value, fm = i.querySelector("[data-fm]").value; o[i.getAttribute("data-tk")] = fy && fm ? fy + "-" + fm : ""; return; } o[i.getAttribute("data-tk")] = i.getAttribute("data-moneda") === "1" ? i.value.replace(/\D/g, "") : i.value; });
      out.push(o);
    }); return out;
  }
  function enlazarTabla(box, b, raiz) {
    pintarTabla(box, b);
    function leer() { setV(b.id, leerTabla(box, b)); recalcular(raiz); }
    box.addEventListener("input", function (e) {
      var el = e.target; if (el.getAttribute("data-moneda") === "1") { var d = el.value.replace(/\D/g, ""); el.value = d ? Number(d).toLocaleString("es-CO") : ""; }
      leer();
    });
    box.addEventListener("change", function (e) {
      if (e.target.hasAttribute("data-tc")) {
        var row = e.target.closest(".trow"), v = e.target.value, cur = leerTabla(box, b); cur[+row.getAttribute("data-i")].c = v === "__otra" ? "" : v;
        setV(b.id, cur); pintarTabla(box, b);
        if (v === "__otra") { var inp = box.querySelectorAll(".trow")[+row.getAttribute("data-i")].querySelector("[data-tn]"); if (inp) { inp.focus(); } }
        recalcular(raiz);
      }
    });
    box.addEventListener("click", function (e) {
      if (e.target.hasAttribute("data-mas")) { var cur = leerTabla(box, b); cur.push({ c: "" }); setV(b.id, cur); pintarTabla(box, b); recalcular(raiz); }
      if (e.target.hasAttribute("data-del")) { var row = e.target.closest(".trow"), cur2 = leerTabla(box, b); cur2.splice(+row.getAttribute("data-i"), 1); setV(b.id, cur2.length ? cur2 : [{ c: "" }]); pintarTabla(box, b); recalcular(raiz); }
    });
  }

  /* ───────── balance (mismas opciones que el artefacto de diciembre) ───────── */
  function itemsDe(id) { var a = getV(id); return Array.isArray(a) && a.length ? a : [{}]; }
  function sumaV(id, f) { return itemsDe(id).reduce(function (t, x) { return t + (f ? f(x) : toNum(x.v)); }, 0); }
  function mil(v) { return toNum(v) ? Number(toNum(v)).toLocaleString("es-CO") : ""; }
  function filaBal(b, x, i, n) {
    var h = '<div class="fila-bal" data-i="' + i + '">';
    if (b.tipo === "inversion" || b.tipo === "deuda") { var L = b.tipo === "deuda" ? window.TIPOS_DEUDA : window.TIPOS_INV; h += '<select data-f="tj" aria-label="Tipo"><option value="">' + (b.tipo === "deuda" ? "¿Qué tipo de deuda?" : "¿Qué tipo de inversión?") + "</option>" + L.map(function (t, j) { return '<option value="' + j + '"' + (String(x.tj) === String(j) ? " selected" : "") + ">" + esc(t) + "</option>"; }).join("") + "</select>"; }
    if (b.tipo === "gasto") h += '<select data-f="t" aria-label="Tipo de gasto"><option value="fijo"' + (x.t !== "var" ? " selected" : "") + '>Gasto fijo (vivienda, servicios, cuotas)</option><option value="var"' + (x.t === "var" ? " selected" : "") + ">Gasto variable (mercado, salidas, antojos)</option></select>";
    if (b.tipo === "ingreso") h += '<div class="estados"><button type="button" class="estado' + (x.t !== "var" ? " sel" : "") + '" data-set="t" data-val="fijo">Ingreso fijo</button><button type="button" class="estado' + (x.t === "var" ? " sel" : "") + '" data-set="t" data-val="var">Ingreso variable</button></div>' + (x.t === "var" ? '<div class="mini-lbl">Cambia cada mes: pon cuánto te entra en promedio</div>' : "");
    h += '<input type="text" data-f="n" placeholder="' + esc(b.ph || "") + '" value="' + esc(x.n || "") + '">';
    h += '<div class="monto-wrap"><span>$</span><input type="text" inputmode="numeric" data-f="v" data-moneda="1" placeholder="' + (b.tipo === "bien" ? "¿Cuánto vale hoy?" : b.tipo === "deuda" ? "¿Cuánto debes?" : x.t === "var" && b.tipo === "ingreso" ? "Promedio al mes" : "Valor") + '" value="' + mil(x.v) + '"></div>';
    if (b.cuota) h += '<div class="monto-wrap"><span>$</span><input type="text" inputmode="numeric" data-f="cuota" data-moneda="1" placeholder="Cuota al mes" value="' + mil(x.cuota) + '"></div>';
    if (b.tasa) h += '<input type="text" inputmode="decimal" data-f="tasa" placeholder="Tasa de interés anual en % (si la sabes)" value="' + esc(x.tasa || "") + '">';
    if (b.tipo === "bien") {
      h += '<div class="mini-lbl">¿Ya es tuyo?</div><div class="estados"><button type="button" class="estado' + (x.est === "mio" ? " sel" : "") + '" data-set="est" data-val="mio">Ya es mío</button><button type="button" class="estado' + (x.est === "pagando" ? " sel" : "") + '" data-set="est" data-val="pagando">Lo estoy pagando</button></div>';
      if (x.est === "pagando") h += '<div class="mini-lbl">¿Cuánto te falta por pagar?</div><div class="monto-wrap"><span>$</span><input type="text" inputmode="numeric" data-f="debo" data-moneda="1" placeholder="Saldo de la deuda" value="' + mil(x.debo) + '"></div>';
    }
    return h + (n > 1 ? '<button type="button" class="quitar" data-q>Quitar ' + esc(b.una) + "</button>" : "") + "</div>";
  }
  function pintarBal(box, b) {
    var xs = itemsDe(b.id);
    box.innerHTML = xs.map(function (x, i) { return filaBal(b, x, i, xs.length); }).join("") + '<button type="button" class="btn secundario chico mas-fila" data-mas>+ Agregar ' + esc(b.una) + "</button>" + (b.calc ? '<div class="resultado" data-calc="' + b.calc + '" hidden></div>' : "");
  }
  function enlazarBal(box, b, raiz) {
    pintarBal(box, b);
    function xs() { return itemsDe(b.id).map(function (x) { return Object.assign({}, x); }); }
    box.addEventListener("input", function (e) {
      var el = e.target, f = el.getAttribute("data-f"), row = el.closest(".fila-bal"); if (!f || !row) return;
      var cur = xs(), i = +row.getAttribute("data-i"), val = el.value;
      if (el.getAttribute("data-moneda") === "1") { var d = val.replace(/\D/g, ""); el.value = d ? Number(d).toLocaleString("es-CO") : ""; val = d; }
      cur[i][f] = val; setV(b.id, cur); recalcular(raiz);
    });
    box.addEventListener("change", function (e) {
      var el = e.target, f = el.getAttribute("data-f"), row = el.closest(".fila-bal"); if (!f || el.tagName !== "SELECT") return;
      var cur = xs(); cur[+row.getAttribute("data-i")][f] = el.value; setV(b.id, cur); pintarBal(box, b); recalcular(raiz);
    });
    box.addEventListener("click", function (e) {
      var el = e.target, row = el.closest(".fila-bal"), cur = xs();
      if (el.hasAttribute("data-set")) { cur[+row.getAttribute("data-i")][el.getAttribute("data-set")] = el.getAttribute("data-val"); }
      else if (el.hasAttribute("data-mas")) cur.push({});
      else if (el.hasAttribute("data-q")) cur.splice(+row.getAttribute("data-i"), 1);
      else return;
      setV(b.id, cur.length ? cur : [{}]); pintarBal(box, b); recalcular(raiz);
    });
  }

  /* ───────── 50/30/20, simuladores y mensajes (Andrea, 30 nov 2026) ───────── */
  function mes503020() {
    var ing = sumaV("d1_ing"), nec = sumaV("d1_nec"), gus = sumaV("d1_gus"), aho = num("d1_aho_mes");
    if (!ing || !(nec || gus)) return null;
    return { ing: ing, nec: nec, gus: gus, aho: aho, pn: nec / ing * 100, pg: gus / ing * 100, pa: aho / ing * 100, libre: ing - nec - gus - aho };
  }
  function tasaDe(x) {
    var t = parseFloat(String(x.tasa || "").replace(",", "."));
    if (isFinite(t) && t >= 0 && t < 300) return { ea: t / 100, estimada: false };
    var L = CFG.TASA_TIPICA || [], j = x.tj !== undefined && x.tj !== "" ? +x.tj : 6;
    return { ea: L[j] !== undefined ? L[j] : 0.2, estimada: true };
  }
  function deudasSim() {
    return itemsDe("d2_deudas").filter(function (x) { return toNum(x.v) > 0; }).map(function (x) {
      var t = tasaDe(x), r = Math.pow(1 + t.ea, 1 / 12) - 1, saldo = toNum(x.v);
      return { saldo: saldo, cuota: toNum(x.cuota) || Math.max(saldo * 0.03, 1), r: r, estimada: t.estimada };
    });
  }
  // Mes a mes: cada deuda suma su interés y paga su cuota; el aporte extra (y la cuota de una deuda ya pagada) va a la de mayor tasa
  function simular(ds, extra) {
    var d = ds.map(function (x) { return { s: x.saldo, c: x.cuota, r: x.r }; }), m = 0, int = 0;
    while (d.some(function (x) { return x.s > 0.5; }) && m < 600) {
      m++; var sobra = extra;
      d.forEach(function (x) { if (x.s <= 0.5) { sobra += extra ? x.c : 0; return; } var i = x.s * x.r; int += i; x.s += i; var p = Math.min(x.c, x.s); x.s -= p; if (x.s <= 0.5) sobra += extra ? x.c - p : 0; });
      d.filter(function (x) { return x.s > 0.5; }).sort(function (a, b) { return b.r - a.r; }).forEach(function (x) { var p = Math.min(sobra, x.s); x.s -= p; sobra -= p; });
    }
    return { meses: m, int: Math.round(int) };
  }
  function meses(n) { var a = Math.floor(n / 12), r = n % 12; return (a ? a + (a === 1 ? " año" : " años") : "") + (a && r ? " y " : "") + (r || !a ? r + (r === 1 ? " mes" : " meses") : ""); }
  function crece(ini, ap, ea, anios) { var r = Math.pow(1 + ea, 1 / 12) - 1, n = anios * 12; return r ? ini * Math.pow(1 + r, n) + ap * ((Math.pow(1 + r, n) - 1) / r) : ini + ap * n; }
  function anioMeta(ini, ap, ea, meta) { for (var y = 1; y <= 70; y++) if (crece(ini, ap, ea, y) >= meta) return y; return null; }
  // Mensaje para el grupo de WhatsApp con lo que ELLA escribió ese día (sin montos de su plata, solo metas y avances)
  // Mensaje para el grupo de WhatsApp: SOLO aparece cuando ya escribió lo de ese día (si no, vacío y el bloque se oculta)
  function msgWa(k) {
    var ms = filasDe("d1_metas").filter(function (f) { return f.n || toNum(f.a); }), m0 = ms[0], meta = m0 ? (m0.n || m0.c) + (m0.b ? " para " + fmtFecha(m0.b) : "") : "";
    var MESES_L = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
    var fechaTxtWa = function (v) { var m = /^(\d{4})-(\d{2})$/.exec(v || ""); return m ? MESES_L[+m[2] - 1] + " de " + m[1] : v; };
    var minus = function (t) { return /^[A-ZÁÉÍÓÚÑ][a-záéíóúñ]/.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t; };
    if (m0) meta = (m0.n || m0.c) + (m0.b ? " para " + fechaTxtWa(m0.b) : "");
    var cita = function (id, n) { var t = corto(String(getV(id) || "").trim(), n || 160); return t.length > 3 ? t : ""; };
    if (k === 1) return meta ? "Hoy le puse nombre y fecha a mi meta: " + meta + (ms.length > 1 ? " (y " + (ms.length - 1 === 1 ? "una más" : (ms.length - 1) + " más") + ")" : "") + ". ¿Cuál es la tuya? 💜" : "";
    if (k === 2) {
      var tv = getV("d2_tuvo"), sorp = cita("d2_sorpresa"), ds = deudasSim(), x = toNum(getV("d2_extra")), extra = "";
      if (tv === "si" && ds.length && x) { var a = simular(ds, 0), b = simular(ds, x); if (a.meses < 600 && a.meses > b.meses) extra = " Con un abono extra puedo terminarlas " + (a.meses - b.meses) + " meses antes 💪"; }
      if (!tv && !sorp) return "";
      return (tv === "nunca" ? "Hoy confirmé que no tengo deudas 🌱" : "Hoy miré mis deudas sin miedo ni culpa.") + extra + (sorp ? " Lo que más me sorprendió: «" + sorp + "»." : "") + " ¿Y a ti?";
    }
    if (k === 3) { var ap = toNum(getV("d3_sim_ap")) || sumaV("d3_aportes") || toNum(getV("d3_aporte")); return ap ? "Hoy simulé cuánto crecería mi plata si invierto cada mes" + (m0 ? " para " + minus(m0.n || m0.c) : "") + ". ¿Tú ya inviertes o estás empezando? 🌱" : ""; }
    if (k === 4) { var c4 = cita("d4_carta", 140); return c4 ? "Hoy le escribí una carta a mi yo de diciembre de 2027 ✨ Un pedacito: «" + c4 + "»" : ""; }
    var para = String(getV("d5_para") || "").trim(), c5 = cita("d5_carta", 140);
    return c5 ? "Hoy le escribí una carta a " + (para || "una mujer que admiro") + " 💌 «" + c5 + "» ¿A quién le escribirías tú?" : "";
  }

  // MENSAJE PARA EL GRUPO (Sofi, 30 nov 2026): se arma con lo que ELLA escribió y solo aparece al final, después de completar el día
  function cajaWa(n) {
    var m = msgWa(n); if (!m) return "";
    return '<div class="wa wa-fin"><b>💬 Comparte tu día en el grupo de WhatsApp</b><span class="suave wa-nota">Lo armamos con lo que escribiste hoy. Toca «Enviar por WhatsApp» y escoge el grupo del calendario: el mensaje ya va escrito.</span><textarea readonly class="wa-txt" rows="4">' + esc(m) + '</textarea><a class="btn chico" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(m) + '">Enviar por WhatsApp</a><button type="button" class="btn secundario chico" data-wa-copiar>Copiar mensaje</button></div>';
  }
  function emiAvatar(cls) { return '<span class="emi-logo ' + (cls || "") + '"><img class="emi-cara" src="assets/favicon.png" alt="Emi"><img class="emi-gorro" src="assets/gorro-emi.png" alt=""></span>'; }
  function cajaEnlace() {
    return '<p class="guarda-txt">Guarda este enlace: aquí vuelves cada día. Ábrelo siempre desde este mismo celular para no perder tu avance.</p>';
  }
  function enlazarGuarda(raiz) { raiz.querySelectorAll("[data-guarda]").forEach(function (bt) { bt.onclick = function () { var i = bt.parentNode.querySelector("input"); i.select(); try { navigator.clipboard.writeText(i.value); } catch (e) { document.execCommand("copy"); } bt.textContent = "Copiado ✓"; }; }); }

  /* ───────── calculadoras ───────── */
  var R = 0.08 / 12;
  function vf(aporte, anios) { var n = anios * 12; return aporte * ((Math.pow(1 + R, n) - 1) / R); }
  var CALCS = {
    ingresos: function () {
      var t = sumaV("d1_ing"), vr = sumaV("d1_ing", function (x) { return x.t === "var" ? toNum(x.v) : 0; });
      if (!t) return null;
      return { html: '<div class="res-label">Lo que entra cada mes</div><div class="res-num">' + cop(t) + "</div>" + (vr ? '<div class="res-desc">De eso, <strong>' + cop(vr) + "</strong> es variable (promedio).</div>" : "") };
    },
    ahorro: function () {
      var ah = sumaV("d1_ahorros"), t = sumaV("d1_ing"); if (!ah) return null;
      return { html: '<div class="res-label">Lo que tienes ahorrado</div><div class="res-num">' + cop(ah) + "</div>" + (t ? '<div class="res-desc">Equivale a <strong>' + (Math.round(ah / t * 10) / 10) + " meses</strong> de lo que te entra.</div>" : "") };
    },
    deudas: function () {
      var d = sumaV("d2_deudas"), c = sumaV("d2_deudas", function (x) { return toNum(x.cuota); }), ing = sumaV("d1_ing"); if (!d && !c) return null;
      return { html: '<div class="res-label">Tus deudas</div><div class="res-num">' + cop(d) + '</div><div class="res-desc">Pagas <strong>' + cop(c) + "</strong> al mes en cuotas" + (ing && c ? ", el <strong>" + Math.round(c / ing * 100) + " %</strong> de tus ingresos" : "") + ".</div>" };
    },
    gastos: function () {
      var g = sumaV("d2_gastos"), fijo = sumaV("d2_gastos", function (x) { return x.t !== "var" ? toNum(x.v) : 0; }), ing = sumaV("d1_ing"); if (!g) return null;
      return { html: '<div class="res-label">Lo que gastas al mes</div><div class="res-num">' + cop(g) + '</div><div class="res-desc">Fijos <strong>' + cop(fijo) + "</strong> · variables <strong>" + cop(g - fijo) + "</strong>" + (ing ? ". Es el <strong>" + Math.round(g / ing * 100) + " %</strong> de lo que te entra" : "") + ".</div>" };
    },
    portafolio: function () {
      var fs = itemsDe("d3_activos").filter(function (f) { return toNum(f.v) > 0; }), t = fs.reduce(function (a, f) { return a + toNum(f.v); }, 0); if (!t) return null;
      var porCat = {}; fs.forEach(function (f) { var k = f.tj !== undefined && f.tj !== "" ? window.TIPOS_INV[+f.tj] : "Sin tipo"; porCat[k] = (porCat[k] || 0) + toNum(f.v); });
      var ks = Object.keys(porCat).sort(function (a, b) { return porCat[b] - porCat[a]; }), top = Math.round(porCat[ks[0]] / t * 100);
      return { html: '<div class="res-label">Cómo está repartida tu plata</div>' + ks.map(function (k) { var p = Math.round(porCat[k] / t * 100); return '<div class="barra-fila"><span>' + esc(k) + "</span><b>" + p + ' %</b></div><div class="barra"><div style="width:' + p + '%"></div></div>'; }).join("") + '<div class="res-desc">' + (ks.length < 2 || top > 60 ? "Casi todo está en un solo lugar: repartirlo reduce el riesgo." : "Tienes varias categorías: buen punto de partida para diversificar.") + "</div>" };
    },
    aporte3: function () {
      var a = num("d3_aporte"); if (!a) return null;
      var f = function (y) { return "<tr><td>" + y + " años</td><td>" + cop(a * 12 * y) + "</td><td><strong>" + cop(vf(a, y)) + "</strong></td></tr>"; };
      return { html: '<div class="res-label">Tu aporte de ' + cop(a) + ' al mes</div><table class="tabla"><tr><th></th><th>Solo guardando</th><th>Invirtiendo al 8 %</th></tr>' + f(5) + f(10) + '</table><div class="res-desc">Supuesto educativo, no una promesa de rendimiento.</div>' };
    }
  };
  function recalcular(raiz) {
    raiz.querySelectorAll("[data-calc]").forEach(function (el) {
      var f = CALCS[el.getAttribute("data-calc")]; var r = f ? f() : null;
      if (r) { el.innerHTML = r.html; el.hidden = false; } else { el.innerHTML = ""; el.hidden = true; }
    });
    VIVOS.forEach(function (f) { try { if (!f.el || f.el.isConnected) f(); } catch (e) {} });
    raiz.querySelectorAll("[data-wa-k]").forEach(function (t) { var k = +t.getAttribute("data-wa-k"); if (!k) return; var m = msgWa(k); t.value = m; t.closest(".wa").hidden = !m; });
  }
  var VIVOS = [];

  /* ───────── bloques ───────── */
  function campoNum(c) {
    var v = getV(c.id), vis = v === undefined || v === "" ? "" : Number(toNum(v)).toLocaleString("es-CO");
    return '<label for="' + c.id + '">' + c.label + '</label><input type="text" inputmode="numeric" id="' + c.id + '" data-id="' + c.id + '" data-moneda="1" placeholder="' + esc(c.ph || "$") + '" value="' + esc(vis) + '">';
  }
  function render(b) {
    if (b.t === "reflex") return '<label for="' + b.id + '">' + b.label + '</label><textarea id="' + b.id + '" data-id="' + b.id + '" placeholder="' + esc(b.ph || "") + '">' + esc(getV(b.id) || "") + "</textarea>";
    if (b.t === "nums") return '<div class="bloque"><h3>' + b.titulo + "</h3>" + b.campos.map(campoNum).join("") + (b.calc ? '<div class="resultado" data-calc="' + b.calc + '" hidden></div>' : "") + "</div>";
    if (b.t === "tabla") return '<div class="bloque"><h3>' + b.titulo + "</h3>" + (b.sub ? '<p class="suave centro">' + b.sub + "</p>" : "") + '<div data-tabla="' + b.id + '"></div></div>';
    if (b.t === "bal") return '<div class="bloque"><h3>' + b.titulo + '</h3><div data-bal="' + b.id + '"></div></div>';
    if (b.t === "embudo") return '<div class="bloque" data-embudo="' + b.id + '"></div>';
    if (b.t === "link") return '<div class="enlace"><a class="btn secundario" target="_blank" rel="noopener" href="' + esc(urlDe(b.url)) + '">' + b.texto + "</a></div>";
    if (b.t === "wa" && b.k) return "";
    if (b.t === "wa") return '<div class="wa"' + (b.k && !msgWa(b.k) ? " hidden" : "") + '><b>Mensaje para el grupo de WhatsApp</b><span class="suave wa-nota">Se arma con lo que escribiste hoy. Cópialo y pégalo en el grupo.</span><textarea readonly class="wa-txt" data-wa-k="' + (b.k || 0) + '">' + esc(b.k ? msgWa(b.k) : b.texto || "") + '</textarea><button type="button" class="btn secundario chico" data-wa-copiar>Copiar</button></div>';
    if (b.t === "tel" || b.t === "linea") return '<label for="' + b.id + '">' + b.label + '</label><input type="' + (b.t === "tel" ? 'tel" inputmode="tel' : "text") + '" id="' + b.id + '" data-id="' + b.id + '" placeholder="' + esc(b.ph || "") + '" value="' + esc(getV(b.id) || "") + '">';
    if (b.t === "custom") return '<div data-custom="' + b.k + '"></div>';
    return "";
  }
  function pintarEmbudo(box, b, raiz) {
    var v = getV(b.id), op = b.ops.filter(function (o) { return o.v === v; })[0];
    VIVOS = VIVOS.filter(function (f) { return !f.el || f.el.isConnected; });
    box.innerHTML = '<h3>' + b.titulo + '</h3><div class="ops">' + b.ops.map(function (o) { return '<button type="button" class="op' + (o.v === v ? " on" : "") + '" data-op="' + o.v + '"><img src="assets/' + o.img + '" alt=""><b>' + o.t + "</b><small>" + o.sub + "</small></button>"; }).join("") + "</div>" + (op ? '<div class="emb-cuerpo">' + op.bloques.map(render).join("") + "</div>" : "");
    enlazar(box); iniciarCustom(box); enlazarWa(box); recalcular(raiz || box);
    box.querySelectorAll("[data-op]").forEach(function (bt) { bt.onclick = function () { setV(b.id, bt.getAttribute("data-op")); pintarEmbudo(box, b, raiz); }; });
  }
  function bloqueDe(id, bloques) { var out = null; (function rec(bs) { bs.forEach(function (b) { if (b.id === id) out = b; if (b.t === "embudo") b.ops.forEach(function (o) { rec(o.bloques); }); }); })(bloques); return out; }
  var TODOS = function () { var xs = []; window.DIAS.forEach(function (d) { xs = xs.concat(d.bloques); }); return xs; };
  function enlazar(raiz) {
    raiz.querySelectorAll("[data-id]").forEach(function (el) {
      el.addEventListener("input", function () {
        var id = el.getAttribute("data-id"), val = el.value;
        if (el.getAttribute("data-moneda") === "1") { var d = val.replace(/\D/g, ""); setV(id, d); el.value = d ? Number(d).toLocaleString("es-CO") : ""; } else setV(id, val);
        recalcular(raiz);
      });
    });
    raiz.querySelectorAll("[data-tabla]").forEach(function (box) { if (box.__ok) return; box.__ok = 1; enlazarTabla(box, bloqueDe(box.getAttribute("data-tabla"), TODOS()), raiz); });
    raiz.querySelectorAll("[data-bal]").forEach(function (box) { if (box.__ok) return; box.__ok = 1; enlazarBal(box, bloqueDe(box.getAttribute("data-bal"), TODOS()), raiz); });
    raiz.querySelectorAll("[data-embudo]").forEach(function (box) { if (box.__ok) return; box.__ok = 1; pintarEmbudo(box, bloqueDe(box.getAttribute("data-embudo"), TODOS()), raiz); });
    recalcular(raiz);
  }

  /* ───────── bloques especiales ───────── */
  var CUSTOM = {
    sesion: function (el) {
      var se = CFG.SESION || {};
      el.innerHTML = '<div class="sesion"><img src="assets/andre-tina-navidad.jpg" alt="Andre y Tina"><div><b>Sesión con Andre y Tina</b><span>' + esc(se.cuando || "") + "</span>" +
        (se.enlace ? '<a class="btn" data-entrar-sesion target="_blank" rel="noopener" href="' + esc(se.enlace) + '">Entrar a la sesión</a>' : '<span class="suave">El enlace de conexión aparece aquí el día de la sesión.</span>') +
        // Un toque y queda en SU calendario de Google, con el enlace del Meet (Sofi, 1 dic 2026)
        (se.inicio && se.fin ? '<a class="btn secundario chico" target="_blank" rel="noopener" href="https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(se.titulo || "Sesión con Andre y Tina") + "&dates=" + se.inicio + "/" + se.fin + "&ctz=America/Bogota&details=" + encodeURIComponent("Sesión del calendario de adviento con Andre y Tina.\n\nEntra aquí: " + (se.enlace || "")) + "&location=" + encodeURIComponent(se.enlace || "") + '">📅 Agregar a mi calendario</a>' : "") + "</div></div>";
      // ASISTENCIA (Sofi, 3 dic 2026): al tocar «Entrar a la sesión» queda la hora en el panel (la rifa del admin usa esto)
      var bt = el.querySelector("[data-entrar-sesion]");
      if (bt) bt.addEventListener("click", function () { if (!S.sesionEntro) { S.sesionEntro = new Date().toISOString(); guardar(); } sincronizar(true); });
      // CÓDIGO DE LA LLAMADA (Sofi, 3 dic 2026): en un momento de la sesión se muestra un código de 4 números en pantalla. Ella lo escribe aquí
      // y queda confirmada con SU registro (no depende del nombre que tenga en Meet). El admin la ve llegar en vivo.
      // La casilla aparece desde la hora de inicio de la sesión (6:00 p. m.); si abrió la página antes, aparece sola a esa hora.
      var inicioMs = Date.parse(String(se.inicio || "").replace(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/, "$1-$2-$3T$4:$5:$6Z"));
      var falta = isFinite(inicioMs) && !PREVIEW ? inicioMs - Date.now() : 0;
      if (falta > 0) { if (falta < 12 * 3600e3) setTimeout(function () { if (document.body.contains(el)) CUSTOM.sesion(el); }, falta + 1000); }
      else if (!DEMO && CFG.API) {
        var cx = document.createElement("div"); cx.className = "codigo-llamada"; el.querySelector(".sesion > div").appendChild(cx);
        var pinta = function (msg, mal) {
          if (S.enLlamada) { cx.innerHTML = '<p class="cl-ok">💜 ¡Listo! Quedaste confirmada en la llamada.</p>'; return; }
          cx.innerHTML = '<p class="cl-tit">¿Ya estás en la llamada?</p><p class="cl-txt">Escribe aquí el código de 4 números que te damos en la llamada.</p>' +
            '<div class="cl-fila"><input type="text" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" placeholder="0000" aria-label="Código de la llamada"><button class="btn chico" type="button">Confirmar</button></div>' +
            '<p class="cl-msg' + (mal ? " mal" : "") + '">' + esc(msg || "") + "</p>";
          var inp = cx.querySelector("input"), b = cx.querySelector("button");
          inp.oninput = function () { inp.value = inp.value.replace(/\D/g, "").slice(0, 4); };
          inp.onkeydown = function (e) { if (e.key === "Enter") b.click(); };
          b.onclick = function () { enviar(inp.value, b, 0); };
        };
        var MSG = { cerrado: "El código todavía no está activo. Espera a que te lo demos en la llamada.", codigo: "Ese código no es. Revísalo e inténtalo otra vez.", intentos: "Hiciste muchos intentos. Escríbenos por WhatsApp y te ayudamos.", red: "No pudimos conectar. Revisa tu internet e inténtalo otra vez." };
        var enviar = function (cod, b, intento) {
          if (!/^\d{4}$/.test(cod)) { pinta("Escribe los 4 números del código.", true); return; }
          if (!S.id || !S.email || !S.permiso) { pinta("Para confirmar, primero completa tu registro en el calendario (con permiso para guardar tu progreso).", true); return; }
          b.disabled = true; b.textContent = "Confirmando…";
          fetch(CFG.API + "/asistencia", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: S.id, codigo: cod }) })
            .then(function (r) { return r.json(); })
            .then(function (j) {
              if (j && j.ok) { S.enLlamada = new Date().toISOString(); try { ALM.setItem(KEY, JSON.stringify(S)); } catch (e) {} pinta(); confeti({ n: 160 }); return; }
              // Si su registro aún no llegó al panel, se envía y se reintenta una vez
              if (j && j.error === "registro" && intento < 1) { sincronizar(true); setTimeout(function () { enviar(cod, b, intento + 1); }, 2500); return; }
              pinta(j && j.error === "registro" ? "No encontramos tu registro. Recarga la página e inténtalo otra vez." : MSG[j && j.error] || MSG.red, true);
            }).catch(function () { pinta(MSG.red, true); });
        };
        pinta();
      }
    },
    // 50/30/20 de su mes normal (día 1)
    regla503020: function (el) {
      function pinta() {
        var m = mes503020();
        if (!m) { el.innerHTML = '<p class="suave centro">Pon lo que te entra y tus gastos para ver cómo está tu mes frente al 50/30/20.</p>'; return; }
        var fila = function (et, real, ideal, color, txt) { return '<div class="r5-fila"><div class="r5-top"><b>' + et + "</b><span>" + Math.round(real) + " % <small>(ideal " + ideal + " %)</small></span></div>" +
          '<div class="r5-pista"><i style="--w:' + Math.min(100, real) + "%;background:" + color + '"></i><em style="left:' + ideal + '%"></em></div><div class="r5-txt">' + txt + "</div></div>"; };
        var dif = function (real, ideal, mas) { var d = Math.round((real - ideal) / 100 * m.ing); return Math.abs(real - ideal) < 3 ? "Justo en lo sano." : (d > 0) === mas ? "Vas " + cop(Math.abs(d)) + " por encima de lo ideal." : "Tienes " + cop(Math.abs(d)) + " de margen."; };
        el.innerHTML = '<div class="r5"><div class="res-label">Tu mes frente al 50/30/20</div>' +
          fila("Necesidades", m.pn, 50, "#7E84AE", dif(m.pn, 50, true)) + fila("Gustos", m.pg, 30, "#CEA2DD", dif(m.pg, 30, true)) +
          fila("Ahorro e inversión", m.pa, 20, "#9BC53D", m.pa >= 20 ? "¡Ya apartas lo sano para tu futuro!" : "Te faltan " + cop(Math.round((20 - m.pa) / 100 * m.ing)) + " al mes para llegar al 20 %.") +
          (m.libre > 0 ? '<div class="r5-libre">Te quedan <b>' + cop(m.libre) + "</b> al mes sin destino. Mañana vemos qué hacer con ellos.</div>" : m.libre < 0 ? '<div class="r5-libre alerta">Gastas ' + cop(-m.libre) + " más de lo que te entra.</div>" : "") + "</div>";
      }
      pinta.el = el; VIVOS.push(pinta); pinta();
    },
    duende_intro: function (el) {
      el.innerHTML = '<div class="duende-intro">' + emiAvatar("grande") + '<div><b>¡Hola! Soy Emi, tu duende de Navidad 🎄</b><p>Estos cinco días voy a estar contigo. Tú escribes tus números y tus metas; yo, al terminar cada día, te dejo lo que veo en ellos y un paso para seguir. Empecemos por cómo está tu mes de verdad.</p></div></div>';
    },
    foto_navidad: function (el) {
      el.innerHTML = '<div class="foto-nav"><img src="assets/andre-tina-navidad.jpg" alt="Andre y Tina con gorros de Navidad"><p>Hablar de deudas no es fácil. Aquí no hay culpa: solo números y un plan. <b>— Andre y Tina</b></p></div>';
    },
    // Simulador de deudas: aporte extra → cuánto antes termina y cuántos intereses se ahorra; se compara con lo que le queda libre (día 1)
    sim_deuda: function (el) {
      if (getV("d2_extra") === undefined) setV("d2_extra", "");
      el.innerHTML = '<div class="sim"><div class="res-label">Simulador: ¿y si le abonas un poco más?</div><label for="sim-extra">Aporte extra al mes</label><div class="sim-in"><input type="range" id="sim-extra" min="0" max="2000000" step="50000"><b data-x></b></div><div data-r></div></div>';
      var rg = el.querySelector("#sim-extra"), out = el.querySelector("[data-r]"), lab = el.querySelector("[data-x]");
      rg.value = toNum(getV("d2_extra")) || 100000;
      function pinta() {
        var ds = deudasSim(), x = +rg.value; lab.textContent = cop(x); setV("d2_extra", String(x));
        if (!ds.length) { out.innerHTML = '<p class="suave">Pon arriba cuánto debes y la cuota para simular.</p>'; return; }
        var a = simular(ds, 0), b = simular(ds, x), m = mes503020(), libre = m ? m.libre : null, h = "";
        var est = ds.some(function (d) { return d.estimada; }) ? '<div class="suave sim-nota">Usamos una tasa típica para las deudas sin tasa. Cámbiala por la tuya si la sabes.</div>' : "";
        if (a.meses >= 600) h = '<p class="sim-alerta">Con tus cuotas actuales la deuda casi no baja: los intereses se comen el pago.</p>';
        else h = '<div class="sim-cmp"><div><small>Sin aporte extra</small><b>' + meses(a.meses) + "</b><span>Intereses: " + cop(a.int) + '</span></div><div class="on"><small>Con ' + cop(x) + " extra</small><b>" + meses(b.meses) + "</b><span>Intereses: " + cop(b.int) + "</span></div></div>" +
          (a.meses > b.meses ? '<div class="sim-gana">Terminas <b>' + (a.meses - b.meses) + " meses antes</b> y te ahorras <b>" + cop(a.int - b.int) + "</b> en intereses.</div>" : "");
        if (libre !== null) {
          if (libre <= 0) h += '<div class="puerta"><b>Hoy tu mes no deja plata para un aporte extra.</b> No es tu culpa: con lo que entra no alcanza para todo. La otra puerta es que tu plata <b>crezca</b>: mañana vemos cómo invertir, aunque sea poco.</div>';
          else if (x > libre) h += '<div class="puerta"><b>Ese aporte es más de lo que te queda libre (' + cop(libre) + ' al mes, según tu día 1).</b> Si no alcanza, la salida no es solo gastar menos: es hacer que tu plata crezca. Eso lo vemos mañana.</div>';
          else h += '<div class="sim-ok">Este aporte cabe en lo que te queda libre (' + cop(libre) + ' al mes). 💜</div>';
        }
        out.innerHTML = h + est;
      }
      rg.oninput = pinta; pinta.el = el; VIVOS.push(pinta); pinta();
    },
    puerta_inversion: function (el) {
      el.innerHTML = '<div class="puerta"><b>Sin deudas, tu plata puede trabajar para ti.</b> Lo que hoy no se va en cuotas puede crecer: mañana simulamos cuánto podrías tener invirtiendo cada mes.</div>';
    },
    // SIMULADOR DEL DÍA 3 (Sofi, 1 dic 2026): como la calculadora de inversión de Feminario, pero con SUS posibilidades (día 1 y día 2):
    // cuánto puede invertir (lo que ya aparta, lo que le queda libre después del abono a su deuda), en cuánto se convierte, a qué edad podría retirarse,
    // y cómo se ve frente a dejarla sin invertir, en la cuenta de ahorros o en un CDT vs. un portafolio diversificado. Abajo sigue «por qué invertimos juntas».
    sim_inv: function (el) {
      var T = CFG.TASAS || { ahorros: 0.01, cdt: 0.09, portafolio: 0.11 };
      var OP = [
        { n: "Sin invertir", t: 0, c: "#C9C6D6", txt: "#9A97AE", dash: "5 6" },
        { n: "Cuenta de ahorros", corto: "Ahorros", t: T.ahorros, c: "#C2CBFF", txt: "#7C86C9" },
        { n: "CDT", t: T.cdt, c: "#CEA2DD", txt: "#B67FC8" },
        { n: "Portafolio diversificado", corto: "Portafolio", t: T.portafolio, c: "#7E84AE", txt: "#7E84AE" }
      ], INV = 3;
      OP.forEach(function (o) { o.corto = o.corto || o.n; });
      var AP = [0, 50e3, 100e3, 150e3, 200e3, 250e3, 300e3, 400e3, 500e3, 600e3, 700e3, 800e3, 1e6, 1.2e6, 1.5e6, 2e6, 2.5e6, 3e6, 4e6, 5e6, 7e6, 10e6];
      // SUS posibilidades
      var m = mes503020(), yaAparta = m ? m.aho : num("d1_aho_mes"), libre = m ? m.libre : null, ini = sumaV("d1_ahorros");
      var ds = deudasSim(), extra = toNum(getV("d2_extra")), abono = ds.length && extra && libre !== null && extra <= libre ? extra : 0;
      var libreDisp = libre !== null ? Math.max(0, libre - abono) : 0;
      var tasaDeuda = ds.reduce(function (t, x) { return Math.max(t, Math.pow(1 + x.r, 12) - 1); }, 0);
      var gastoMes = m ? m.nec + m.gus : 0;
      var ops = [];
      if (yaAparta) ops.push(["Lo que ya apartas", yaAparta]);
      if (libreDisp) ops.push([abono ? "Lo libre tras el abono" : "Lo que te queda libre", libreDisp]);
      if (yaAparta && libreDisp) ops.push(["Las dos juntas", yaAparta + libreDisp]);
      var base = toNum(getV("d3_sim_ap")) || sumaV("d3_aportes") || toNum(getV("d3_aporte")) || (ops[0] ? ops[0][1] : 100e3);
      var S3 = { ap: base, an: +getV("d3_an") || 20, edad: +getV("d3_edad") || 0, hoy: getV("d3_hoy") !== undefined && getV("d3_hoy") !== "" ? +getV("d3_hoy") : 1 }, hover = null;
      function idx(v) { var b = 0; AP.forEach(function (x, i) { if (Math.abs(x - v) < Math.abs(AP[b] - v)) b = i; }); return b; }
      function corto(v) { return v >= 1e9 ? "$" + (v / 1e9).toLocaleString("es-CO", { maximumFractionDigits: 1 }) + " mil M" : v >= 1e6 ? "$" + Math.round(v / 1e6).toLocaleString("es-CO") + " M" : cop(v); }
      function mill(v) { v = Math.max(0, Math.round(v)); return v >= 1e9 ? "$" + (v / 1e9).toLocaleString("es-CO", { maximumFractionDigits: 2 }) + " mil millones" : v >= 1e6 ? "$" + (v / 1e6).toLocaleString("es-CO", { maximumFractionDigits: v >= 1e8 ? 0 : 1 }) + " millones" : cop(v); }
      function nice(v) { var e = Math.pow(10, Math.floor(Math.log10(v || 1))), f = v / e; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * e; }
      function pct(r) { return (r * 100).toLocaleString("es-CO", { maximumFractionDigits: 0 }) + " %"; }

      el.innerHTML = '<div class="c3">' +
        '<div class="res-label">Simulador: ¿en cuánto se convierte tu plata?</div>' +
        '<div class="c3-pos" data-pos></div>' +
        '<div class="c3-ctl"><div class="c3-top"><label for="c3-ap">Invierto al mes</label><output data-o-ap></output></div><input type="range" id="c3-ap" min="0" max="' + (AP.length - 1) + '" step="1">' +
        (ops.length ? '<div class="c3-chips" data-ops>' + ops.map(function (o) { return '<button type="button" data-v="' + o[1] + '">' + esc(o[0]) + " · " + corto(o[1]) + "</button>"; }).join("") + "</div>" : "") + "</div>" +
        '<div class="c3-ctl"><div class="c3-top"><label for="c3-an">Durante</label><output data-o-an></output></div><input type="range" id="c3-an" min="1" max="40" step="1"></div>' +
        '<div class="c3-fila"><label>Mi edad<input type="text" inputmode="numeric" id="c3-edad" placeholder="Años"></label><div><span class="c3-lab">¿Dónde tienes tu plata hoy?</span><div class="c3-chips" data-hoy>' + OP.slice(0, 3).map(function (o, i) { return '<button type="button" data-v="' + i + '">' + o.n + "</button>"; }).join("") + "</div></div></div>" +
        '<div class="c3-pierdes" aria-live="polite"><small data-tit></small><b data-num></b><div class="c3-kpis" data-kpis></div></div>' +
        '<div class="c3-chart" data-chart></div>' +
        '<div class="c3-sub">¿A qué edad podrías retirarte?</div><div data-retiro></div>' +
        '<div class="c3-sub">El costo de esperar</div><div class="c3-esp" data-esp></div>' +
        '<div class="suave sim-nota">Supuestos educativos de rentabilidad anual: cuenta de ahorros ' + pct(T.ahorros) + ", CDT " + pct(T.cdt) + ", portafolio diversificado " + pct(T.portafolio) + ". Sin inflación ni impuestos. No es una promesa ni asesoría personalizada.</div></div>";
      var q = function (s) { return el.querySelector(s); }, rAp = q("#c3-ap"), rAn = q("#c3-an"), iEd = q("#c3-edad");
      iEd.value = S3.edad || "";

      function posibilidades() {
        var h = [];
        if (libre !== null && libre <= 0) h.push("Según tu día 1, hoy tu mes no deja plata libre. Empezar con poco también cuenta: mira qué pasa con $50.000 al mes.");
        else if (libre !== null) h.push("Según tu día 1, te quedan libres <b>" + cop(libre) + "</b> al mes" + (abono ? " y, después del abono de " + cop(abono) + " a tu deuda, <b>" + cop(libreDisp) + "</b>" : "") + (yaAparta ? ". Además ya apartas " + cop(yaAparta) + "." : "."));
        else if (yaAparta) h.push("Según tu día 1, ya apartas " + cop(yaAparta) + " al mes.");
        if (ini) h.push("Tienes " + cop(ini) + " guardados: el simulador los cuenta como punto de partida.");
        if (tasaDeuda > T.portafolio + 0.02) h.push("Ojo: tu deuda más cara cobra cerca del " + pct(tasaDeuda) + " al año. Abonarle primero te rinde más que el " + pct(T.portafolio) + " de un portafolio; lo ideal es hacer las dos cosas.");
        q("[data-pos]").innerHTML = h.map(function (x) { return "<p>" + x + "</p>"; }).join("");
      }

      function pinta() {
        rAp.value = idx(S3.ap); rAn.value = S3.an;
        [rAp, rAn].forEach(function (r) { r.style.setProperty("--p", (r.value - r.min) / (r.max - r.min) * 100 + "%"); });
        q("[data-o-ap]").textContent = cop(S3.ap); q("[data-o-an]").textContent = S3.an + (S3.an === 1 ? " año" : " años");
        el.querySelectorAll("[data-ops] button").forEach(function (b) { b.setAttribute("aria-pressed", String(+b.dataset.v === S3.ap)); });
        el.querySelectorAll("[data-hoy] button").forEach(function (b) { b.setAttribute("aria-pressed", String(+b.dataset.v === S3.hoy)); });
        var n = S3.an, H = OP[S3.hoy], inv = crece(ini, S3.ap, OP[INV].t, n), hoy = crece(ini, S3.ap, H.t, n), tu = ini + S3.ap * 12 * n;
        q("[data-tit]").textContent = "Lo que dejas de ganar en " + n + (n === 1 ? " año" : " años");
        q("[data-num]").textContent = mill(inv - hoy);
        q("[data-kpis]").innerHTML = [["Invirtiendo", inv, "#DFF3AF"], [H.n, hoy, H.c], ["Lo que pones tú", tu, "#F7C175"]].map(function (k) { return '<div><small><i style="background:' + k[2] + '"></i>' + k[0] + "</small><b>" + mill(k[1]) + "</b></div>"; }).join("");
        grafica(); retiro(); esperar();
      }

      function grafica() {
        var box = q("[data-chart]"), W = Math.max(280, Math.min(720, box.clientWidth || 340)), chico = W < 480, Hh = chico ? 230 : 280;
        var L = chico ? 44 : 54, R = chico ? 86 : 120, Tt = 14, B = 28, w = W - L - R, h = Hh - Tt - B, n = S3.an;
        var top = crece(ini, S3.ap, OP[INV].t, n) || 1, paso = nice(top / 4), max = Math.ceil(top / paso) * paso;
        var x = function (y) { return L + y / n * w; }, yv = function (v) { return Tt + h - v / max * h; };
        var pasos = Math.min(n * 6, 160), P = OP.map(function (o) { var a = []; for (var i = 0; i <= pasos; i++) { var y = i / pasos * n; a.push([x(y), yv(crece(ini, S3.ap, o.t, y))]); } return a; });
        var seg = function (a) { return a.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join("L"); };
        var s = '<svg viewBox="0 0 ' + W + " " + Hh + '" role="img" aria-label="Cómo crece tu plata en cada opción"><defs><linearGradient id="c3g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CEA2DD" stop-opacity=".6"/><stop offset="1" stop-color="#C2CBFF" stop-opacity=".12"/></linearGradient></defs>';
        for (var v = 0; v <= max + 1; v += paso) { var yy = yv(v); s += '<line class="gl" x1="' + L + '" x2="' + (L + w) + '" y1="' + yy + '" y2="' + yy + '"/><text class="ax" x="' + (L - 8) + '" y="' + (yy + 4) + '" text-anchor="end">' + (v ? corto(v) : "0") + "</text>"; }
        var tk = n <= (chico ? 5 : 10) ? 1 : n <= 20 ? 5 : 10;
        for (var t = 0; t <= n; t += tk) s += '<text class="ax" x="' + x(t) + '" y="' + (Hh - 6) + '" text-anchor="middle">' + (t ? (chico ? "" : "año ") + t : "hoy") + "</text>";
        s += '<path d="M' + seg(P[INV]) + "L" + seg(P[S3.hoy].slice().reverse()) + 'Z" fill="url(#c3g)"/>';
        OP.forEach(function (o, i) { var k = i === INV || i === S3.hoy; s += '<path class="l" d="M' + seg(P[i]) + '" stroke="' + o.c + '" stroke-width="' + (i === INV ? 4.5 : k ? 3.5 : 2.2) + '" opacity="' + (k ? 1 : .55) + '"' + (o.dash ? ' stroke-dasharray="' + o.dash + '"' : "") + "/>"; });
        var ends = OP.map(function (o, i) { return { i: i, y0: P[i][P[i].length - 1][1], y: P[i][P[i].length - 1][1] }; }).sort(function (a, b) { return a.y - b.y; });
        for (var j = 1; j < ends.length; j++) if (ends[j].y - ends[j - 1].y < 28) ends[j].y = ends[j - 1].y + 28;
        var ex = ends[ends.length - 1].y - (Tt + h); if (ex > 0) ends.forEach(function (e) { e.y -= ex; });
        ends.forEach(function (e) { var o = OP[e.i], k = e.i === INV || e.i === S3.hoy; s += '<circle cx="' + (L + w) + '" cy="' + e.y0 + '" r="' + (k ? 4.5 : 3) + '" fill="' + o.c + '"/><text x="' + (L + w + 10) + '" y="' + (e.y - 2) + '" class="tn">' + o.corto + '</text><text x="' + (L + w + 10) + '" y="' + (e.y + 12) + '" class="tg" fill="' + o.txt + '" opacity="' + (k ? 1 : .7) + '">' + corto(crece(ini, S3.ap, o.t, n)) + "</text>"; });
        var hv = hover !== null && hover < n ? hover : null;
        if (hv !== null) { s += '<line x1="' + x(hv) + '" x2="' + x(hv) + '" y1="' + Tt + '" y2="' + (Tt + h) + '" stroke="#4C4F68" stroke-opacity=".35" stroke-dasharray="3 4"/>'; OP.forEach(function (o, i) { s += '<circle cx="' + x(hv) + '" cy="' + yv(crece(ini, S3.ap, o.t, hv)) + '" r="' + (i === INV ? 5.5 : 4) + '" fill="#fff" stroke="' + o.c + '" stroke-width="3"/>'; }); }
        s += "</svg>";
        if (hv !== null) {
          var a = crece(ini, S3.ap, OP[INV].t, hv), b = crece(ini, S3.ap, OP[S3.hoy].t, hv), der = x(hv) / W > 0.55;
          s += '<div class="c3-tip" style="' + (der ? "right:" + ((W - x(hv)) / W * 100 + 2) : "left:" + (x(hv) / W * 100 + 2)) + '%"><b>' + (hv ? "Año " + hv : "Hoy") + "</b><span>" + OP[INV].corto + " <b>" + mill(a) + "</b></span><span>" + OP[S3.hoy].corto + " <b>" + mill(b) + '</b></span><span class="c3-rojo">Pierdes <b>' + mill(a - b) + "</b></span></div>";
        }
        box.innerHTML = s;
        var svg = box.querySelector("svg");
        function mueve(ev) { var r = svg.getBoundingClientRect(), y = Math.round(((ev.clientX - r.left) / r.width * W - L) / w * n); y = Math.max(0, Math.min(n, y)); if (y !== hover) { hover = y; grafica(); } }
        svg.onpointermove = mueve; svg.onpointerdown = mueve; box.onpointerleave = function () { hover = null; grafica(); };
      }

      function retiro() {
        var out = q("[data-retiro]");
        if (!S3.edad) { out.innerHTML = '<p class="suave">Pon tu edad para ver a qué edad podrías retirarte.</p>'; return; }
        if (!gastoMes) { out.innerHTML = '<p class="suave">Llena tus gastos en el día 1 para calcular cuánto necesitarías para retirarte.</p>'; return; }
        var meta = gastoMes * 12 * 25;
        out.innerHTML = '<p class="suave">Para vivir con tu gasto de hoy (' + cop(gastoMes) + " al mes) necesitarías cerca de " + mill(meta) + '.</p><div class="c3-ret">' + OP.slice(1).map(function (o) {
          var y = anioMeta(ini, S3.ap, o.t, meta), ok = y !== null && S3.edad + y <= 90;
          return '<div style="--c:' + o.c + '"><small>' + o.n + "</small><b>" + (ok ? (S3.edad + y) + " años" : "después de los 90") + "</b></div>";
        }).join("") + "</div>";
      }

      function esperar() {
        var n = S3.an, base0 = crece(ini, S3.ap, OP[INV].t, n), cols = { 0: "#7E84AE", 1: "#CEA2DD", 3: "#C2CBFF", 5: "#E3E1EC" };
        q("[data-esp]").innerHTML = [0, 1, 3, 5].filter(function (e) { return e < n; }).map(function (e) {
          var v = e ? crece(crece(ini, S3.ap, OP[S3.hoy].t, e), S3.ap, OP[INV].t, n - e) : base0;
          return '<div class="c3-fila-esp"><div>' + (e ? "Empiezo en " + e + (e === 1 ? " año" : " años") + "<em>−" + mill(base0 - v) + "</em>" : "Empiezo hoy") + '</div><div class="c3-barra"><i style="width:' + Math.max(6, v / (base0 || 1) * 100) + "%;background:" + cols[e] + '"></i><span>' + mill(v) + "</span></div></div>";
        }).join("");
      }

      rAp.oninput = function () { S3.ap = AP[rAp.value]; setV("d3_sim_ap", String(S3.ap)); hover = null; pinta(); };
      rAn.oninput = function () { S3.an = +rAn.value; setV("d3_an", String(S3.an)); hover = null; pinta(); };
      iEd.oninput = function () { iEd.value = iEd.value.replace(/\D/g, "").slice(0, 2); S3.edad = +iEd.value || 0; setV("d3_edad", iEd.value); retiro(); };
      el.querySelectorAll("[data-ops] button").forEach(function (b) { b.onclick = function () { S3.ap = +b.dataset.v; setV("d3_sim_ap", String(S3.ap)); pinta(); }; });
      el.querySelectorAll("[data-hoy] button").forEach(function (b) { b.onclick = function () { S3.hoy = +b.dataset.v; setV("d3_hoy", String(S3.hoy)); pinta(); }; });
      // Si ella escribe arriba su aporte («Tu primer paso» o «Lo que ahorro o invierto»), el simulador lo toma mientras no lo haya movido aquí
      function refrescar() { if (!toNum(getV("d3_sim_ap"))) { var nb = sumaV("d3_aportes") || toNum(getV("d3_aporte")); if (nb && nb !== S3.ap) S3.ap = nb; } pinta(); }
      posibilidades(); pinta();
      refrescar.el = el; VIVOS.push(refrescar);
      var rz; window.addEventListener("resize", function () { clearTimeout(rz); rz = setTimeout(function () { if (el.isConnected) grafica(); }, 150); });
    },
    juntas: function (el) {
      el.innerHTML = '<div class="juntas"><img src="assets/nv-arbol.png" alt=""><div><b>Por qué en Feminario invertimos juntas</b><p>Sola es fácil dejarlo para después o asustarse cuando el mercado se mueve. Juntas aprendemos a armar un portafolio diversificado, nos acompañamos cuando dan nervios y celebramos cada aporte. Eso es el Club 365.</p><a class="btn secundario chico" target="_blank" rel="noopener" href="' + esc(CFG.CLUB_URL) + '">Conocer el Club 365</a></div></div>';
    },
    duende: function (el) {
      el.innerHTML = '<div class="duende"><img class="duende-ico" src="assets/nv-arbol.png" alt=""><div><b>Regálale esto a una mujer que admires</b><p>Escríbele una carta y cuéntale tres cosas: qué aprendiste en estos días, por qué se la entregas a ella y por qué te inspira tanto. Emi se la lleva por WhatsApp y, solo si a ella le interesa, le deja un regalo para conocer Feminario.</p></div></div>';
    },
    enviar_carta: function (el) {
      el.innerHTML = '<div class="carta-env"><button class="btn" type="button" id="carta-go">🎁 Que Emi se la regale</button><div data-r></div></div>';
      var out = el.querySelector("[data-r]"), bt = el.querySelector("#carta-go");
      function waPropio(cel, para, carta) {
        var t = "Hola " + para + " 💌 Te escribí esta carta en el calendario de adviento de Feminario:\n\n" + carta + (CFG.DESCUENTO_URL ? "\n\n🎁 Y solo si te interesa, un súper descuento para entrar al Club 365 de Feminario: " + CFG.DESCUENTO_URL : "");
        return "https://wa.me/57" + cel + "?text=" + encodeURIComponent(t);
      }
      if (S.cartaEnviada) { out.innerHTML = '<div class="sim-ok">Tu carta ya va en camino con Emi. 💌</div>'; bt.hidden = true; return; }
      bt.onclick = function () {
        var para = String(getV("d5_para") || "").trim(), cel = String(getV("d5_cel") || "").replace(/\D/g, "").slice(-10), carta = String(getV("d5_carta") || "").trim();
        if (!para || cel.length !== 10 || carta.length < 20) { out.innerHTML = '<p class="error">Escribe su nombre, su celular (10 dígitos) y tu carta.</p>'; return; }
        if (DEMO || !CFG.API) { out.innerHTML = '<div class="sim-ok">(Demo) Aquí Emi le regalaría tu carta.</div>'; return; }
        bt.disabled = true; bt.textContent = "Enviando…";
        fetch(CFG.API + "/carta", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: S.id, de: S.nombre, para: para, cel: cel, carta: carta }) })
          .then(function (r) { return r.json(); }).then(function (j) {
            if (j && j.ok) { S.cartaEnviada = true; guardar(); bt.hidden = true; confeti({ n: 140 }); out.innerHTML = '<div class="sim-ok">¡Listo! Emi le entrega tu carta a ' + esc(para) + ' por WhatsApp (entre 7 a. m. y 7 p. m.), con su regalo. 💌</div>'; return; }
            bt.disabled = false; bt.textContent = "🎁 Que Emi se la regale";
            out.innerHTML = '<div class="puerta">' + (j && j.tope ? "Emi ya regaló todas las cartas que podía 🎄. " : "No pudimos enviarla ahora. ") + 'Envíasela tú desde tu WhatsApp: el mensaje ya va listo.</div><a class="btn secundario" target="_blank" rel="noopener" href="' + esc(waPropio(cel, para, carta)) + '">Enviar desde mi WhatsApp</a>';
          }).catch(function () { bt.disabled = false; bt.textContent = "🎁 Que Emi se la regale"; out.innerHTML = '<a class="btn secundario" target="_blank" rel="noopener" href="' + esc(waPropio(cel, para, carta)) + '">Enviar desde mi WhatsApp</a>'; });
      };
    }
  };

  function iniciarCustom(root) { root.querySelectorAll("[data-custom]").forEach(function (c) { if (c.__ok) return; c.__ok = 1; var f = CUSTOM[c.getAttribute("data-custom")]; if (f) f(c); }); }
  function enlazarWa(root) { root.querySelectorAll("[data-wa-copiar]").forEach(function (bt) { bt.onclick = function () { var t = bt.parentNode.querySelector(".wa-txt"); t.select(); try { navigator.clipboard.writeText(t.value); } catch (e) { document.execCommand("copy"); } bt.textContent = "Copiado ✓"; }; }); }

  /* ───────── gracias final ───────── */
  function gracias() {
    return '<div class="gracias"><img src="assets/andre-tina-navidad.jpg" alt="Andre y Tina">' + arbolFinal(5) + '<h2>Gracias por recorrer este camino con nosotras</h2><p>Terminaste los cinco días: ahora sabes dónde estás y hacia dónde vas. Cada paso que diste cuenta, y no vas sola.</p><p class="firma">Andre y Tina</p><a class="btn" href="resumen.html' + pre() + '">Ver mi Wrapped financiero</a></div>' + nubes();
  }

  // REGALO QUE SE ABRE (Sofi, 30 nov 2026): la primera vez que abre un día, la tapa sale volando y aparece la ilustración del día
  function cabezaDia(n, d) {
    if (S.foto) return '<span class="dia-foto"><img class="dia-foto-img" src="' + S.foto + '" alt=""><img class="dia-foto-gorro" src="assets/gorro-emi.png" alt=""></span>';
    return '<img class="dia-img" src="assets/' + d.img + '" alt="">';
  }
  // ÁRBOL FINAL (Sofi): al terminar, el árbol se enciende luz por luz
  var LUCES_ARBOL = [[49, 9, "#FFD66B", 1], [44, 26, "#F7A8C8"], [59, 28, "#FFF3B0"], [29, 43, "#B8A6F0"], [43, 45, "#FFF3B0"], [59, 45, "#F59356"], [25, 54, "#FFF3B0"], [75, 58, "#F59356"], [53, 61, "#B8A6F0"], [38, 65, "#FFF3B0"], [21, 67, "#F7A8C8"], [65, 75, "#B8A6F0"], [82, 74, "#FFF3B0"]];
  function arbolFinal(k) {
    var ls = LUCES_ARBOL.filter(function (l, i) { return k >= 5 || (!l[3] && i <= Math.round((LUCES_ARBOL.length - 1) * k / 5)); });
    return '<div class="arbol-final' + (k >= 5 ? " completo" : "") + '" aria-hidden="true"><img src="assets/xm-arbol.png" alt="">' + ls.map(function (l, i) { return '<i class="luz' + (l[3] ? " estrella" : "") + '" style="left:' + l[0] + "%;top:" + l[1] + "%;--c:" + l[2] + ";--d:" + (0.6 + i * 0.18).toFixed(2) + 's"></i>'; }).join("") + "</div>";
  }
  // LUCES DE NAVIDAD DE FONDO, SOLO EN CELULAR (Sofi, 30 nov 2026): guirnaldas con los colores de las luces del árbol, titilando detrás del contenido
  function lucesCel() {
    var f = document.querySelector(".fondo"); if (!f) return;
    var viejo = f.querySelector(".luces-cel"); if (viejo) viejo.remove();
    if (window.innerWidth >= 1100) return;
    var W = window.innerWidth, H = window.innerHeight, ns = "http://www.w3.org/2000/svg";
    var cols = ["#FFD66B", "#F7A8C8", "#B8A6F0", "#F59356", "#9BD36A", "#7FB5FF"];
    var svg = document.createElementNS(ns, "svg"); svg.setAttribute("class", "luces-cel"); svg.setAttribute("width", W); svg.setAttribute("height", H); svg.setAttribute("viewBox", "0 0 " + W + " " + H); svg.setAttribute("aria-hidden", "true");
    // tres guirnaldas: arriba de lado a lado, y dos en diagonal suave más abajo
    // guirnaldas cortas que salen de los bordes (no cruzan los títulos)
    var c = W * 0.30, cuerdas = [[-10, 4, c, -8, 30], [W + 10, 4, W - c, -8, 30]];
    // en los costados siempre en pareja: si hay una a la izquierda, hay otra igual a la derecha
    [0.42, 0.78].forEach(function (fy) { cuerdas.push([-10, H * fy, W * 0.16, H * (fy + 0.03), 22]); cuerdas.push([W + 10, H * fy, W * 0.84, H * (fy + 0.03), 22]); });
    cuerdas.forEach(function (c, j) {
      var mx = (c[0] + c[2]) / 2, my = (c[1] + c[3]) / 2 + c[4];
      var p = document.createElementNS(ns, "path"); p.setAttribute("d", "M" + c[0] + " " + c[1] + " Q" + mx + " " + (my + c[4]) + " " + c[2] + " " + c[3]);
      p.setAttribute("class", "cable"); svg.appendChild(p);
      var L = p.getTotalLength ? p.getTotalLength() : 0, nB = Math.max(4, Math.round(L / 30));
      for (var k = 1; k < nB; k++) {
        var pt = p.getPointAtLength(L * k / nB), col = cols[(k + j * 2) % cols.length], g = document.createElementNS(ns, "g");
        g.setAttribute("class", "foco"); g.setAttribute("transform", "translate(" + pt.x.toFixed(1) + " " + pt.y.toFixed(1) + ") rotate(" + ((k % 2 ? 1 : -1) * 14) + ")");
        g.style.animationDelay = ((k * 0.43 + j * 0.7) % 2.6).toFixed(2) + "s"; g.style.color = col;
        g.innerHTML = '<rect x="-3" y="-2" width="6" height="5" rx="1.2" fill="#4C4F68"/><ellipse cx="0" cy="9" rx="5.5" ry="8" fill="' + col + '"/><ellipse cx="-1.8" cy="6" rx="1.6" ry="2.6" fill="#fff" opacity=".7"/>';
        svg.appendChild(g);
      }
    });
    f.appendChild(svg);
  }
  (function () { var go = function () { try { lucesCel(); } catch (e) {} }; if (document.readyState !== "loading") setTimeout(go, 0); else document.addEventListener("DOMContentLoaded", go); var t, w0 = window.innerWidth; window.addEventListener("resize", function () { if (Math.abs(window.innerWidth - w0) < 40) return; w0 = window.innerWidth; clearTimeout(t); t = setTimeout(go, 250); }); })();

  /* ───────── página de un día ───────── */
  function pagDia() {
    var n = parseInt((location.search.match(/[?&]d=(\d+)/) || [])[1], 10), D = window.DIAS, d = D && D[n - 1];
    var raiz = document.getElementById("app");
    if (!d) { raiz.innerHTML = '<div class="card centro"><h2>No encontramos ese día</h2><a class="btn" href="index.html' + pre() + '">Volver al camino</a></div>'; return; }
    document.title = d.titulo + " · Adviento Feminario";
    if (!abierto(n)) { raiz.innerHTML = '<div class="card centro"><div class="puerta-cerrada"><img src="assets/xm-regalo-s.png" alt=""></div><h2>Esta puerta se abre el ' + fechaTxt(n) + '</h2><a class="btn" href="index.html' + pre() + '">Volver al camino</a></div>'; return; }
    pedirIdentidad(raiz, function () {
      DIA_ACT = n;
      raiz.innerHTML =
        bandaDemo() + '<div class="dia-top"><a href="index.html' + pre() + '" class="volver">← Camino</a><img class="dia-logo" src="assets/logo-feminario.png" alt="Feminario"><span class="prog">' + n + "/" + total() + "</span></div>" +
        '<div class="dia-head">' + cabezaDia(n, d) + "<h1>" + esc(d.titulo) + "</h1></div>" +
        '<div class="card" id="cuerpo">' + d.bloques.map(render).join("") + "</div>" +
        '<div class="acciones"><button class="btn" id="fin" type="button">' + (S.listo[n] ? "Guardar cambios" : "Completar el día " + n) + "</button></div>";
      var cuerpo = raiz.querySelector("#cuerpo"); enlazar(cuerpo);
      iniciarCustom(cuerpo); enlazarWa(cuerpo); recalcular(cuerpo);
      raiz.querySelector("#fin").onclick = function () {
        S.listo[n] = true; guardar(); sincronizar(true); confeti({ n: n === total() ? 260 : 110 }); window.scrollTo(0, 0);
        var msgs = ["Ya sabes cómo está tu mes de verdad.", "Verlas escritas pesa menos que imaginarlas.", "Diste un paso con tu plata.", "Le dejaste una promesa a tu yo del futuro.", "Compartir lo aprendido lo fija."];
        raiz.innerHTML = (n === total() && hechos() === total() ? gracias() :
          '<div class="card centro fin-dia"><img class="fin-ilus" src="assets/' + ["nav-autonomia.png", "nav-dinero-poder.png", "nav-arbolito.png", "nav-autonomia.png", "nav-dinero-poder.png"][n - 1] + '" alt="">' + "<h2>¡Lo hiciste, " + esc(S.nombre) + "!</h2><p>" + msgs[n - 1] + '</p><a class="btn" href="index.html' + pre() + '">Volver al camino</a></div>') + '<div id="emi-zona"></div>' + cajaWa(n);
        enlazarGuarda(raiz);
        mostrarEmi(n, raiz.querySelector("#emi-zona")); enlazarWa(raiz);
      };
    });
  }

  /* ───────── foto de perfil ───────── */
  function subirFoto(file, cb) {
    var fr = new FileReader();
    fr.onload = function () {
      var im = new Image(); im.onload = function () {
        var c = document.createElement("canvas"), L = 240, m = Math.min(im.width, im.height), x = (im.width - m) / 2, y = (im.height - m) / 2;
        c.width = c.height = L; c.getContext("2d").drawImage(im, x, y, m, m, 0, 0, L, L); S.foto = c.toDataURL("image/jpeg", 0.85); S.fotoPend = true; guardar(); cb();
      }; im.src = fr.result;
    }; fr.readAsDataURL(file);
  }
  function avatar(cls) { return S.foto ? '<img class="' + cls + '" src="' + S.foto + '" alt="">' : '<span class="' + cls + ' sin">' + esc((S.nombre || "?").charAt(0).toUpperCase()) + "</span>"; }

  /* ───────── portada: el camino ───────── */
  function pagPortada() {
    var raiz = document.getElementById("app");
    if (!(S.nombre && (DEMO || (S.email && S.permiso)))) { pedirIdentidad(raiz.querySelector("#identidad"), pagPortada); return; }   // el camino aparece solo después de dejar sus datos
    if (DEMO && !raiz.querySelector(".demo-banda")) raiz.insertAdjacentHTML("afterbegin", bandaDemo());
    var ge = document.getElementById("guardar-enlace"); if (ge && !ge.__ok) { ge.__ok = 1; ge.innerHTML = cajaEnlace(); enlazarGuarda(ge); }
    pedirIdentidad(raiz.querySelector("#identidad"), function () {
      var ok = hechos();
      raiz.querySelector("#identidad").innerHTML =
        '<div class="hola"><label class="foto-sub" title="Subir mi foto">' + avatar("foto") + '<input type="file" accept="image/*" id="foto-in" hidden><i>+</i></label><div><h2>Hola, ' + esc(S.nombre) + "</h2><p>Llevas <strong>" + ok + " de " + total() + '</strong> días.</p><div class="barra"><div style="width:' + Math.round(ok / total() * 100) + '%"></div></div></div></div>' +
        (ok >= total() ? gracias() : "") + '<div id="ses-portada"></div>';
      // SESIÓN EN LA PORTADA SOLO EL DÍA DE LA LLAMADA (Sofi, 1 dic 2026): el jueves 3 (hora de Colombia), hasta que termina. Antes no aparece.
      var sp = raiz.querySelector("#ses-portada"), se0 = CFG.SESION || {}, iso = function (x) { return Date.parse(String(x || "").replace(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/, "$1-$2-$3T$4:$5:$6Z")); };
      var diaCol = function (ms) { return new Date(ms - 5 * 3600e3).toISOString().slice(0, 10); };
      if (sp && se0.inicio && se0.fin && (PREVIEW || diaCol(Date.now()) === diaCol(iso(se0.inicio))) && Date.now() < iso(se0.fin)) CUSTOM.sesion(sp);
      raiz.querySelector("#foto-in").onchange = function (e) { if (e.target.files[0]) subirFoto(e.target.files[0], function () { pagPortada(); }); };
    });
    var cont = raiz.querySelector("#puertas");
    // CAMINO (Sofi, 30 nov 2026): sin recuadros de «Acto»; los títulos de cada etapa van como texto. Cada día muestra su nombre y su
    // ilustración SOLO cuando se desbloquea (antes es un regalo cerrado con su fecha). La ruta es una línea punteada que da vueltas.
    var PASO = 150, ETAPA = 64, TOP = 10;
    var items = [], y = TOP;
    window.DIAS.forEach(function (d, i) {
      if (i === 0 || window.DIAS[i - 1].acto !== d.acto) { items.push({ etapa: window.ACTOS[d.acto - 1], y: y }); y += ETAPA; }
      items.push({ d: d, y: y + 30 }); y += PASO;
    });
    var alto = y + 320;
    var proximo = 0; window.DIAS.forEach(function (d) { if (abierto(d.n) && !S.listo[d.n] && !proximo) proximo = d.n; });
    S.visto = S.visto || {}; if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) window.DIAS.forEach(function (d) { if (abierto(d.n)) S.visto[d.n] = true; });
    var nuevos = window.DIAS.filter(function (d) { return abierto(d.n) && !S.visto[d.n]; }).map(function (d) { return d.n; });
    var h = '<div class="camino" style="height:' + alto + 'px"><svg class="camino-svg" aria-hidden="true"><defs><mask id="ruta-mask" maskUnits="userSpaceOnUse"><path id="ruta-trazo" class="ruta-trazo"/></mask></defs><path id="ruta-base" class="ruta-base"/><path id="ruta-avance" class="ruta-avance" mask="url(#ruta-mask)"/></svg>';
    items.forEach(function (it, k) {
      if (it.etapa) { h += '<div class="etapa" style="top:' + it.y + "px;--k:" + k + '"><strong>' + esc(it.etapa.nombre) + "</strong><em>" + esc(it.etapa.sub) + "</em></div>"; return; }
      var d = it.d, ab = abierto(d.n), hecho = !!S.listo[d.n], actual = d.n === proximo;
      var cls = "paso" + (ab ? " abierto" : " cerrado") + (hecho ? " hecho" : "") + (actual ? " actual" : "");
      var tag = ab ? "a" : "div", href = ab ? ' href="dia.html?d=' + d.n + preY() + '"' : "";
      h += "<" + tag + href + ' class="' + cls + '" data-n="' + d.n + '" style="top:' + it.y + "px;--k:" + k + '">' +
        '<span class="nodo">' + (ab && !S.visto[d.n] ? '<span class="abre-regalo"><img class="ar-ilus" src="assets/' + d.img + '" alt=""><img class="ar-caja" src="assets/xm-caja.png" alt=""><img class="ar-tapa" src="assets/xm-tapa.png" alt=""><i class="ar-brillo"></i><i class="ar-brillo b2"></i><i class="ar-brillo b3"></i></span>' : ab ? '<img src="assets/' + d.img + '" alt="">' : '<img class="regalo" src="assets/xm-regalo-s.png" alt="">') + '<i class="n">' + d.n + "</i></span>" +
        '<span class="rotulo">' + (ab ? '<small class="dia-n">Día ' + d.n + '</small><b>' + esc(d.titulo) + "</b><small>" + (hecho ? "✓ Completado" : (actual ? "Te toca hoy" : "Abierto")) + "</small>" : '<small class="dia-n">Día ' + d.n + '</small><b class="cerrado-t">Se abre el ' + fechaTxt(d.n) + "</b>") + "</span>" +
        "</" + tag + ">";
    });
    h += '<a class="meta-final" href="resumen.html' + pre() + '" style="top:' + (y + 6) + 'px">' + arbolFinal(hechos()) + '<b>Tu Wrapped financiero</b><small>Míralo aquí ✨</small></a></div>';
    cont.innerHTML = h;
    function trazar() {
      var cam = cont.querySelector(".camino"), svg = cont.querySelector(".camino-svg"); if (!cam) return;
      var W = cam.clientWidth, pts = [];
      cont.querySelectorAll(".paso").forEach(function (el, i) {
        var n = +el.getAttribute("data-n"), top = parseFloat(el.style.top);
        var x = W * (i % 2 ? 0.72 : 0.28);
        el.style.left = (x - 40) + "px"; el.classList.toggle("a-izq", x > W / 2);
        var rot = el.querySelector(".rotulo"); if (rot) rot.style.maxWidth = Math.max(120, (x > W / 2 ? x - 40 - 14 : W - x - 40 - 14) - 6) + "px";
        pts.push({ n: n, x: x, y: top + 40, etapa: i > 0 && window.DIAS[i].acto !== window.DIAS[i - 1].acto });
      });
      svg.setAttribute("width", W); svg.setAttribute("height", alto); svg.setAttribute("viewBox", "0 0 " + W + " " + alto);
      var lim = function (v) { return Math.max(18, Math.min(W - 18, v)); };
      // entre día y día la línea hace un rizo (una vuelta) antes de llegar
      function curva(ps, cola) {
        if (!ps.length) return ""; var d = "M" + ps[0].x + " " + (ps[0].y - 60) + " L" + ps[0].x + " " + ps[0].y;
        for (var i = 1; i < ps.length; i++) {
          var a = ps[i - 1], b = ps[i], dir = b.x > a.x ? 1 : -1, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, r = 24, sw = dir > 0 ? 0 : 1;
          if (b.etapa) { d += " C" + a.x + " " + (a.y + 110) + " " + b.x + " " + (b.y - 110) + " " + b.x + " " + b.y; continue; }
          d += " C" + a.x + " " + (a.y + 70) + " " + (mx - dir * 70) + " " + (my + r) + " " + mx + " " + (my + r) +
            " A" + r + " " + r + " 0 0 " + sw + " " + mx + " " + (my - r) + " A" + r + " " + r + " 0 0 " + sw + " " + mx + " " + (my + r) +
            " C" + (mx + dir * 70) + " " + (my + r) + " " + b.x + " " + (b.y - 70) + " " + b.x + " " + b.y;
        }
        if (cola) { var u = ps[ps.length - 1]; d += " C" + u.x + " " + (u.y + 60) + " " + W / 2 + " " + (u.y + 40) + " " + W / 2 + " " + (u.y + 110); }
        return d;
      }
      cont.querySelector("#ruta-base").setAttribute("d", curva(pts, true));
      var hasta = 0; pts.forEach(function (p, i) { if (S.listo[p.n] || p.n === proximo) hasta = i + 1; });
      var dAv = curva(pts.slice(0, hasta), false), av = cont.querySelector("#ruta-avance"), tr = cont.querySelector("#ruta-trazo");
      av.setAttribute("d", dAv); tr.setAttribute("d", dAv);
      var L = tr.getTotalLength ? tr.getTotalLength() : 0; tr.style.strokeDasharray = L; tr.style.strokeDashoffset = L; tr.getBoundingClientRect();
      cam.classList.add("lista");
    }
    if (nuevos.length) {
      cont.querySelectorAll(".abre-regalo").forEach(function (g, i) { g.style.setProperty("--t", (0.9 + i * 0.7) + "s"); });
      var aqui0 = cont.querySelector(".abre-regalo"); if (aqui0 && aqui0.scrollIntoView && nuevos.length === 1) setTimeout(function () { aqui0.scrollIntoView({ behavior: "smooth", block: "center" }); }, 300);
      nuevos.forEach(function (n, i) { setTimeout(function () { confeti({ n: 90 }); }, 2000 + i * 700); S.visto[n] = true; }); guardar();
    }
    trazar(); var rz; window.addEventListener("resize", function () { clearTimeout(rz); rz = setTimeout(trazar, 120); });
    var aqui = cont.querySelector(".paso.actual");
    if (aqui && aqui.scrollIntoView && !PREVIEW) setTimeout(function () { aqui.scrollIntoView({ behavior: "smooth", block: "center" }); }, 900);
  }

  /* ───────── PDF con todo lo que ha hecho ───────── */
  function filasPDF(titulo, id, b) {
    var fs = filasDe(id).filter(function (f) { return f.c || toNum(f.a) || f.n; }); if (!fs.length) return "";
    return '<div class="r-item"><div class="r-q">' + esc(titulo) + "</div>" + fs.map(function (f) { return '<div class="plan-fila"><span>' + esc([f.c, f.n].filter(Boolean).join(" · ") || "—") + "</span><strong>" + [f.a ? cop(toNum(f.a)) : "", f.b ? (b.cols[2] && b.cols[2].fecha ? "para " : "") + (/^\d{4}-\d{2}$/.test(f.b) ? esc(fmtFecha(f.b)) : isNaN(toNum(f.b)) || /[a-zA-Z]/.test(f.b) ? esc(f.b) : cop(toNum(f.b))) : ""].filter(Boolean).join(" · ") + "</strong></div>"; }).join("") + "</div>";
  }
  function balPDF(b) {
    var xs = itemsDe(b.id).filter(function (x) { return toNum(x.v) || x.n; }); if (!xs.length) return "";
    return '<div class="r-item"><div class="r-q">' + esc(b.titulo) + "</div>" + xs.map(function (x) {
      var tipo = x.tj !== undefined && x.tj !== "" ? (b.tipo === "deuda" ? window.TIPOS_DEUDA : window.TIPOS_INV)[+x.tj] : "";
      var extra = [tipo, b.tipo === "ingreso" ? (x.t === "var" ? "variable, promedio" : "fijo") : "", b.tipo === "gasto" ? (x.t === "var" ? "variable" : "fijo") : "", x.est === "mio" ? "ya es mío" : x.est === "pagando" ? "lo estoy pagando, faltan " + cop(toNum(x.debo)) : "", b.cuota && toNum(x.cuota) ? "cuota " + cop(toNum(x.cuota)) + " al mes" : ""].filter(Boolean).join(" · ");
      return '<div class="plan-fila"><span>' + esc(x.n || tipo || (b.una.charAt(0).toUpperCase() + b.una.slice(1))) + (extra && x.n ? ' <small class="suave">· ' + esc(extra) + "</small>" : !x.n && extra && extra !== tipo ? ' <small class="suave">· ' + esc(extra.replace(tipo + " · ", "")) + "</small>" : "") + "</span><strong>" + cop(toNum(x.v)) + "</strong></div>";
    }).join("") + "</div>";
  }
  function seccionDia(d) {
    var partes = [];
    (function rec(bs) {
      bs.forEach(function (b) {
        if (b.t === "reflex") { var v = getV(b.id); if (v && String(v).trim()) partes.push('<div class="r-item"><div class="r-q">' + esc(b.label) + '</div><div class="r-a">' + esc(v).replace(/\n/g, "<br>") + "</div></div>"); }
        else if (b.t === "nums") { var f = b.campos.map(function (c) { var v = getV(c.id); return v ? '<div class="plan-fila"><span>' + c.label + "</span><strong>" + cop(toNum(v)) + "</strong></div>" : ""; }).join(""); if (f) partes.push('<div class="r-item"><div class="r-q">' + esc(b.titulo) + "</div>" + f + "</div>"); }
        else if (b.t === "tabla") { var h = filasPDF(b.titulo, b.id, b); if (h) partes.push(h); }
        else if (b.t === "bal") { var hb = balPDF(b); if (hb) partes.push(hb); }
        else if (b.t === "embudo") { var v2 = getV(b.id), op = b.ops.filter(function (o) { return o.v === v2; })[0]; if (op) rec(op.bloques); }
      });
    })(d.bloques);
    if (!partes.length) return "";
    return '<section class="r-dia"><div class="r-dia-h"><span>Día ' + d.n + "</span> " + esc(d.titulo) + "</div>" + partes.join("") + "</section>";
  }
  /* ───────── Emi: un insight y una pregunta por día ─────────
     No es un chat: ella no le escribe a Emi. Emi lee SUS números y SUS metas, le deja un insight y una pregunta, y ella puede dejar una respuesta escrita
     que queda guardada para el equipo (Emi no contesta aquí). Todo se arma al instante en el dispositivo, sin esperas. */
  var MES_L = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  function mesesHasta(para) { var m = /^(\d{4})-(\d{2})$/.exec(para || ""); if (!m) return null; var h = new Date(); return Math.max(1, (+m[1] - h.getFullYear()) * 12 + (+m[2] - (h.getMonth() + 1))); }
  function fechaLarga(para) { var m = /^(\d{4})-(\d{2})$/.exec(para || ""); return m ? MES_L[+m[2] - 1] + " " + m[1] : ""; }
  function corto(t, n) { t = String(t || "").replace(/\s+/g, " ").trim(); return t.length > n ? t.slice(0, n).replace(/\s+\S*$/, "") + "…" : t; }
  function datosEmi() {
    var ing = sumaV("d1_ing"), vr = sumaV("d1_ing", function (x) { return x.t === "var" ? toNum(x.v) : 0; }), aho = sumaV("d1_ahorros");
    var m5 = mes503020(), cuo = sumaV("d2_deudas", function (x) { return toNum(x.cuota); });
    var gas = m5 ? m5.nec + m5.gus : sumaV("d2_gastos"), gv = m5 ? m5.gus : sumaV("d2_gastos", function (x) { return x.t === "var" ? toNum(x.v) : 0; });
    var libre = m5 ? m5.libre : ing ? ing - gas - cuo : null;   // en el día 1 las cuotas ya van dentro de «necesidades»
    // 1 dic 2026 (caso Adriana Mantilla): una fila vacía con solo la categoría («Otra») NO es una meta; antes contaba y dejaba todas las metas «incompletas»
    var metas = filasDe("d1_metas").filter(function (f) { return f.n || toNum(f.a) || f.b; }).map(function (f) { return { nombre: f.n || f.c || "tu meta", costo: toNum(f.a), para: f.b || "", mh: mesesHasta(f.b) }; });
    var total = metas.reduce(function (t, m) { return t + m.costo; }, 0), falta = Math.max(0, total - aho), mhMax = metas.reduce(function (t, m) { return Math.max(t, m.mh || 0); }, 0);
    var completas = metas.length && metas.every(function (m) { return m.costo && m.para; });
    return { ing: ing, vr: vr, aho: aho, gas: gas, gv: gv, cuo: cuo, libre: libre, metas: metas, completas: completas, necesita: completas && mhMax ? Math.ceil(falta / mhMax) : null,
      colchon: gas && aho ? Math.round(aho / gas * 10) / 10 : null, faltaColchon: gas ? Math.max(0, 3 * gas - aho) : null };
  }
  // Los HECHOS que se le pasan a la IA (solo cifras y metas: nunca nombre, correo ni teléfono)
  function hechosDia(n) {
    var d = datosEmi(), h = {
      ingreso_mensual: d.ing || null, ingreso_variable_pct: d.ing ? Math.round(d.vr / d.ing * 100) : null, ahorrado: d.aho || null, gasto_mensual: d.gas || null,
      gasto_variable_pct: d.gas ? Math.round(d.gv / d.gas * 100) : null, cuotas_al_mes: d.cuo || null, cuotas_pct_del_ingreso: d.ing && d.cuo ? Math.round(d.cuo / d.ing * 100) : null,
      le_queda_libre_al_mes: d.libre, ahorro_cubre_meses_de_gasto: d.colchon, le_faltan_para_3_meses_de_colchon: d.faltaColchon || null, necesita_apartar_al_mes_para_todas_sus_metas: d.necesita,
      sus_metas: d.metas.slice(0, 3).map(function (m) { return { meta: m.nombre, cuesta: m.costo || null, para_cuando: fechaLarga(m.para) || null, meses_hasta_esa_fecha: m.mh, necesitaria_apartar_al_mes_si_fuera_la_unica: m.costo && m.mh ? Math.ceil(Math.max(0, m.costo - d.aho) / m.mh) : null }; })
    };
    var m5 = mes503020(); if (m5) { h.necesidades_pct = Math.round(m5.pn); h.gustos_pct = Math.round(m5.pg); h.ahorro_inversion_pct = Math.round(m5.pa); h.ideal_50_30_20 = "50/30/20"; }
    if (n === 2) { var ds = deudasSim(), x = toNum(getV("d2_extra")); h.tuvo_deudas = getV("d2_tuvo") || null; if (ds.length && x) { var a = simular(ds, 0), b = simular(ds, x); if (a.meses < 600) { h.aporte_extra_simulado = x; h.meses_sin_aporte = a.meses; h.meses_con_aporte = b.meses; h.intereses_que_se_ahorra = a.int - b.int; } } }
    // Día 2 = deudas: sin las metas del día 1 (si no, la IA comenta las metas y no la deuda; Sofi, 1 dic 2026)
    if (n === 2) { delete h.sus_metas; delete h.necesita_apartar_al_mes_para_todas_sus_metas; var dT = deudasSim(); h.deudas_total = dT.reduce(function (a2, y) { return a2 + y.saldo; }, 0) || null; h.numero_de_deudas = dT.length; h.tema_del_dia = "sus deudas: el aporte extra que simuló y si le cabe en lo que le queda libre; si no le cabe o no tiene deudas, la puerta es invertir (mañana)"; }
    if (n === 2) h.lo_que_le_sorprendio = String(getV("d2_sorpresa") || "").trim().slice(0, 200) || null;
    if (n === 3) {
      var inv = sumaV("d3_activos"), aporte = sumaV("d3_aportes") || toNum(getV("d3_aporte")), por = {};
      itemsDe("d3_activos").forEach(function (x) { if (!toNum(x.v)) return; var k = x.tj !== undefined && x.tj !== "" ? window.TIPOS_INV[+x.tj] : "Sin tipo"; por[k] = (por[k] || 0) + toNum(x.v); });
      var ks = Object.keys(por).sort(function (a, b) { return por[b] - por[a]; });
      h.camino = getV("d3_camino") === "si" ? "ya invierte" : getV("d3_camino") === "no" ? "nunca ha invertido" : null; h.invertido = inv || null; h.inversion_principal = ks[0] || null; h.concentracion_pct = inv && ks[0] ? Math.round(por[ks[0]] / inv * 100) : null;
      aporte = aporte || toNum(getV("d3_sim_ap")); h.aporte_mensual = aporte || null; h.edad = +getV("d3_edad") || null; h.aporte_pct_del_ingreso = d.ing && aporte ? Math.round(aporte / d.ing * 100) : null;
      h.si_invierte_10_anios_en_portafolio = aporte ? Math.round(crece(0, aporte, (CFG.TASAS || {}).portafolio || 0.11, 10)) : null; h.tasa_portafolio_supuesta_pct = Math.round(((CFG.TASAS || {}).portafolio || 0.11) * 100);
    }
    if (n === 4) h.carta_a_su_yo_de_2027 = String(getV("d4_carta") || "").trim().slice(0, 500) || null;
    if (n === 5) h.escribio_carta_de_gratitud = !!String(getV("d5_carta") || "").trim();
    return h;
  }
  // La IA solo redacta el análisis: si no responde (o no pasa los filtros del servidor) en 5 segundos, se queda el texto calculado
  // Se adelanta mientras ella escribe: cuando se detiene 2 s, la IA ya empieza a pensar; al tocar «Completar» el análisis casi siempre ya está listo
  var DIA_ACT = 0, cacheIA = {}, tPre = null, nPre = 0;
  function clavePre(n) { return n + "|" + JSON.stringify(hechosDia(n)); }
  function adelantarIA() {
    if (!DIA_ACT || !CFG.API) return;
    clearTimeout(tPre);
    tPre = setTimeout(function () { var n = DIA_ACT, k = clavePre(n); if (!cacheIA[k]) { nPre++; cacheIA[k] = iaDia(n); } }, 2000);
  }
  function iaDia(n) {
    return new Promise(function (res) {
      var listo = false, t = setTimeout(function () { if (!listo) { listo = true; res(null); } }, 5000);
      function fin(v) { if (listo) return; listo = true; clearTimeout(t); res(v); }
      try {
        fetch(CFG.API + "/insight", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ dia: n, hechos: hechosDia(n) }) })
          .then(function (r) { return r.json(); }).then(function (j) { fin(j && j.ok && j.t && j.q ? { t: j.t, q: j.q, b: j.b || "", p: j.p || "" } : null); }).catch(function () { fin(null); });
      } catch (e) { fin(null); }
    });
  }
  function insightDia(n) {
    var d = datosEmi(), m = d.metas[0], varios = d.metas.length > 1, nec = d.necesita, t, q;
    var cual = varios ? "tus " + d.metas.length + " metas" : (m ? "«" + m.nombre + "»" : "");
    if (n === 1) {
      var m5b = mes503020();
      if (m5b && m5b.pa < 20) { t = "En un mes normal apartas el " + Math.round(m5b.pa) + " % para ahorro e inversión; lo sano es 20 %." + (m5b.pg > 30 ? " Los gustos se llevan el " + Math.round(m5b.pg) + " %: ahí está el margen." : m5b.pn > 50 ? " Las necesidades se llevan el " + Math.round(m5b.pn) + " %, más de la mitad." : ""); q = d.metas.length ? "¿Qué moverías para que tu meta reciba su parte cada mes?" : "¿Qué quisieras lograr con ese 20 %?"; }
      else if (!d.metas.length) { t = "Hoy pusiste tus números, pero falta lo más importante: hacia dónde va esa plata. Sin una meta con costo y fecha es difícil saber si alcanza."; q = "¿Qué es lo primero que quisieras lograr con tu plata el próximo año?"; }
      else if (!d.completas) { var falta = d.metas.some(function (x) { return !x.costo; }) ? "el costo" : "la fecha"; t = (varios ? "Tus " + d.metas.length + " metas ya tienen nombre, pero a alguna le falta " + falta : "Tu meta " + cual + " ya tiene nombre, pero le falta " + falta) + ": con eso te puedo decir cuánto necesitas apartar cada mes."; q = "¿Para cuándo la quieres y cuánto crees que cuesta?"; }
      else {
        t = (varios ? "Tus " + d.metas.length + " metas juntas piden apartar cerca de " : "Para llegar a " + cual + " en " + fechaLarga(m.para) + " necesitas apartar cerca de ") + cop(nec) + " al mes" + (d.ing ? ", el " + Math.round(nec / d.ing * 100) + " % de lo que te entra" : "") + (varios ? " si quieres llegar a todas a tiempo" : "") + ".";
        if (d.ing && d.vr / d.ing >= 0.3) t += " Ojo: el " + Math.round(d.vr / d.ing * 100) + " % de tu ingreso es variable, así que conviene contar con el mes más flojo.";
        q = varios ? "Si no alcanza para todas a la vez, ¿cuál es la que no quieres que espere?" : "¿Qué parte de tu mes estás dispuesta a dejar solo para esta meta?";
      }
    } else if (n === 2) {
      // DÍA 2 = DEUDAS (Sofi, 1 dic 2026): el comentario habla de SUS deudas, del aporte extra que simuló y de si le cabe en lo que le queda libre (día 1);
      // si no le cabe o no tiene deudas, la puerta es invertir (día 3). Antes este texto de respaldo hablaba de las metas del día 1.
      var sorp = String(getV("d2_sorpresa") || "").trim(), pctCuo = d.ing ? Math.round(d.cuo / d.ing * 100) : 0, ds = deudasSim(), x = toNum(getV("d2_extra"));
      var totalD = ds.reduce(function (a, y) { return a + y.saldo; }, 0), libre = d.libre;
      if (getV("d2_tuvo") === "nunca" || !ds.length) {
        t = "No tienes deudas: eso ya es una ventaja enorme." + (libre !== null && libre > 0 ? " Los " + cop(libre) + " que te quedan libres al mes pueden empezar a crecer: mañana vemos en cuánto se convertirían invirtiendo." : " Ahora el reto es que lo que ahorras empiece a crecer: eso lo vemos mañana.");
        q = "Si esa plata empezara a crecer, ¿para qué la usarías?";
      } else {
        var a = simular(ds, 0), b = x ? simular(ds, x) : null;
        t = "Tus deudas suman " + cop(totalD) + (d.cuo ? " y las cuotas se llevan " + cop(d.cuo) + " al mes" + (pctCuo ? ", el " + pctCuo + " % de lo que te entra" : "") : "") + ".";
        if (b && a.meses < 600 && b.meses < a.meses) {
          t += " Con " + cop(x) + " extra al mes terminarías " + meses(a.meses - b.meses) + " antes y te ahorrarías " + cop(a.int - b.int) + " en intereses.";
          if (libre !== null && libre <= 0) { t += " Pero hoy tu mes no deja plata libre para ese abono: la otra salida es que tu plata crezca, y eso lo vemos mañana."; q = "¿Te animarías a invertir aunque sea poco, si eso te ayuda a salir más rápido?"; }
          else if (libre !== null && x > libre) { t += " Ese abono es más de lo que te queda libre (" + cop(libre) + "): además de gastar menos, la salida es hacer crecer tu plata. Mañana lo vemos."; q = "¿Qué abono sí podrías sostener cada mes sin ahogarte?"; }
          else { t += libre !== null ? " Y te cabe: te quedan libres " + cop(libre) + " al mes." : ""; q = "¿A qué deuda le harías ese abono primero?"; }
        } else if (a.meses < 600) {
          t += " A este ritmo terminas en " + meses(a.meses) + " y pagas cerca de " + cop(a.int) + " en intereses. Mueve el simulador para ver cuánto antes saldrías con un abono extra.";
          q = libre !== null && libre > 0 ? "¿Qué parte de tus " + cop(libre) + " libres le pondrías a la deuda?" : "¿Qué deuda quisieras terminar primero?";
        } else { t += " Con las cuotas de hoy casi no baja: vale la pena revisar las tasas y la cuota mínima."; q = "¿Cuál de tus deudas tiene la tasa más alta?"; }
      }
      if (sorp) q = "Dijiste que te sorprendió: «" + corto(sorp, 80) + "». ¿Qué harías distinto este mes con eso?";
    } else if (n === 3) {
      var camino = getV("d3_camino"), inv = sumaV("d3_activos"), aporte = sumaV("d3_aportes") || toNum(getV("d3_aporte"));
      if (camino === "no") {
        if (aporte) { var Tp = (CFG.TASAS || {}).portafolio || 0.11, fv = Math.round(crece(0, aporte, Tp, 10)); t = "Invertir " + cop(aporte) + " al mes durante 10 años en un portafolio diversificado sumaría cerca de " + cop(fv) + " (supuesto educativo del " + Math.round(Tp * 100) + " % anual, no una promesa)." + (nec ? (varios ? " Tus metas piden" : " Tu meta pide") + " cerca de " + cop(nec) + " al mes." : ""); q = cual ? "¿Eso te acerca a " + cual + " o necesitas más?" : "¿Para qué te gustaría que trabajara esa plata?"; }
        else { t = "Empezar no tiene que ser grande: lo importante es que el primer aporte sea automático."; q = "¿Cuánto podrías apartar cada mes sin que se note en tu mes?"; }
      } else if (inv) {
        var por = {}; itemsDe("d3_activos").forEach(function (x) { if (!toNum(x.v)) return; var k = x.tj !== undefined && x.tj !== "" ? window.TIPOS_INV[+x.tj] : "Sin tipo"; por[k] = (por[k] || 0) + toNum(x.v); });
        var ks = Object.keys(por).sort(function (a, b) { return por[b] - por[a]; }), conc = Math.round(por[ks[0]] / inv * 100);
        if (conc >= 70) { t = "El " + conc + " % de lo que inviertes está en " + ks[0].toLowerCase() + ": si eso se mueve, se mueve casi todo tu portafolio."; q = cual ? "¿Esta plata es para " + cual + " o para otra cosa?" : "¿Para qué la tienes invertida?"; }
        else { t = "Tienes tu plata repartida en " + ks.length + " tipos de inversión: eso baja el riesgo."; q = cual ? "¿Cuál de estas inversiones sostiene " + cual + "?" : "¿Esta plata está pensada para alguna meta?"; }
      } else { t = "Todavía no pusiste inversiones ni un aporte posible, y está bien: es un punto de partida."; q = "¿Qué te frena hoy para empezar a invertir?"; }
    } else if (n === 4) {
      var carta = String(getV("d4_carta") || "").trim(), fr = corto(carta.split(/(?<=[.!?])\s+/)[0] || carta, 110);
      t = carta ? "Una frase de tu carta se me quedó: «" + fr.replace(/[.!]+$/, "") + "». Es una promesa que puedes releer en diciembre de 2027." + (cual ? " Y se conecta con " + cual + "." : "") : "Todavía no escribiste tu carta: es la forma más bonita de ponerle fecha a tus metas.";
      q = "¿Cuál es la primera cosa de esa carta que harías en enero?";
    } else {
      t = "Este es tu recap: lo que dijeron tus números en estos cinco días.";
      q = "¿Cuál será tu primer paso en enero?";
    }
    var ex = extrasDia(n, d);
    return { t: t, q: q, b: ex.b, p: ex.p };
  }
  // RETROALIMENTACIÓN (Sofi, 30 nov 2026): además del hallazgo y la pregunta, Emi le dice qué hizo bien (con su dato) y un paso concreto para esta semana.
  function extrasDia(n, d) {
    var nec = d.necesita, b = "", p = "";
    if (n === 1) {
      b = d.metas.length ? "Le pusiste nombre" + (d.completas ? ", costo y fecha" : "") + " a " + (d.metas.length > 1 ? "tus " + d.metas.length + " metas" : "tu meta") + ": eso ya es más de lo que hace la mayoría." : (d.ing ? "Ya sabes cuánto te entra al mes: ese es el punto de partida." : "");
      p = nec ? "Esta semana programa una transferencia automática de " + cop(nec) + " el día que te pagan." : "Escoge una meta y ponle costo y fecha antes del domingo.";
    } else if (n === 2) {
      var ds2 = deudasSim(), x2 = toNum(getV("d2_extra"));
      b = ds2.length ? "Miraste tus deudas de frente, con su cuota" + (x2 ? ", y simulaste un abono extra" : "") + ": eso es lo que casi nadie hace." : "Revisaste si tienes deudas: saber que no las tienes también es claridad.";
      p = ds2.length ? (x2 && d.libre !== null && x2 <= d.libre ? "Programa el abono extra de " + cop(x2) + " a la deuda con la tasa más alta el día que te pagan." : d.libre !== null && d.libre <= 0 ? "Revisa tus 3 gastos más grandes y escoge uno para bajar este mes." : "Escoge la deuda con la tasa más alta y abónale algo extra este mes, aunque sea poco.") : (d.libre !== null && d.libre > 0 ? "Separa los " + cop(d.libre) + " libres el día que te pagan: mañana vemos cómo ponerlos a crecer." : "Escoge un gasto para bajar y aparta esa diferencia.");
    } else if (n === 3) {
      var aporte = sumaV("d3_aportes") || toNum(getV("d3_aporte"));
      b = aporte ? "Ya tienes una cifra para invertir cada mes (" + cop(aporte) + "): eso es lo que hace crecer la plata." : (sumaV("d3_activos") ? "Ya tienes plata invertida: ahora se trata de que trabaje para tus metas." : "Mirar tus inversiones de frente ya es un paso.");
      p = aporte ? "Programa ese aporte como automático para que no dependa de tu fuerza de voluntad." : "Define una cifra pequeña para empezar a invertir el próximo mes.";
    } else if (n === 4) {
      b = String(getV("d4_carta") || "").trim() ? "Escribiste tu carta: ponerle palabras a tu futuro hace más fácil cumplirlo." : "";
      p = "Guarda tu carta y ponte un recordatorio para releerla el 1 de junio.";
    } else {
      b = "Terminaste los cinco días: ya tienes tu foto completa.";
      p = nec ? "En enero empieza por apartar " + cop(nec) + " al mes para tus metas." : "En enero escoge una meta y dale una cifra mensual.";
    }
    return { b: b, p: p };
  }
  // GRÁFICA DEL DÍA (animada, con los colores de Feminario): solo con SUS cifras; si no hay datos suficientes no se muestra
  function barras(xs, f) {
    var max = Math.max.apply(null, xs.map(function (x) { return x[1]; }).concat([1]));
    return xs.map(function (x, i) { return '<div class="g-fila"><span>' + esc(x[0]) + '</span><div class="g-pista"><i style="--w:' + Math.max(3, Math.round(x[1] / max * 100)) + '%;--d:' + (i * 0.15) + 's;background:' + x[2] + '"></i></div><b>' + (f ? f(x[1]) : cop(x[1])) + "</b></div>"; }).join("");
  }
  // ANÁLISIS COMPLETO (Sofi, 30 nov 2026): el recap de los cinco días con SUS números. Lo usan el reporte de Emi del día 5 y el Wrapped.
  // Cada parte: un dato grande, una gráfica y UNA conclusión corta.
  function analisis() {
    var d = datosEmi(), m5 = mes503020(), A = [], T = CFG.TASAS || { ahorros: 0.01, cdt: 0.09, portafolio: 0.11 };
    if (m5) A.push({ ico: "nav-arbolito.png", tit: "Tu mes", dato: Math.round(m5.pa) + " %", sub: "va a ahorro e inversión (lo sano: 20 %)", graf: grafica503020(),
      frase: m5.pa >= 20 ? "Tu ahorro ya está en lo sano: cuídalo." : m5.pg > 30 ? "El margen está en tus gustos: se llevan el " + Math.round(m5.pg) + " %." : m5.pn > 50 ? "Las necesidades se llevan más de la mitad de tu mes." : "Sube tu ahorro poco a poco hasta el 20 %." });
    var ds = deudasSim();
    if (ds.length) {
      var a = simular(ds, 0), x = toNum(getV("d2_extra")), b = x ? simular(ds, x) : null, tot = ds.reduce(function (t, z) { return t + z.saldo; }, 0), mm = function (v) { return meses(v); };
      var gd = a.meses < 600 ? '<div class="g-dia"><div class="g-tit">Cuánto te falta para quedar libre</div>' + barras([["Con tus cuotas", a.meses, "#C2CBFF"]].concat(b && b.meses < a.meses ? [["Con " + cop(x) + " extra", b.meses, "#9BC53D"]] : []), mm) + "</div>" : "";
      A.push({ ico: "nav-dinero-poder.png", tit: "Tus deudas", dato: cop(tot), sub: a.meses < 600 ? "quedas libre en " + meses(a.meses) : "los intereses se comen la cuota", graf: gd,
        frase: b && a.meses > b.meses ? "Con " + cop(x) + " extra al mes terminas " + (a.meses - b.meses) + " meses antes y te ahorras " + cop(a.int - b.int) + "." : a.meses >= 600 ? "Primero sube la cuota de la deuda con la tasa más alta." : "Sigue con tus cuotas y no sumes deudas nuevas." });
    } else if (getV("d2_tuvo") === "nunca") A.push({ ico: "nav-dinero-poder.png", tit: "Tus deudas", dato: "$ 0", sub: "sin deudas", graf: "", frase: "Lo que no se va en cuotas puede crecer." });
    var ap = toNum(getV("d3_sim_ap")) || sumaV("d3_aportes") || toNum(getV("d3_aporte")) || (m5 ? m5.aho : 0), ini = sumaV("d3_activos");
    if (ap) {
      var p20 = crece(ini, ap, T.portafolio, 20), c20 = crece(ini, ap, T.cdt, 20), s20 = crece(ini, ap, T.ahorros, 20);
      A.push({ ico: "nav-autonomia.png", tit: "Tu plata creciendo", dato: cop(p20), sub: "en 20 años, invirtiendo " + cop(ap) + " al mes", graf: '<div class="g-dia"><div class="g-tit">En 20 años (supuestos educativos)</div>' + barras([["Cuenta de ahorros", s20, "#C2CBFF"], ["CDT", c20, "#CEA2DD"], ["Portafolio diversificado", p20, "#7E84AE"]]) + "</div>",
        frase: "Invertida, tu plata llega a " + cop(p20 - s20) + " más que en la cuenta de ahorros." });
    }
    if (d.metas.length) {
      var conCosto = d.metas.filter(function (m) { return m.costo; });
      A.push({ ico: "nv-arbol.png", tit: "Tus metas", dato: d.necesita ? cop(d.necesita) : String(d.metas.length), sub: d.necesita ? "al mes para llegar a tiempo" : (d.metas.length === 1 ? "meta con nombre" : "metas con nombre"),
        graf: conCosto.length ? '<div class="g-dia"><div class="g-tit">Lo que cuesta cada una</div>' + barras(conCosto.slice(0, 4).map(function (m, i) { return [m.nombre, m.costo, ["#CEA2DD", "#C2CBFF", "#7E84AE", "#DFF3AF"][i]]; })) + "</div>" : "",
        frase: d.necesita && d.libre !== null ? (d.libre >= d.necesita ? "Te alcanza: te quedan " + cop(d.libre) + " libres al mes." : "Te faltan " + cop(d.necesita - Math.max(0, d.libre)) + " al mes: mueve un gasto o una fecha.") : "Ponle costo y fecha a cada meta." });
    }
    if (d.colchon !== null) A.push({ ico: "nav-arbolito.png", tit: "Tu colchón", dato: String(d.colchon).replace(".", ",") + " meses", sub: "de gasto cubre lo que tienes ahorrado", graf: "", frase: d.colchon >= 3 ? "Tu colchón ya cubre 3 meses: bien." : "Completa 3 meses de gasto: te faltan " + cop(d.faltaColchon) + "." });
    return A;
  }
  function recap() {
    var A = analisis(), para = String(getV("d5_para") || "").trim();
    if (!A.length) return "";
    return '<div class="recap">' + A.map(function (x, i) {
      return '<div class="rc" style="--dl:' + (i * 0.12) + 's"><div class="rc-top"><img src="assets/' + x.ico + '" alt=""><div><small>' + esc(x.tit) + '</small><b>' + esc(x.dato) + "</b><span>" + esc(x.sub) + "</span></div></div>" + (x.graf || "") + '<p class="rc-frase">' + esc(x.frase) + "</p></div>";
    }).join("") + (para ? '<div class="rc rc-carta">💌 Y le regalaste una carta a <b>' + esc(para) + "</b>.</div>" : "") + "</div>";
  }
  function graficaDia(n) {
    var d = datosEmi(), filas = [], tit = "";
    if (n === 2 && mes503020()) { var m5 = mes503020(); tit = "A dónde se va lo que te entra"; filas = [["Te entra", m5.ing, "#7E84AE"], ["Necesidades (con cuotas)", m5.nec, "#C2CBFF"], ["Gustos", m5.gus, "#CEA2DD"]]; if (m5.aho) filas.push(["Ahorro e inversión", m5.aho, "#9BC53D"]); if (m5.libre > 0) filas.push(["Libre", m5.libre, "#DFF3AF"]); }
    else if (n === 2 && d.ing && (d.gas || d.cuo)) { tit = "A dónde se va lo que te entra"; filas = [["Te entra", d.ing, "#7E84AE"], ["Gastos", d.gas, "#C2CBFF"]]; if (d.cuo) filas.push(["Cuotas", d.cuo, "#CEA2DD"]); if (d.libre !== null && d.libre > 0) filas.push(["Libre", d.libre, "#DFF3AF"]); }
    else if (n === 3) {
      var ap = sumaV("d3_aportes") || toNum(getV("d3_aporte"));
      if (ap) { var Tp = (CFG.TASAS || {}).portafolio || 0.11; tit = "Si inviertes " + cop(ap) + " al mes en un portafolio diversificado (supuesto educativo del " + Math.round(Tp * 100) + " % anual)"; [1, 3, 5, 10].forEach(function (a, i) { filas.push([a + (a === 1 ? " año" : " años"), Math.round(crece(0, ap, Tp, a)), ["#C2CBFF", "#7E84AE", "#CEA2DD", "#DFF3AF"][i]]); }); }
    }
    if (!filas.length) return "";
    return '<div class="g-dia"><div class="g-tit">' + esc(tit) + "</div>" + barras(filas) + "</div>";
  }
  // EMI (30 nov 2026, Sofi): no se ve como chat; es una tarjeta del duende con lo que vio, una gráfica y su paso. Sin nota mental.
  function grafica503020() {
    var m = mes503020(); if (!m) return "";
    var fila = function (et, real, ideal, color) { return '<div class="r5-fila"><div class="r5-top"><b>' + et + "</b><span>" + Math.round(real) + " % <small>(ideal " + ideal + " %)</small></span></div>" + '<div class="r5-pista"><i style="--w:' + Math.min(100, real) + "%;background:" + color + '"></i><em style="left:' + ideal + '%"></em></div></div>'; };
    return '<div class="r5"><div class="res-label">Tu mes frente al 50/30/20</div>' + fila("Necesidades", m.pn, 50, "#7E84AE") + fila("Gustos", m.pg, 30, "#CEA2DD") + fila("Ahorro e inversión", m.pa, 20, "#9BC53D") +
      (m.libre > 0 ? '<div class="r5-libre">Te quedan <b>' + cop(m.libre) + "</b> al mes sin destino.</div>" : m.libre < 0 ? '<div class="r5-libre alerta">Gastas ' + cop(-m.libre) + " más de lo que te entra.</div>" : "") + "</div>";
  }
  function mostrarEmi(n, zona) {
    S.emi = S.emi || {}; var ins = insightDia(n);
    var rPrev = S.emi[n] && S.emi[n].r; S.emi[n] = { t: ins.t, q: ins.q, b: ins.b, p: ins.p, r: rPrev || "" }; guardar();
    zona.innerHTML = '<div class="emi-carta cargando">' + emiAvatar("grande flota") + '<div class="emi-carta-tit">Tu duende Emi revisó tu día</div><div class="emi-cuerpo" data-b1><div class="emi-brillo"><i></i><i></i><i></i></div></div></div>';
    var caja = zona.querySelector(".emi-carta"), b1 = zona.querySelector("[data-b1]");
    function texto() {
      var e = S.emi[n];
      caja.classList.remove("cargando");
      // JERARQUÍA (Sofi, 30 nov 2026): 1) lo que vio (titular grande), 2) la gráfica, 3) lo que hizo bien, 4) su paso, 5) la pregunta con su nota
      b1.innerHTML =
        '<div class="emi-sec s-vio"><div class="emi-et"><span>1</span>Lo que vi en tus números</div><p class="emi-titular">' + esc(e.t) + "</p>" + (n === 1 ? grafica503020() : "") + (n === 5 ? recap() : graficaDia(n)) + "</div>" +
        (e.b ? '<div class="emi-sec s-bien"><div class="emi-et"><span>2</span>Lo que hiciste bien</div><p>' + esc(e.b) + "</p></div>" : "") +
        (e.p ? '<div class="emi-sec s-paso"><div class="emi-et"><span>' + (e.b ? 3 : 2) + "</span>" + (n === 5 ? "Tu primer paso en enero" : "Tu paso para esta semana") + '</div><div class="paso-fila"><img src="assets/nv-arbol.png" alt=""><p>' + esc(e.p) + "</p></div></div>" : "") +
        '<div class="emi-sec s-preg"><div class="emi-et"><span>' + (1 + (e.b ? 1 : 0) + (e.p ? 1 : 0) + 1) + '</span>Una pregunta para ti</div><p class="emi-pregunta">' + esc(e.q) + "</p>" +
        '<label class="emi-nota"><span>📝 Mi nota mental</span><textarea rows="3" placeholder="Respóndele a Emi aquí, con tus palabras…">' + esc(e.r || "") + "</textarea><small data-nota-ok></small></label></div>";
      var ta = b1.querySelector(".emi-nota textarea"), ok = b1.querySelector("[data-nota-ok]"), tN;
      ta.oninput = function () { S.emi[n].r = ta.value; clearTimeout(tN); tN = setTimeout(function () { guardar(); ok.textContent = "Guardada ✓"; }, 500); };
    }
    var rapido = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (rapido) { texto(); return; }
    var espera = new Promise(function (ok) { setTimeout(ok, 1400); });
    var kIA = clavePre(n), listaIA = !!cacheIA[kIA];
    var pIA = CFG.API && n !== 5 ? (cacheIA[kIA] || (cacheIA[kIA] = iaDia(n))) : Promise.resolve(null);
    if (listaIA) espera = new Promise(function (ok) { setTimeout(ok, 600); });
    Promise.all([pIA, espera]).then(function (r) {
      if (r[0]) { S.emi[n].t = r[0].t; S.emi[n].q = r[0].q; if (r[0].b) S.emi[n].b = r[0].b; if (r[0].p) S.emi[n].p = r[0].p; S.emi[n].ia = true; guardar(); sincronizar(true); }
      texto();
    });
  }
  // NUBES (Sofi, 30 nov 2026): solo SUS metas y SUS pasos (lo que ella escribió), nada más.
  function nubes() {
    var out = "", giro = [-2, 1.5, -1, 2, -1.5, 1, -2.5, 1.8];
    var d = datosEmi(), k = 0;
    d.metas.forEach(function (m) { out += '<div class="nube-nota" style="--dl:' + (k * 0.18) + 's;--r:' + giro[k++ % 8] + 'deg"><small>Mi meta</small><p>' + esc(m.nombre) + (m.costo || m.para ? '<br><span class="nube-sub">' + [m.costo ? cop(m.costo) : "", m.para ? "para " + fechaLarga(m.para) : ""].filter(Boolean).join(" · ") + "</span>" : "") + "</p></div>"; });
    var aporte = sumaV("d3_aportes") || toNum(getV("d3_aporte"));
    if (aporte) out += '<div class="nube-nota" style="--dl:' + (k * 0.18) + 's;--r:' + giro[k++ % 8] + 'deg"><small>Mi paso</small><p>Apartar ' + esc(cop(aporte)) + " al mes</p></div>";
    return out ? '<div class="card nubes-card"><div class="res-label">Mis metas y mis pasos</div><div class="nubes">' + out + "</div></div>" : "";
  }
  function analisisEmi() {
    var out = "";
    for (var n = 1; n <= 5; n++) { var e = S.emi && S.emi[n]; if (e && e.t) out += '<div class="r-item"><div class="r-q">Día ' + n + " · Emi vio esto</div><div class=\"r-a\">" + (e.b ? "💜 " + esc(e.b) + "<br><br>" : "") + esc(e.t) + (e.p ? "<br><br><strong>Tu paso:</strong> " + esc(e.p) : "") + "<br><br><em>" + esc(e.q) + "</em>" + (e.r ? "<br><br><strong>Mi nota mental:</strong> " + esc(e.r) : "") + "</div></div>"; }
    return out ? '<div class="card emi-analisis"><div class="res-label">Lo que vio Emi</div>' + out + "</div>" : "";
  }
  function pagResumen() {
    var raiz = document.getElementById("app");
    pedirIdentidad(raiz, function () {
      var cuerpo = window.DIAS.map(seccionDia).join("");
      var A = analisis(), e5 = S.emi && S.emi[5], notas = "";
      for (var nn = 1; nn <= 5; nn++) { var en = S.emi && S.emi[nn]; if (en && en.r && en.r.trim()) notas += '<div class="r-item"><div class="r-q">Día ' + nn + " · " + esc(en.q) + '</div><div class="r-a">' + esc(en.r) + "</div></div>"; }
      if (notas) notas = '<div class="card"><div class="res-label">Mis notas mentales</div>' + notas + "</div>";
      var tiles = A.length ? '<div class="wr-tiles">' + A.map(function (x, i) { return '<div class="wr-tile" style="--dl:' + (i * 0.1) + 's"><small>' + esc(x.tit) + "</small><b>" + esc(x.dato) + "</b><span>" + esc(x.sub) + "</span></div>"; }).join("") + "</div>" : "";
      var grafs = A.filter(function (x) { return x.graf; }).map(function (x) { return '<div class="wr-graf">' + x.graf + "</div>"; }).join("");
      var emiRes = A.length ? '<div class="card wr-emi">' + emiAvatar("grande") + '<div class="emi-carta-tit">Emi lo resume</div><ul>' + A.map(function (x) { return "<li>" + esc(x.frase) + "</li>"; }).join("") + "</ul>" + (e5 && e5.p ? '<div class="emi-paso"><img src="assets/nv-arbol.png" alt=""><div><small>Tu primer paso</small>' + esc(e5.p) + "</div></div>" : "") + "</div>" : "";
      var resumen = '<div class="wr-hero">' + tiles + "</div>" + grafs;
      raiz.innerHTML =
        bandaDemo() + '<div class="dia-top"><a href="index.html' + pre() + '" class="volver">← Camino</a><img class="dia-logo" src="assets/logo-feminario.png" alt="Feminario"><span class="prog">' + hechos() + "/" + total() + "</span></div>" +
        '<div class="dia-head"><img class="dia-img" src="assets/nav-dinero-poder.png" alt=""><h1>Mi Wrapped financiero</h1></div>' +
        '<div id="pdf-doc" class="pdf-doc"><div class="pdf-portada"><img src="assets/logo-feminario.png" alt="Feminario"><div class="res-label">Adviento Feminario 2026</div><h1>' + esc(S.nombre) + "</h1></div>" +
        (A.length ? resumen + nubes() + emiRes : '<p class="suave centro">Completa tu primer día y aquí aparece tu resumen.</p>') + (cuerpo || notas ? '<details class="wr-todo" open><summary>Todo lo que escribiste</summary>' + notas + cuerpo + "</details>" : "") + '<p class="pdf-pie">Feminario · @feminario.co · Contenido educativo, no asesoría financiera personalizada.</p></div>' +
        '<div class="acciones"><button class="btn" id="pdf-go" type="button">Descargar mi PDF</button><a class="btn secundario" target="_blank" rel="noopener" href="' + esc(CFG.CLUB_URL) + '">Conocer el Club 365</a></div>' +
        '<p class="mini"><a href="#" id="copia">Guardar copia de mis datos</a> · <a href="#" id="borrar">Borrar mis datos</a></p><div class="aviso" id="pdf-av"></div>';
      var av = raiz.querySelector("#pdf-av");
      raiz.querySelector("#copia").onclick = function (e) { e.preventDefault(); var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: "application/json" })); a.download = "mi-adviento-feminario.json"; a.click(); };
      raiz.querySelector("#borrar").onclick = function (e) { e.preventDefault(); if (confirm("¿Borrar todo lo que escribiste en este dispositivo?")) { try { ALM.removeItem(KEY); } catch (e2) {} location.href = "index.html" + pre(); } };
      raiz.querySelector("#pdf-go").onclick = function () {
        var btn = this, doc = raiz.querySelector("#pdf-doc");
        function imprimir() { av.textContent = "En el cuadro que se abre, elige «Guardar como PDF»."; window.print(); }
        if (window.html2pdf) {
          btn.disabled = true; btn.textContent = "Preparando tu PDF…";
          // PDF EN BLANCO (Sofi, 1 dic 2026): html2canvas capturaba con la página desplazada (páginas vacías), las animaciones de entrada a medias
          // (tarjetas cortadas y montadas) y «avoid-all» partía mal las tarjetas altas. Ahora: arriba del todo, sin animaciones ni vidrio, y solo se evita
          // partir las piezas pequeñas.
          // PDF CORTADO A LA IZQUIERDA (Sofi, 4 dic 2026): en computador el Wrapped está centrado en la pantalla y html2canvas lo capturaba con ese
          // corrimiento. Ahora se captura una copia sobre una hoja de ancho fijo pegada al borde izquierdo: igual en celular y en computador.
          window.scrollTo(0, 0);
          var W = 760, hoja = document.createElement("div"), copia = doc.cloneNode(true);
          copia.removeAttribute("id"); copia.classList.add("pdf-captura"); copia.style.cssText = "width:" + W + "px;max-width:none;margin:0;box-shadow:none;border-radius:0";
          [].slice.call(copia.querySelectorAll("details")).forEach(function (x) { x.open = true; });
          hoja.style.cssText = "position:absolute;left:0;top:0;width:" + W + "px;background:#fff;z-index:-1;pointer-events:none";
          hoja.appendChild(copia); document.body.appendChild(hoja);
          var listo2 = function () { if (hoja.parentNode) hoja.parentNode.removeChild(hoja); };
          window.html2pdf().set({ margin: [10, 8, 12, 8], filename: "mi-adviento-feminario.pdf", image: { type: "jpeg", quality: 0.95 },
            html2canvas: { scale: 2, useCORS: true, backgroundColor: "#ffffff", scrollX: 0, scrollY: 0, x: 0, y: 0, width: W, windowWidth: W,
              onclone: function (d) { var st = d.createElement("style"); st.textContent = "*,*::before,*::after{animation:none!important;transition:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}.pdf-captura *{opacity:1!important}"; d.head.appendChild(st); } },
            jsPDF: { unit: "mm", format: "a4", orientation: "portrait" }, pagebreak: { mode: ["css", "legacy"], avoid: [".wr-hero > *", ".wr-graf", ".nube-nota", ".wr-emi li", ".r-item", ".plan-fila", ".pdf-portada"] } }).from(copia).save()
            .then(function () { listo2(); btn.disabled = false; btn.textContent = "Descargar mi PDF"; av.textContent = "Listo, revisa tus descargas."; confeti({ n: 80, dur: 2000 }); })
            .catch(function () { listo2(); btn.disabled = false; btn.textContent = "Descargar mi PDF"; imprimir(); });
        } else imprimir();
      };
    });
  }

  // REPARACIÓN (1 dic 2026, caso Adriana Mantilla y otras 3): si quedó una fila de meta vacía con solo la categoría, se quita y se rehace lo que Emi le dijo
  // en los días ya completados (con la regla corregida), conservando su nota mental. Se hace una sola vez por dispositivo y se guarda en el panel.
  function repararMetasFantasma() {
    try {
      var ms = filasDe("d1_metas");
      if (S.metasReparadas || !ms.some(function (f) { return f.c && !f.n && !toNum(f.a) && !f.b; })) return;
      var buenas = ms.filter(function (f) { return f.n || toNum(f.a) || f.b; });
      S.v.d1_metas = buenas.length ? buenas : [{ c: "" }];
      S.emi = S.emi || {};
      for (var n = 1; n <= total(); n++) if (S.listo[n] && S.emi[n]) { var i = insightDia(n), r = S.emi[n].r; S.emi[n] = { t: i.t, q: i.q, b: i.b, p: i.p, r: r || "" }; }
      S.metasReparadas = true; guardar(); sincronizar(true);
      console.log("[adviento] metas reparadas y análisis de Emi rehecho");
    } catch (e) {}
  }
  // REPARACIÓN DÍA 2 (Sofi, 1 dic 2026): el comentario del día 2 hablaba de las metas del día 1 y no de sus deudas. A quien ya lo terminó se le rehace
  // con el texto nuevo (deudas, abono extra, si le cabe, puerta a invertir), conservando su nota mental. Una sola vez por dispositivo; se guarda en el panel.
  function repararDia2() {
    try {
      if (S.dia2Reparado || !S.listo || !S.listo[2] || !S.emi || !S.emi[2]) return;
      var i = insightDia(2), r = S.emi[2].r;
      S.emi[2] = { t: i.t, q: i.q, b: i.b, p: i.p, r: r || "" };
      S.dia2Reparado = true; guardar(); sincronizar(true);
      console.log("[adviento] análisis del día 2 rehecho");
    } catch (e) {}
  }
  function tras(f) { return function () { repararMetasFantasma(); repararDia2(); consultarPanel(f); }; }
  window.CAL = { portada: tras(pagPortada), dia: tras(pagDia), resumen: tras(pagResumen) };
})();
