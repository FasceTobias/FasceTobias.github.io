/* deimos HQ: shell, router and the General sections. */
(function () {
  "use strict";
  var HQ = window.HQ, el = HQ.el;
  HQ.views = {};
  var SECTIONS = [
    ["inicio", "Inicio", "general", "inicio"], ["tareas", "Tareas", "general", "tareas"], ["calendario", "Calendario", "general", "calendario"],
    ["drops", "Drops", "general", "drops"], ["biblioteca", "Biblioteca", "general", "biblioteca"],
    ["fabrica", "Fábrica", "Tobías", "fabrica"], ["tienda", "Tienda y web", "Tobías", "tienda"], ["ads", "Meta Ads", "Tobías", "ads"], ["contenido", "Instagram y contenido", "Tobías", "contenido"],
    ["atencion", "Atención al cliente", "Diego", "atencion"], ["logistica", "Logística y pedidos", "Diego", "logistica"],
    ["finanzas", "Finanzas y caja", "Diego", "finanzas"], ["admin", "Admin e impuestos", "Diego", "impuestos"],
    ["ajustes", "Conexiones y ajustes", "all", "conexiones"],
  ];
  HQ.SECTIONS = SECTIONS;
  function sec(id) { return SECTIONS.filter(function (s) { return s[0] === id; })[0]; }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  HQ.state = { profile: store("deimos-perfil") || "general", view: store("deimos-vista") || "inicio", drop: null, focus: null };
  if (["general", "Tobías", "Diego"].indexOf(HQ.state.profile) < 0) HQ.state.profile = "general";
  if (!sec(HQ.state.view) || !allowed(HQ.state.view, HQ.state.profile)) HQ.state.view = "inicio";

  function allowed(id, prof) { var s = sec(id); return s && (s[2] === "general" || s[2] === "all" || s[2] === prof); }
  HQ.go = function (view, focus, extra) {
    var s = sec(view);
    if (!s) return;
    if (!allowed(view, HQ.state.profile)) HQ.setProfile(s[2], true);
    HQ.state.view = view; HQ.state.focus = focus || null;
    HQ.state.drop = extra && extra.drop ? extra.drop : null;
    store("deimos-vista", view);
    HQ.closeDrawer();
    HQ.render();
    document.getElementById("main").scrollTop = 0;
  };
  HQ.setProfile = function (p, quiet) {
    HQ.state.profile = p; store("deimos-perfil", p);
    if (!allowed(HQ.state.view, p)) HQ.state.view = "inicio";
    if (!quiet) HQ.render();
  };

  function renderShell() {
    var prof = HQ.state.profile;
    [].forEach.call(document.querySelectorAll("#profiles button"), function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-p") === prof)); });
    var nav = HQ.clear(document.getElementById("nav"));
    var alerts = HQ.alerts();
    var groups = [["general", "General"]];
    if (prof !== "general") groups.push([prof, prof]);
    groups.push(["all", "Ajustes"]);
    groups.forEach(function (g) {
      nav.appendChild(el("p", { class: "x-navgroup x-lab", text: g[1] }));
      SECTIONS.filter(function (s) { return s[2] === g[0]; }).forEach(function (s) {
        var n = s[0] === "inicio" ? alerts.length : s[0] === "tareas" ? HQ.list("tarea").filter(function (t) { return t.estado !== "listo" && HQ.forProfile(t.responsable, prof === "general" ? "todos" : prof); }).length : 0;
        nav.appendChild(el("button", { type: "button", "aria-current": HQ.state.view === s[0] ? "page" : null, title: s[1], onclick: function () { HQ.go(s[0]); } },
          el("span", { class: "x-ic", "aria-hidden": "true" }, HQ.icon(s[3])), el("span", { class: "x-lbl", text: s[1] }), n ? el("span", { class: "x-badge", text: String(n) }) : null));
      });
    });
    var s = sec(HQ.state.view);
    document.getElementById("title").textContent = HQ.state.view === "drops" && HQ.state.drop && HQ.get("drop", HQ.state.drop) ? "Ficha del drop" : s[1];
    document.getElementById("crumb").textContent = s[2] === "general" ? "General" : s[2] === "all" ? "Ambos perfiles" : s[2];
    document.getElementById("today").textContent = "Hoy " + HQ.date(HQ.today());
    document.getElementById("app").classList.toggle("is-inicio", HQ.state.view === "inicio");
    HQ.clear(document.getElementById("topact"));
  }
  HQ.topAction = function (node) { document.getElementById("topact").appendChild(node); };

  HQ.render = function () {
    renderShell();
    var v = HQ.clear(document.getElementById("view"));
    var fn = HQ.views[HQ.state.view] || HQ.views.inicio;
    fn(v);
  };

  /* ---------- shared drawers ---------- */
  var TASK_ST = [["pendiente", "Pendiente"], ["haciendo", "Haciendo"], ["esperando", "Esperando proveedor"], ["listo", "Listo"]];
  var TIPOS = [["tarea", "Tarea"], ["reunión", "Reunión"], ["contenido", "Contenido"], ["drop", "Drop"]];
  var PRIOS = [["alta", "Alta"], ["media", "Media"], ["baja", "Baja"]];
  HQ.TASK_ST = TASK_ST;
  HQ.openTask = function (t) {
    t = t || {};
    HQ.drawer({
      title: t.id ? "Editar tarea" : "Nueva tarea", kind: "tarea", item: t,
      fields: [
        { k: "titulo", label: "Título", wide: true },
        { k: "estado", label: "Estado", type: "select", opts: TASK_ST, def: "pendiente" },
        { k: "fecha", label: "Vence", type: "date" },
        { k: "prioridad", label: "Prioridad", type: "select", opts: PRIOS, def: "media" },
        { k: "tipo", label: "Tipo", type: "select", opts: TIPOS, def: "tarea" },
        { k: "responsable", label: "Responsable", type: "select", opts: HQ.PEOPLE, def: HQ.state.profile === "general" ? "Ambos" : HQ.state.profile },
        { k: "drop", label: "Drop", type: "select", opts: HQ.dropOpts() },
        { k: "proveedor", label: "Proveedor", type: "select", opts: HQ.provOpts(), wide: true },
        { k: "notas", label: "Notas", type: "textarea" },
      ],
    });
  };
  var PROV_ST = [["contactar", "Contactar"], ["cotizando", "Cotizando"], ["muestra", "Muestra"], ["elegido", "Elegido"], ["descartado", "Descartado"]];
  HQ.PROV_ST = PROV_ST;
  HQ.openProv = function (p) {
    p = p || {};
    HQ.drawer({
      title: p.id ? p.nombre : "Nuevo proveedor", kind: "proveedor", item: p,
      fields: [
        { k: "nombre", label: "Nombre", wide: true },
        { k: "rubro", label: "Qué hace", wide: true },
        { k: "zona", label: "Zona" },
        { k: "whatsapp", label: "WhatsApp" },
        { k: "minimo", label: "Mínimo" },
        { k: "cotizacion", label: "Última cotización por unidad", type: "money" },
        { k: "ultimo_contacto", label: "Último contacto", type: "date" },
        { k: "estado", label: "Etapa", type: "select", opts: PROV_ST, def: "contactar" },
        { k: "responsable", label: "Responsable", type: "select", opts: HQ.PEOPLE, def: "Tobías" },
        { k: "notas", label: "Notas", type: "textarea" },
      ],
    });
  };
  HQ.wa = function (num) {
    var d = String(num || "").replace(/\D/g, "");
    if (!d) return null;
    if (d.length === 10) d = "549" + d;
    return el("a", { class: "x-link", href: "https://wa.me/" + d, target: "_blank", rel: "noopener", text: num });
  };

  /* ---------- Inicio ---------- */
  /* Inicio: the visual command center. One status tile per area, then the drop stepper, the jars,
     the objective rings and the next 7 days, all in one screen. */
  var NS = "http://www.w3.org/2000/svg";
  function svgEl(tag, attrs) { var n = document.createElementNS(NS, tag); Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); }); return n; }
  function worst(list) { return list.some(function (a) { return a.level === "red"; }) ? "red" : list.length ? "amber" : "green"; }
  var LEVEL_TXT = { red: "Urgente", amber: "Atención", green: "OK" };
  HQ.activeDrop = function () { return HQ.list("drop").filter(function (d) { return d.estado !== "cerrado"; }).sort(function (a, b) { return HQ.num(b.numero) - HQ.num(a.numero); })[0] || null; };

  HQ.views.inicio = function (v) {
    var alerts = HQ.alerts();
    var active = HQ.activeDrop();
    var j = HQ.jars();
    /* Items that are not alerts of a section but still colour a tile and count in the summary. */
    var extra = [];
    if (active) {
      [["fecha_muestra", "Muestra"], ["fecha_produccion", "Producción"], ["fecha_lanzamiento", "Lanzamiento"]].forEach(function (k) {
        var dt = active[k[0]]; if (!dt) return;
        var d = HQ.daysUntil(dt);
        if (d >= 0 && d <= 2) extra.push({ level: "amber", text: k[1] + " del " + HQ.dropName(active.id) + (d === 0 ? " es hoy" : d === 1 ? " es mañana" : " en 48 h"), resp: "Ambos", go: ["drops"], area: "drop" });
      });
    }
    if (!j.ok) extra.push({ level: "amber", text: "Los frascos no tienen porcentajes: configuralos en Ajustes", resp: "Diego", go: ["ajustes"], area: "finanzas" });
    else HQ.JARS.forEach(function (k) { if (j[k] < 0) extra.push({ level: "amber", text: "Frasco " + k + " en negativo: " + HQ.money(j[k]), resp: "Diego", go: ["finanzas"], area: "finanzas" }); });
    var all = alerts.concat(extra).sort(function (a, b) { return (a.level === "red" ? 0 : 1) - (b.level === "red" ? 0 : 1); });
    var by = {};
    all.forEach(function (a) { (by[a.area] = by[a.area] || []).push(a); });
    /* The drop tile also turns with the tasks linked to the active drop. */
    var dropTasks = active ? HQ.list("tarea").filter(function (t) { return t.drop === active.id && t.estado !== "listo" && t.fecha && HQ.daysUntil(t.fecha) <= 2; }) : [];
    var dropAl = (by.drop || []).concat(dropTasks.map(function (t) { return { level: HQ.daysUntil(t.fecha) < 0 ? "red" : "amber", text: (HQ.daysUntil(t.fecha) < 0 ? "Tarea del drop vencida: " : "Tarea del drop por vencer: ") + t.titulo }; }));

    var nRed = all.filter(function (a) { return a.level === "red"; }).length, nAmb = all.length - nRed;

    /* Summary line */
    var listBox = el("div", { class: "x-stack x-todaylist", hidden: true });
    all.forEach(function (a) {
      var row = el("div", { class: "x-alert is-" + a.level, tabindex: "0", role: "button" },
        el("span", { class: "x-st x-st--" + a.level, title: LEVEL_TXT[a.level] }), el("span", { text: a.text }), HQ.respTag(a.resp));
      var go = function () { HQ.go(a.go[0], a.go[1]); };
      row.addEventListener("click", go);
      row.addEventListener("keydown", function (e) { if (e.key === "Enter") go(); });
      listBox.appendChild(row);
    });
    var toggle = all.length ? el("button", { type: "button", class: "x-btn x-btn--ghost x-btn--sm", "aria-expanded": "false" }, "Ver la lista") : null;
    if (toggle) toggle.addEventListener("click", function () { var open = listBox.hidden; listBox.hidden = !open; toggle.setAttribute("aria-expanded", String(open)); toggle.textContent = open ? "Ocultar la lista" : "Ver la lista"; });
    v.appendChild(el("div", { class: "x-today" },
      el("span", { class: "x-today__lab", text: "Hoy:" }),
      el("span", { class: "x-st x-st--red" + (nRed ? "" : " is-zero"), text: nRed + (nRed === 1 ? " urgente" : " urgentes") }),
      el("span", { class: "x-mut", text: "·" }),
      el("span", { class: "x-st x-st--amber" + (nAmb ? "" : " is-zero"), text: nAmb + " para mirar" }),
      el("span", { class: "x-mut", text: "·" }),
      el("span", { class: "x-st x-st--green", text: "todo lo demás en orden" }),
      el("span", { style: "flex:1" }), toggle));
    v.appendChild(listBox);

    /* Tiles */
    function tile(o) {
      var lv = o.level || worst(o.alerts || []);
      var first = (o.alerts || [])[0];
      var b = el("button", { type: "button", class: "x-tile is-" + lv, title: (o.alerts || []).map(function (a) { return a.text; }).join("\n") || null, onclick: o.go },
        el("span", { class: "x-tile__head" }, el("span", { class: "x-tile__ic", "aria-hidden": "true" }, HQ.icon(o.icon)), el("span", { class: "x-tile__name", text: o.name }),
          el("span", { class: "x-tile__dot", role: "img", "aria-label": LEVEL_TXT[lv] })),
        el("span", { class: "x-tile__fig" }, el("span", { class: "x-tile__num", text: o.big }), o.unit ? el("span", { class: "x-tile__unit", text: o.unit }) : null),
        o.meter != null ? HQ.bar(o.meter, false) : null,
        el("span", { class: "x-tile__line" + (first ? " is-" + first.level : ""), text: first ? first.text + ((o.alerts || []).length > 1 ? " (+" + ((o.alerts || []).length - 1) + ")" : "") : o.ok }));
      if (o.meter != null) { var bar = b.querySelector(".x-bar"); bar.classList.add("x-bar--" + lv); }
      return b;
    }
    var tiles = el("div", { class: "x-tiles" });
    v.appendChild(tiles);

    var preventas = HQ.list("pedido").filter(function (p) { return p.sena_pagada && (!active || !p.drop || p.drop === active.id); }).length;
    var et = active ? active.etapas || {} : {};
    var stDone = HQ.STAGES.filter(function (s) { return (et[s] || {}).estado === "listo"; }).length;
    var stNow = HQ.STAGES.filter(function (s) { return (et[s] || {}).estado !== "listo"; })[0];
    tiles.appendChild(tile({ name: "Drop activo", icon: "drops", alerts: dropAl,
      big: active ? String(preventas) + (HQ.has(active.meta_preventa) ? "/" + HQ.int(active.meta_preventa) : "") : "—", unit: active ? "preventas" : "",
      ok: active ? HQ.dropName(active.id) + " · " + (active.estado || "") : "Sin drop activo",
      go: function () { HQ.go("drops", null, active ? { drop: active.id } : null); } }));

    var provs = HQ.list("proveedor").filter(function (p) { return ["contactar", "cotizando", "muestra"].indexOf(p.estado) >= 0; }).length;
    tiles.appendChild(tile({ name: "Fábrica", icon: "fabrica", alerts: by.fabrica, big: String(provs), unit: "proveedores en curso",
      ok: active ? "Etapa actual: " + (stNow || "todo listo") + " · " + stDone + "/" + HQ.STAGES.length : "Sin drop en producción", go: function () { HQ.go("fabrica"); } }));

    var prods = HQ.list("producto"), units = 0;
    prods.forEach(function (p) { HQ.SIZES.forEach(function (s) { units += HQ.num((p.stock || {})[s]); }); });
    var checks = HQ.list("tienda_check"), chDone = checks.filter(function (x) { return x.hecho; }).length;
    tiles.appendChild(tile({ name: "Tienda", icon: "tienda", alerts: by.tienda, big: HQ.int(units), unit: "unidades en stock",
      ok: prods.filter(function (p) { return p.estado === "publicado"; }).length + " publicados · armado " + chDone + "/" + checks.length, go: function () { HQ.go("tienda"); } }));

    var tg = 0, tv = 0, ti = 0;
    HQ.list("meta_ads").forEach(function (r) { tg += HQ.num(r.gasto); tv += HQ.num(r.ventas); ti += HQ.num(r.ingresos); });
    tiles.appendChild(tile({ name: "Meta Ads", icon: "ads", alerts: by.ads, big: tg ? (ti / tg).toFixed(2).replace(".", ",") : "—", unit: "ROAS",
      ok: tg ? "Gasto " + HQ.money(tg) + " · CPA " + (tv ? HQ.money(tg / tv) : "—") : "Sin pauta cargada", go: function () { HQ.go("ads"); } }));

    var next7 = HQ.list("contenido").filter(function (c) { if (!c.fecha) return false; var d = HQ.daysUntil(c.fecha); return d >= 0 && d < 7; }).sort(function (a, b) { return String(a.fecha).localeCompare(String(b.fecha)); });
    tiles.appendChild(tile({ name: "Contenido", icon: "contenido", alerts: by.contenido, big: String(next7.length), unit: "posteos en 7 días",
      ok: next7[0] ? "Próximo: " + HQ.date(next7[0].fecha) + " · " + (next7[0].formato || "") : "Nada planeado esta semana", go: function () { HQ.go("contenido"); } }));

    var open = HQ.list("consulta").filter(function (c) { return c.estado === "abierto"; }).length;
    tiles.appendChild(tile({ name: "Atención", icon: "atencion", alerts: by.atencion, big: String(open), unit: "sin responder",
      ok: "Bandeja al día", go: function () { HQ.go("atencion"); } }));

    var toShip = HQ.list("pedido").filter(function (o) { return (o.estado || "pagado") === "pagado" || o.estado === "armando"; }).length;
    var onWay = HQ.list("pedido").filter(function (o) { return o.estado === "despachado"; }).length;
    tiles.appendChild(tile({ name: "Logística", icon: "logistica", alerts: by.logistica, big: String(toShip), unit: "por despachar",
      ok: onWay + " en camino · " + (HQ.set("empresa_logistica") || "empresa a elegir"), go: function () { HQ.go("logistica"); } }));

    tiles.appendChild(tile({ name: "Finanzas", icon: "finanzas", alerts: by.finanzas, big: HQ.money(j.total), unit: "en caja",
      ok: "Ingresos " + HQ.money(j.ingresos) + " · Egresos " + HQ.money(j.egresos), go: function () { HQ.go("finanzas"); } }));

    var taxes = HQ.list("impuesto").filter(function (t) { return !t.pagado && t.vencimiento; }).sort(function (a, b) { return String(a.vencimiento).localeCompare(String(b.vencimiento)); });
    var tope = HQ.num(HQ.set("tope_monotributo")), topeR = tope > 0 ? HQ.invoiced12() / tope : null;
    tiles.appendChild(tile({ name: "Impuestos", icon: "impuestos", alerts: by.impuestos,
      big: topeR != null ? HQ.pct(topeR * 100) : taxes[0] ? HQ.money(taxes[0].monto) : "—", unit: topeR != null ? "del tope" : taxes[0] ? "próximo" : "",
      meter: topeR,
      ok: taxes[0] ? "Próximo: " + taxes[0].concepto + " · " + HQ.date(taxes[0].vencimiento) : "Sin vencimientos pendientes", go: function () { HQ.go("admin"); } }));

    var openT = HQ.list("tarea").filter(function (t) { return t.estado !== "listo"; });
    function per(p) { return openT.filter(function (t) { return t.responsable === p || t.responsable === "Ambos"; }).length; }
    tiles.appendChild(tile({ name: "Tareas", icon: "tareas", alerts: by.tareas, big: String(openT.length), unit: "abiertas",
      ok: "Tobías " + per("Tobías") + " · Diego " + per("Diego"), go: function () { HQ.taskFilter = null; HQ.go("tareas"); } }));

    /* Visual row: drop stepper, jars, objective rings */
    var g = el("div", { class: "x-grid x-glance" });
    v.appendChild(g);

    var dp = HQ.panel(active ? HQ.dropName(active.id) : "Drop activo", active ? HQ.btn("Abrir ficha", function () { HQ.go("drops", null, { drop: active.id }); }, "ghost sm") : null);
    dp.classList.add("x-c5");
    if (!active) dp.appendChild(HQ.empty("Todavía no hay un drop activo."));
    else {
      var line = el("ol", { class: "x-stepper", "aria-label": stDone + " de " + HQ.STAGES.length + " etapas listas" });
      HQ.STAGES.forEach(function (s, i) {
        var st = (et[s] || {}).estado, done = st === "listo", now = s === stNow;
        var li = el("li", { class: done ? "is-done" : now ? "is-now" : "" },
          el("button", { type: "button", class: "x-stepper__n", title: s + ": " + (st || "pendiente"), onclick: function () { HQ.fabDrop = active.id; HQ.go("fabrica"); } }, done ? HQ.icon("check") : String(i + 1)),
          el("span", { class: "x-stepper__l", text: s }));
        line.appendChild(li);
      });
      dp.appendChild(line);
      var c = HQ.cost(active);
      dp.appendChild(el("p", { class: "x-mut x-glance__foot", text: stDone + " de " + HQ.STAGES.length + " etapas · " + (c.missing.length ? "Faltan costos: " + c.missing.join(", ") : "Costo " + HQ.money(c.total) + " por prenda") }));
    }
    g.appendChild(dp);

    var jp = HQ.panel("Frascos", HQ.btn("Ver finanzas", function () { HQ.go("finanzas"); }, "ghost sm"));
    jp.classList.add("x-c3");
    var pcts = HQ.jarPcts();
    var maxJ = Math.max(1, Math.max.apply(null, HQ.JARS.map(function (k) { return j.ok ? j[k] : 0; })));
    var jars = el("div", { class: "x-jars" });
    HQ.JARS.forEach(function (k) {
      var val = j.ok ? j[k] : 0, h = j.ok ? Math.max(0, Math.min(1, val / maxJ)) : 0;
      jars.appendChild(el("button", { type: "button", class: "x-jarbox", onclick: function () { HQ.go("finanzas"); }, title: "Frasco " + k },
        el("span", { class: "x-jar" + (val < 0 ? " is-neg" : ""), role: "img", "aria-label": "Frasco " + k + ": " + (j.ok ? HQ.money(val) : "sin configurar") },
          el("span", { class: "x-jar__fill", style: "height:" + Math.round(h * 100) + "%" })),
        el("span", { class: "x-lab", text: k + (j.ok ? " " + pcts[k] + "%" : "") }),
        el("span", { class: "x-num" + (val < 0 ? " x-red" : ""), text: j.ok ? HQ.money(val) : "—" })));
    });
    jp.appendChild(jars);
    g.appendChild(jp);

    var op = HQ.panel("Objetivos", HQ.btn("+ Objetivo", function () { HQ.openObj(); }, "ghost sm"));
    op.classList.add("x-c4");
    var objs = HQ.list("objetivo");
    if (!objs.length) op.appendChild(HQ.empty("Sin objetivos cargados."));
    var rings = el("div", { class: "x-rings" });
    objs.slice(0, 4).forEach(function (o) {
      var cur = HQ.objValue(o), meta = HQ.num(o.meta), r = meta ? Math.max(0, cur / meta) : 0;
      var f = o.formato === "dinero" ? HQ.money : HQ.int;
      var C = 2 * Math.PI * 26;
      var s = svgEl("svg", { viewBox: "0 0 64 64", class: "x-ring", "aria-hidden": "true" });
      s.appendChild(svgEl("circle", { cx: "32", cy: "32", r: "26", class: "x-ring__bg" }));
      s.appendChild(svgEl("circle", { cx: "32", cy: "32", r: "26", class: "x-ring__fg" + (r >= 1 ? " is-met" : ""), "stroke-dasharray": (Math.min(1, r) * C).toFixed(1) + " " + C.toFixed(1), transform: "rotate(-90 32 32)" }));
      var b = el("button", { type: "button", class: "x-ringbox", onclick: function () { HQ.openObj(o); }, "aria-label": o.nombre + ": " + f(cur) + " de " + f(meta) },
        el("span", { class: "x-ringwrap" }, s, el("span", { class: "x-ring__pct", text: Math.round(r * 100) + "%" })),
        el("span", { class: "x-ringbox__name", text: o.nombre }),
        el("span", { class: "x-mut x-num", style: "font-size:12px", text: f(cur) + " / " + f(meta) }));
      rings.appendChild(b);
    });
    if (objs.length) op.appendChild(rings);
    if (objs.length > 4) op.appendChild(el("p", { class: "x-mut", style: "font-size:12px", text: "+" + (objs.length - 4) + " objetivos más" }));
    g.appendChild(op);

    /* Next 7 days */
    var wp = HQ.panel("Próximos 7 días", HQ.btn("Abrir calendario", function () { HQ.go("calendario"); }, "ghost sm"));
    wp.classList.add("x-c12");
    var strip = el("div", { class: "x-week" });
    var DOW = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
    var evs = weekEvents();
    var overdue = evs.filter(function (e) { return e.d < 0; });
    for (var i = 0; i < 7; i++) {
      var day = new Date(HQ.today() + "T12:00"); day.setDate(day.getDate() + i);
      var k = iso(day);
      var col = el("div", { class: "x-week__day" + (i === 0 ? " is-today" : "") },
        el("p", { class: "x-week__head" }, el("span", { class: "x-lab", text: i === 0 ? "Hoy" : i === 1 ? "Mañana" : DOW[day.getDay()] }), el("span", { class: "x-num", text: String(day.getDate()) })));
      if (i === 0 && overdue.length) col.appendChild(el("button", { type: "button", class: "x-wev is-red", onclick: function () { HQ.go("tareas"); }, title: overdue.map(function (e) { return e.text; }).join("\n") }, overdue.length + (overdue.length === 1 ? " vencida" : " vencidas")));
      var de = evs.filter(function (e) { return e.date === k; });
      de.slice(0, 3).forEach(function (e) { col.appendChild(el("button", { type: "button", class: "x-wev is-" + e.level, title: e.text, onclick: e.open, text: e.text })); });
      if (de.length > 3) col.appendChild(el("button", { type: "button", class: "x-wev x-wev--more", onclick: function () { HQ.go("calendario"); }, text: "+" + (de.length - 3) + " más" }));
      if (!de.length && !(i === 0 && overdue.length)) col.appendChild(el("span", { class: "x-week__none", text: "Libre" }));
      strip.appendChild(col);
    }
    wp.appendChild(strip);
    g.appendChild(wp);
  };
  /* What is due in the next week, coloured by state. Past and unfinished items come back as d < 0. */
  function weekEvents() {
    var ev = [];
    function add(date, text, level, open) { var dd = String(date).slice(0, 10); var d = HQ.daysUntil(dd); if (d > 6) return; if (d < 0 && level === "green") return; ev.push({ date: dd, d: d, text: text, level: d < 0 ? "red" : level, open: open }); }
    HQ.list("tarea").forEach(function (t) { if (t.fecha && t.estado !== "listo") add(t.fecha, t.titulo, HQ.dueLevel(t.fecha), function () { HQ.openTask(t); }); });
    HQ.list("impuesto").forEach(function (t) { if (t.vencimiento && !t.pagado) add(t.vencimiento, t.concepto + " " + HQ.money(t.monto), HQ.dueLevel(t.vencimiento), function () { HQ.go("admin", t.id); }); });
    HQ.list("drop").forEach(function (d) {
      [["fecha_muestra", "Muestra"], ["fecha_produccion", "Producción"], ["fecha_lanzamiento", "Lanzamiento"]].forEach(function (k) {
        if (d[k[0]] && HQ.daysUntil(d[k[0]]) >= 0) add(d[k[0]], k[1] + " · " + d.nombre, HQ.dueLevel(d[k[0]]), function () { HQ.go("drops", null, { drop: d.id }); });
      });
    });
    HQ.list("contenido").forEach(function (c) {
      if (!c.fecha || c.estado === "publicado") return;
      var lv = c.estado === "editado" ? "green" : HQ.dueLevel(c.fecha);
      add(c.fecha, (c.formato || "") + " · " + (c.idea || ""), lv, function () { HQ.openContent(c); });
    });
    var rank = { red: 0, amber: 1, green: 2 };
    ev.sort(function (a, b) { return rank[a.level] - rank[b.level]; });
    return ev;
  }
  HQ.openObj = function (o) {
    HQ.drawer({
      title: o ? "Editar objetivo" : "Nuevo objetivo", kind: "objetivo", item: o,
      fields: [
        { k: "nombre", label: "Nombre", wide: true },
        { k: "formato", label: "Formato", type: "select", opts: [["numero", "Cantidad"], ["dinero", "Pesos"]], def: "numero" },
        { k: "meta", label: "Meta", type: "number" },
        { k: "auto", label: "Valor actual", type: "select", opts: [["", "Manual"], ["preventas", "Automático: preventas con seña"], ["ventas", "Automático: total cobrado en pedidos"]] },
        { k: "actual", label: "Actual (si es manual)", type: "number" },
        { k: "drop", label: "Drop vinculado", type: "select", opts: HQ.dropOpts() },
        { k: "responsable", label: "Responsable", type: "select", opts: HQ.PEOPLE, def: "Ambos" },
      ],
    });
  };
  HQ.STAGES = ["Molde", "Muestra", "Corte", "Bordado", "Confección", "Terminación", "Listo"];
  HQ.dropStages = function (d) {
    var et = d.etapas || {};
    var done = HQ.STAGES.filter(function (s) { return (et[s] || {}).estado === "listo"; }).length;
    var box = el("div", { class: "x-stack" });
    box.appendChild(el("div", { class: "x-row" }, el("span", { class: "x-lab", text: "Fábrica" }), el("span", { style: "flex:1" }), el("span", { class: "x-num", text: done + " de " + HQ.STAGES.length + " etapas" })));
    box.appendChild(HQ.bar(done / HQ.STAGES.length));
    var row = el("div", { class: "x-row", style: "gap:6px" });
    HQ.STAGES.forEach(function (s) {
      var st = (et[s] || {}).estado;
      row.appendChild(HQ.tag(s, st === "listo" ? "white" : st === "en curso" ? null : "out"));
    });
    box.appendChild(row);
    return box;
  };

  /* ---------- Tareas ---------- */
  HQ.taskFilter = null;
  HQ.views.tareas = function (v) {
    var prof = HQ.state.profile;
    var f = HQ.taskFilter || (prof === "general" ? "todos" : prof);
    var items = HQ.list("tarea").filter(function (t) { return f === "todos" ? true : f === "Ambos" ? t.responsable === "Ambos" : t.responsable === f || t.responsable === "Ambos"; });
    v.appendChild(el("div", { class: "x-row" },
      HQ.filter([["todos", "Todos"], ["Tobías", "Tobías"], ["Diego", "Diego"], ["Ambos", "Solo Ambos"]], f, function (x) { HQ.taskFilter = x; HQ.render(); }),
      el("span", { style: "flex:1" }), HQ.btn("+ Nueva tarea", function () { HQ.openTask(); }, "white")));
    var prioOrder = { alta: 0, media: 1, baja: 2 };
    items.sort(function (a, b) { return (prioOrder[a.prioridad] || 1) - (prioOrder[b.prioridad] || 1) || String(a.fecha || "9").localeCompare(String(b.fecha || "9")); });
    v.appendChild(HQ.board({
      cols: TASK_ST, items: items, field: "estado", kind: "tarea", onOpen: HQ.openTask,
      quick: function (col, text) { return { id: HQ.uid("tarea"), titulo: text, estado: col, prioridad: "media", tipo: "tarea", responsable: f === "todos" ? "Ambos" : f, fecha: "", drop: "", proveedor: "", notas: "" }; },
      card: function (t) {
        var lv = t.fecha ? HQ.dueLevel(t.fecha, t.estado === "listo") : null;
        var prov = HQ.get("proveedor", t.proveedor);
        return el("article", { class: "x-card" + (lv === "red" ? " is-alert" : lv === "amber" ? " is-alert is-amber" : "") },
          el("p", { class: "x-h3", text: t.titulo }),
          el("div", { class: "x-meta" },
            t.prioridad === "alta" ? HQ.tag("Alta", "white") : HQ.tag(t.prioridad || "media", "out"),
            t.tipo && t.tipo !== "tarea" ? HQ.tag(t.tipo, "out") : null,
            HQ.respTag(t.responsable),
            HQ.dueChip(t.fecha, t.estado === "listo")),
          t.drop || prov ? el("div", { class: "x-meta" }, t.drop ? el("span", { text: HQ.dropName(t.drop) }) : null, prov ? el("span", { text: "· " + prov.nombre }) : null) : null);
      },
    }));
    if (HQ.state.focus) { var t = HQ.get("tarea", HQ.state.focus); HQ.state.focus = null; if (t) HQ.openTask(t); }
  };

  /* ---------- Calendario ---------- */
  HQ.cal = { mode: "mes", cursor: null };
  function calEvents() {
    var ev = [];
    HQ.list("tarea").forEach(function (t) { if (t.fecha) ev.push({ date: t.fecha.slice(0, 10), text: t.titulo, type: t.tipo || "tarea", late: t.estado !== "listo" && HQ.daysUntil(t.fecha) < 0, open: function () { HQ.openTask(t); } }); });
    HQ.list("drop").forEach(function (d) {
      [["fecha_muestra", "Muestra"], ["fecha_produccion", "Producción"], ["fecha_lanzamiento", "Lanzamiento"]].forEach(function (k) {
        if (d[k[0]]) ev.push({ date: d[k[0]].slice(0, 10), text: k[1] + " · " + d.nombre, type: "drop", open: function () { HQ.go("drops", null, { drop: d.id }); } });
      });
    });
    HQ.list("contenido").forEach(function (c) { if (c.fecha) ev.push({ date: c.fecha.slice(0, 10), text: (c.formato || "") + " · " + (c.idea || ""), type: "contenido", open: function () { HQ.openContent(c); } }); });
    return ev;
  }
  function iso(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  var MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  HQ.views.calendario = function (v) {
    var c = HQ.cal;
    if (!c.cursor) c.cursor = new Date(HQ.today() + "T12:00");
    var cur = new Date(c.cursor);
    var start, days;
    if (c.mode === "mes") {
      var first = new Date(cur.getFullYear(), cur.getMonth(), 1, 12);
      start = new Date(first); start.setDate(1 - ((first.getDay() + 6) % 7));
      days = 42;
    } else {
      start = new Date(cur); start.setDate(cur.getDate() - ((cur.getDay() + 6) % 7));
      days = 7;
    }
    function shift(n) { var d = new Date(c.cursor); if (c.mode === "mes") d.setMonth(d.getMonth() + n); else d.setDate(d.getDate() + 7 * n); c.cursor = d; HQ.render(); }
    var end = new Date(start); end.setDate(start.getDate() + days - 1);
    var label = c.mode === "mes" ? MONTHS[cur.getMonth()] + " " + cur.getFullYear() : HQ.date(iso(start)) + " al " + HQ.date(iso(end));
    v.appendChild(el("div", { class: "x-row" },
      HQ.btn("‹", function () { shift(-1); }, "sm"), HQ.btn("Hoy", function () { c.cursor = new Date(HQ.today() + "T12:00"); HQ.render(); }, "sm"), HQ.btn("›", function () { shift(1); }, "sm"),
      el("h2", { class: "x-h2", style: "margin-left:8px", text: label }), el("span", { style: "flex:1" }),
      el("div", { class: "x-legend" },
        el("span", null, el("b", { style: "background:#343434" }), "Tarea"), el("span", null, el("b", { style: "border:1px solid #fff" }), "Reunión"),
        el("span", null, el("b", { style: "border:1px dashed #A3A3A3" }), "Contenido"), el("span", null, el("b", { style: "background:#fff" }), "Drop")),
      HQ.filter([["mes", "Mes"], ["semana", "Semana"]], c.mode, function (m) { c.mode = m; HQ.render(); })));
    var ev = calEvents();
    var grid = el("div", { class: "x-cal" + (c.mode === "semana" ? " is-week" : "") });
    ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"].forEach(function (d) { grid.appendChild(el("div", { class: "x-dow x-lab", text: d })); });
    var today = HQ.today();
    for (var i = 0; i < days; i++) {
      var d = new Date(start); d.setDate(start.getDate() + i);
      var k = iso(d);
      var cell = el("div", { class: (c.mode === "mes" && d.getMonth() !== cur.getMonth() ? "is-other " : "") + (k === today ? "is-today" : "") },
        el("span", { class: "x-d x-lab", style: "justify-self:start", text: String(d.getDate()) }));
      ev.filter(function (e) { return e.date === k; }).forEach(function (e) {
        cell.appendChild(el("button", { type: "button", class: "x-ev x-ev--" + e.type + (e.late ? " is-late" : ""), title: e.text, text: e.text, onclick: e.open, style: "text-align:left" }));
      });
      grid.appendChild(cell);
    }
    var p = el("section", { class: "x-panel", style: "padding:0;overflow:hidden" }, grid);
    v.appendChild(p);
    var undated = HQ.list("tarea").filter(function (t) { return !t.fecha && t.estado !== "listo"; }).length;
    if (undated) v.appendChild(el("p", { class: "x-mut", text: undated + " tareas abiertas sin fecha no aparecen en el calendario." }));
  };

  /* ---------- Drops ---------- */
  var DROP_ST = [["idea", "Idea"], ["muestra", "Muestra"], ["producción", "Producción"], ["preventa", "Preventa"], ["lanzado", "Lanzado"], ["cerrado", "Cerrado"]];
  HQ.DROP_ST = DROP_ST;
  HQ.views.drops = function (v) {
    if (HQ.state.drop && HQ.get("drop", HQ.state.drop)) return HQ.dropSheet(v, HQ.get("drop", HQ.state.drop));
    HQ.state.drop = null;
    v.appendChild(el("div", { class: "x-row" }, el("p", { class: "x-mut", text: "Arrastrá un drop para cambiar su estado. Tocá uno para abrir su ficha." }), el("span", { style: "flex:1" }),
      HQ.btn("+ Nuevo drop", function () {
        var n = Math.max(0, Math.max.apply(null, HQ.list("drop").map(function (d) { return HQ.num(d.numero); }).concat([0]))) + 1;
        HQ.drawer({ title: "Nuevo drop", kind: "drop", item: null, fields: [
          { k: "nombre", label: "Nombre", wide: true }, { k: "numero", label: "Número", type: "number", def: n },
          { k: "estado", label: "Estado", type: "select", opts: DROP_ST, def: "idea" }, { k: "codigo", label: "Código de estilo" },
          { k: "responsable", label: "Responsable", type: "select", opts: HQ.PEOPLE, def: "Ambos" }],
          onSave: function (o) { o.talles = { S: "", M: "", L: "", XL: "" }; o.agregados = []; o.packaging = []; o.creativo = []; o.etapas = {}; return o; } });
      }, "white")));
    v.appendChild(HQ.board({
      cols: DROP_ST, items: HQ.list("drop"), field: "estado", kind: "drop",
      onOpen: function (d) { HQ.go("drops", null, { drop: d.id }); },
      card: function (d) {
        var c = HQ.cost(d);
        return el("article", { class: "x-card" },
          el("div", { class: "x-row" }, el("span", { class: "x-dropno", style: "font-size:24px", text: String(d.numero || "").padStart(2, "0") }), el("span", { class: "x-h3", text: d.nombre })),
          el("div", { class: "x-meta" }, d.codigo ? el("span", { text: d.codigo }) : null, d.precio ? el("span", { class: "x-num", text: HQ.money(d.precio) }) : null),
          el("div", { class: "x-meta" }, el("span", { text: c.missing.length ? "Faltan costos: " + c.missing.join(", ") : "Costo " + HQ.money(c.total) })));
      },
    }));
  };

  /* ---------- Biblioteca ---------- */
  HQ.libTab = "moldes";
  var LIBS = {
    moldes: { kind: "molde", label: "Moldes", fields: [{ k: "nombre", label: "Nombre", wide: true }, { k: "taller", label: "Taller / modelista" }, { k: "costo_muestra", label: "Costo de muestra (único)", type: "money" }, { k: "archivo", label: "Link al archivo", wide: true }, { k: "notas", label: "Notas", type: "textarea" }],
      cols: [{ h: "Molde", f: function (x) { return x.nombre; } }, { h: "Taller", f: function (x) { return x.taller; } }, { h: "Muestra", r: 1, f: function (x) { return HQ.has(x.costo_muestra) ? HQ.money(x.costo_muestra) : ""; } }, { h: "Archivo", f: function (x) { return x.archivo ? el("a", { class: "x-link", href: x.archivo, target: "_blank", rel: "noopener", text: "Abrir" }) : ""; } }] },
    telas: { kind: "tela", label: "Telas", fields: [{ k: "nombre", label: "Nombre", wide: true }, { k: "proveedor", label: "Proveedor" }, { k: "color", label: "Color" }, { k: "oz", label: "Peso (oz)", type: "number" }, { k: "precio_metro", label: "Precio por metro", type: "money" }, { k: "metros_prenda", label: "Metros por prenda", type: "number" }, { k: "notas", label: "Notas", type: "textarea" }],
      cols: [{ h: "Tela", f: function (x) { return x.nombre; } }, { h: "Proveedor", f: function (x) { return x.proveedor; } }, { h: "Color", f: function (x) { return x.color; } }, { h: "Oz", r: 1, f: function (x) { return HQ.has(x.oz) ? String(x.oz).replace(".", ",") : ""; } }, { h: "$/metro", r: 1, f: function (x) { return HQ.has(x.precio_metro) ? HQ.money(x.precio_metro) : ""; } }, { h: "m/prenda", r: 1, f: function (x) { return HQ.has(x.metros_prenda) ? String(x.metros_prenda).replace(".", ",") : ""; } }, { h: "Por prenda", r: 1, f: function (x) { return HQ.has(x.precio_metro) && HQ.has(x.metros_prenda) ? HQ.money(HQ.num(x.precio_metro) * HQ.num(x.metros_prenda)) : ""; } }] },
    disenos: { kind: "diseno", label: "Diseños", fields: [{ k: "nombre", label: "Nombre", wide: true }, { k: "archivo", label: "Link al archivo", wide: true }, { k: "bordador", label: "Bordador" }, { k: "colores", label: "Cantidad de colores", type: "number" }, { k: "precio_unidad", label: "Precio por unidad", type: "money" }, { k: "notas", label: "Notas", type: "textarea" }],
      cols: [{ h: "Diseño", f: function (x) { return x.nombre; } }, { h: "Bordador", f: function (x) { return x.bordador; } }, { h: "Colores", r: 1, f: function (x) { return x.colores; } }, { h: "Por unidad", r: 1, f: function (x) { return HQ.has(x.precio_unidad) ? HQ.money(x.precio_unidad) : ""; } }, { h: "Archivo", f: function (x) { return x.archivo ? el("a", { class: "x-link", href: x.archivo, target: "_blank", rel: "noopener", text: "Abrir" }) : ""; } }] },
  };
  HQ.LIBS = LIBS;
  HQ.openLib = function (key, item, after) { var L = LIBS[key]; HQ.drawer({ title: item ? item.nombre : "Nuevo · " + L.label, kind: L.kind, item: item, fields: L.fields }); };
  HQ.views.biblioteca = function (v) {
    var tab = HQ.libTab;
    var tabs = el("div", { class: "x-tabs", role: "group" });
    [["moldes", "Moldes"], ["telas", "Telas"], ["disenos", "Diseños"], ["proveedores", "Proveedores"]].forEach(function (t) {
      tabs.appendChild(el("button", { type: "button", "aria-pressed": String(tab === t[0]), text: t[1] + " (" + HQ.list(t[0] === "proveedores" ? "proveedor" : LIBS[t[0]].kind).length + ")", onclick: function () { HQ.libTab = t[0]; HQ.render(); } }));
    });
    v.appendChild(tabs);
    if (tab === "proveedores") {
      var p = HQ.panel("Proveedores", HQ.btn("+ Proveedor", function () { HQ.openProv(); }, "white"));
      var st = {}; PROV_ST.forEach(function (s) { st[s[0]] = s[1]; });
      p.appendChild(HQ.table([
        { h: "Proveedor", f: function (x) { return x.nombre; } }, { h: "Qué hace", f: function (x) { return x.rubro; } }, { h: "Zona", f: function (x) { return x.zona; } },
        { h: "WhatsApp", f: function (x) { return HQ.wa(x.whatsapp); } }, { h: "Mínimo", f: function (x) { return x.minimo; } },
        { h: "Cotización/u", r: 1, f: function (x) { return HQ.has(x.cotizacion) ? HQ.money(x.cotizacion) : ""; } },
        { h: "Etapa", f: function (x) { return HQ.provStale(x) ? HQ.chip((st[x.estado] || x.estado) + " · " + (-HQ.daysUntil(x.ultimo_contacto)) + " días sin respuesta", "amber") : HQ.tag(st[x.estado] || x.estado, x.estado === "elegido" ? "white" : "out"); } },
      ], HQ.list("proveedor"), HQ.openProv, function (x) { return HQ.provStale(x) ? "amber" : null; }));
      v.appendChild(p);
      return;
    }
    var L = LIBS[tab];
    var pn = HQ.panel(L.label, HQ.btn("+ Agregar", function () { HQ.openLib(tab); }, "white"));
    var rows = HQ.list(L.kind);
    pn.appendChild(rows.length ? HQ.table(L.cols, rows, function (x) { HQ.openLib(tab, x); }) : HQ.empty("Todavía no cargaste " + L.label.toLowerCase() + ". Agregá el primero para vincularlo a un drop.", true));
    v.appendChild(pn);
  };

  /* ---------- boot ---------- */
  document.getElementById("profiles").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) HQ.setProfile(b.getAttribute("data-p")); });
  var app = document.getElementById("app");
  if (store("deimos-menu") === "chico") app.classList.add("is-collapsed");
  document.getElementById("collapse").addEventListener("click", function () {
    app.classList.toggle("is-collapsed");
    store("deimos-menu", app.classList.contains("is-collapsed") ? "chico" : "grande");
  });
  var collapseBtn = document.getElementById("collapse");
  HQ.clear(collapseBtn); if (HQ.icon) collapseBtn.appendChild(HQ.icon("collapse"));
  function syncCollapse() { var c = app.classList.contains("is-collapsed"); collapseBtn.setAttribute("aria-label", c ? "Agrandar menú" : "Achicar menú"); collapseBtn.title = c ? "Agrandar menú" : "Achicar menú"; collapseBtn.setAttribute("aria-expanded", String(!c)); }
  syncCollapse();
  collapseBtn.addEventListener("click", syncCollapse);
  document.addEventListener("DOMContentLoaded", function () {
    if (window.Hark && window.Hark.app && HQ.mode !== "hark") { HQ.mode = "hark"; HQ.backend = window.Hark.app; HQ.live = true; }
    if (!HQ.live) return HQ.render();
    HQ.load().then(function () { if (HQ.list("proveedor").length) HQ.backend.run("sincronizar", {}).then(function (r) { if (r && r.outcome === "saved" && r.data && r.data.items) { HQ.data = r.data; HQ.render(); } }).catch(function () {}); });
  });
})();
