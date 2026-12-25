/* deimos HQ: Diego's sections and the settings screen. */
(function () {
  "use strict";
  var HQ = window.HQ, el = HQ.el;
  var SOURCES = [["manual", "Manual"], ["Shopify", "Shopify"], ["Mercado Pago", "Mercado Pago"], ["Escalafy", "Escalafy"], ["Meta / Instagram", "Meta / Instagram"], ["Empresa de logística", "Empresa de logística"]];

  function stockFor(talle, pedidoId, productoId) {
    var prod = HQ.get("producto", productoId);
    if (!prod && pedidoId) { var o = HQ.get("pedido", pedidoId); if (o && o.drop) prod = HQ.get("producto", "prod-" + o.drop); }
    if (!prod) prod = HQ.list("producto")[0];
    if (!prod || !talle) return null;
    var v = (prod.stock || {})[talle];
    return HQ.has(v) ? HQ.num(v) : null;
  }

  /* ---------- Atención al cliente ---------- */
  var CANAL = [["DM", "DM"], ["WhatsApp", "WhatsApp"], ["mail", "Mail"]];
  var TEMA = [["consulta", "Consulta"], ["cambio de talle", "Cambio de talle"], ["reclamo", "Reclamo"]];
  var CST = [["abierto", "Abierto"], ["respondido", "Respondido"], ["resuelto", "Resuelto"]];
  function pedOpts() { return [["", "Sin pedido"]].concat(HQ.list("pedido").map(function (o) { return [o.id, "#" + (o.numero || "") + " · " + (o.cliente || "")]; })); }
  HQ.openConsulta = function (c) {
    HQ.drawer({
      title: c ? "Consulta de " + (c.cliente || "cliente") : "Nueva consulta", kind: "consulta", item: c,
      intro: c ? null : "Anotá cada mensaje de un cliente hasta que quede resuelto.",
      fields: [{ k: "cliente", label: "Quién escribió", req: true, ph: "Ej.: Juan Pérez o @juanp" }, { k: "fecha", label: "Cuándo escribió", type: "datetime", def: HQ.today() + "T" + new Date().toTimeString().slice(0, 5) },
        { k: "canal", label: "Por dónde", type: "select", opts: CANAL, def: "DM" }, { k: "tema", label: "Sobre qué", type: "select", opts: TEMA, def: "consulta" },
        { k: "estado", label: "Cómo va", type: "select", opts: CST, def: "abierto" }, { k: "pedido", label: "Es de un pedido (opcional)", type: "select", opts: pedOpts() },
        { k: "talle_pedido", label: "Talle que pide (si es un cambio)", type: "select", opts: [["", "—"]].concat(HQ.SIZES) },
        { k: "producto", label: "Producto (para ver el stock)", type: "select", opts: [["", "Automático"]].concat(HQ.list("producto").map(function (p) { return [p.id, p.nombre]; })) },
        { k: "responsable", label: "Quién responde", type: "select", opts: HQ.PEOPLE, def: "Diego" },
        { k: "source", label: "De dónde viene el dato", type: "select", opts: SOURCES, def: "manual" },
        { k: "notas", label: "Qué preguntó (opcional)", type: "textarea", ph: "Ej.: Quiere cambiar M por L" }],
      extra: function (it) {
        if (!it || it.tema !== "cambio de talle" || !it.talle_pedido) return el("span");
        var s = stockFor(it.talle_pedido, it.pedido, it.producto);
        return el("p", { class: s === 0 ? "x-red" : "x-mut", text: s == null ? "Sin stock cargado para el talle " + it.talle_pedido + "." : "Stock disponible del talle " + it.talle_pedido + ": " + s });
      },
    });
  };
  HQ.views.atencion = function (v) {
    HQ.atFilter = HQ.atFilter || "abiertas";
    var rows = HQ.list("consulta").slice().sort(function (a, b) { return String(b.fecha).localeCompare(String(a.fecha)); });
    if (HQ.atFilter === "abiertas") rows = rows.filter(function (c) { return c.estado !== "resuelto"; });
    HQ.primary("+ Agregar consulta", function () { HQ.openConsulta(); });
    v.appendChild(el("div", { class: "x-row" }, el("span", { class: "x-flab", text: "Mostrar" }), HQ.filter([["abiertas", "Sin resolver"], ["todas", "Todas"]], HQ.atFilter, function (x) { HQ.atFilter = x; HQ.render(); })));
    var p = HQ.panel("Bandeja");
    function late(c) { return c.estado === "abierto" && c.fecha && HQ.hoursSince(c.fecha) > 24; }
    p.appendChild(rows.length ? HQ.table([
      { h: "Fecha", f: function (c) { return late(c) ? HQ.chip(HQ.date(c.fecha) + " · " + Math.floor(HQ.hoursSince(c.fecha)) + " h", "amber", "Sin responder hace más de 24 h") : HQ.date(c.fecha); } }, { h: "Cliente", f: function (c) { return c.cliente; } },
      { h: "Canal", f: function (c) { return HQ.tag(c.canal || "", "out"); } }, { h: "Tema", f: function (c) { return c.tema; } },
      { h: "Estado", f: function (c) { var s = c.estado || "abierto"; return s === "resuelto" ? HQ.chip("Resuelto", "green") : s === "abierto" && late(c) ? HQ.chip("Abierto", "amber") : HQ.tag(s, s === "abierto" ? "white" : null); } },
      { h: "Pedido", f: function (c) { var o = HQ.get("pedido", c.pedido); return o ? "#" + o.numero : ""; } },
      { h: "Stock talle", f: function (c) { if (c.tema !== "cambio de talle" || !c.talle_pedido) return ""; var s = stockFor(c.talle_pedido, c.pedido, c.producto); var txt = c.talle_pedido + ": " + (s == null ? "sin dato" : s); return s != null && s <= 2 ? HQ.chip(txt, "amber", "Stock bajo") : el("span", { text: txt }); } },
    ], rows, HQ.openConsulta, function (c) { return late(c) ? "amber" : null; }) : HQ.empty("Nadie está esperando respuesta. Cuando un cliente escriba, anotá la consulta acá.", "+ Agregar consulta", function () { HQ.openConsulta(); }));
    v.appendChild(p);
    if (HQ.state.focus) { var c = HQ.get("consulta", HQ.state.focus); HQ.state.focus = null; if (c) HQ.openConsulta(c); }
  };

  /* ---------- Pedidos ---------- */
  var OST = [["pagado", "Pagado"], ["armando", "Armando"], ["despachado", "Despachado"], ["entregado", "Entregado"]];
  HQ.openPedido = function (o) {
    var n = HQ.list("pedido").reduce(function (m, x) { return Math.max(m, HQ.num(x.numero)); }, 1000) + 1;
    var emp = HQ.set("empresa_logistica");
    HQ.drawer({
      title: o ? "Pedido #" + (o.numero || "") : "Nuevo pedido", kind: "pedido", item: o,
      intro: o ? null : "Una compra o preventa: quién compró, qué talle y qué pagó.",
      fields: [{ k: "cliente", label: "Quién compró", req: true, ph: "Ej.: Juan Pérez" }, { k: "numero", label: "Número de pedido", def: String(n) },
        { k: "drop", label: "Qué drop compró", type: "select", opts: HQ.dropOpts(), def: (HQ.list("drop")[0] || {}).id }, { k: "talle", label: "Talle", type: "select", opts: HQ.SIZES, def: "M" },
        { k: "precio", label: "Precio total", type: "money", def: (HQ.list("drop")[0] || {}).precio },
        { k: "estado", label: "Cómo va el envío", type: "select", opts: OST, def: "pagado" },
        { k: "sena_pagada", label: "Pagó la seña (50%)", type: "check" }, { k: "fecha_pago", label: "Cuándo pagó la seña", type: "date", def: HQ.today() },
        { k: "saldo_pagado", label: "Pagó el resto", type: "check" }, { k: "fecha_saldo", label: "Cuándo pagó el resto", type: "date" },
        { k: "transporte", label: "Empresa de envío", def: emp || "", ph: "Ej.: Andreani" }, { k: "tracking", label: "Número de seguimiento", ph: "Ej.: 360002412345" },
        { k: "factura_numero", label: "Número de Factura C (opcional)", ph: "Ej.: 00001-00000012" }, { k: "factura_fecha", label: "Fecha de la factura", type: "date" },
        { k: "source", label: "De dónde viene el dato", type: "select", opts: SOURCES, def: "manual" }, { k: "notas", label: "Notas (opcional)", type: "textarea" }],
      extra: function () { return el("p", { class: "x-mut", text: "La seña y el saldo pagados entran solos como ingreso en Finanzas." }); },
    });
  };
  function lateOrder(o) { return HQ.lateOrder(o); }
  function orderChip(o) {
    var s = o.estado || "pagado";
    if (lateOrder(o)) return HQ.chip(s + " · +48 h sin despachar", "red");
    return s === "despachado" || s === "entregado" ? HQ.chip(s, "green") : HQ.tag(s, "out");
  }
  HQ.logTab = "envios";
  HQ.views.logistica = function (v) {
    var tabs = el("div", { class: "x-tabs", role: "group" });
    [["envios", "Envíos"], ["pedidos", "Pedidos y preventas"]].forEach(function (t) {
      tabs.appendChild(el("button", { type: "button", "aria-pressed": String(HQ.logTab === t[0]), text: t[1], onclick: function () { HQ.logTab = t[0]; HQ.render(); } }));
    });
    HQ.primary("+ Agregar pedido", function () { HQ.openPedido(); });
    v.appendChild(el("div", { class: "x-row" }, tabs, el("span", { style: "flex:1" }),
      el("span", { class: "x-mut", text: "Empresa de envíos: " + (HQ.set("empresa_logistica") || "a elegir") })));
    if (!HQ.list("pedido").length) {
      var ep = el("section", { class: "x-panel" });
      ep.appendChild(HQ.empty("Acá van los pedidos y preventas, desde que se pagan hasta que llegan.", "+ Agregar pedido", function () { HQ.openPedido(); }));
      v.appendChild(ep);
    } else if (HQ.logTab === "pedidos") {
      var rows = HQ.list("pedido");
      var preventas = rows.filter(function (o) { return o.sena_pagada; }).length;
      var cob = rows.reduce(function (s, o) { return s + HQ.paid(o); }, 0);
      var pend = rows.reduce(function (s, o) { return s + (o.saldo_pagado ? 0 : HQ.num(o.precio) - (o.sena_pagada ? Math.round(HQ.num(o.precio) / 2) : 0)); }, 0);
      var s = el("div", { class: "x-grid" });
      [["Preventas con seña", HQ.int(preventas)], ["Cobrado", HQ.money(cob)], ["Saldo por cobrar", HQ.money(pend)]].forEach(function (k) {
        s.appendChild(el("div", { class: "x-stat x-c4" }, el("p", { class: "x-lab", style: "margin:0", text: k[0] }), el("p", { class: "x-big", style: "margin:0", text: k[1] })));
      });
      v.appendChild(s);
      var p = HQ.panel("Pedidos y preventas");
      p.appendChild(rows.length ? HQ.table([
        { h: "#", f: function (o) { return o.numero; } }, { h: "Cliente", f: function (o) { return o.cliente; } }, { h: "Talle", f: function (o) { return o.talle; } },
        { h: "Precio", r: 1, f: function (o) { return HQ.money(o.precio); } },
        { h: "Seña 50%", r: 1, f: function (o) { return el("span", { class: "x-paid" + (o.sena_pagada ? "" : " x-mut") }, HQ.money(Math.round(HQ.num(o.precio) / 2)), o.sena_pagada ? HQ.icon("check", null, "pagada") : null); } },
        { h: "Saldo", r: 1, f: function (o) { return el("span", { class: "x-paid" + (o.saldo_pagado ? "" : " x-mut") }, HQ.money(HQ.num(o.precio) - Math.round(HQ.num(o.precio) / 2)), o.saldo_pagado ? HQ.icon("check", null, "pagado") : null); } },
        { h: "Pagado", r: 1, f: function (o) { return HQ.money(HQ.paid(o)); } },
        { h: "Factura C", f: function (o) { return o.factura_numero ? o.factura_numero : HQ.paid(o) ? HQ.tag("Pendiente", "out") : ""; } },
        { h: "Estado", f: orderChip },
      ], rows, HQ.openPedido, lateOrder) : HQ.empty("Todavía no hay pedidos ni preventas.", true));
      v.appendChild(p);
    } else {
      v.appendChild(HQ.board({
        cols: OST, items: HQ.list("pedido"), field: "estado", kind: "pedido", onOpen: HQ.openPedido,
        card: function (o) {
          var lt = lateOrder(o);
          return el("article", { class: "x-card" + (lt ? " is-alert" : "") },
            el("div", { class: "x-row" }, el("span", { class: "x-h3", text: "#" + (o.numero || "") }), el("span", { text: o.cliente || "" })),
            el("div", { class: "x-meta" }, HQ.tag("Talle " + (o.talle || "?"), "out"), el("span", { class: "x-num", text: HQ.money(o.precio) })),
            el("div", { class: "x-meta" }, o.transporte ? el("span", { text: o.transporte }) : null, o.tracking ? el("span", { text: "· " + o.tracking }) : null),
            lt ? el("div", { class: "x-meta" }, HQ.chip("Pagado hace más de 48 h sin despachar", "red")) : null);
        },
      }));
    }
    if (HQ.state.focus) { var o = HQ.get("pedido", HQ.state.focus); HQ.state.focus = null; if (o) HQ.openPedido(o); }
  };

  /* ---------- Finanzas y caja ---------- */
  var CAT = [["seña", "Seña"], ["venta", "Venta"], ["proveedor", "Proveedor"], ["pauta", "Pauta"], ["impuesto", "Impuesto"], ["otro", "Otro"]];
  HQ.openMov = function (m) {
    HQ.drawer({
      title: m ? "Editar movimiento" : "Nuevo movimiento", kind: "movimiento", item: m,
      intro: m ? null : "Cualquier plata que entra o sale de la caja de deimos.",
      fields: [{ k: "concepto", label: "Qué es", wide: true, req: true, ph: "Ej.: Muestra de tela en Flores" }, { k: "tipo", label: "Entra o sale", type: "select", opts: [["egreso", "Sale (gasto)"], ["ingreso", "Entra (ingreso)"]], def: "egreso" },
        { k: "monto", label: "Monto", type: "money", req: true }, { k: "fecha", label: "Fecha", type: "date", req: true, def: HQ.today() },
        { k: "categoria", label: "Categoría", type: "select", opts: CAT, def: "proveedor" },
        { k: "frasco", label: "De qué frasco sale (solo gastos)", type: "select", opts: [["", "Según la categoría"], ["Taller", "Taller"], ["Pauta", "Pauta"], ["Ganancia", "Ganancia"]] },
        { k: "responsable", label: "Quién lo cargó", type: "select", opts: HQ.PEOPLE, def: "Diego" },
        { k: "source", label: "De dónde viene el dato", type: "select", opts: SOURCES, def: "manual" }],
      extra: function (it) { return it && it.auto ? el("p", { class: "x-mut", text: "Movimiento automático: se actualiza desde su origen (Meta Ads, pedidos o impuestos)." }) : el("span"); },
    });
  };
  HQ.finMonth = null;
  HQ.views.finanzas = function (v) {
    var p = HQ.jarPcts();
    var all = HQ.jars();
    HQ.primary("+ Agregar movimiento", function () { HQ.openMov(); });
    if (!p.ok) v.appendChild(el("p", { class: "x-banner x-row" }, HQ.icon("alert", "x-ic-red"), "Todavía no definieron cuánto va a cada frasco (Taller + Pauta + Ganancia = 100%).", el("button", { type: "button", class: "x-btn x-btn--sm", onclick: function () { HQ.go("ajustes"); } }, HQ.icon("ajustes"), "Definirlos en Ajustes")));
    if (HQ.list("movimiento").length) {
      var g = el("div", { class: "x-grid" });
      g.appendChild(el("div", { class: "x-stat x-c3" }, el("p", { class: "x-lab", style: "margin:0", text: "Caja total" }), el("p", { class: "x-big", style: "margin:0", text: HQ.money(all.total) }), el("small", { class: "x-mut", text: "Entró " + HQ.money(all.ingresos) + " · Salió " + HQ.money(all.egresos) })));
      HQ.JARS.forEach(function (j) {
        g.appendChild(el("div", { class: "x-stat x-c3" }, el("p", { class: "x-lab", style: "margin:0", text: "Frasco " + j + (p.ok ? " · " + p[j] + "%" : "") }), el("p", { class: "x-big", style: "margin:0", text: p.ok ? HQ.money(all[j]) : "—" }), el("small", { class: "x-mut", text: "Salió " + HQ.money(all.egJar[j]) })));
      });
      v.appendChild(g);
    }

    var months = {};
    HQ.list("movimiento").forEach(function (m) { if (m.fecha) months[m.fecha.slice(0, 7)] = 1; });
    months[HQ.today().slice(0, 7)] = 1;
    var mk = Object.keys(months).sort().reverse();
    var month = HQ.finMonth && months[HQ.finMonth] ? HQ.finMonth : mk[0];
    var g2 = el("div", { class: "x-grid" });
    v.appendChild(g2);
    var rows = HQ.list("movimiento").filter(function (m) { return String(m.fecha || "").slice(0, 7) === month; }).sort(function (a, b) { return String(b.fecha).localeCompare(String(a.fecha)); });
    var msel = el("select", { class: "x-in x-in--sm", style: "width:auto", "aria-label": "Mes" });
    mk.forEach(function (k) { msel.appendChild(el("option", { value: k, text: k.slice(5) + "/" + k.slice(0, 4), selected: k === month ? "selected" : null })); });
    msel.addEventListener("change", function () { HQ.finMonth = msel.value; HQ.render(); });
    var mp = HQ.panel("Movimientos del mes", el("label", { class: "x-row" }, el("span", { class: "x-mut", text: "Mes" }), msel));
    mp.classList.add("x-c8");
    mp.appendChild(rows.length ? HQ.table([
      { h: "Fecha", f: function (m) { return HQ.date(m.fecha); } }, { h: "Concepto", f: function (m) { return m.concepto; } },
      { h: "Categoría", f: function (m) { return HQ.tag(m.categoria || "otro", "out"); } }, { h: "Resp.", f: function (m) { return m.responsable; } },
      { h: "Monto", r: 1, f: function (m) { return el("span", { class: m.tipo === "egreso" ? "x-mut" : null, text: (m.tipo === "egreso" ? "− " : "+ ") + HQ.money(m.monto) }); } },
      { h: "", f: function (m) { return m.auto ? HQ.tag("auto", "out") : m.source && m.source !== "manual" ? HQ.tag(m.source, "out") : ""; } },
    ], rows, HQ.openMov) : HQ.empty("Acá aparece cada ingreso y gasto del mes. Cargá el primero para empezar la caja.", "+ Agregar movimiento", function () { HQ.openMov(); }));
    g2.appendChild(mp);

    var r = HQ.jars(month);
    var rp = HQ.panel("Rendición del mes");
    rp.classList.add("x-c4");
    var kv = el("div", { class: "x-kv" });
    function line(a, b, cls) { kv.appendChild(el("span", { class: cls || null, text: a })); kv.appendChild(el("span", { class: "x-num " + (cls || ""), text: b })); }
    line("Ingresos", HQ.money(r.ingresos)); line("Egresos", "− " + HQ.money(r.egresos));
    var byCat = {};
    rows.filter(function (m) { return m.tipo === "egreso"; }).forEach(function (m) { byCat[m.categoria || "otro"] = (byCat[m.categoria || "otro"] || 0) + HQ.num(m.monto); });
    Object.keys(byCat).forEach(function (c) { line("   " + c, HQ.money(byCat[c]), "x-mut"); });
    kv.appendChild(el("span", { class: "x-tot x-lab", text: "Resultado" })); kv.appendChild(el("span", { class: "x-tot x-big", style: "font-size:22px", text: HQ.money(r.total) }));
    rp.appendChild(kv);
    var jk = el("div", { class: "x-kv", style: "margin-top:16px" });
    HQ.JARS.forEach(function (j) {
      jk.appendChild(el("span", { class: "x-lab", text: j }));
      jk.appendChild(el("span", { class: "x-num", text: r.ok ? "+" + HQ.money(r.ingresos * p[j] / 100) + " / −" + HQ.money(r.egJar[j]) : "configurá los porcentajes" }));
    });
    rp.appendChild(jk);
    g2.appendChild(rp);
  };

  /* ---------- Admin e impuestos ---------- */
  HQ.openTax = function (t) {
    HQ.drawer({
      title: t ? "Editar impuesto" : "Nuevo impuesto", kind: "impuesto", item: t,
      intro: t ? null : "Cargá un vencimiento real, tal como figura en la boleta o en la web de ARCA.",
      fields: [{ k: "concepto", label: "Qué impuesto es", wide: true, req: true, ph: "Ej.: Monotributo de enero" }, { k: "vencimiento", label: "Cuándo vence", type: "date", req: true }, { k: "monto", label: "Cuánto hay que pagar", type: "money" },
        { k: "pagado", label: "Ya está pagado", type: "check", hint: "Al marcarlo entra solo como gasto en Finanzas." }, { k: "fecha_pago", label: "Cuándo se pagó", type: "date" }],
    });
  };
  HQ.views.admin = function (v) {
    var bills = HQ.billables();
    var pending = bills.filter(function (b) { return !b.factura; });
    HQ.primary("+ Agregar impuesto", function () { HQ.openTax(); });
    /* The 12-month total against the Monotributo cap shows only once Diego loads his real cap in Ajustes. */
    var tope = HQ.num(HQ.set("tope_monotributo"));
    if (tope > 0) {
      var y = HQ.invoiced12(), r = y / tope, tl = r >= 0.9 ? "red" : r >= 0.8 ? "amber" : "green";
      var tp = el("section", { class: "x-panel x-stack" }, el("p", { class: "x-lab", style: "margin:0", text: "Facturado en los últimos 12 meses vs. el tope de tu categoría" }),
        el("div", { class: "x-row" }, el("span", { class: "x-big", text: HQ.money(y) }), el("span", { class: "x-mut", text: "de " + HQ.money(tope) + " · " + HQ.pct(r * 100) })));
      var tb = HQ.bar(r, false); tb.classList.add("x-bar--" + tl); tp.appendChild(tb);
      if (r >= 0.8) tp.appendChild(el("p", { class: "x-row", style: "margin:0" }, HQ.chip(r >= 0.9 ? "Urgente: pasaste el 90% del tope" : "Atención: pasaste el 80% del tope", tl), el("span", { class: "x-mut", text: "Revisá la recategorización." })));
      v.appendChild(tp);
    }

    var pp = HQ.panel("Pendiente de facturar", pending.length ? HQ.tag(pending.length + (pending.length === 1 ? " cobro" : " cobros"), "out") : null);
    pp.appendChild(el("p", { class: "x-psub", text: "Se llena solo con cada venta o seña cobrada. Cargá el número de Factura C para sacarla de la lista." }));
    if (!pending.length) pp.appendChild(HQ.empty("No hay nada para facturar. Cuando se cobre una seña o una venta, aparece acá.", "+ Agregar pedido", function () { HQ.openPedido(); }));
    else {
      pp.appendChild(HQ.table([
        { h: "Cobro", f: function (b) { return b.nombre; } }, { h: "Fecha", f: function (b) { return HQ.date(b.fecha); } }, { h: "Monto", r: 1, f: function (b) { return HQ.money(b.monto); } },
        { h: "Factura C", f: function (b) {
          var n = el("input", { class: "x-in x-in--sm", placeholder: "Número", "aria-label": "Número de Factura C", style: "width:140px" });
          var d = el("input", { class: "x-in x-in--sm", placeholder: "dd/mm/aaaa", value: HQ.date(HQ.today()), "aria-label": "Fecha de factura", style: "width:120px" });
          var go = el("button", { type: "button", class: "x-btn x-btn--sm" }, HQ.icon("check"), "Guardar");
          go.addEventListener("click", function () {
            var fd = HQ.parseDate(d.value);
            if (!n.value.trim() || !fd) { HQ.toast("Escribí el número y la fecha (dd/mm/aaaa)."); return; }
            go.disabled = true;
            HQ.save(b.kind, { id: b.item.id, factura_numero: n.value.trim(), factura_fecha: fd });
          });
          n.addEventListener("keydown", function (e) { if (e.key === "Enter") go.click(); });
          return el("div", { class: "x-row", style: "flex-wrap:nowrap" }, n, d, go);
        } },
      ], pending));
    }
    v.appendChild(pp);

    var taxes = HQ.list("impuesto").slice().sort(function (a, b) { return String(a.vencimiento || "9").localeCompare(String(b.vencimiento || "9")); });
    var ip = HQ.panel("Impuestos");
    function due(t) { var l = t.vencimiento ? HQ.dueLevel(t.vencimiento, t.pagado) : null; return l === "red" || l === "amber" ? l : null; }
    ip.appendChild(taxes.length ? HQ.table([
      { h: "Concepto", f: function (t) { return t.concepto; } },
      { h: "Vence", f: function (t) { return t.pagado ? HQ.chip("Pagado " + HQ.date(t.fecha_pago || t.vencimiento), "green") : HQ.dueChip(t.vencimiento); } },
      { h: "Monto", r: 1, f: function (t) { return HQ.money(t.monto); } },
      { h: "Pagado", f: function (t) {
        var c = el("input", { type: "checkbox", class: "x-check", checked: !!t.pagado, "aria-label": "Pagado" });
        c.addEventListener("change", function () { c.disabled = true; HQ.save("impuesto", { id: t.id, pagado: c.checked, fecha_pago: c.checked ? HQ.today() : "" }, c.checked ? "Listo, pagado: entró como gasto en Finanzas" : HQ.SAVED); });
        return c;
      } },
    ], taxes, HQ.openTax, due) : HQ.empty("Todavía no cargaste ningún impuesto. Cuando Diego tenga el Monotributo, agregá acá cada vencimiento.", "+ Agregar impuesto", function () { HQ.openTax(); }));
    v.appendChild(ip);
    if (HQ.state.focus) { var t = HQ.get("impuesto", HQ.state.focus); HQ.state.focus = null; if (t) HQ.openTax(t); }
  };

  /* ---------- Conexiones y ajustes ---------- */
  /* Each connection: what it will fill, where to go and what to bring back. Never a password or a token. */
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var CONNS = [
    { id: "shopify", name: "Shopify", icon: "tienda", fills: "Pedidos, productos y stock por talle para Logística, Pedidos y Tienda.",
      what: ["Los pedidos nuevos entran solos en Logística y pedidos.", "El stock de cada talle se actualiza en Tienda y web.", "Los productos publicados aparecen en Tienda y web."],
      url: "https://admin.shopify.com", site: "admin.shopify.com",
      how: ["Iniciá sesión en la tienda de deimos.", "Mirá la dirección de la tienda: está en Configuración → Dominios y termina en .myshopify.com.", "Copiala y volvé a esta pestaña."],
      fields: [{ k: "tienda", label: "Dirección de la tienda", req: true, ph: "Ej.: deimos.myshopify.com", test: /^[a-z0-9][a-z0-9-]*\.myshopify\.com$/i, bad: "La dirección tiene que terminar en .myshopify.com, por ejemplo deimos.myshopify.com." }] },
    { id: "escalafy", name: "Escalafy", icon: "ads", fills: "Gasto, ventas, ROAS y ganancia real de cada día de pauta, en Meta Ads.",
      what: ["El gasto de cada día y campaña entra solo en Meta Ads.", "Ventas, ROAS y ganancia real de cada día.", "El gasto de pauta también entra como gasto en Finanzas."],
      url: "https://app.escalafy.com", site: "app.escalafy.com",
      how: ["Iniciá sesión en Escalafy (o creá la cuenta si todavía no la tienen).", "Fijate con qué email entraste: aparece en tu perfil, arriba a la derecha.", "Volvé a esta pestaña y escribí ese email."],
      fields: [{ k: "email", label: "Email de la cuenta de Escalafy", type: "email", req: true, ph: "Ej.: hola@deimos.com.ar", test: EMAIL, bad: "Revisá el email: tiene que ser como hola@deimos.com.ar." }] },
    { id: "meta", name: "Meta / Instagram", icon: "contenido", fills: "Vistas, guardados, compartidos y envíos de cada reel, en Instagram y contenido.",
      what: ["Las vistas, guardados, compartidos y envíos de cada reel.", "El ranking de los 5 mejores reels se arma solo.", "Los datos de la cuenta publicitaria para Meta Ads."],
      url: "https://business.facebook.com", site: "business.facebook.com",
      how: ["Entrá con la cuenta de Facebook que maneja el Instagram de deimos.", "Andá a Configuración → Información del portfolio comercial y copiá el ID del portfolio (un número largo).", "En Configuración → Cuentas → Cuentas publicitarias copiá el ID de la cuenta publicitaria."],
      fields: [{ k: "portfolio", label: "ID del portfolio comercial", req: true, ph: "Ej.: 1234567890123456", test: /^\d{6,}$/, bad: "El ID del portfolio son solo números, sin espacios." },
        { k: "cuenta_ads", label: "ID de la cuenta publicitaria", req: true, ph: "Ej.: act_1234567890", test: /^(act_)?\d{6,}$/, bad: "El ID de la cuenta publicitaria son números (a veces empieza con act_)." }] },
    { id: "mercadopago", name: "Mercado Pago", icon: "finanzas", fills: "Cada cobro como ingreso en Finanzas y caja.",
      what: ["Cada cobro entra solo como ingreso en Finanzas.", "Las señas y saldos se pueden cruzar con los pedidos.", "Lo cobrado aparece en Pendiente de facturar."],
      url: "https://www.mercadopago.com.ar/developers/panel", site: "mercadopago.com.ar/developers",
      how: ["Iniciá sesión con la cuenta de Mercado Pago donde cobran.", "Si te ofrece crear una aplicación, ponéle de nombre «deimos HQ». No copies ninguna clave ni contraseña.", "Fijate con qué email entraste y volvé a esta pestaña."],
      fields: [{ k: "email", label: "Email de la cuenta de Mercado Pago", type: "email", req: true, ph: "Ej.: cobros@deimos.com.ar", test: EMAIL, bad: "Revisá el email: tiene que ser como cobros@deimos.com.ar." }] },
    { id: "logistica", name: "Empresa de logística", icon: "logistica", fills: "El seguimiento de cada envío, en Logística y pedidos.",
      what: ["El nombre de la empresa aparece en cada pedido nuevo.", "Cada pedido despachado tiene su link de seguimiento.", "Es más fácil responder «¿dónde está mi pedido?» en Atención."],
      url: null,
      how: ["Escribí qué empresa van a usar para los envíos (por ejemplo Andreani, Correo Argentino o una mensajería)."],
      fields: [{ k: "empresa", label: "Nombre de la empresa", req: true, ph: "Ej.: Andreani" },
        { k: "tracking", label: "Link de seguimiento", req: true, ph: "Ej.: https://www.andreani.com/envio/", test: /^https?:\/\/\S+\.\S+/i, bad: "El link tiene que empezar con https://" }] },
  ];
  function conns() { var c = HQ.set("conexiones"); return c && typeof c === "object" ? JSON.parse(JSON.stringify(c)) : {}; }
  function connSummary(c, d) { return c.fields.map(function (f) { return d[f.k]; }).filter(Boolean).join(" · "); }

  /* The 3-step wizard in the drawer. startAt 3 when editing. */
  HQ.connWizard = function (c, startAt) {
    var saved = conns()[c.id] || {};
    var vals = {}; c.fields.forEach(function (f) { vals[f.k] = saved[f.k] || ""; });
    var step = startAt || 1;
    var s = HQ.sheet("Conectar " + c.name);
    var LABELS = ["Qué vas a tener", c.url ? "Abrí " + c.name : "La empresa", "Pegá los datos"];
    function draw() {
      HQ.clear(s.body); HQ.clear(s.foot);
      var steps = el("ol", { class: "x-wsteps", "aria-label": "Paso " + step + " de 3" });
      LABELS.forEach(function (l, i) { steps.appendChild(el("li", { class: i + 1 === step ? "is-on" : i + 1 < step ? "is-done" : null, "aria-current": i + 1 === step ? "step" : null, text: (i + 1) + ". " + l })); });
      s.body.appendChild(steps);
      var err = el("p", { class: "x-red", role: "alert" });
      var inputs = [];
      if (step === 1) {
        s.body.appendChild(el("h3", { class: "x-h2", text: "Qué va a llenar esta conexión en la app" }));
        var ul = el("ul", { class: "x-wlist" }); c.what.forEach(function (t) { ul.appendChild(el("li", { text: t })); });
        s.body.appendChild(ul);
        s.body.appendChild(el("p", { class: "x-note", text: "Acá nunca te vamos a pedir contraseñas ni claves. Solo datos para identificar la cuenta." }));
      } else if (step === 2) {
        if (c.url) {
          s.body.appendChild(el("h3", { class: "x-h2", text: "Abrí " + c.name + " en otra pestaña" }));
          s.body.appendChild(el("a", { class: "x-btn x-btn--primary x-btn--lg", style: "justify-self:start", href: c.url, target: "_blank", rel: "noopener" }, "Abrir " + c.site + " ↗"));
          s.body.appendChild(el("p", { class: "x-flab", text: "Qué hacer ahí:" }));
          var ol = el("ol", { class: "x-wlist" }); c.how.forEach(function (t) { ol.appendChild(el("li", { text: t })); });
          s.body.appendChild(ol);
        } else {
          s.body.appendChild(el("h3", { class: "x-h2", text: "¿Qué empresa van a usar?" }));
          s.body.appendChild(el("p", { class: "x-mut", text: c.how[0] }));
          var f0 = c.fields[0], n0 = HQ.input(f0, vals[f0.k]);
          n0.addEventListener("input", function () { vals[f0.k] = n0.value.trim(); });
          inputs.push(n0);
          s.body.appendChild(HQ.field(f0, n0));
        }
      } else {
        s.body.appendChild(el("h3", { class: "x-h2", text: "Pegá acá lo que copiaste" }));
        var grid = el("div", { class: "x-fields" });
        c.fields.forEach(function (f) {
          var n = HQ.input(f, vals[f.k]);
          n.addEventListener("input", function () { vals[f.k] = n.value.trim(); });
          inputs.push(n);
          grid.appendChild(HQ.field({ k: f.k, label: f.label, req: f.req, wide: true }, n));
        });
        s.body.appendChild(grid);
        s.body.appendChild(el("p", { class: "x-reqnote" }, el("span", { class: "x-req", text: "*" }), " Obligatorio"));
      }
      s.body.appendChild(err);
      function check() {
        var out = HQ.readAll(inputs, err);
        if (!out) return false;
        for (var i = 0; i < inputs.length; i++) {
          var f = inputs[i]._f, v = out[f.k];
          if (f.test && v && !f.test.test(v)) { err.textContent = f.bad; inputs[i].setAttribute("aria-invalid", "true"); inputs[i].focus(); return false; }
          vals[f.k] = v;
        }
        return true;
      }
      if (step < 3) s.foot.appendChild(HQ.btn("Siguiente", function () { if (check()) { step++; draw(); } }, "primary", "next"));
      else {
        var save = HQ.btn("Guardar", function () {
          if (!check()) return;
          var all = conns(), rec = { cargado: HQ.today() };
          c.fields.forEach(function (f) { rec[f.k] = vals[f.k]; });
          all[c.id] = rec;
          var input = { conexiones: all };
          if (c.id === "logistica") input.empresa_logistica = rec.empresa;
          save.disabled = true;
          HQ.run("guardar_ajustes", input, HQ.SAVED).then(function (ok) { save.disabled = false; if (ok) HQ.closeDrawer(); });
        }, "primary", "check");
        s.foot.appendChild(save);
      }
      if (step > 1) s.foot.appendChild(HQ.btn("Atrás", function () { step--; draw(); }, "", "prev"));
      s.foot.appendChild(el("span", { class: "x-sp" }));
      s.foot.appendChild(el("button", { type: "button", class: "x-btn x-btn--ghost", text: "Cancelar", onclick: HQ.closeDrawer }));
      var first = s.body.querySelector(".x-in") || s.foot.querySelector(".x-btn--primary");
      if (first) first.focus();
    }
    s.body.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.tagName === "INPUT") { e.preventDefault(); var b = s.foot.querySelector(".x-btn--primary"); if (b) b.click(); } });
    draw();
  };
  function connCard(c) {
    var d = conns()[c.id];
    var card = el("article", { class: "x-conncard" },
      el("div", { class: "x-conncard__head" }, HQ.icon(c.icon, "x-ic-lg"), el("h3", { class: "x-h2", text: c.name })),
      el("p", { class: "x-mut", text: c.fills }));
    if (!d) {
      card.appendChild(HQ.tag("Sin conectar", "out"));
      card.appendChild(el("div", { class: "x-row" }, HQ.btn("Conectar", function () { HQ.connWizard(c); }, "primary")));
      return card;
    }
    card.appendChild(HQ.chip("Datos cargados · falta activar", "amber"));
    card.appendChild(el("p", { text: "Pedile a Hark que la active." }));
    card.appendChild(el("p", { class: "x-mut", style: "font-size:14px;overflow-wrap:anywhere", text: connSummary(c, d) + (d.cargado ? " · cargado el " + HQ.date(d.cargado) : "") }));
    var holder = el("span");
    var off = HQ.btn("Desconectar", function () {
      HQ.clear(holder);
      holder.appendChild(el("span", { class: "x-confirm" }, el("span", { class: "x-mut", text: "Se borran los datos cargados. ¿Seguro?" }),
        HQ.btn("Sí, desconectar", function (e) {
          e.currentTarget.disabled = true;
          var all = conns(); delete all[c.id];
          HQ.run("guardar_ajustes", { conexiones: all }, "Listo, desconectado");
        }, "primary sm"),
        HQ.btn("Cancelar", function () { HQ.clear(holder); holder.appendChild(off); }, "ghost sm")));
    }, "ghost");
    holder.appendChild(off);
    card.appendChild(el("div", { class: "x-row" }, HQ.btn("Editar", function () { HQ.connWizard(c, 3); }), holder));
    return card;
  }
  /* Export and import the data as JSON. In local mode this is the only copy, so it doubles as the backup. */
  function dataPanel() {
    var local = HQ.mode === "local";
    var p = HQ.panel("Datos", HQ.tag(local ? "Modo local" : "Guardado en Hark", "out"));
    p.appendChild(el("p", { class: "x-mut x-row", style: "margin-bottom:12px" }, HQ.icon(local ? "inicio" : "conexiones"),
      local ? "Modo local: los datos se guardan en esta compu." : "Los datos se guardan en Hark y los ven los dos."));
    var exp = HQ.btn("Exportar datos (JSON)", function () {
      var data = local && window.HQLocal ? window.HQLocal.exportData() : { formato: "deimos-hq", items: HQ.data.items, ajustes: HQ.data.ajustes, exportado: new Date().toISOString() };
      var blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      var url = URL.createObjectURL(blob);
      var a = el("a", { href: url, download: "deimos-hq-" + HQ.today() + ".json", style: "display:none" });
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      HQ.toast("Datos exportados");
    });
    var row = el("div", { class: "x-row" }, exp);
    if (local && window.HQLocal) {
      var file = el("input", { type: "file", accept: "application/json,.json", hidden: true, "aria-label": "Archivo JSON para importar" });
      var confirmBox = el("span");
      var imp = HQ.btn("Importar datos (JSON)", function () { file.value = ""; file.click(); });
      file.addEventListener("change", function () {
        var f = file.files && file.files[0];
        if (!f) return;
        var reader = new FileReader();
        reader.onload = function () {
          var obj;
          try { obj = JSON.parse(String(reader.result)); } catch (e) { HQ.toast("El archivo no es un JSON válido."); return; }
          HQ.clear(confirmBox);
          confirmBox.appendChild(el("span", { class: "x-confirm" }, el("span", { class: "x-mut", text: "Reemplaza todos los datos de esta compu. ¿Seguro?" }),
            el("button", { type: "button", class: "x-btn x-btn--sm x-btn--primary", onclick: function () {
              var r = window.HQLocal.importData(obj);
              HQ.clear(confirmBox);
              if (!r.ok) { HQ.toast(r.error); return; }
              HQ.load().then(function () { HQ.toast("Datos importados: " + r.count + " filas"); });
            } }, HQ.icon("importar"), "Sí, importar"),
            el("button", { type: "button", class: "x-btn x-btn--sm x-btn--ghost", text: "Cancelar", onclick: function () { HQ.clear(confirmBox); } })));
        };
        reader.readAsText(f);
      });
      row.appendChild(imp); row.appendChild(file); row.appendChild(confirmBox);
    }
    p.appendChild(row);
    return p;
  }
  HQ.views.ajustes = function (v) {
    var cur = conns();
    var next = CONNS.filter(function (c) { return !cur[c.id]; })[0];
    if (next) HQ.primary("+ Conectar una app", function () { HQ.connWizard(next); });
    v.appendChild(el("div", null, el("h2", { class: "x-h2", text: "Conexiones" }),
      el("p", { class: "x-mut", style: "margin:6px 0 0", text: "Tocá «Conectar» y seguí los 3 pasos. Cuando cargues los datos, pedile a Hark que active la conexión: hasta entonces no se trae ningún dato." })));
    var cg = el("div", { class: "x-conn" });
    CONNS.forEach(function (c) { cg.appendChild(connCard(c)); });
    v.appendChild(cg);

    var sp = HQ.panel("Ajustes", HQ.icon("ajustes", "x-ic-lg"));
    sp.appendChild(el("p", { class: "x-psub", text: "Los números base que usa la app para repartir la plata y calcular precios." }));
    var fields = [
      { k: "pct_taller", label: "Frasco Taller (%)", type: "number", ph: "Ej.: 50" }, { k: "pct_pauta", label: "Frasco Pauta (%)", type: "number", ph: "Ej.: 30" },
      { k: "pct_ganancia", label: "Frasco Ganancia (%)", type: "number", ph: "Ej.: 20" },
      { k: "margen", label: "Margen que quieren ganar (%)", type: "number", ph: "Ej.: 50" }, { k: "comision", label: "Comisión del medio de pago (%)", type: "number", ph: "Ej.: 6,4" },
      { k: "tope_monotributo", label: "Tope anual de la categoría del Monotributo", type: "money", ph: "Lo carga Diego cuando lo tenga" },
    ];
    var grid = el("div", { class: "x-fields", style: "grid-template-columns:repeat(3,1fr)" });
    var ins = fields.map(function (f) { var n = HQ.input(f, HQ.set(f.k)); grid.appendChild(HQ.field(f, n)); return n; });
    sp.appendChild(grid);
    var sum = el("p", { class: "x-mut", style: "margin-top:12px" });
    function upd() {
      var vals = ins.slice(0, 3).map(function (n) { return n.value.trim(); });
      var t = vals.reduce(function (s, x) { return s + HQ.num(x); }, 0);
      sum.textContent = vals.some(function (x) { return !x; }) ? "Configurá los porcentajes: tienen que sumar 100%." : Math.abs(t - 100) < 0.01 ? "Los frascos suman 100%." : "Los frascos suman " + HQ.pct(t) + ": tienen que sumar 100%.";
      sum.className = Math.abs(t - 100) < 0.01 ? "x-mut" : "x-red";
    }
    ins.slice(0, 3).forEach(function (n) { n.addEventListener("input", upd); });
    upd();
    sp.appendChild(sum);
    var serr = el("p", { class: "x-red", role: "alert" });
    var b = HQ.btn("Guardar ajustes", function () {
      var out = HQ.readAll(ins, serr);
      if (!out) return;
      b.disabled = true;
      HQ.run("guardar_ajustes", out, HQ.SAVED).then(function () { b.disabled = false; });
    }, "primary");
    sp.appendChild(serr);
    sp.appendChild(el("div", { class: "x-row", style: "margin-top:16px" }, b, el("button", { type: "button", class: "x-btn x-btn--ghost", text: "Cancelar", onclick: function () { HQ.render(); } })));
    v.appendChild(sp);
    var gp = HQ.panel("Guía de bienvenida");
    gp.appendChild(el("p", { class: "x-psub", text: "Los 4 pasos que aparecen la primera vez que abrís la app." }));
    gp.appendChild(HQ.btn("Ver la guía de nuevo", function () { HQ.tour(); }));
    v.appendChild(gp);
    v.appendChild(dataPanel());
  };
})();
