/* deimos HQ: shell, router and the General sections. */
(function () {
  "use strict";
  var HQ = window.HQ, el = HQ.el;
  HQ.views = {};
  var SECTIONS = [
    ["inicio", "Inicio", "general", "inicio"], ["tareas", "Tareas", "general", "tareas"], ["calendario", "Calendario", "general", "calendario"],
    ["drops", "Drops", "general", "drops"], ["objetivos", "Objetivos", "general", "check"], ["biblioteca", "Biblioteca", "general", "biblioteca"],
    ["fabrica", "Fábrica", "Tobías", "fabrica"], ["tienda", "Tienda y web", "Tobías", "tienda"], ["ads", "Meta Ads", "Tobías", "ads"], ["contenido", "Instagram y contenido", "Tobías", "contenido"],
    ["atencion", "Atención al cliente", "Diego", "atencion"], ["logistica", "Logística y pedidos", "Diego", "logistica"],
    ["finanzas", "Finanzas y caja", "Diego", "finanzas"], ["admin", "Admin e impuestos", "Diego", "impuestos"],
    ["ajustes", "Conexiones y ajustes", "all", "conexiones"],
  ];
  HQ.SECTIONS = SECTIONS;
  /* What each screen is for, in one line, and its 3-step "Cómo se usa". */
  var HELP = {
    inicio: ["", ["Arriba ves tus pendientes de hoy: tocá uno para abrirlo o marcá la casilla cuando lo termines.", "La tarjeta del drop activo muestra en qué etapa está. Tocala para abrir su ficha.", "Usá los botones de abajo para agregar una tarea, un evento, un pedido, un movimiento o un proveedor."]],
    tareas: ["Todo lo que hay que hacer, ordenado por estado. Arrastrá una tarjeta para moverla de columna.", ["Tocá «+ Agregar tarea» y escribí qué hay que hacer, para cuándo y quién se encarga.", "Arrastrá cada tarjeta a la columna que corresponda: Pendiente, Haciendo, Esperando proveedor o Listo.", "Tocá una tarjeta para cambiar cualquier dato o borrarla."]],
    calendario: ["Tus fechas importantes: entregas, reuniones, lanzamientos. Tocá un día para agregar algo.", ["Tocá cualquier día del calendario para agregar un evento en esa fecha.", "Las tareas con fecha, los eventos, las fechas de los drops y el contenido aparecen solos en su día.", "Tocá un evento para verlo o cambiarlo. Con las flechas pasás de mes o de semana."]],
    drops: ["Cada lanzamiento de deimos, de la idea a la venta. Tocá un drop para abrir su ficha.", ["Tocá «+ Agregar drop» para empezar uno nuevo con su nombre y número.", "Arrastrá un drop a otra columna cuando cambie de estado: Idea, Muestra, Producción, etc.", "Tocá el drop para abrir su ficha: diseño, talles, costos y tareas."]],
    objetivos: ["Las metas que están siguiendo y cuánto falta para cada una.", ["Tocá «+ Agregar objetivo» y poné el nombre y la meta.", "Elegí si el valor lo cargás vos o se calcula solo (preventas o total cobrado).", "Tocá un objetivo para actualizar cuánto llevan."]],
    biblioteca: ["Moldes, telas, diseños y proveedores guardados para usar en cualquier drop.", ["Elegí arriba qué lista querés ver: moldes, telas, diseños o proveedores.", "Tocá el botón rojo para agregar uno nuevo a esa lista.", "En la ficha de un drop elegís de estas listas qué molde, tela y diseño usa."]],
    fabrica: ["Las etapas de producción del drop y los proveedores con los que están hablando.", ["Arriba, tocá cada etapa (Molde, Muestra, Corte…) para marcar cómo va, con taller, fecha y costo.", "Abajo, arrastrá cada proveedor según cómo va la charla: Contactar, Cotizando, Muestra, Elegido.", "Si un proveedor pasa más de 3 días en Cotizando sin contacto, se crea sola la tarea «Escribirle a…»."]],
    tienda: ["Los productos de la tienda online y los pasos que faltan para abrirla.", ["Tocá «+ Agregar producto» o creálo desde la ficha del drop.", "Cargá el stock por talle: cuando queda 2 o menos se marca en amarillo.", "A la derecha, tildá cada paso del armado de la tienda cuando esté listo."]],
    ads: ["Lo que gastan en publicidad de Meta y lo que vuelve en ventas, día por día.", ["Tocá «+ Agregar día de pauta» y cargá gasto, ventas e ingresos de ese día.", "La app calcula el CPA (costo por venta) y el ROAS (ingresos ÷ gasto).", "Si el CPA supera la ganancia por unidad, te avisa «Pausar». El gasto entra solo en Finanzas."]],
    contenido: ["Qué se publica en Instagram y cuándo. Los reels que mejor andan aparecen a la derecha.", ["Tocá «+ Agregar contenido» para planear un reel, post, historia o aviso al Canal VIP.", "Con la fecha de lanzamiento del drop cargada, «Generar plan» arma todo el calendario de posteos.", "Cargá vistas, guardados y compartidos de cada reel para ver el ranking."]],
    atencion: ["Las consultas de clientes por DM, WhatsApp o mail, hasta que queden resueltas.", ["Tocá «+ Agregar consulta» cada vez que alguien escribe.", "Cambiá el estado a Respondido o Resuelto cuando contestes.", "Si una consulta pasa 24 h sin respuesta, se marca en amarillo y aparece en Inicio."]],
    logistica: ["Cada pedido desde que se paga hasta que llega. Arrastrá un pedido para cambiar su estado.", ["Tocá «+ Agregar pedido» con el cliente, el talle y si pagó la seña.", "Arrastrá el pedido de Pagado a Armando, Despachado y Entregado.", "Si un pedido pagado pasa 48 h sin despachar, se marca en rojo."]],
    finanzas: ["La plata que entra y sale, repartida en tres frascos: Taller, Pauta y Ganancia.", ["Tocá «+ Agregar movimiento» para cargar un ingreso o un gasto.", "Las señas de los pedidos, la pauta y los impuestos pagados entran solos.", "Los porcentajes de cada frasco se definen en Conexiones y ajustes."]],
    admin: ["Lo que falta facturar y los vencimientos de impuestos.", ["Cada venta o seña cobrada aparece en «Pendiente de facturar» hasta que cargues el número de Factura C.", "Tocá «+ Agregar impuesto» para cargar cada vencimiento real (por ejemplo el Monotributo).", "Tildá «Pagado» cuando lo pagues: entra solo como gasto en Finanzas."]],
    ajustes: ["Conectá las apps que usan y ajustá los números base de la app.", ["Tocá «Conectar» en una app y seguí los 3 pasos: no te va a pedir contraseñas.", "Cuando cargues los datos, la tarjeta queda en amarillo: pedile a Hark que la active.", "Más abajo definí los frascos y el margen, y guardá una copia de tus datos."]],
  };
  HQ.HELP = HELP;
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
        var n = s[0] === "inicio" ? alerts.filter(function (a) { return a.level === "red"; }).length : s[0] === "tareas" ? HQ.list("tarea").filter(function (t) { return t.estado !== "listo" && HQ.forProfile(t.responsable, prof === "general" ? "todos" : prof); }).length : 0;
        nav.appendChild(el("button", { type: "button", "aria-current": HQ.state.view === s[0] ? "page" : null, title: s[1], onclick: function () { HQ.go(s[0]); } },
          el("span", { class: "x-ic", "aria-hidden": "true" }, HQ.icon(s[3])), el("span", { class: "x-lbl", text: s[1] }), n ? el("span", { class: "x-badge", text: String(n) }) : null));
      });
    });
    var view = HQ.state.view, s = sec(view);
    var isHome = view === "inicio";
    var sheet = view === "drops" && HQ.state.drop && HQ.get("drop", HQ.state.drop);
    var h = HELP[view] || ["", []];
    var title = isHome ? "Hola" + (prof === "general" ? "" : ", " + prof) : sheet ? "Ficha del drop" : s[1];
    var sub = isHome ? "Hoy es " + HQ.longDate(HQ.today()) + "." : sheet ? "Todo sobre este drop: diseño, talles, costos y tareas. Cuando cambies algo, tocá «Guardar ficha»." : h[0];
    var head = HQ.clear(document.getElementById("head"));
    var helpBtn = el("button", { type: "button", class: "x-help", "aria-label": "Cómo se usa: " + s[1], title: "Cómo se usa", "aria-expanded": "false", text: "?" });
    helpBtn.addEventListener("click", function (e) { e.stopPropagation(); HQ.helpPop(helpBtn, isHome ? "Inicio" : s[1], h[1]); });
    head.appendChild(el("div", { class: "x-head__txt" },
      el("div", { class: "x-head__title" }, el("h1", { class: isHome ? "x-hello" : null, text: title }), helpBtn),
      sub ? el("p", { class: "x-head__sub", text: sub }) : null));
    head.appendChild(el("div", { class: "x-head__act", id: "topact" }));
    document.getElementById("app").classList.toggle("is-inicio", isHome);
    HQ.closePop();
  }
  HQ.topAction = function (node) { document.getElementById("topact").appendChild(node); };
  /* The one big primary button of a section, top right. */
  HQ.primary = function (label, fn) { HQ.topAction(HQ.btn(label, fn, "primary lg")); };
  var DAYS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  HQ.longDate = function (isoDay) {
    var d = new Date(String(isoDay).slice(0, 10) + "T12:00");
    return DAYS[d.getDay()] + " " + d.getDate() + " de " + MONTHS[d.getMonth()] + " de " + d.getFullYear();
  };

  /* "?" popover: three numbered steps. */
  var popEl = null, popBtn = null;
  HQ.closePop = function () {
    if (popEl) { popEl.remove(); popEl = null; }
    if (popBtn) { popBtn.setAttribute("aria-expanded", "false"); popBtn = null; }
    document.removeEventListener("click", outside, true);
    document.removeEventListener("keydown", popEsc);
  };
  function outside(e) { if (popEl && !popEl.contains(e.target) && e.target !== popBtn) HQ.closePop(); }
  function popEsc(e) { if (e.key === "Escape") { var b = popBtn; HQ.closePop(); if (b) b.focus(); } }
  HQ.helpPop = function (btn, name, steps) {
    if (popEl && popBtn === btn) return HQ.closePop();
    HQ.closePop();
    var ol = el("ol");
    steps.forEach(function (t) { ol.appendChild(el("li", null, el("span", { text: t }))); });
    var ok = HQ.btn("Entendido", HQ.closePop, "sm");
    popEl = el("div", { class: "x-pop", role: "dialog", "aria-label": "Cómo se usa " + name }, el("h2", { text: "Cómo se usa · " + name }), ol, ok);
    document.body.appendChild(popEl);
    var r = btn.getBoundingClientRect(), w = popEl.offsetWidth;
    popEl.style.top = Math.round(r.bottom + 10) + "px";
    popEl.style.left = Math.round(Math.max(16, Math.min(r.left, window.innerWidth - w - 16))) + "px";
    popBtn = btn; btn.setAttribute("aria-expanded", "true");
    setTimeout(function () { document.addEventListener("click", outside, true); }, 0);
    document.addEventListener("keydown", popEsc);
    ok.focus();
  };

  /* Welcome tour: 4 steps, shown once (localStorage flag), re-openable from Ajustes. */
  var TOUR_KEY = "deimos-tour:v1";
  HQ.tour = function () {
    var i = 0, box = el("div", { class: "x-tour__box", role: "dialog", "aria-modal": "true", "aria-labelledby": "x-tour-h" });
    var wrap = el("div", { class: "x-tour" }, box);
    function close() { store(TOUR_KEY, "visto"); wrap.remove(); document.removeEventListener("keydown", key); HQ.render(); }
    function key(e) { if (e.key === "Escape") close(); }
    var STEPS = [
      ["Elegí tu perfil", "Arriba a la izquierda elegís quién sos: Tobías, Diego o General. Cada perfil ve sus secciones y sus pendientes. Probá ahora:", "perfil"],
      ["Tu Inicio", "Cada vez que entrás, Inicio te muestra lo de hoy: tus pendientes, el drop activo y si hay algo urgente. Si está todo bien, dice «Todo en orden»."],
      ["Agregá cosas con el botón rojo", "En cada sección hay un botón rojo arriba a la derecha, por ejemplo «+ Agregar tarea». Si no sabés qué hacer en una pantalla, tocá el «?» al lado del título."],
      ["Conectá tus apps", "En Conexiones y ajustes conectás Shopify, Escalafy, Meta, Mercado Pago y la empresa de logística, paso a paso y sin contraseñas."],
    ];
    function draw() {
      HQ.clear(box);
      var s = STEPS[i];
      var tiger = document.getElementById("x-tiger");
      if (tiger && i === 0) { var t = tiger.cloneNode(false); t.removeAttribute("id"); t.removeAttribute("hidden"); box.appendChild(t); }
      var dots = el("div", { class: "x-tour__dots", "aria-label": "Paso " + (i + 1) + " de " + STEPS.length });
      STEPS.forEach(function (x, k) { dots.appendChild(el("i", { class: k <= i ? "is-on" : null })); });
      box.appendChild(dots);
      box.appendChild(el("p", { class: "x-lab", text: "Paso " + (i + 1) + " de " + STEPS.length }));
      box.appendChild(el("h2", { id: "x-tour-h", text: s[0] }));
      box.appendChild(el("p", { text: s[1] }));
      if (s[2] === "perfil") {
        var seg = el("div", { class: "x-seg", role: "group", "aria-label": "Perfil" });
        [["general", "General"], ["Tobías", "Tobías"], ["Diego", "Diego"]].forEach(function (p) {
          seg.appendChild(el("button", { type: "button", "aria-pressed": String(HQ.state.profile === p[0]), text: p[1], onclick: function () { HQ.setProfile(p[0]); draw(); } }));
        });
        box.appendChild(seg);
      }
      var foot = el("div", { class: "x-tour__foot" });
      if (i < STEPS.length - 1) foot.appendChild(HQ.btn("Saltar", close, "ghost"));
      foot.appendChild(el("span", { class: "x-sp" }));
      if (i > 0) foot.appendChild(HQ.btn("Atrás", function () { i--; draw(); }));
      if (i < STEPS.length - 1) foot.appendChild(HQ.btn("Siguiente", function () { i++; draw(); }, "primary"));
      else {
        foot.appendChild(HQ.btn("Ir a Conexiones", function () { close(); HQ.go("ajustes"); }));
        foot.appendChild(HQ.btn("Empezar", function () { close(); HQ.go("inicio"); }, "primary"));
      }
      box.appendChild(foot);
      var f = foot.querySelector(".x-btn--primary"); if (f) f.focus();
    }
    [].forEach.call(document.querySelectorAll(".x-tour"), function (o) { o.remove(); });
    document.body.appendChild(wrap);
    document.addEventListener("keydown", key);
    draw();
  };
  HQ.tourSeen = function () { return store(TOUR_KEY) === "visto"; };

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
  HQ.openTask = function (t, def) {
    t = t || {};
    def = def || {};
    HQ.drawer({
      title: t.id ? "Editar tarea" : "Nueva tarea", kind: "tarea", item: t,
      intro: t.id ? null : "Escribí qué hay que hacer. Si le ponés fecha, aparece también en el Calendario.",
      fields: [
        { k: "titulo", label: "Qué hay que hacer", wide: true, req: true, ph: "Ej.: Pedir cotización de la caja a las imprentas" },
        { k: "fecha", label: "Para cuándo (opcional)", type: "date", def: def.fecha },
        { k: "responsable", label: "Quién se encarga", type: "select", opts: HQ.PEOPLE, def: HQ.state.profile === "general" ? "Ambos" : HQ.state.profile },
        { k: "prioridad", label: "Qué tan urgente es", type: "select", opts: PRIOS, def: "media" },
        { k: "estado", label: "Cómo va", type: "select", opts: TASK_ST, def: "pendiente" },
        { k: "tipo", label: "Tipo", type: "select", opts: TIPOS, def: "tarea" },
        { k: "drop", label: "Es de un drop (opcional)", type: "select", opts: HQ.dropOpts() },
        { k: "proveedor", label: "Tiene que ver con un proveedor (opcional)", type: "select", opts: HQ.provOpts() },
        { k: "notas", label: "Notas (opcional)", type: "textarea", ph: "Cualquier detalle que sirva, por ejemplo un teléfono o un link" },
      ],
    });
  };
  /* Calendar events: one thing on one day, with an optional time. */
  var EV_TIPOS = [["reunión", "Reunión"], ["entrega", "Entrega"], ["lanzamiento", "Lanzamiento"], ["pago", "Pago o vencimiento"], ["contenido", "Contenido"], ["otro", "Otro"]];
  HQ.EV_TIPOS = EV_TIPOS;
  HQ.openEvent = function (e, day) {
    e = e || {};
    HQ.drawer({
      title: e.id ? "Editar evento" : "Nuevo evento", kind: "evento", item: e,
      intro: e.id ? null : "Una fecha importante: una entrega, una reunión, un lanzamiento.",
      fields: [
        { k: "titulo", label: "Qué es", wide: true, req: true, ph: "Ej.: Reunión con el taller de bordado" },
        { k: "fecha", label: "Fecha", type: "date", req: true, def: day || HQ.today() },
        { k: "hora", label: "Hora (opcional)", type: "time" },
        { k: "responsable", label: "Responsable", type: "select", opts: HQ.PEOPLE, def: HQ.state.profile === "general" ? "Ambos" : HQ.state.profile },
        { k: "tipo", label: "Tipo", type: "select", opts: EV_TIPOS, def: "reunión" },
        { k: "notas", label: "Notas (opcional)", type: "textarea", ph: "Ej.: Llevar la muestra y el archivo del bordado" },
      ],
      saved: function (o) { if (HQ.state.view === "calendario" && o.fecha) { HQ.cal.cursor = new Date(o.fecha.slice(0, 10) + "T12:00"); HQ.render(); } },
    });
  };
  var PROV_ST = [["contactar", "Contactar"], ["cotizando", "Cotizando"], ["muestra", "Muestra"], ["elegido", "Elegido"], ["descartado", "Descartado"]];
  HQ.PROV_ST = PROV_ST;
  HQ.openProv = function (p) {
    p = p || {};
    HQ.drawer({
      title: p.id ? p.nombre : "Nuevo proveedor", kind: "proveedor", item: p,
      intro: p.id ? null : "Un taller, una tela, una imprenta: cualquiera con quien estén hablando.",
      fields: [
        { k: "nombre", label: "Nombre del proveedor", wide: true, req: true, ph: "Ej.: Bordados BIC" },
        { k: "rubro", label: "Qué hace", wide: true, ph: "Ej.: Borda piezas cortadas" },
        { k: "zona", label: "Zona (opcional)", ph: "Ej.: Quilmes" },
        { k: "whatsapp", label: "WhatsApp (opcional)", ph: "Ej.: 11 3901-1278" },
        { k: "minimo", label: "Pedido mínimo (opcional)", ph: "Ej.: 40 unidades" },
        { k: "cotizacion", label: "Precio por unidad que pasó (opcional)", type: "money" },
        { k: "ultimo_contacto", label: "Última vez que hablaron (opcional)", type: "date" },
        { k: "estado", label: "Cómo va la charla", type: "select", opts: PROV_ST, def: "contactar" },
        { k: "responsable", label: "Quién lo sigue", type: "select", opts: HQ.PEOPLE, def: "Tobías" },
        { k: "notas", label: "Notas (opcional)", type: "textarea", ph: "Ej.: Pide seña del 50%" },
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
  /* Inicio is a home, not a dashboard: a greeting, today's to-dos, the active drop, one alert line and quick actions. */
  HQ.activeDrop = function () { return HQ.list("drop").filter(function (d) { return d.estado !== "cerrado"; }).sort(function (a, b) { return HQ.num(b.numero) - HQ.num(a.numero); })[0] || null; };
  HQ.stageNow = function (d) { var et = d.etapas || {}; return HQ.STAGES.filter(function (s) { return (et[s] || {}).estado !== "listo"; })[0] || null; };
  var DROP_ST_TXT = { idea: "Idea", muestra: "Muestra", "producción": "Producción", preventa: "Preventa", lanzado: "Lanzado", cerrado: "Cerrado" };

  /* The profile's open tasks, most pressing first: overdue, due soon, dated, then by priority. */
  function myTodos(prof) {
    var who = prof === "general" ? "todos" : prof;
    var P = { alta: 0, media: 1, baja: 2 };
    return HQ.list("tarea").filter(function (t) { return t.estado !== "listo" && HQ.forProfile(t.responsable, who); }).sort(function (a, b) {
      var da = a.fecha ? HQ.daysUntil(a.fecha) : 9999, db = b.fecha ? HQ.daysUntil(b.fecha) : 9999;
      return da - db || (P[a.prioridad] == null ? 1 : P[a.prioridad]) - (P[b.prioridad] == null ? 1 : P[b.prioridad]);
    });
  }

  HQ.views.inicio = function (v) {
    var prof = HQ.state.profile;

    /* One line of urgent alerts, or "Todo en orden" */
    var who = prof === "general" ? null : prof;
    var red = HQ.alerts().filter(function (a) { return a.level === "red" && (!who || a.resp === who || a.resp === "Ambos"); });
    if (red.length) {
      var line = el("button", { type: "button", class: "x-alertline is-red", onclick: function () { HQ.go(red[0].go[0], red[0].go[1]); } },
        el("span", { class: "x-dot", style: "--x-st:var(--x-st-red)", "aria-hidden": "true" }),
        el("span", { text: (red.length === 1 ? "Urgente: " : red.length + " urgentes. El primero: ") + red[0].text }),
        el("span", { class: "x-go", text: "Ver" }));
      v.appendChild(line);
    } else {
      v.appendChild(el("p", { class: "x-alertline is-green" }, el("span", { class: "x-dot", "aria-hidden": "true" }), el("span", { text: "Todo en orden. No hay nada urgente." })));
    }

    var home = el("div", { class: "x-home" });
    v.appendChild(home);

    /* Tus pendientes de hoy */
    var todos = myTodos(prof);
    var tp = HQ.panel("Tus pendientes de hoy", todos.length > 5 ? HQ.btn("Ver todas (" + todos.length + ")", function () { HQ.taskFilter = null; HQ.go("tareas"); }, "ghost sm") : null);
    tp.appendChild(el("p", { class: "x-psub", text: "Tocá una para abrirla. Marcá la casilla cuando la termines." }));
    if (!todos.length) tp.appendChild(HQ.empty("No tenés pendientes. Agregá una tarea cuando haya algo para hacer.", "+ Agregar tarea", function () { HQ.openTask(); }));
    else {
      var ul = el("ul", { class: "x-todo" });
      todos.slice(0, 5).forEach(function (t) {
        var lv = t.fecha ? HQ.dueLevel(t.fecha) : null;
        var st = lv === "red" ? "Vencida" : lv === "amber" ? "Vence pronto" : t.fecha ? "A tiempo" : "Sin fecha";
        var cb = el("input", { type: "checkbox", class: "x-check", "aria-label": "Marcar como hecha: " + t.titulo });
        var li = el("li", null, cb,
          el("span", { class: "x-dot" + (lv ? "" : " is-gray"), style: lv ? "--x-st:var(--x-st-" + lv + ")" : null, role: "img", "aria-label": st, title: st }),
          el("button", { type: "button", class: "x-todo__open", onclick: function () { HQ.openTask(t); } },
            el("span", { class: "x-todo__t", text: t.titulo }),
            el("span", { class: "x-todo__m", text: [t.fecha ? HQ.dueText(t.fecha) : "Sin fecha", t.responsable, t.prioridad === "alta" ? "Prioridad alta" : ""].filter(Boolean).join(" · ") })));
        cb.addEventListener("change", function () {
          cb.disabled = true; li.classList.toggle("is-done", cb.checked);
          HQ.save("tarea", { id: t.id, estado: cb.checked ? "listo" : "pendiente" }, cb.checked ? "Listo, tarea hecha" : HQ.SAVED);
        });
        ul.appendChild(li);
      });
      tp.appendChild(ul);
    }
    home.appendChild(tp);

    /* Drop activo */
    var active = HQ.activeDrop();
    if (!active) {
      var ep = HQ.panel("Drop activo");
      ep.appendChild(HQ.empty("Todavía no hay un drop en marcha. Creá el primero para seguirlo desde acá.", "+ Agregar drop", function () { HQ.newDrop(); }));
      home.appendChild(ep);
    } else {
      var now = HQ.stageNow(active);
      var cover = HQ.cover(active.portada);
      var card = el("button", { type: "button", class: "x-panel x-dropact", "aria-label": "Abrir la ficha de " + HQ.dropName(active.id) , onclick: function () { HQ.go("drops", null, { drop: active.id }); } },
        cover,
        el("span", { class: "x-dropact__body" },
          el("span", { class: "x-lab", text: "Drop activo" }),
          el("span", { class: "x-dropact__name", text: active.nombre }),
          active.producto ? el("span", { class: "x-mut", text: active.producto + (active.lavado ? " · " + active.lavado : "") }) : null,
          el("span", { class: "x-row", style: "margin-top:6px" },
            HQ.chip("Etapa actual: " + (now || "todo listo"), now ? "amber" : "green"),
            HQ.tag(DROP_ST_TXT[active.estado] || active.estado || "", "out")),
          el("span", { class: "x-link", style: "margin-top:6px", text: "Abrir la ficha" })));
      home.appendChild(card);
    }

    /* Quick actions */
    var q = el("div", { class: "x-quickrow", role: "group", "aria-label": "Agregar rápido" });
    [["Tarea", function () { HQ.openTask(); }], ["Evento en el calendario", function () { HQ.openEvent(null, HQ.today()); }],
      ["Pedido", function () { HQ.openPedido(); }], ["Movimiento de caja", function () { HQ.openMov(); }], ["Proveedor", function () { HQ.openProv(); }]].forEach(function (a) {
      q.appendChild(el("button", { type: "button", class: "x-qbtn", "aria-label": "+ " + a[0], onclick: a[1] }, el("span", { class: "x-qbtn__plus", "aria-hidden": "true" }, HQ.icon("add")), a[0]));
    });
    v.appendChild(el("section", { "aria-label": "Agregar rápido" }, el("h2", { class: "x-h2", style: "margin:0 0 16px", text: "Agregar rápido" }), q));
  };

  HQ.openObj = function (o) {
    HQ.drawer({
      title: o ? "Editar objetivo" : "Nuevo objetivo", kind: "objetivo", item: o,
      intro: o ? null : "Una meta para seguir, por ejemplo cuántas preventas quieren o cuánto pueden gastar.",
      fields: [
        { k: "nombre", label: "Nombre del objetivo", wide: true, req: true, ph: "Ej.: Preventas Drop 01" },
        { k: "meta", label: "Meta", type: "number", req: true, ph: "Ej.: 20" },
        { k: "formato", label: "Se mide en", type: "select", opts: [["numero", "Cantidad"], ["dinero", "Pesos"]], def: "numero" },
        { k: "auto", label: "Cómo se cuenta lo que llevan", type: "select", opts: [["", "Lo cargo yo"], ["preventas", "Solo: preventas con seña pagada"], ["ventas", "Solo: total cobrado en pedidos"]] },
        { k: "actual", label: "Cuánto llevan (si lo cargás vos)", type: "number", ph: "Ej.: 5" },
        { k: "drop", label: "Es de un drop (opcional)", type: "select", opts: HQ.dropOpts() },
        { k: "responsable", label: "Responsable", type: "select", opts: HQ.PEOPLE, def: "Ambos" },
      ],
    });
  };

  /* ---------- Objetivos ---------- */
  HQ.views.objetivos = function (v) {
    HQ.primary("+ Agregar objetivo", function () { HQ.openObj(); });
    var objs = HQ.list("objetivo");
    if (!objs.length) { var ep = el("section", { class: "x-panel" }); ep.appendChild(HQ.empty("Acá van las metas que quieren alcanzar, como preventas o presupuesto.", "+ Agregar objetivo", function () { HQ.openObj(); })); v.appendChild(ep); return; }
    var g = el("div", { class: "x-grid" });
    objs.forEach(function (o) {
      var cur = HQ.objValue(o), meta = HQ.num(o.meta), r = meta ? Math.max(0, cur / meta) : 0;
      var f = o.formato === "dinero" ? HQ.money : HQ.int;
      var b = el("button", { type: "button", class: "x-panel x-dropcard x-c6", onclick: function () { HQ.openObj(o); } },
        el("span", { class: "x-row" }, el("span", { class: "x-h2", text: o.nombre }), el("span", { style: "flex:1" }), HQ.chip(Math.round(r * 100) + "%", r >= 1 ? "green" : "amber")),
        el("span", { class: "x-big", text: f(cur) + " de " + f(meta) }),
        HQ.bar(r),
        el("span", { class: "x-mut", text: o.auto === "preventas" ? "Se cuenta solo con las preventas con seña pagada." : o.auto === "ventas" ? "Se cuenta solo con lo cobrado en pedidos." : "Lo actualizás vos: tocá para cambiarlo." }));
      g.appendChild(b);
    });
    v.appendChild(g);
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
    HQ.primary("+ Agregar tarea", function () { HQ.openTask(); });
    v.appendChild(el("div", { class: "x-row" }, el("span", { class: "x-flab", text: "Mostrar tareas de" }),
      HQ.filter([["todos", "Todos"], ["Tobías", "Tobías"], ["Diego", "Diego"], ["Ambos", "Solo Ambos"]], f, function (x) { HQ.taskFilter = x; HQ.render(); })));
    if (!HQ.list("tarea").length) { var ep = el("section", { class: "x-panel" }); ep.appendChild(HQ.empty("Acá van todas las cosas que hay que hacer. Agregá la primera y elegí quién se encarga.", "+ Agregar tarea", function () { HQ.openTask(); })); v.appendChild(ep); return; }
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
    HQ.list("evento").forEach(function (e) { if (e.fecha) ev.push({ date: e.fecha.slice(0, 10), text: (e.hora ? e.hora + " · " : "") + e.titulo, type: "evento", sort: e.hora || "00:00", open: function () { HQ.openEvent(e); } }); });
    HQ.list("impuesto").forEach(function (t) { if (t.vencimiento && !t.pagado) ev.push({ date: t.vencimiento.slice(0, 10), text: "Vence: " + t.concepto, type: "impuesto", late: HQ.daysUntil(t.vencimiento) < 0, open: function () { HQ.go("admin", t.id); } }); });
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
    HQ.primary("+ Agregar evento", function () { HQ.openEvent(null, HQ.today()); });
    v.appendChild(el("div", { class: "x-row" },
      HQ.btn("‹", function () { shift(-1); }), HQ.btn("Hoy", function () { c.cursor = new Date(HQ.today() + "T12:00"); HQ.render(); }), HQ.btn("›", function () { shift(1); }),
      el("h2", { class: "x-h2", style: "margin-left:8px;text-transform:capitalize", text: label }), el("span", { style: "flex:1" }),
      HQ.filter([["mes", "Mes"], ["semana", "Semana"]], c.mode, function (m) { c.mode = m; HQ.render(); })));
    v.appendChild(el("div", { class: "x-legend" },
      el("span", null, el("b", { style: "background:rgba(200,16,46,.4);border-left:3px solid #C8102E" }), "Evento"), el("span", null, el("b", { style: "background:#343434" }), "Tarea"),
      el("span", null, el("b", { style: "border:1px solid #fff" }), "Reunión (tarea)"), el("span", null, el("b", { style: "border:1px dashed #A3A3A3" }), "Contenido"),
      el("span", null, el("b", { style: "background:#fff" }), "Drop"), el("span", null, el("b", { style: "border:1px solid #F5A524" }), "Impuesto")));
    var ev = calEvents();
    var grid = el("div", { class: "x-cal" + (c.mode === "semana" ? " is-week" : "") });
    ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"].forEach(function (d) { grid.appendChild(el("div", { class: "x-dow x-lab", text: d })); });
    var today = HQ.today();
    for (var i = 0; i < days; i++) {
      var d = new Date(start); d.setDate(start.getDate() + i);
      var k = iso(d);
      (function (k, d) {
        var cell = el("div", { class: "x-day " + (c.mode === "mes" && d.getMonth() !== cur.getMonth() ? "is-other " : "") + (k === today ? "is-today" : ""), tabindex: "0", role: "button",
          "aria-label": "Agregar algo el " + HQ.longDate(k) },
          el("span", { class: "x-d x-lab", style: "justify-self:start", text: String(d.getDate()) }), el("span", { class: "x-day__plus", "aria-hidden": "true", text: "+" }));
        ev.filter(function (e) { return e.date === k; }).sort(function (a, b) { return String(a.sort || "99").localeCompare(String(b.sort || "99")); }).forEach(function (e) {
          cell.appendChild(el("button", { type: "button", class: "x-ev x-ev--" + e.type + (e.late ? " is-late" : ""), title: e.text, text: e.text, style: "text-align:left", onclick: function (x) { x.stopPropagation(); e.open(); } }));
        });
        cell.addEventListener("click", function () { HQ.openEvent(null, k); });
        cell.addEventListener("keydown", function (x) { if ((x.key === "Enter" || x.key === " ") && x.target === cell) { x.preventDefault(); HQ.openEvent(null, k); } });
        grid.appendChild(cell);
      })(k, d);
    }
    var p = el("section", { class: "x-panel", style: "padding:0;overflow:hidden" }, grid);
    v.appendChild(p);
    var undated = HQ.list("tarea").filter(function (t) { return !t.fecha && t.estado !== "listo"; }).length;
    if (undated) v.appendChild(el("p", { class: "x-mut", text: undated + " tareas abiertas sin fecha no aparecen en el calendario. Ponéles fecha en Tareas para verlas acá." }));
  };

  /* ---------- Drops ---------- */
  var DROP_ST = [["idea", "Idea"], ["muestra", "Muestra"], ["producción", "Producción"], ["preventa", "Preventa"], ["lanzado", "Lanzado"], ["cerrado", "Cerrado"]];
  HQ.DROP_ST = DROP_ST;
  HQ.newDrop = function () {
    var n = Math.max(0, Math.max.apply(null, HQ.list("drop").map(function (d) { return HQ.num(d.numero); }).concat([0]))) + 1;
    var nid = HQ.uid("drop");
    HQ.drawer({ title: "Nuevo drop", kind: "drop", item: null, intro: "Poné el nombre y el número. Todo lo demás lo completás después en la ficha.", fields: [
      { k: "nombre", label: "Nombre del drop", wide: true, req: true, ph: "Ej.: Drop " + String(n).padStart(2, "0") }, { k: "producto", label: "Qué prenda es", wide: true, ph: "Ej.: Jort denim bordado" },
      { k: "numero", label: "Número", type: "number", def: n }, { k: "estado", label: "En qué etapa está", type: "select", opts: DROP_ST, def: "idea" },
      { k: "codigo", label: "Código de estilo (opcional)", ph: "Ej.: DM02-J001" },
      { k: "responsable", label: "Responsable", type: "select", opts: HQ.PEOPLE, def: "Ambos" }],
      onSave: function (o) { o.id = nid; o.talles = { S: "", M: "", L: "", XL: "" }; o.bordados = []; o.agregados = []; o.packaging = []; o.creativo = []; o.etapas = {}; return o; },
      saved: function () { HQ.go("drops", null, { drop: nid }); } });
  };
  HQ.views.drops = function (v) {
    if (HQ.state.drop && HQ.get("drop", HQ.state.drop)) return HQ.dropSheet(v, HQ.get("drop", HQ.state.drop));
    HQ.state.drop = null;
    HQ.primary("+ Agregar drop", function () { HQ.newDrop(); });
    if (!HQ.list("drop").length) { var ep = el("section", { class: "x-panel" }); ep.appendChild(HQ.empty("Cada drop es un lanzamiento. Creá el primero y completá su ficha.", "+ Agregar drop", function () { HQ.newDrop(); })); v.appendChild(ep); return; }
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
    moldes: { kind: "molde", label: "Moldes", one: "molde", empty: "Acá guardás los moldes de cada prenda para usarlos en cualquier drop.", fields: [{ k: "nombre", label: "Nombre del molde", wide: true, req: true, ph: "Ej.: Jort baggy v1" }, { k: "taller", label: "Quién lo hizo", ph: "Ej.: Estudio Patrón" }, { k: "costo_muestra", label: "Cuánto costó la muestra (una sola vez)", type: "money" }, { k: "archivo", label: "Link al archivo (opcional)", wide: true, ph: "Ej.: https://drive.google.com/…" }, { k: "notas", label: "Notas (opcional)", type: "textarea" }],
      cols: [{ h: "Molde", f: function (x) { return x.nombre; } }, { h: "Taller", f: function (x) { return x.taller; } }, { h: "Muestra", r: 1, f: function (x) { return HQ.has(x.costo_muestra) ? HQ.money(x.costo_muestra) : ""; } }, { h: "Archivo", f: function (x) { return x.archivo ? el("a", { class: "x-link", href: x.archivo, target: "_blank", rel: "noopener", text: "Abrir" }) : ""; } }] },
    telas: { kind: "tela", label: "Telas", one: "tela", empty: "Acá guardás las telas con su precio por metro, así el costo del drop se calcula solo.", fields: [{ k: "nombre", label: "Nombre de la tela", wide: true, req: true, ph: "Ej.: Denim azul medio stone wash" }, { k: "proveedor", label: "Dónde se compra", ph: "Ej.: Flores" }, { k: "color", label: "Color", ph: "Ej.: Azul medio" }, { k: "oz", label: "Peso en onzas", type: "number", ph: "Ej.: 14" }, { k: "precio_metro", label: "Precio por metro", type: "money" }, { k: "metros_prenda", label: "Metros que lleva cada prenda", type: "number", ph: "Ej.: 1,2" }, { k: "notas", label: "Notas (opcional)", type: "textarea" }],
      cols: [{ h: "Tela", f: function (x) { return x.nombre; } }, { h: "Proveedor", f: function (x) { return x.proveedor; } }, { h: "Color", f: function (x) { return x.color; } }, { h: "Oz", r: 1, f: function (x) { return HQ.has(x.oz) ? String(x.oz).replace(".", ",") : ""; } }, { h: "$/metro", r: 1, f: function (x) { return HQ.has(x.precio_metro) ? HQ.money(x.precio_metro) : ""; } }, { h: "m/prenda", r: 1, f: function (x) { return HQ.has(x.metros_prenda) ? String(x.metros_prenda).replace(".", ",") : ""; } }, { h: "Por prenda", r: 1, f: function (x) { return HQ.has(x.precio_metro) && HQ.has(x.metros_prenda) ? HQ.money(HQ.num(x.precio_metro) * HQ.num(x.metros_prenda)) : ""; } }] },
    disenos: { kind: "diseno", label: "Diseños", one: "diseño", empty: "Acá guardás los diseños de bordado con quién los borda y cuánto cobra.", fields: [{ k: "nombre", label: "Nombre del diseño", wide: true, req: true, ph: "Ej.: Tigre en estanque con kois" }, { k: "archivo", label: "Link al archivo (opcional)", wide: true, ph: "Ej.: https://drive.google.com/…" }, { k: "bordador", label: "Quién lo borda", ph: "Ej.: Noelia" }, { k: "colores", label: "Cantidad de colores", type: "number", ph: "Ej.: 6" }, { k: "precio_unidad", label: "Precio por prenda", type: "money" }, { k: "notas", label: "Notas (opcional)", type: "textarea" }],
      cols: [{ h: "Diseño", f: function (x) { return x.nombre; } }, { h: "Bordador", f: function (x) { return x.bordador; } }, { h: "Colores", r: 1, f: function (x) { return x.colores; } }, { h: "Por unidad", r: 1, f: function (x) { return HQ.has(x.precio_unidad) ? HQ.money(x.precio_unidad) : ""; } }, { h: "Archivo", f: function (x) { return x.archivo ? el("a", { class: "x-link", href: x.archivo, target: "_blank", rel: "noopener", text: "Abrir" }) : ""; } }] },
  };
  HQ.LIBS = LIBS;
  HQ.openLib = function (key, item, after) { var L = LIBS[key]; HQ.drawer({ title: item ? item.nombre : "Nuevo " + L.one, kind: L.kind, item: item, fields: L.fields }); };
  HQ.views.biblioteca = function (v) {
    var tab = HQ.libTab;
    if (tab === "proveedores") HQ.primary("+ Agregar proveedor", function () { HQ.openProv(); });
    else HQ.primary("+ Agregar " + LIBS[tab].one, function () { HQ.openLib(tab); });
    var tabs = el("div", { class: "x-tabs", role: "group" });
    [["moldes", "Moldes"], ["telas", "Telas"], ["disenos", "Diseños"], ["proveedores", "Proveedores"]].forEach(function (t) {
      tabs.appendChild(el("button", { type: "button", "aria-pressed": String(tab === t[0]), text: t[1] + " (" + HQ.list(t[0] === "proveedores" ? "proveedor" : LIBS[t[0]].kind).length + ")", onclick: function () { HQ.libTab = t[0]; HQ.render(); } }));
    });
    v.appendChild(tabs);
    if (tab === "proveedores") {
      var p = HQ.panel("Proveedores");
      var st = {}; PROV_ST.forEach(function (s) { st[s[0]] = s[1]; });
      p.appendChild(HQ.table([
        { h: "Proveedor", f: function (x) { return x.nombre; } }, { h: "Qué hace", f: function (x) { return x.rubro; } }, { h: "Zona", f: function (x) { return x.zona; } },
        { h: "WhatsApp", f: function (x) { return HQ.wa(x.whatsapp); } }, { h: "Mínimo", f: function (x) { return x.minimo; } },
        { h: "Cotización/u", r: 1, f: function (x) { return HQ.has(x.cotizacion) ? HQ.money(x.cotizacion) : ""; } },
        { h: "Etapa", f: function (x) { return HQ.provStale(x) ? HQ.chip((st[x.estado] || x.estado) + " · " + (-HQ.daysUntil(x.ultimo_contacto)) + " días sin respuesta", "amber") : HQ.tag(st[x.estado] || x.estado, x.estado === "elegido" ? "white" : "out"); } },
      ], HQ.list("proveedor"), HQ.openProv, function (x) { return HQ.provStale(x) ? "amber" : null; }));
      if (!HQ.list("proveedor").length) { HQ.clear(p); p.appendChild(HQ.empty("Acá van los talleres, telas e imprentas con los que hablan.", "+ Agregar proveedor", function () { HQ.openProv(); })); }
      v.appendChild(p);
      return;
    }
    var L = LIBS[tab];
    var pn = HQ.panel(L.label);
    var rows = HQ.list(L.kind);
    pn.appendChild(rows.length ? HQ.table(L.cols, rows, function (x) { HQ.openLib(tab, x); }) : HQ.empty(L.empty, "+ Agregar " + L.one, function () { HQ.openLib(tab); }));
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
    if (!HQ.tourSeen()) setTimeout(HQ.tour, 0);
    if (!HQ.live) return HQ.render();
    HQ.load().then(function () { if (HQ.list("proveedor").length) HQ.backend.run("sincronizar", {}).then(function (r) { if (r && r.outcome === "saved" && r.data && r.data.items) { HQ.data = r.data; HQ.render(); } }).catch(function () {}); });
  });
})();
