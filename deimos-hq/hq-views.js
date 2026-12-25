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
  HQ.views.inicio = function (v) {
    var prof = HQ.state.profile;
    var alerts = HQ.alerts();
    var g = el("div", { class: "x-grid" });
    v.appendChild(g);

    var ap = HQ.panel("Alertas", HQ.tag(alerts.length + " activas", "out"));
    ap.classList.add("x-c7");
    var al = el("div", { class: "x-stack" });
    if (!alerts.length) al.appendChild(HQ.empty("Todo en orden. No hay nada vencido ni pendiente de respuesta.", true));
    alerts.forEach(function (a) {
      var row = el("div", { class: "x-alert" + (a.level === "red" ? " is-red" : ""), tabindex: "0", role: "button" },
        HQ.icon("alert", "x-alert__ic"), el("span", { text: a.text }), HQ.respTag(a.resp));
      var go = function () { HQ.go(a.go[0], a.go[1]); };
      row.addEventListener("click", go);
      row.addEventListener("keydown", function (e) { if (e.key === "Enter") go(); });
      al.appendChild(row);
    });
    ap.appendChild(al);
    g.appendChild(ap);

    var right = el("div", { class: "x-c5 x-stack", style: "gap:20px;align-content:start" });
    g.appendChild(right);
    var pp = HQ.panel("Pendientes por persona");
    var pg = el("div", { class: "x-grid", style: "gap:12px" });
    ["Tobías", "Diego"].forEach(function (p) {
      var n = HQ.list("tarea").filter(function (t) { return t.estado !== "listo" && (t.responsable === p || t.responsable === "Ambos"); }).length;
      var na = alerts.filter(function (a) { return a.resp === p || a.resp === "Ambos"; }).length;
      var b = el("button", { type: "button", class: "x-dropcard x-c6", onclick: function () { HQ.taskFilter = null; HQ.setProfile(p, true); HQ.go("tareas"); } },
        el("span", { class: "x-lab", text: p }), el("span", { class: "x-big", text: String(n) }), el("span", { class: "x-mut", text: p + ": " + n + " pendientes · " + na + " alertas" }));
      pg.appendChild(b);
    });
    pp.appendChild(pg);
    right.appendChild(pp);

    var j = HQ.jars();
    var cp = HQ.panel("Caja", HQ.btn("Ver finanzas", function () { HQ.go("finanzas"); }, "ghost sm"));
    cp.appendChild(el("div", { class: "x-kv" }, el("span", { class: "x-lab", text: "Total en caja" }), el("span", { class: "x-big", text: HQ.money(j.total) })));
    var jg = el("div", { class: "x-grid", style: "gap:10px;margin-top:14px" });
    HQ.JARS.forEach(function (k) { jg.appendChild(el("div", { class: "x-c4 x-stepc" }, el("span", { class: "x-lab", text: k }), el("span", { class: "x-num", text: j.ok ? HQ.money(j[k]) : "—" }))); });
    cp.appendChild(jg);
    if (!j.ok) cp.appendChild(el("p", { class: "x-mut", style: "margin-top:10px", text: "Configurá los porcentajes de los frascos en Ajustes." }));
    right.appendChild(cp);

    var active = HQ.list("drop").filter(function (d) { return d.estado !== "cerrado"; }).sort(function (a, b) { return HQ.num(b.numero) - HQ.num(a.numero); })[0];
    var dp = HQ.panel("Drop activo", active ? HQ.btn("Abrir ficha", function () { HQ.go("drops", null, { drop: active.id }); }, "ghost sm") : null);
    dp.classList.add("x-c6");
    if (!active) dp.appendChild(HQ.empty("Todavía no hay un drop activo.", true));
    else {
      dp.appendChild(el("div", { class: "x-row", style: "margin-bottom:14px" }, el("span", { class: "x-dropno", text: String(active.numero || "").padStart(2, "0") }),
        el("div", null, el("p", { class: "x-h3", text: active.nombre }), el("p", { class: "x-lab", text: (active.codigo || "") + " · " + (active.estado || "") }))));
      dp.appendChild(HQ.dropStages(active));
    }
    g.appendChild(dp);

    var op = HQ.panel("Objetivos", HQ.btn("+ Objetivo", function () { HQ.openObj(); }, "sm"));
    op.classList.add("x-c6");
    var objs = HQ.list("objetivo");
    if (!objs.length) op.appendChild(HQ.empty("Sin objetivos cargados."));
    objs.forEach(function (o) {
      var cur = HQ.objValue(o), meta = HQ.num(o.meta);
      var f = o.formato === "dinero" ? HQ.money : HQ.int;
      var row = el("div", { class: "x-stack", style: "gap:6px;margin-bottom:14px;cursor:pointer", tabindex: "0", role: "button", onclick: function () { HQ.openObj(o); } },
        el("div", { class: "x-row" }, el("span", { class: "x-h3", text: o.nombre }), el("span", { class: "x-sp", style: "flex:1" }),
          el("span", { class: "x-num", text: f(cur) + " / " + f(meta) }), o.auto ? HQ.tag("auto", "out") : null),
        HQ.bar(meta ? cur / meta : 0));
      row.addEventListener("keydown", function (e) { if (e.key === "Enter") HQ.openObj(o); });
      op.appendChild(row);
    });
    g.appendChild(op);
  };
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
        var late = t.fecha && t.estado !== "listo" && HQ.daysUntil(t.fecha) < 0;
        var prov = HQ.get("proveedor", t.proveedor);
        return el("article", { class: "x-card" + (late ? " is-alert" : "") },
          el("p", { class: "x-h3", text: t.titulo }),
          el("div", { class: "x-meta" },
            t.prioridad === "alta" ? HQ.tag("Alta", "white") : HQ.tag(t.prioridad || "media", "out"),
            t.tipo && t.tipo !== "tarea" ? HQ.tag(t.tipo, "out") : null,
            HQ.respTag(t.responsable),
            t.fecha ? el("span", { class: late ? "x-red" : null, text: HQ.date(t.fecha) }) : null),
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
        { h: "Etapa", f: function (x) { return HQ.tag(st[x.estado] || x.estado, x.estado === "elegido" ? "white" : "out"); } },
      ], HQ.list("proveedor"), HQ.openProv));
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
  var ci = collapseBtn.querySelector(".x-ic");
  HQ.clear(ci); if (HQ.icon) ci.appendChild(HQ.icon("collapse"));
  document.addEventListener("DOMContentLoaded", function () {
    if (window.Hark && window.Hark.app && HQ.mode !== "hark") { HQ.mode = "hark"; HQ.backend = window.Hark.app; HQ.live = true; }
    if (!HQ.live) return HQ.render();
    HQ.load().then(function () { if (HQ.list("proveedor").length) HQ.backend.run("sincronizar", {}).then(function (r) { if (r && r.outcome === "saved" && r.data && r.data.items) { HQ.data = r.data; HQ.render(); } }).catch(function () {}); });
  });
})();
