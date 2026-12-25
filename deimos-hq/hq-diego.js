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
      fields: [{ k: "fecha", label: "Fecha y hora", type: "datetime", def: HQ.today() + "T" + new Date().toTimeString().slice(0, 5) }, { k: "cliente", label: "Cliente" },
        { k: "canal", label: "Canal", type: "select", opts: CANAL, def: "DM" }, { k: "tema", label: "Tema", type: "select", opts: TEMA, def: "consulta" },
        { k: "estado", label: "Estado", type: "select", opts: CST, def: "abierto" }, { k: "pedido", label: "Pedido", type: "select", opts: pedOpts() },
        { k: "talle_pedido", label: "Talle pedido (cambio)", type: "select", opts: [["", "—"]].concat(HQ.SIZES) },
        { k: "producto", label: "Producto (para ver stock)", type: "select", opts: [["", "Automático"]].concat(HQ.list("producto").map(function (p) { return [p.id, p.nombre]; })) },
        { k: "responsable", label: "Responsable", type: "select", opts: HQ.PEOPLE, def: "Diego" },
        { k: "source", label: "Origen", type: "select", opts: SOURCES, def: "manual" },
        { k: "notas", label: "Notas", type: "textarea" }],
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
    v.appendChild(el("div", { class: "x-row" }, HQ.filter([["abiertas", "Sin resolver"], ["todas", "Todas"]], HQ.atFilter, function (x) { HQ.atFilter = x; HQ.render(); }),
      el("span", { style: "flex:1" }), HQ.btn("+ Consulta", function () { HQ.openConsulta(); }, "white")));
    var p = HQ.panel("Bandeja");
    function late(c) { return c.estado === "abierto" && c.fecha && HQ.hoursSince(c.fecha) > 24; }
    p.appendChild(rows.length ? HQ.table([
      { h: "Fecha", f: function (c) { return late(c) ? HQ.chip(HQ.date(c.fecha) + " · " + Math.floor(HQ.hoursSince(c.fecha)) + " h", "amber", "Sin responder hace más de 24 h") : HQ.date(c.fecha); } }, { h: "Cliente", f: function (c) { return c.cliente; } },
      { h: "Canal", f: function (c) { return HQ.tag(c.canal || "", "out"); } }, { h: "Tema", f: function (c) { return c.tema; } },
      { h: "Estado", f: function (c) { var s = c.estado || "abierto"; return s === "resuelto" ? HQ.chip("Resuelto", "green") : s === "abierto" && late(c) ? HQ.chip("Abierto", "amber") : HQ.tag(s, s === "abierto" ? "white" : null); } },
      { h: "Pedido", f: function (c) { var o = HQ.get("pedido", c.pedido); return o ? "#" + o.numero : ""; } },
      { h: "Stock talle", f: function (c) { if (c.tema !== "cambio de talle" || !c.talle_pedido) return ""; var s = stockFor(c.talle_pedido, c.pedido, c.producto); var txt = c.talle_pedido + ": " + (s == null ? "sin dato" : s); return s != null && s <= 2 ? HQ.chip(txt, "amber", "Stock bajo") : el("span", { text: txt }); } },
    ], rows, HQ.openConsulta, function (c) { return late(c) ? "amber" : null; }) : HQ.empty("Bandeja vacía. Nadie está esperando respuesta.", true));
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
      fields: [{ k: "numero", label: "Pedido #", def: String(n) }, { k: "cliente", label: "Cliente" },
        { k: "drop", label: "Drop", type: "select", opts: HQ.dropOpts(), def: (HQ.list("drop")[0] || {}).id }, { k: "talle", label: "Talle", type: "select", opts: HQ.SIZES, def: "M" },
        { k: "precio", label: "Precio", type: "money", def: (HQ.list("drop")[0] || {}).precio },
        { k: "estado", label: "Estado del envío", type: "select", opts: OST, def: "pagado" },
        { k: "sena_pagada", label: "Seña 50% pagada", type: "check" }, { k: "fecha_pago", label: "Fecha de pago de la seña", type: "date", def: HQ.today() },
        { k: "saldo_pagado", label: "Saldo pagado", type: "check" }, { k: "fecha_saldo", label: "Fecha de pago del saldo", type: "date" },
        { k: "transporte", label: "Empresa de envío", def: emp || "" }, { k: "tracking", label: "Número de seguimiento" },
        { k: "factura_numero", label: "Factura C número" }, { k: "factura_fecha", label: "Fecha de factura", type: "date" },
        { k: "source", label: "Origen", type: "select", opts: SOURCES, def: "manual" }, { k: "notas", label: "Notas", type: "textarea" }],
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
    v.appendChild(el("div", { class: "x-row" }, tabs, el("span", { style: "flex:1" }),
      el("span", { class: "x-mut", text: "Empresa: " + (HQ.set("empresa_logistica") || "a elegir") }), HQ.btn("+ Pedido", function () { HQ.openPedido(); }, "white")));
    if (HQ.logTab === "pedidos") {
      var rows = HQ.list("pedido");
      var preventas = rows.filter(function (o) { return o.sena_pagada; }).length;
      var cob = rows.reduce(function (s, o) { return s + HQ.paid(o); }, 0);
      var pend = rows.reduce(function (s, o) { return s + (o.saldo_pagado ? 0 : HQ.num(o.precio) - (o.sena_pagada ? Math.round(HQ.num(o.precio) / 2) : 0)); }, 0);
      var s = el("div", { class: "x-grid" });
      [["Preventas con seña", HQ.int(preventas)], ["Cobrado", HQ.money(cob)], ["Saldo por cobrar", HQ.money(pend)]].forEach(function (k) {
        s.appendChild(el("div", { class: "x-panel x-c4" }, el("p", { class: "x-lab", text: k[0] }), el("p", { class: "x-big", text: k[1] })));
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
      fields: [{ k: "fecha", label: "Fecha", type: "date", def: HQ.today() }, { k: "tipo", label: "Tipo", type: "select", opts: [["ingreso", "Ingreso"], ["egreso", "Egreso"]], def: "egreso" },
        { k: "concepto", label: "Concepto", wide: true }, { k: "categoria", label: "Categoría", type: "select", opts: CAT, def: "proveedor" }, { k: "monto", label: "Monto", type: "money" },
        { k: "frasco", label: "Sale del frasco (egresos)", type: "select", opts: [["", "Según categoría"], ["Taller", "Taller"], ["Pauta", "Pauta"], ["Ganancia", "Ganancia"]] },
        { k: "responsable", label: "Responsable", type: "select", opts: HQ.PEOPLE, def: "Diego" },
        { k: "source", label: "Origen", type: "select", opts: SOURCES, def: "manual" }],
      extra: function (it) { return it && it.auto ? el("p", { class: "x-mut", text: "Movimiento automático: se actualiza desde su origen (Meta Ads, pedidos o impuestos)." }) : el("span"); },
    });
  };
  HQ.finMonth = null;
  HQ.views.finanzas = function (v) {
    var p = HQ.jarPcts();
    var all = HQ.jars();
    if (!p.ok) v.appendChild(el("p", { class: "x-banner x-row" }, HQ.icon("alert", "x-ic-red"), "Configurá los porcentajes de los frascos en Ajustes (Taller + Pauta + Ganancia = 100%). ", el("button", { type: "button", class: "x-btn x-btn--sm", onclick: function () { HQ.go("ajustes"); } }, HQ.icon("ajustes"), "Ir a Ajustes")));
    var g = el("div", { class: "x-grid" });
    g.appendChild(el("div", { class: "x-panel x-c3" }, el("p", { class: "x-lab", text: "Caja total" }), el("p", { class: "x-big", text: HQ.money(all.total) }), el("small", { class: "x-mut", text: "Ingresos " + HQ.money(all.ingresos) + " · Egresos " + HQ.money(all.egresos) })));
    HQ.JARS.forEach(function (j) {
      g.appendChild(el("div", { class: "x-panel x-c3" }, el("p", { class: "x-lab", text: "Frasco " + j + (p.ok ? " · " + p[j] + "%" : "") }), el("p", { class: "x-big", text: p.ok ? HQ.money(all[j]) : "—" }), el("small", { class: "x-mut", text: "Salió " + HQ.money(all.egJar[j]) })));
    });
    v.appendChild(g);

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
    var mp = HQ.panel("Movimientos", el("div", { class: "x-row" }, msel, HQ.btn("+ Movimiento", function () { HQ.openMov(); }, "white")));
    mp.classList.add("x-c8");
    mp.appendChild(rows.length ? HQ.table([
      { h: "Fecha", f: function (m) { return HQ.date(m.fecha); } }, { h: "Concepto", f: function (m) { return m.concepto; } },
      { h: "Categoría", f: function (m) { return HQ.tag(m.categoria || "otro", "out"); } }, { h: "Resp.", f: function (m) { return m.responsable; } },
      { h: "Monto", r: 1, f: function (m) { return el("span", { class: m.tipo === "egreso" ? "x-mut" : null, text: (m.tipo === "egreso" ? "− " : "+ ") + HQ.money(m.monto) }); } },
      { h: "", f: function (m) { return m.auto ? HQ.tag("auto", "out") : m.source && m.source !== "manual" ? HQ.tag(m.source, "out") : ""; } },
    ], rows, HQ.openMov) : HQ.empty("Sin movimientos este mes.", true));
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
      title: t ? "Editar obligación" : "Nueva obligación", kind: "impuesto", item: t,
      fields: [{ k: "concepto", label: "Concepto", wide: true }, { k: "vencimiento", label: "Vence", type: "date" }, { k: "monto", label: "Monto", type: "money" },
        { k: "pagado", label: "Pagado", type: "check", hint: "Al marcarlo entra como egreso en Finanzas" }, { k: "fecha_pago", label: "Fecha de pago", type: "date" }],
    });
  };
  HQ.views.admin = function (v) {
    var bills = HQ.billables();
    var pending = bills.filter(function (b) { return !b.factura; });
    var month = HQ.today().slice(0, 7);
    var mTot = bills.filter(function (b) { return b.factura && String(b.ffecha || "").slice(0, 7) === month; }).reduce(function (s, b) { return s + b.monto; }, 0);
    var y = HQ.invoiced12();
    var tope = HQ.num(HQ.set("tope_monotributo"));
    var g = el("div", { class: "x-grid" });
    g.appendChild(el("div", { class: "x-panel x-c3" }, el("p", { class: "x-lab", text: "Facturado este mes" }), el("p", { class: "x-big", text: HQ.money(mTot) })));
    g.appendChild(el("div", { class: "x-panel x-c3" }, el("p", { class: "x-lab", text: "Pendiente de facturar" }), el("p", { class: "x-big", text: HQ.money(pending.reduce(function (s, b) { return s + b.monto; }, 0)) }), el("small", { class: "x-mut", text: pending.length + " cobros" })));
    var tp = el("div", { class: "x-panel x-c6 x-stack" }, el("div", { class: "x-row" }, el("p", { class: "x-lab", text: "Últimos 12 meses vs. tope del Monotributo · titular Diego" })));
    if (tope > 0) {
      var r = y / tope;
      tp.appendChild(el("div", { class: "x-row" }, el("span", { class: "x-big", text: HQ.money(y) }), el("span", { class: "x-mut", text: "de " + HQ.money(tope) + " · " + HQ.pct(r * 100) })));
      var tl = r >= 0.9 ? "red" : r >= 0.8 ? "amber" : "green";
      var tb = HQ.bar(r, false); tb.classList.add("x-bar--" + tl); tp.appendChild(tb);
      if (r >= 0.8) tp.appendChild(el("p", { class: "x-row" }, HQ.chip(r >= 0.9 ? "Urgente: pasaste el 90% del tope" : "Atención: pasaste el 80% del tope", tl), el("span", { class: "x-mut", text: "Revisá la recategorización." })));
    } else tp.appendChild(el("p", null, el("span", { class: "x-big", text: HQ.money(y) }), el("br"), el("span", { class: "x-mut", text: "Cargá el tope de tu categoría en Ajustes para ver la barra." })));
    g.appendChild(tp);
    v.appendChild(g);

    var pp = HQ.panel("Pendiente de facturar");
    if (!pending.length) pp.appendChild(HQ.empty("Nada para facturar. Cada venta o preventa pagada aparece acá hasta que cargues la Factura C."));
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
            HQ.save(b.kind, { id: b.item.id, factura_numero: n.value.trim(), factura_fecha: fd }, "Factura cargada");
          });
          n.addEventListener("keydown", function (e) { if (e.key === "Enter") go.click(); });
          return el("div", { class: "x-row", style: "flex-wrap:nowrap" }, n, d, go);
        } },
      ], pending));
    }
    v.appendChild(pp);

    var taxes = HQ.list("impuesto").slice().sort(function (a, b) { return String(a.vencimiento || "9").localeCompare(String(b.vencimiento || "9")); });
    var ip = HQ.panel("Obligaciones", HQ.btn("+ Obligación", function () { HQ.openTax(); }, "white"));
    function due(t) { var l = t.vencimiento ? HQ.dueLevel(t.vencimiento, t.pagado) : null; return l === "red" || l === "amber" ? l : null; }
    ip.appendChild(taxes.length ? HQ.table([
      { h: "Concepto", f: function (t) { return t.concepto; } },
      { h: "Vence", f: function (t) { return t.pagado ? HQ.chip("Pagado " + HQ.date(t.fecha_pago || t.vencimiento), "green") : HQ.dueChip(t.vencimiento); } },
      { h: "Monto", r: 1, f: function (t) { return HQ.money(t.monto); } },
      { h: "Pagado", f: function (t) {
        var c = el("input", { type: "checkbox", class: "x-check", checked: !!t.pagado, "aria-label": "Pagado" });
        c.addEventListener("change", function () { c.disabled = true; HQ.save("impuesto", { id: t.id, pagado: c.checked, fecha_pago: c.checked ? HQ.today() : "" }, c.checked ? "Pagado: entró como egreso" : "Marcado sin pagar"); });
        return c;
      } },
    ], taxes, HQ.openTax, due) : HQ.empty("Sin obligaciones cargadas.", true));
    v.appendChild(ip);
    if (HQ.state.focus) { var t = HQ.get("impuesto", HQ.state.focus); HQ.state.focus = null; if (t) HQ.openTax(t); }
  };

  /* ---------- Conexiones y ajustes ---------- */
  var CONNS = [
    ["Escalafy", "Llena Meta Ads con gasto, ventas, ROAS real y ganancia.", "ads"],
    ["Shopify", "Órdenes, productos y stock: trae pedidos y stock por talle a Pedidos, Logística y Tienda.", "tienda"],
    ["Meta / Instagram", "Trae vistas, guardados, compartidos y envíos de cada reel.", "contenido"],
    ["Empresa de logística", "Completa el seguimiento de cada envío. Empresa a elegir.", "logistica"],
    ["Mercado Pago", "Registra los cobros como ingresos en Finanzas.", "finanzas"],
  ];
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
    var p = HQ.panel("Conexiones", HQ.icon("conexiones", "x-ic-lg"));
    var cg = el("div", { class: "x-conn" });
    CONNS.forEach(function (c) {
      cg.appendChild(el("div", { class: "x-stepc" }, el("div", { class: "x-row" }, HQ.icon(c[2], "x-ic-lg"), el("span", { class: "x-h3", text: c[0] }), el("span", { style: "flex:1" }), HQ.tag("Sin conectar", "out")), el("p", { class: "x-mut", text: c[1] })));
    });
    p.appendChild(cg);
    p.appendChild(el("p", { class: "x-mut", style: "margin-top:12px", text: "Cada fila guarda su origen (manual o el nombre de la conexión), así los datos importados entran sin cambiar la app." }));
    v.appendChild(p);

    var sp = HQ.panel("Ajustes", HQ.icon("ajustes", "x-ic-lg"));
    var fields = [
      { k: "pct_taller", label: "Frasco Taller %", type: "number", ph: "Sin definir" }, { k: "pct_pauta", label: "Frasco Pauta %", type: "number", ph: "Sin definir" },
      { k: "pct_ganancia", label: "Frasco Ganancia %", type: "number", ph: "Sin definir" },
      { k: "margen", label: "Margen por defecto %", type: "number" }, { k: "comision", label: "Comisión de pago %", type: "number", ph: "Completar" },
      { k: "tope_monotributo", label: "Tope de la categoría del Monotributo (12 meses)", type: "money", ph: "Lo carga Diego" },
      { k: "empresa_logistica", label: "Empresa de logística", ph: "A elegir" },
    ];
    var grid = el("div", { class: "x-fields", style: "grid-template-columns:repeat(3,1fr)" });
    var ins = fields.map(function (f) { var n = HQ.input(f, HQ.set(f.k)); grid.appendChild(el("div", { class: "x-field" }, el("label", { class: "x-lab", for: n.id, text: f.label }), n)); return n; });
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
    var b = HQ.btn("Guardar ajustes", function () {
      var out = {};
      ins.forEach(function (n) { out[n._f.k] = HQ.readInput(n); });
      b.disabled = true;
      HQ.run("guardar_ajustes", out, "Ajustes guardados").then(function () { b.disabled = false; });
    }, "white");
    sp.appendChild(el("div", { class: "x-row", style: "margin-top:12px" }, b));
    v.appendChild(sp);
    v.appendChild(dataPanel());
  };
})();
