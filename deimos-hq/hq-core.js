/* deimos HQ: state, helpers, calculations, alerts and the side drawer. Every element is built with textContent. */
(function () {
  "use strict";
  var HQ = (window.HQ = {});
  var KINDS = ["tarea", "drop", "molde", "tela", "diseno", "proveedor", "objetivo", "producto", "tienda_check", "meta_ads", "contenido", "consulta", "pedido", "movimiento", "impuesto", "evento"];
  HQ.SAVED = "Listo, guardado";
  HQ.SIZES = ["S", "M", "L", "XL"];
  HQ.PEOPLE = ["Tobías", "Diego", "Ambos"];

  function blank() { var it = {}; KINDS.forEach(function (k) { it[k] = []; }); return { items: it, ajustes: { margen: 50 }, hoy: "" }; }
  HQ.data = blank();
  /* Inside Hark the backend is Hark.app; anywhere else (GitHub Pages, a local file) it is the local adapter in hq-local.js. */
  HQ.mode = window.Hark && window.Hark.app ? "hark" : "local";
  HQ.backend = HQ.mode === "hark" ? window.Hark.app : window.HQLocal;
  HQ.live = !!HQ.backend;
  HQ.busy = false;
  HQ.icon = function (name, cls, label) { return window.HQIcons ? window.HQIcons.icon(name, cls, label) : null; };

  /* ---------- element builder ---------- */
  function el(tag, attrs) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else if (k.slice(0, 2) === "on") n.addEventListener(k.slice(2), v);
      else if (k === "style") n.setAttribute("style", v);
      else if (k === "value") n.value = v;
      else if (k === "checked") n.checked = !!v;
      else n.setAttribute(k, v === true ? "" : v);
    });
    for (var i = 2; i < arguments.length; i++) add(n, arguments[i]);
    return n;
  }
  function add(n, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) return c.forEach(function (x) { add(n, x); });
    n.appendChild(typeof c === "object" ? c : document.createTextNode(String(c)));
  }
  HQ.el = el;
  HQ.clear = function (n) { while (n.firstChild) n.removeChild(n.firstChild); return n; };

  /* ---------- formats ---------- */
  HQ.num = function (v) {
    if (typeof v === "number") return isFinite(v) ? v : 0;
    var s = String(v == null ? "" : v).replace(/[$\s]/g, "");
    if (!s) return 0;
    if (/,\d{1,2}$/.test(s) || s.indexOf(",") >= 0) s = s.replace(/\./g, "").replace(",", ".");
    else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");
    var n = parseFloat(s);
    return isFinite(n) ? n : 0;
  };
  HQ.has = function (v) { return v !== "" && v != null && !(typeof v === "number" && !isFinite(v)); };
  HQ.money = function (v) {
    var n = Math.round(HQ.num(v));
    return (n < 0 ? "-$" : "$") + Math.abs(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };
  HQ.int = function (v) { return Math.round(HQ.num(v)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, "."); };
  HQ.pct = function (v) { return (Math.round(v * 10) / 10).toString().replace(".", ",") + "%"; };
  HQ.date = function (iso) {
    if (!iso) return "";
    var m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}:\d{2}))?/);
    if (!m) return String(iso);
    return m[3] + "/" + m[2] + "/" + m[1] + (m[4] ? " " + m[4] : "");
  };
  HQ.parseDate = function (s) {
    s = String(s || "").trim();
    if (!s) return "";
    if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s;
    var m = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})(?:\s+(\d{1,2}):(\d{2}))?$/);
    if (!m) return null;
    var y = m[3].length === 2 ? "20" + m[3] : m[3];
    var out = y + "-" + ("0" + m[2]).slice(-2) + "-" + ("0" + m[1]).slice(-2);
    if (m[4]) out += "T" + ("0" + m[4]).slice(-2) + ":" + m[5];
    return out;
  };
  function localToday() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  HQ.today = function () { return localToday(); };
  HQ.ms = function (iso) {
    if (!iso) return NaN;
    var s = String(iso);
    if (s.length === 10) s += "T00:00";
    return new Date(s).getTime();
  };
  HQ.daysUntil = function (iso) { return Math.round((HQ.ms(String(iso).slice(0, 10)) - HQ.ms(HQ.today())) / 86400000); };
  HQ.hoursSince = function (iso) { return (Date.now() - HQ.ms(iso)) / 3600000; };
  HQ.uid = function (k) { return k.slice(0, 4) + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); };

  /* ---------- lookups ---------- */
  HQ.list = function (k) { return HQ.data.items[k] || []; };
  HQ.get = function (k, id) { return HQ.list(k).filter(function (x) { return x.id === id; })[0] || null; };
  HQ.set = function (k) { var a = HQ.data.ajustes || {}; return a[k] == null ? "" : a[k]; };
  HQ.dropName = function (id) { var d = HQ.get("drop", id); return d ? "Drop " + String(d.numero || "").padStart(2, "0") + " · " + d.nombre : ""; };
  HQ.dropOpts = function () { return [["", "Sin drop"]].concat(HQ.list("drop").map(function (d) { return [d.id, HQ.dropName(d.id)]; })); };
  HQ.provOpts = function () { return [["", "Sin proveedor"]].concat(HQ.list("proveedor").map(function (p) { return [p.id, p.nombre]; })); };
  HQ.forProfile = function (resp, prof) {
    if (!prof || prof === "todos") return true;
    return resp === prof || resp === "Ambos" || !resp;
  };

  /* ---------- drop costs ---------- */
  HQ.cost = function (d) {
    var tela = HQ.get("tela", d.tela), dis = HQ.get("diseno", d.diseno);
    var parts = [];
    var tm = tela && HQ.has(tela.precio_metro) && HQ.has(tela.metros_prenda) ? HQ.num(tela.precio_metro) * HQ.num(tela.metros_prenda) : null;
    parts.push(["Tela", tm, tela ? (HQ.has(tela.precio_metro) ? HQ.money(tela.precio_metro) + "/m × " + String(tela.metros_prenda || "?").replace(".", ",") + " m" : "Falta precio por metro") : "Elegí una tela"]);
    parts.push(["Confección", HQ.has(d.confeccion) ? HQ.num(d.confeccion) : null, "Por prenda"]);
    parts.push(["Bordado", dis && HQ.has(dis.precio_unidad) ? HQ.num(dis.precio_unidad) : null, dis ? dis.nombre : "Elegí un diseño"]);
    var ag = (d.agregados || []).filter(function (a) { return a.incluir !== false; });
    var agSum = ag.reduce(function (s, a) { return s + HQ.num(a.costo); }, 0);
    parts.push(["Agregados", ag.length ? agSum : null, ag.map(function (a) { return a.nombre; }).join(", ") || "Ninguno"]);
    var pk = (d.packaging || []).filter(function (a) { return a.incluir !== false; });
    var pkMissing = pk.some(function (a) { return !HQ.has(a.costo); });
    parts.push(["Packaging", pk.length && !pkMissing ? pk.reduce(function (s, a) { return s + HQ.num(a.costo); }, 0) : null, pkMissing ? "Falta costo de la caja" : pk.map(function (a) { return a.nombre; }).join(", ")]);
    parts.push(["Envío", HQ.has(d.envio) ? HQ.num(d.envio) : null, "Por unidad"]);
    var total = parts.reduce(function (s, p) { return s + (p[1] || 0); }, 0);
    var missing = parts.filter(function (p) { return p[1] == null; }).map(function (p) { return p[0]; });
    var margen = HQ.has(d.margen) ? HQ.num(d.margen) : HQ.has(HQ.set("margen")) ? HQ.num(HQ.set("margen")) : 50;
    var comi = HQ.has(d.comision) ? HQ.num(d.comision) : HQ.has(HQ.set("comision")) ? HQ.num(HQ.set("comision")) : null;
    var denom = 1 - margen / 100 - (comi || 0) / 100;
    var sugerido = denom > 0 ? total / denom : null;
    var precio = HQ.num(d.precio);
    var ganancia = precio ? precio - total - precio * (comi || 0) / 100 : null;
    return { parts: parts, total: total, missing: missing, margen: margen, comision: comi, sugerido: sugerido, precio: precio, ganancia: ganancia };
  };
  HQ.units = function (d) { return HQ.SIZES.reduce(function (s, k) { return s + HQ.num((d.talles || {})[k]); }, 0); };

  /* ---------- money ---------- */
  HQ.jarPcts = function () {
    var t = HQ.set("pct_taller"), p = HQ.set("pct_pauta"), g = HQ.set("pct_ganancia");
    var ok = HQ.has(t) && HQ.has(p) && HQ.has(g) && Math.abs(HQ.num(t) + HQ.num(p) + HQ.num(g) - 100) < 0.01;
    return { ok: ok, Taller: HQ.num(t), Pauta: HQ.num(p), Ganancia: HQ.num(g) };
  };
  HQ.JARS = ["Taller", "Pauta", "Ganancia"];
  HQ.jarOf = function (m) {
    if (m.frasco) return m.frasco;
    return { proveedor: "Taller", pauta: "Pauta" }[m.categoria] || "Ganancia";
  };
  HQ.jars = function (month) {
    var p = HQ.jarPcts(), out = { ingresos: 0, egresos: 0, Taller: 0, Pauta: 0, Ganancia: 0, egJar: { Taller: 0, Pauta: 0, Ganancia: 0 } };
    HQ.list("movimiento").forEach(function (m) {
      if (month && String(m.fecha || "").slice(0, 7) !== month) return;
      var v = HQ.num(m.monto);
      if (m.tipo === "egreso") { out.egresos += v; var j = HQ.jarOf(m); out[j] -= v; out.egJar[j] += v; }
      else { out.ingresos += v; if (p.ok) HQ.JARS.forEach(function (j) { out[j] += v * p[j] / 100; }); }
    });
    out.total = out.ingresos - out.egresos;
    out.ok = p.ok;
    return out;
  };

  /* ---------- invoicing ---------- */
  HQ.paid = function (o) { var pr = HQ.num(o.precio); return o.saldo_pagado ? pr : o.sena_pagada ? Math.round(pr / 2) : 0; };
  HQ.billables = function () {
    var out = [];
    HQ.list("pedido").forEach(function (o) {
      var amt = HQ.paid(o);
      if (amt > 0) out.push({ kind: "pedido", item: o, monto: amt, fecha: o.fecha_saldo || o.fecha_pago, nombre: "Pedido #" + (o.numero || "") + " · " + (o.cliente || ""), factura: o.factura_numero, ffecha: o.factura_fecha });
    });
    HQ.list("movimiento").forEach(function (m) {
      if (m.auto || m.tipo === "egreso" || (m.categoria !== "venta" && m.categoria !== "seña")) return;
      out.push({ kind: "movimiento", item: m, monto: HQ.num(m.monto), fecha: m.fecha, nombre: m.concepto, factura: m.factura_numero, ffecha: m.factura_fecha });
    });
    return out;
  };
  HQ.invoiced12 = function () {
    var from = new Date(HQ.ms(HQ.today())); from.setFullYear(from.getFullYear() - 1);
    return HQ.billables().filter(function (b) { return b.factura && b.ffecha && HQ.ms(b.ffecha) > from.getTime(); }).reduce(function (s, b) { return s + b.monto; }, 0);
  };

  /* ---------- objectives ---------- */
  HQ.objValue = function (o) {
    if (o.auto === "preventas") return HQ.list("pedido").filter(function (p) { return p.sena_pagada && (!o.drop || p.drop === o.drop || !p.drop); }).length;
    if (o.auto === "ventas") return HQ.list("pedido").reduce(function (s, p) { return s + HQ.paid(p); }, 0);
    return HQ.num(o.actual);
  };

  /* ---------- alerts ---------- */
  /* Semantic states, the same everywhere: red = urgente, amber = atención, green = ok. */
  HQ.dueLevel = function (iso, done) {
    if (done) return "green";
    if (!iso) return null;
    var d = HQ.daysUntil(iso);
    return d < 0 ? "red" : d <= 2 ? "amber" : "green";
  };
  HQ.dueText = function (iso) {
    var d = HQ.daysUntil(iso);
    return d < 0 ? "Vencida " + HQ.date(iso) : d === 0 ? "Vence hoy" : d === 1 ? "Vence mañana" : d === 2 ? "Vence en 48 h" : HQ.date(iso);
  };
  HQ.provStale = function (p) { return p.estado === "cotizando" && p.ultimo_contacto && -HQ.daysUntil(p.ultimo_contacto) >= 3; };
  HQ.lateOrder = function (o) { return ((o.estado || "pagado") === "pagado" || o.estado === "armando") && o.fecha_pago && (o.sena_pagada || o.saldo_pagado) && HQ.hoursSince(o.fecha_pago) > 48; };
  HQ.lowStock = function (v) { return HQ.has(v) && HQ.num(v) <= 2; };
  HQ.adCpa = function (r) {
    var g = HQ.num(r.gasto), ve = HQ.num(r.ventas), d = HQ.get("drop", r.drop);
    var prof = d ? HQ.cost(d).ganancia : null;
    var cpa = ve ? g / ve : g > 0 ? Infinity : null;
    return { cpa: cpa, ganancia: prof, over: cpa != null && prof != null && cpa > prof };
  };
  HQ.alerts = function () {
    var A = [];
    var AREA = { tareas: "tareas", atencion: "atencion", logistica: "logistica", tienda: "tienda", fabrica: "fabrica", admin: "impuestos", ads: "ads", contenido: "contenido" };
    function push(level, text, resp, go, sort) { A.push({ level: level, text: text, resp: resp || "Ambos", go: go, sort: sort || 0, area: AREA[go[0]] || go[0] }); }
    HQ.list("tarea").forEach(function (t) {
      if (t.estado === "listo" || !t.fecha) return;
      var d = HQ.daysUntil(t.fecha);
      if (d < 0) push("red", "Vencida el " + HQ.date(t.fecha) + ": " + t.titulo, t.responsable, ["tareas", t.id], d);
      else if (d <= 2) push("amber", (d === 0 ? "Vence hoy: " : d === 1 ? "Vence mañana: " : "Vence en 48 h: ") + t.titulo, t.responsable, ["tareas", t.id], d);
    });
    HQ.list("consulta").forEach(function (c) {
      if (c.estado !== "abierto" || !c.fecha) return;
      var h = HQ.hoursSince(c.fecha);
      if (h > 24) push("amber", "Consulta sin responder hace " + Math.floor(h) + " h: " + (c.cliente || "cliente") + " (" + (c.canal || "") + ")", "Diego", ["atencion", c.id], 1);
    });
    HQ.list("pedido").forEach(function (o) {
      if (HQ.lateOrder(o)) push("red", "Pedido #" + (o.numero || "") + " pagado hace " + Math.floor(HQ.hoursSince(o.fecha_pago) / 24) + " días sin despachar", "Diego", ["logistica", o.id], -1);
    });
    HQ.list("producto").forEach(function (p) {
      HQ.SIZES.forEach(function (s) {
        var v = (p.stock || {})[s];
        if (HQ.lowStock(v)) push("amber", "Talle " + s + (HQ.num(v) <= 0 ? " en 0: " : " con " + HQ.int(v) + " en stock: ") + p.nombre, "Tobías", ["tienda", p.id], 2);
      });
    });
    HQ.list("proveedor").forEach(function (p) {
      if (HQ.provStale(p)) push("amber", p.nombre + " sin respuesta hace " + (-HQ.daysUntil(p.ultimo_contacto)) + " días (Cotizando)", p.responsable || "Tobías", ["fabrica", p.id], 2);
    });
    /* Meta Ads: the latest day of each campaign, red when its CPA is above the drop's profit per unit. */
    var lastAd = {};
    HQ.list("meta_ads").forEach(function (r) { var k = r.campana || r.drop || "-"; if (!lastAd[k] || String(r.fecha) > String(lastAd[k].fecha)) lastAd[k] = r; });
    Object.keys(lastAd).forEach(function (k) {
      var r = lastAd[k], c = HQ.adCpa(r);
      if (c.over) push("red", "CPA mayor a la ganancia en " + (r.campana || "la campaña") + ": " + (isFinite(c.cpa) ? HQ.money(c.cpa) : "sin ventas") + " vs " + HQ.money(c.ganancia) + " por unidad", "Tobías", ["ads"], -1);
    });
    HQ.list("contenido").forEach(function (c) {
      if (!c.fecha || c.estado === "publicado") return;
      var d = HQ.daysUntil(c.fecha);
      if (d < 0) push("red", "Contenido sin publicar del " + HQ.date(c.fecha) + ": " + (c.idea || c.formato || ""), "Tobías", ["contenido"], d);
      else if (d <= 2 && c.estado !== "editado") push("amber", "Contenido para el " + HQ.date(c.fecha) + " todavía en «" + (c.estado || "idea") + "»: " + (c.idea || c.formato || ""), "Tobías", ["contenido"], d);
    });
    HQ.list("impuesto").forEach(function (t) {
      if (t.pagado || !t.vencimiento) return;
      var d = HQ.daysUntil(t.vencimiento);
      if (d < 0) push("red", "Impuesto vencido el " + HQ.date(t.vencimiento) + ": " + t.concepto, "Diego", ["admin", t.id], d);
      else if (d <= 2) push("amber", "Impuesto vence el " + HQ.date(t.vencimiento) + ": " + t.concepto + " " + HQ.money(t.monto), "Diego", ["admin", t.id], d);
    });
    var tope = HQ.num(HQ.set("tope_monotributo"));
    if (tope > 0) {
      var f = HQ.invoiced12();
      if (f / tope >= 0.8) push(f / tope >= 0.9 ? "red" : "amber", "Facturación de 12 meses al " + HQ.pct((f / tope) * 100) + " del tope del Monotributo", "Diego", ["admin"], 0);
    }
    A.sort(function (a, b) { return (a.level === "red" ? 0 : 1) - (b.level === "red" ? 0 : 1) || a.sort - b.sort; });
    return A;
  };

  /* ---------- backend ---------- */
  HQ.toast = function (msg) {
    [].forEach.call(document.querySelectorAll(".x-toast"), function (o) { o.remove(); });
    var t = el("div", { class: "x-toast", role: "status", text: msg });
    document.body.appendChild(t);
    setTimeout(function () { t.classList.add("is-out"); }, 2400);
    setTimeout(function () { t.remove(); }, 2650);
  };
  function errText(e) {
    var c = e && e.code;
    return {
      not_viewer: "Podés ver esta página, pero no cambiarla.",
      sign_in: "Iniciá sesión en Hark para guardar cambios.",
      rate_limited: "Demasiados cambios seguidos. Probá de nuevo en un momento.",
      daily_limit: "Esta página llegó a su límite de hoy.",
      timeout: "Tardó demasiado. Probá de nuevo.",
    }[c] || "No se pudo guardar. Probá de nuevo.";
  }
  function accept(res) {
    if (res && res.outcome === "saved" && res.data) { HQ.data = res.data; if (!HQ.data.items) HQ.data = blank(); KINDS.forEach(function (k) { HQ.data.items[k] = HQ.data.items[k] || []; }); return true; }
    if (res && res.outcome === "refused") { HQ.toast(res.refusal || "No se pudo hacer."); return false; }
    return false;
  }
  HQ.load = function () {
    if (!HQ.live) { HQ.render(); return Promise.resolve(); }
    return HQ.backend.load().then(function (r) { accept(r); HQ.render(); }).catch(function (e) { HQ.toast(errText(e)); HQ.render(); });
  };
  HQ.run = function (action, input, okMsg) {
    if (!HQ.live) { HQ.toast("No se pudo guardar. Recargá la página."); return Promise.resolve(false); }
    HQ.busy = true;
    return HQ.backend.run(action, input).then(function (r) {
      HQ.busy = false;
      var ok = accept(r);
      HQ.render();
      if (ok && okMsg) HQ.toast(okMsg);
      return ok;
    }).catch(function (e) {
      HQ.busy = false;
      HQ.toast(errText(e));
      HQ.load();
      return false;
    });
  };
  HQ.save = function (kind, item, msg) { return HQ.run("guardar_" + kind, item, msg || HQ.SAVED); };

  /* ---------- side drawer with a field schema ---------- */
  var drawerEl = null;
  HQ.closeDrawer = function () { if (drawerEl) { drawerEl.forEach(function (n) { n.remove(); }); drawerEl = null; document.removeEventListener("keydown", esc); } };
  function esc(e) { if (e.key === "Escape") HQ.closeDrawer(); }

  HQ.input = function (f, value) {
    var id = "f-" + f.k.replace(/\W/g, "_");
    var n;
    if (f.type === "select") {
      n = el("select", { class: "x-in", id: id });
      f.opts.forEach(function (o) {
        var v = Array.isArray(o) ? o[0] : o, l = Array.isArray(o) ? o[1] : o;
        n.appendChild(el("option", { value: v, text: l, selected: String(value == null ? "" : value) === String(v) ? "selected" : null }));
      });
    } else if (f.type === "textarea") {
      n = el("textarea", { class: "x-in", id: id, value: value == null ? "" : value });
    } else if (f.type === "check") {
      n = el("input", { type: "checkbox", class: "x-check", id: id, checked: !!value });
    } else {
      var shown = value == null ? "" : value;
      if (f.type === "date" || f.type === "datetime") shown = HQ.date(value);
      if (f.type === "money" && HQ.has(value)) shown = HQ.int(value);
      n = el("input", { class: "x-in", id: id, type: f.type === "email" ? "email" : f.type === "url" ? "url" : "text", value: shown, placeholder: f.ph || (f.type === "date" ? "dd/mm/aaaa, ej. 15/01/2027" : f.type === "datetime" ? "dd/mm/aaaa hh:mm" : f.type === "time" ? "Ej.: 15:30" : f.type === "money" ? "Ej.: 25.000" : ""), inputmode: f.type === "money" || f.type === "number" ? "decimal" : null, autocomplete: "off" });
    }
    n._f = f;
    return n;
  };
  HQ.readInput = function (n) {
    var f = n._f;
    if (f.type === "check") return n.checked;
    var v = n.value.trim();
    if (f.type === "time") { if (!v) return ""; var tm = v.match(/^(\d{1,2})[:.h]?(\d{2})?$/); if (!tm || +tm[1] > 23 || +(tm[2] || 0) > 59) throw new Error("Revisá la hora de «" + f.label + "» (por ejemplo 15:30)."); return ("0" + tm[1]).slice(-2) + ":" + (tm[2] || "00"); }
    if (f.type === "date" || f.type === "datetime") { var d = HQ.parseDate(v); if (d === null) throw new Error("Revisá la fecha de «" + f.label + "» (dd/mm/aaaa)."); return d; }
    if (f.type === "money" || f.type === "number") return v === "" ? "" : HQ.num(v);
    return v;
  };

  /* The drawer's shell: a title, a scrolling body and a footer. Returns {dr, body, foot}. */
  HQ.sheet = function (title) {
    HQ.closeDrawer();
    var body = el("div", { class: "x-dbody" });
    var foot = el("footer");
    var h2 = el("h2", { text: title });
    var scrim = el("div", { class: "x-scrim", onclick: HQ.closeDrawer });
    var dr = el("aside", { class: "x-drawer", role: "dialog", "aria-modal": "true", "aria-label": title },
      el("header", null, h2, el("button", { type: "button", class: "x-btn x-btn--ghost x-btn--icon", "aria-label": "Cerrar", title: "Cerrar", onclick: HQ.closeDrawer }, HQ.icon("close"))),
      body, foot);
    document.body.appendChild(scrim);
    document.body.appendChild(dr);
    drawerEl = [scrim, dr];
    document.addEventListener("keydown", esc);
    return { dr: dr, body: body, foot: foot, title: h2 };
  };
  /* One labelled field: a plain-words label, a red * when required, the input and an optional hint. */
  HQ.field = function (f, inp) {
    var lab = el("label", { class: "x-flab", for: inp.id }, f.label, f.req ? el("span", { class: "x-req", "aria-hidden": "true", text: "*" }) : null);
    if (f.req) inp.setAttribute("aria-required", "true");
    if (f.type === "check") return el("div", { class: "x-field" + (f.wide ? " x-wide" : "") }, el("div", { class: "x-row" }, inp, lab), f.hint ? el("small", { class: "x-hint", text: f.hint }) : null);
    return el("div", { class: "x-field" + (f.wide || f.type === "textarea" ? " x-wide" : "") }, lab, inp, f.hint ? el("small", { class: "x-hint", text: f.hint }) : null);
  };
  /* Reads every input, checking required fields first. Returns the values, or null after showing the problem in err. */
  HQ.readAll = function (inputs, err) {
    err.textContent = "";
    var out = {};
    for (var i = 0; i < inputs.length; i++) {
      var n = inputs[i], f = n._f;
      n.removeAttribute("aria-invalid");
      try { out[f.k] = HQ.readInput(n); } catch (e) { err.textContent = e.message; n.setAttribute("aria-invalid", "true"); n.focus(); return null; }
      if (f.req && (out[f.k] === "" || out[f.k] == null)) { err.textContent = "Completá «" + f.label + "»: es obligatorio."; n.setAttribute("aria-invalid", "true"); n.focus(); return null; }
    }
    return out;
  };

  /* opts: {title, kind, item, fields, intro, extra(node), onSave(obj)->obj, deletable, saved} */
  HQ.drawer = function (o) {
    var item = o.item || {};
    var isNew = !item.id;
    var inputs = [];
    var s = HQ.sheet(o.title);
    var body = s.body;
    if (o.intro) body.appendChild(el("p", { class: "x-mut", text: o.intro }));
    var grid = el("div", { class: "x-fields" });
    o.fields.forEach(function (f) {
      var inp = HQ.input(f, item[f.k] != null ? item[f.k] : f.def);
      inputs.push(inp);
      grid.appendChild(HQ.field(f, inp));
    });
    body.appendChild(grid);
    if (o.fields.some(function (f) { return f.req; })) body.appendChild(el("p", { class: "x-reqnote" }, el("span", { class: "x-req", text: "*" }), " Obligatorio"));
    if (item.source && item.source !== "manual") body.appendChild(el("p", { class: "x-lab", text: "Origen: " + item.source }));
    if (o.extra) body.appendChild(o.extra(item));
    var err = el("p", { class: "x-red", role: "alert" });
    body.appendChild(err);
    var saveBtn = el("button", { type: "button", class: "x-btn x-btn--primary" }, HQ.icon("check"), "Guardar");
    var foot = s.foot;
    foot.appendChild(saveBtn);
    foot.appendChild(el("button", { type: "button", class: "x-btn x-btn--ghost", text: "Cancelar", onclick: HQ.closeDrawer }));
    foot.appendChild(el("span", { class: "x-sp" }));
    if (!isNew && o.deletable !== false) {
      var holder = el("span");
      var del = el("button", { type: "button", class: "x-btn x-btn--ghost" }, HQ.icon("delete"), "Borrar");
      del.addEventListener("click", function () {
        HQ.clear(holder);
        holder.appendChild(el("span", { class: "x-confirm" }, el("span", { class: "x-mut", text: "¿Seguro?" }),
          el("button", { type: "button", class: "x-btn x-btn--sm x-btn--primary", onclick: function (e) { e.currentTarget.disabled = true; HQ.run("borrar_" + o.kind, { id: item.id }, "Listo, borrado").then(function (ok) { if (ok) HQ.closeDrawer(); }); } }, HQ.icon("delete"), "Sí, borrar"),
          el("button", { type: "button", class: "x-btn x-btn--sm x-btn--ghost", text: "Cancelar", onclick: function () { HQ.clear(holder); holder.appendChild(del); } })));
      });
      holder.appendChild(del);
      foot.appendChild(holder);
    }
    function doSave() {
      var vals = HQ.readAll(inputs, err);
      if (!vals) return;
      var out = { id: item.id || HQ.uid(o.kind) };
      Object.keys(vals).forEach(function (k) { out[k] = vals[k]; });
      if (o.onSave) out = o.onSave(out, item) || out;
      saveBtn.disabled = true;
      HQ.save(o.kind, out).then(function (ok) { saveBtn.disabled = false; if (ok) { HQ.closeDrawer(); if (o.saved) o.saved(out); } });
    }
    saveBtn.addEventListener("click", doSave);
    body.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.tagName === "INPUT") doSave(); });
    var first = s.dr.querySelector(".x-in");
    if (first) first.focus();
  };

  /* ---------- small UI parts ---------- */
  HQ.tag = function (text, mod) { return el("span", { class: "x-tag" + (mod ? " x-tag--" + mod : ""), text: text }); };
  /* Status chip with a glowing dot in the semantic color: level is "red", "amber" or "green". */
  HQ.chip = function (text, level, title) { return el("span", { class: "x-st x-st--" + (level || "green"), title: title || null, text: text }); };
  HQ.dueChip = function (iso, done) { if (!iso) return null; return HQ.chip(done ? HQ.date(iso) : HQ.dueText(iso), HQ.dueLevel(iso, done)); };
  /* A button with its icon: "+ Algo" gets the add icon; a few verbs and arrows get theirs; or pass the icon's name. */
  var VERB_ICONS = [[/^duplicar/i, "duplicate"], [/^(borrar|quitar)/i, "delete"], [/^editar/i, "edit"], [/^guardar/i, "check"], [/^exportar/i, "exportar"], [/^importar/i, "importar"]];
  HQ.btn = function (text, fn, mod, icon) {
    var cls = "x-btn" + (mod ? " " + mod.split(" ").map(function (m) { return "x-btn--" + m; }).join(" ") : "");
    var label = String(text), ic = icon || null, only = false;
    if (/^\+\s*/.test(label)) { ic = ic || "add"; label = label.replace(/^\+\s*/, ""); }
    if (label === "‹" || label === "›") { ic = label === "‹" ? "prev" : "next"; only = true; }
    if (/^‹\s/.test(label)) { ic = ic || "prev"; label = label.replace(/^‹\s*/, ""); }
    if (!ic) VERB_ICONS.forEach(function (v) { if (!ic && v[0].test(label)) ic = v[1]; });
    if (only) return el("button", { type: "button", class: cls + " x-btn--icon", "aria-label": ic === "prev" ? "Anterior" : "Siguiente", title: ic === "prev" ? "Anterior" : "Siguiente", onclick: fn }, HQ.icon(ic));
    return el("button", { type: "button", class: cls, onclick: fn }, ic ? HQ.icon(ic) : null, label);
  };
  HQ.panel = function (title, right) {
    var p = el("section", { class: "x-panel" });
    p.appendChild(el("div", { class: "x-phead" }, el("h2", { class: "x-h2", text: title }), el("span", { class: "x-sp" }), right || null));
    return p;
  };
  /* Empty state: the white deimos tiger. It is cloned from the <img id="x-tiger"> in the markup, so its
     file is named statically and folds into the page (an img.src set from script would not). */
  /* Empty state: one sentence on what goes here and, when given, the button that adds the first one. */
  HQ.empty = function (text, addLabel, addFn) {
    var src = document.getElementById("x-tiger"), art = null;
    if (src) { art = src.cloneNode(false); art.removeAttribute("id"); art.removeAttribute("hidden"); art.className = "x-empty__tiger"; art.setAttribute("alt", ""); }
    return el("div", { class: "x-empty" }, art, el("p", { text: text }), typeof addLabel === "string" && addFn ? HQ.btn(addLabel, addFn, "primary") : null);
  };
  /* A drop's cover photo, cloned from the hidden <img class="x-media"> that names the file in the markup. */
  HQ.cover = function (file) {
    if (!file) return null;
    var src = [].filter.call(document.querySelectorAll("img.x-media"), function (i) { return i.getAttribute("data-file") === file; })[0];
    if (!src) return null;
    var img = src.cloneNode(false);
    img.removeAttribute("hidden"); img.removeAttribute("data-file"); img.className = "";
    return img;
  };
  HQ.bar = function (ratio, red) {
    var b = el("div", { class: "x-bar" + (red ? " is-red" : ""), role: "progressbar", "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": String(Math.round(Math.min(1, ratio) * 100)) });
    b.appendChild(el("i", { style: "width:" + Math.max(0, Math.min(100, ratio * 100)) + "%" }));
    return b;
  };
  /* compact table: cols [{h, f(item)->node|text, r:true}], onRow(item), alert(item) */
  HQ.table = function (cols, rows, onRow, alertFn) {
    var t = el("table", { class: "x-table" });
    var tr = el("tr");
    cols.forEach(function (c) { tr.appendChild(el("th", { scope: "col", class: c.r ? "r" : null, text: c.h })); });
    t.appendChild(el("thead", null, tr));
    var tb = el("tbody");
    rows.forEach(function (r) {
      var al = alertFn ? alertFn(r) : null;
      var row = el("tr", { class: al ? "is-alert" + (al === "amber" ? " is-amber" : "") : null, tabindex: onRow ? "0" : null });
      cols.forEach(function (c) {
        var v = c.f(r);
        row.appendChild(el("td", { class: c.r ? "r x-num" : null }, v == null ? "" : v));
      });
      if (onRow) {
        row.addEventListener("click", function (e) { if (e.target.closest("button, a, input, select")) return; onRow(r); });
        row.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target === row) onRow(r); });
      }
      tb.appendChild(row);
    });
    t.appendChild(tb);
    return el("div", { class: "x-tablewrap" }, t);
  };
  /* kanban: cols [[key,label]], items, field, kind, card(item)->node, onOpen(item), quick(colKey)->item|null */
  HQ.board = function (o) {
    var b = el("div", { class: "x-board" });
    o.cols.forEach(function (c) {
      var its = o.items.filter(function (x) { return (x[o.field] || o.cols[0][0]) === c[0]; });
      var body = el("div", { class: "x-colbody" });
      its.forEach(function (it) {
        var card = o.card(it);
        card.setAttribute("draggable", "true");
        card.setAttribute("tabindex", "0");
        /* Tilt first so the drag image is captured tilted, then fade the card left behind. */
        card.addEventListener("dragstart", function (e) { e.dataTransfer.setData("text/plain", it.id); e.dataTransfer.effectAllowed = "move"; card.classList.add("is-lifted"); setTimeout(function () { card.classList.add("is-dragging"); }, 0); });
        card.addEventListener("dragend", function () { card.classList.remove("is-dragging", "is-lifted"); });
        card.addEventListener("click", function (e) { if (e.target.closest("button, a, input")) return; o.onOpen(it); });
        card.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target === card) o.onOpen(it); });
        body.appendChild(card);
      });
      if (!its.length) body.appendChild(el("p", { class: "x-mut", style: "font-size:13px;padding:8px 6px", text: "Nada acá todavía. Arrastrá una tarjeta a esta columna." }));
      var col = el("div", { class: "x-col" },
        el("div", { class: "x-colhead" }, el("span", { class: "x-lab", style: "color:#fff", text: c[1] }), el("span", { class: "x-count x-tag x-tag--out", text: String(its.length) })),
        body);
      col.addEventListener("dragover", function (e) { e.preventDefault(); col.classList.add("is-over"); });
      col.addEventListener("dragleave", function (e) { if (!col.contains(e.relatedTarget)) col.classList.remove("is-over"); });
      col.addEventListener("drop", function (e) {
        e.preventDefault(); col.classList.remove("is-over");
        var id = e.dataTransfer.getData("text/plain");
        var it = o.items.filter(function (x) { return x.id === id; })[0];
        if (!it || (it[o.field] || o.cols[0][0]) === c[0]) return;
        var upd = { id: id }; upd[o.field] = c[0];
        if (o.onMove) o.onMove(upd, it, c[0]);
        HQ.save(o.kind, upd, "Listo, movido a " + c[1]);
      });
      if (o.quick) {
        var qi = el("input", { class: "x-in x-in--sm", type: "text", placeholder: "Escribí y apretá Enter", "aria-label": "Agregar rápido en " + c[1] });
        qi.addEventListener("keydown", function (e) {
          if (e.key !== "Enter" || !qi.value.trim()) return;
          var it = o.quick(c[0], qi.value.trim());
          qi.disabled = true;
          HQ.save(o.kind, it);
        });
        col.appendChild(el("div", { class: "x-quick" }, qi));
      }
      b.appendChild(col);
    });
    return b;
  };
  HQ.filter = function (opts, cur, fn) {
    var f = el("div", { class: "x-filter", role: "group" });
    opts.forEach(function (o) {
      f.appendChild(el("button", { type: "button", "aria-pressed": String(cur === o[0]), text: o[1], onclick: function () { fn(o[0]); } }));
    });
    return f;
  };
  HQ.respTag = function (r) { return r ? HQ.tag(r === "Ambos" ? "Ambos" : r, "out") : null; };
})();
