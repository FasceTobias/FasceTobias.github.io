/* deimos HQ: Tobías's sections. */
(function () {
  "use strict";
  var HQ = window.HQ, el = HQ.el;

  /* ---------- Fábrica ---------- */
  HQ.fabDrop = null;
  var STG_ST = [["pendiente", "Pendiente"], ["en curso", "En curso"], ["listo", "Listo"]];
  HQ.views.fabrica = function (v) {
    var drops = HQ.list("drop");
    var d = HQ.get("drop", HQ.fabDrop) || drops.filter(function (x) { return x.estado !== "cerrado"; })[0] || drops[0];
    var p = HQ.panel("Etapas de producción", drops.length ? (function () {
      var s = el("select", { class: "x-in x-in--sm", "aria-label": "Drop", style: "width:auto" });
      drops.forEach(function (x) { s.appendChild(el("option", { value: x.id, text: HQ.dropName(x.id), selected: d && x.id === d.id ? "selected" : null })); });
      s.addEventListener("change", function () { HQ.fabDrop = s.value; HQ.render(); });
      return s;
    })() : null);
    if (!d) p.appendChild(HQ.empty("Creá un drop para seguir su producción.", true));
    else {
      var et = d.etapas || {};
      var firstOpen = HQ.STAGES.filter(function (s) { return (et[s] || {}).estado !== "listo"; })[0];
      var steps = el("div", { class: "x-steps" });
      HQ.STAGES.forEach(function (s, i) {
        var e = et[s] || {};
        var c = el("button", { type: "button", class: "x-stepc" + (e.estado === "listo" ? " is-done" : "") + (s === firstOpen ? " is-now" : ""), style: "text-align:left;cursor:pointer;color:#fff", onclick: function () { openStage(d, s); } },
          el("span", { class: "x-n" }, e.estado === "listo" ? HQ.icon("check", null, "Listo") : String(i + 1)),
          el("span", { class: "x-h3", text: s }),
          el("span", { class: "x-lab", text: e.estado || "pendiente" }),
          e.taller ? el("small", { class: "x-mut", text: e.taller }) : null,
          e.fecha ? el("small", { class: "x-mut", text: HQ.date(e.fecha) }) : null,
          HQ.has(e.costo) ? el("span", { class: "x-num", text: HQ.money(e.costo) }) : null);
        steps.appendChild(c);
      });
      p.appendChild(steps);
      var tot = HQ.STAGES.reduce(function (s, k) { return s + HQ.num((et[k] || {}).costo); }, 0);
      if (tot) p.appendChild(el("p", { class: "x-mut", style: "margin-top:12px", text: "Costo cargado en etapas: " + HQ.money(tot) }));
    }
    v.appendChild(p);

    v.appendChild(el("div", { class: "x-row" }, el("h2", { class: "x-h2", text: "Proveedores" }), el("span", { class: "x-mut", text: "Más de 3 días en Cotizando sin contacto crea la tarea «Escribirle a…»." }), el("span", { style: "flex:1" }), HQ.btn("+ Proveedor", function () { HQ.openProv(); }, "white")));
    v.appendChild(HQ.board({
      cols: HQ.PROV_ST, items: HQ.list("proveedor"), field: "estado", kind: "proveedor", onOpen: HQ.openProv,
      quick: function (col, text) { return { id: HQ.uid("proveedor"), nombre: text, estado: col, responsable: "Tobías", ultimo_contacto: col === "cotizando" ? HQ.today() : "" }; },
      onMove: function (upd, it, col) { if (col === "cotizando" && !it.ultimo_contacto) upd.ultimo_contacto = HQ.today(); },
      card: function (x) {
        var stale = x.estado === "cotizando" && x.ultimo_contacto && -HQ.daysUntil(x.ultimo_contacto) > 3;
        return el("article", { class: "x-card" + (stale ? " is-alert" : "") },
          el("p", { class: "x-h3", text: x.nombre }),
          x.rubro ? el("p", { class: "x-mut", style: "font-size:12px", text: x.rubro + (x.zona ? " · " + x.zona : "") }) : null,
          el("div", { class: "x-meta" }, x.minimo ? HQ.tag("Mín. " + x.minimo, "out") : null, HQ.has(x.cotizacion) ? el("span", { class: "x-num", text: HQ.money(x.cotizacion) + "/u" }) : null),
          el("div", { class: "x-meta" }, x.whatsapp ? HQ.wa(x.whatsapp) : null, x.ultimo_contacto ? el("span", { class: stale ? "x-red" : null, text: "Contacto " + HQ.date(x.ultimo_contacto) }) : null));
      },
    }));
    if (HQ.state.focus) { var pr = HQ.get("proveedor", HQ.state.focus); HQ.state.focus = null; if (pr) HQ.openProv(pr); }
  };
  function openStage(d, s) {
    var e = (d.etapas || {})[s] || {};
    HQ.drawer({
      title: s + " · " + d.nombre, kind: "drop", item: { id: d.id, estado_e: e.estado || "pendiente", taller: e.taller, fecha: e.fecha, costo: e.costo, notas: e.notas }, deletable: false,
      fields: [
        { k: "estado_e", label: "Estado", type: "select", opts: STG_ST }, { k: "taller", label: "Taller / proveedor" },
        { k: "fecha", label: "Fecha", type: "date" }, { k: "costo", label: "Costo", type: "money" }, { k: "notas", label: "Notas", type: "textarea" },
      ],
      onSave: function (o) {
        var et = JSON.parse(JSON.stringify(d.etapas || {}));
        et[s] = { estado: o.estado_e, taller: o.taller, fecha: o.fecha, costo: o.costo, notas: o.notas };
        return { id: d.id, etapas: et };
      },
    });
  }

  /* ---------- Tienda y web ---------- */
  var PROD_ST = [["borrador", "Borrador"], ["publicado", "Publicado"], ["agotado", "Agotado"]];
  HQ.openProduct = function (p) {
    p = p || {};
    var it = { id: p.id, nombre: p.nombre, precio: p.precio, estado: p.estado || "borrador", link: p.link, drop: p.drop, source: p.source };
    HQ.SIZES.forEach(function (s) { it["st_" + s] = (p.stock || {})[s]; });
    HQ.drawer({
      title: p.id ? p.nombre : "Nuevo producto", kind: "producto", item: p.id ? it : null,
      fields: [{ k: "nombre", label: "Nombre", wide: true }, { k: "precio", label: "Precio", type: "money" }, { k: "estado", label: "Estado", type: "select", opts: PROD_ST, def: "borrador" },
        { k: "drop", label: "Drop", type: "select", opts: HQ.dropOpts() }, { k: "link", label: "Link de la tienda" }]
        .concat(HQ.SIZES.map(function (s) { return { k: "st_" + s, label: "Stock " + s, type: "number" }; })),
      onSave: function (o) { o.stock = {}; HQ.SIZES.forEach(function (s) { o.stock[s] = o["st_" + s]; delete o["st_" + s]; }); return o; },
    });
  };
  HQ.views.tienda = function (v) {
    var g = el("div", { class: "x-grid" });
    v.appendChild(g);
    var p = HQ.panel("Productos", HQ.btn("+ Producto", function () { HQ.openProduct(); }, "white"));
    p.classList.add("x-c8");
    var prods = HQ.list("producto");
    var cols = [{ h: "Producto", f: function (x) { return x.nombre; } }, { h: "Precio", r: 1, f: function (x) { return HQ.money(x.precio); } }]
      .concat(HQ.SIZES.map(function (s) { return { h: s, r: 1, f: function (x) { var v = (x.stock || {})[s]; return !HQ.has(v) ? "—" : HQ.num(v) <= 0 ? el("span", { class: "x-red", text: "0" }) : String(v); } }; }))
      .concat([{ h: "Estado", f: function (x) { return HQ.tag(x.estado || "borrador", x.estado === "publicado" ? "white" : "out"); } },
        { h: "Tienda", f: function (x) { return x.link ? el("a", { class: "x-link", href: x.link, target: "_blank", rel: "noopener", text: "Ver" }) : ""; } }]);
    p.appendChild(prods.length ? HQ.table(cols, prods, HQ.openProduct, function (x) { return HQ.SIZES.some(function (s) { var v = (x.stock || {})[s]; return HQ.has(v) && HQ.num(v) <= 0; }); })
      : HQ.empty("Sin productos. En la ficha de un drop tocá «Crear producto en Tienda».", true));
    g.appendChild(p);
    var c = HQ.panel("Armado de la tienda", HQ.btn("+ Paso", function () { HQ.drawer({ title: "Nuevo paso", kind: "tienda_check", item: null, fields: [{ k: "nombre", label: "Paso", wide: true }, { k: "responsable", label: "Responsable", type: "select", opts: HQ.PEOPLE, def: "Tobías" }] }); }, "sm"));
    c.classList.add("x-c4");
    var checks = HQ.list("tienda_check");
    var done = checks.filter(function (x) { return x.hecho; }).length;
    c.appendChild(el("div", { class: "x-stack", style: "margin-bottom:12px" }, el("span", { class: "x-lab", text: done + " de " + checks.length + " listos" }), HQ.bar(checks.length ? done / checks.length : 0)));
    checks.forEach(function (x) {
      var cb = el("input", { type: "checkbox", class: "x-check", checked: !!x.hecho, id: "tc-" + x.id });
      cb.addEventListener("change", function () { cb.disabled = true; HQ.save("tienda_check", { id: x.id, hecho: cb.checked }, cb.checked ? "Listo" : "Reabierto"); });
      c.appendChild(el("div", { class: "x-row", style: "padding:8px 0;border-bottom:1px solid #262626" }, cb,
        el("label", { for: "tc-" + x.id, style: x.hecho ? "text-decoration:line-through;color:#A3A3A3" : null, text: x.nombre }), el("span", { style: "flex:1" }),
        el("button", { type: "button", class: "x-btn x-btn--ghost x-btn--sm", onclick: function () { HQ.drawer({ title: "Editar paso", kind: "tienda_check", item: x, fields: [{ k: "nombre", label: "Paso", wide: true }, { k: "responsable", label: "Responsable", type: "select", opts: HQ.PEOPLE }, { k: "hecho", label: "Hecho", type: "check" }] }); } }, HQ.icon("edit"), "Editar")));
    });
    g.appendChild(c);
    if (HQ.state.focus) { var pr = HQ.get("producto", HQ.state.focus); HQ.state.focus = null; if (pr) HQ.openProduct(pr); }
  };

  /* ---------- Meta Ads ---------- */
  HQ.openAd = function (a) {
    HQ.drawer({
      title: a ? "Editar día de campaña" : "Cargar día de campaña", kind: "meta_ads", item: a,
      fields: [{ k: "fecha", label: "Fecha", type: "date", def: HQ.today() }, { k: "campana", label: "Campaña / conjunto" }, { k: "drop", label: "Drop vinculado", type: "select", opts: HQ.dropOpts(), def: (HQ.list("drop")[0] || {}).id },
        { k: "gasto", label: "Gasto", type: "money" }, { k: "resultados", label: "Resultados / mensajes", type: "number" }, { k: "ventas", label: "Ventas", type: "number" }, { k: "ingresos", label: "Ingresos", type: "money" },
        { k: "source", label: "Origen", type: "select", opts: [["manual", "Manual"], ["Escalafy", "Escalafy"]], def: "manual" }],
    });
  };
  HQ.views.ads = function (v) {
    v.appendChild(el("p", { class: "x-banner x-row" }, HQ.icon("ads"), "Plan: test de 4 anuncios, ~$4.000/día por conjunto, 5 días, cuando llegue la muestra."));
    var rows = HQ.list("meta_ads").slice().sort(function (a, b) { return String(b.fecha).localeCompare(String(a.fecha)); });
    var tg = 0, tv = 0, ti = 0, tr = 0;
    rows.forEach(function (r) { tg += HQ.num(r.gasto); tv += HQ.num(r.ventas); ti += HQ.num(r.ingresos); tr += HQ.num(r.resultados); });
    var s = el("div", { class: "x-grid" });
    [["Gasto total", HQ.money(tg)], ["Ventas", HQ.int(tv)], ["CPA", tv ? HQ.money(tg / tv) : "—"], ["ROAS", tg ? (ti / tg).toFixed(2).replace(".", ",") : "—"]].forEach(function (k) {
      s.appendChild(el("div", { class: "x-panel x-c3" }, el("p", { class: "x-lab", text: k[0] }), el("p", { class: "x-big", text: k[1] })));
    });
    v.appendChild(s);
    var p = HQ.panel("Por día y campaña", HQ.btn("+ Cargar día", function () { HQ.openAd(); }, "white"));
    var redUsed = false;
    function verdict(r) {
      var g = HQ.num(r.gasto), ve = HQ.num(r.ventas), inc = HQ.num(r.ingresos);
      var d = HQ.get("drop", r.drop);
      var prof = d ? HQ.cost(d).ganancia : null;
      var cpa = ve ? g / ve : g > 0 ? Infinity : null;
      if (cpa != null && prof != null && cpa > prof) { var big = !redUsed; redUsed = true; return el("span", { class: "x-tag " + (big ? "x-tag--red" : "x-tag--out") }, big ? HQ.icon("alert") : null, "Pausar"); }
      if (g && inc / g >= 2) return el("span", { class: "x-tag x-tag--go", text: "Subir 20–30%" });
      return null;
    }
    p.appendChild(rows.length ? HQ.table([
      { h: "Fecha", f: function (x) { return HQ.date(x.fecha); } }, { h: "Campaña", f: function (x) { return x.campana; } },
      { h: "Gasto", r: 1, f: function (x) { return HQ.money(x.gasto); } }, { h: "Result.", r: 1, f: function (x) { return HQ.int(x.resultados); } },
      { h: "Ventas", r: 1, f: function (x) { return HQ.int(x.ventas); } }, { h: "Ingresos", r: 1, f: function (x) { return HQ.money(x.ingresos); } },
      { h: "CPA", r: 1, f: function (x) { return HQ.num(x.ventas) ? HQ.money(HQ.num(x.gasto) / HQ.num(x.ventas)) : "—"; } },
      { h: "ROAS", r: 1, f: function (x) { return HQ.num(x.gasto) ? (HQ.num(x.ingresos) / HQ.num(x.gasto)).toFixed(2).replace(".", ",") : "—"; } },
      { h: "Acción", f: verdict }, { h: "Origen", f: function (x) { return x.source && x.source !== "manual" ? HQ.tag(x.source, "out") : ""; } },
    ], rows, HQ.openAd) : HQ.empty("Todavía no hay pauta cargada. El gasto que cargues entra solo como egreso en Finanzas (frasco Pauta).", true));
    p.appendChild(el("p", { class: "x-mut", style: "margin-top:10px", text: "«Pausar» cuando el CPA supera la ganancia por unidad del drop vinculado. «Subir 20–30%» cuando el ROAS es 2 o más." }));
    v.appendChild(p);
  };

  /* ---------- Instagram y contenido ---------- */
  var FMT = [["reel", "Reel"], ["post", "Post"], ["historia", "Historia"], ["Canal VIP", "Canal VIP"]];
  var CST = [["idea", "Idea"], ["grabado", "Grabado"], ["editado", "Editado"], ["publicado", "Publicado"]];
  HQ.openContent = function (c) {
    HQ.drawer({
      title: c ? "Editar contenido" : "Nuevo contenido", kind: "contenido", item: c,
      fields: [{ k: "fecha", label: "Fecha", type: "date" }, { k: "formato", label: "Formato", type: "select", opts: FMT, def: "reel" },
        { k: "idea", label: "Idea", wide: true }, { k: "estado", label: "Estado", type: "select", opts: CST, def: "idea" }, { k: "drop", label: "Drop", type: "select", opts: HQ.dropOpts() },
        { k: "link", label: "Link", wide: true },
        { k: "vistas", label: "Vistas", type: "number" }, { k: "guardados", label: "Guardados", type: "number" }, { k: "compartidos", label: "Compartidos", type: "number" }, { k: "envios", label: "Envíos", type: "number" },
        { k: "source", label: "Origen", type: "select", opts: [["manual", "Manual"], ["Meta / Instagram", "Meta / Instagram"]], def: "manual" }],
    });
  };
  HQ.views.contenido = function (v) {
    var drops = HQ.list("drop");
    var sel = el("select", { class: "x-in x-in--sm", style: "width:auto", "aria-label": "Drop para el plan" });
    drops.forEach(function (d) { sel.appendChild(el("option", { value: d.id, text: HQ.dropName(d.id) + (d.fecha_lanzamiento ? " · lanza " + HQ.date(d.fecha_lanzamiento) : " · sin fecha") })); });
    var gen = HQ.btn("Generar plan", function () { gen.disabled = true; HQ.run("generar_plan", { drop: sel.value }, "Plan de contenido creado").then(function () { gen.disabled = false; }); }, null, "calendario");
    v.appendChild(el("div", { class: "x-row" }, drops.length ? sel : null, drops.length ? gen : null, el("span", { class: "x-mut", text: "Teasers antes, día de lanzamiento, post-lanzamiento y aviso al Canal VIP." }), el("span", { style: "flex:1" }), HQ.btn("+ Contenido", function () { HQ.openContent(); }, "white")));
    var g = el("div", { class: "x-grid" });
    v.appendChild(g);
    var rows = HQ.list("contenido").slice().sort(function (a, b) { return String(a.fecha || "9").localeCompare(String(b.fecha || "9")); });
    var p = HQ.panel("Calendario de contenido");
    p.classList.add("x-c8");
    p.appendChild(rows.length ? HQ.table([
      { h: "Fecha", f: function (x) { return HQ.date(x.fecha); } }, { h: "Formato", f: function (x) { return HQ.tag(x.formato || "", "out"); } },
      { h: "Idea", f: function (x) { return x.idea; } }, { h: "Estado", f: function (x) { return HQ.tag(x.estado || "idea", x.estado === "publicado" ? "white" : "out"); } },
      { h: "Link", f: function (x) { return x.link ? el("a", { class: "x-link", href: x.link, target: "_blank", rel: "noopener", text: "Ver" }) : ""; } },
    ], rows, HQ.openContent) : HQ.empty("Sin contenido planeado. Cargá la fecha de lanzamiento del drop y tocá «Generar plan».", true));
    g.appendChild(p);
    var reels = HQ.list("contenido").filter(function (x) { return x.formato === "reel" && (HQ.num(x.vistas) || HQ.num(x.guardados) || HQ.num(x.compartidos) || HQ.num(x.envios)); });
    reels.forEach(function (r) { r._score = HQ.num(r.vistas) + 10 * (HQ.num(r.guardados) + HQ.num(r.compartidos) + HQ.num(r.envios)); });
    reels.sort(function (a, b) { return b._score - a._score; });
    var rp = HQ.panel("Top 5 reels");
    rp.classList.add("x-c4");
    if (!reels.length) rp.appendChild(el("p", { class: "x-mut", text: "Cargá vistas, guardados, compartidos y envíos en cada reel para ver el ranking." }));
    reels.slice(0, 5).forEach(function (r, i) {
      rp.appendChild(el("button", { type: "button", class: "x-alert", style: "width:100%;text-align:left;margin-bottom:6px;grid-template-columns:28px 1fr", onclick: function () { HQ.openContent(r); } },
        el("span", { class: "x-big", style: "font-size:18px", text: String(i + 1) }),
        el("div", null, el("p", { text: r.idea || "Reel" }), el("small", { class: "x-mut", text: HQ.int(r.vistas) + " vistas · " + HQ.int(r.guardados) + " guard. · " + HQ.int(r.compartidos) + " comp. · " + HQ.int(r.envios) + " envíos" }))));
    });
    rp.appendChild(el("p", { class: "x-mut", style: "margin-top:8px;font-size:12px", text: "Orden: vistas + 10 × (guardados + compartidos + envíos)." }));
    g.appendChild(rp);
  };
})();
