/* deimos HQ: the drop sheet (Ficha del drop). */
(function () {
  "use strict";
  var HQ = window.HQ, el = HQ.el;
  var CREA = ["bordados", "estética", "badana", "dije koi", "lookbook", "fotos"];

  HQ.dropSheet = function (v, saved) {
    var d = JSON.parse(JSON.stringify(saved));
    d.talles = d.talles || { S: "", M: "", L: "", XL: "" };
    d.agregados = d.agregados || []; d.packaging = d.packaging || []; d.creativo = d.creativo || []; d.bordados = d.bordados || [];
    var dirty = el("span", { class: "x-lab", text: "" });
    function touch() { dirty.textContent = "Cambios sin guardar"; updateCost(); }

    function fieldIn(f, obj, cb) {
      var n = HQ.input(f, obj[f.k]);
      n.addEventListener(f.type === "select" || f.type === "check" ? "change" : "input", function () {
        try { obj[f.k] = HQ.readInput(n); n.removeAttribute("aria-invalid"); } catch (e) { n.setAttribute("aria-invalid", "true"); return; }
        touch(); if (cb) cb();
      });
      return HQ.field(f, n);
    }
    var saveBtn = HQ.btn("Guardar ficha", function () {
      if (!String(d.nombre || "").trim()) { HQ.toast("Poné un nombre al drop antes de guardar."); return; }
      saveBtn.disabled = true;
      HQ.save("drop", d).then(function () { saveBtn.disabled = false; });
    }, "primary lg", "check");
    HQ.topAction(saveBtn);
    function act(label, action, msg, extra, icon) {
      var b = HQ.btn(label, function () {
        b.disabled = true;
        var input = { drop: saved.id }; if (extra) Object.keys(extra()).forEach(function (k) { input[k] = extra()[k]; });
        HQ.run(action, input, msg).then(function () { b.disabled = false; });
      }, null, icon);
      return b;
    }
    var dupBtn = HQ.btn("Duplicar drop", function () {
      dupBtn.disabled = true;
      var nid = HQ.uid("drop");
      HQ.run("duplicar_drop", { drop: saved.id, nuevo_id: nid }, "Drop duplicado").then(function (ok) { dupBtn.disabled = false; if (ok) HQ.go("drops", null, { drop: nid }); });
    });

    v.appendChild(el("div", { class: "x-row" },
      HQ.btn("‹ Volver a Drops", function () { HQ.go("drops", null, { drop: null }); }, "ghost"),
      el("span", { class: "x-dropno", text: String(d.numero || "").padStart(2, "0") }),
      el("div", null, el("h2", { class: "x-h2", style: "font:400 24px/1.2 var(--x-title);text-transform:uppercase", text: d.nombre }),
        el("p", { class: "x-mut", style: "margin:4px 0 0", text: [saved.producto, d.codigo].filter(Boolean).join(" · ") })),
      el("span", { style: "flex:1" }), dirty));
    v.appendChild(el("div", { class: "x-row" },
      act("Generar tareas", "generar_tareas", "Listo, tareas del drop creadas", null, "tareas"),
      act("Crear producto en Tienda", "crear_producto", "Listo, producto creado en Tienda", function () { return { precio: d.precio }; }, "tienda"),
      dupBtn));
    var cov = HQ.cover(saved.portada);
    if (cov) v.appendChild(el("figure", { class: "x-cover" }, cov, el("figcaption", { text: "Diseño de referencia: frente, espalda, costado derecho y costado izquierdo" + (saved.lavado ? " · " + saved.lavado : "") })));

    var g = el("div", { class: "x-grid" });
    v.appendChild(g);
    var left = el("div", { class: "x-c8 x-stack", style: "gap:20px;align-content:start" });
    var right = el("div", { class: "x-c4 x-stack", style: "gap:20px;align-content:start" });
    g.appendChild(left); g.appendChild(right);

    /* Datos */
    var p1 = HQ.panel("Datos del drop");
    var f1 = el("div", { class: "x-fields" });
    [
      { k: "nombre", label: "Nombre del drop", req: true, ph: "Ej.: Drop 01" }, { k: "producto", label: "Qué prenda es", ph: "Ej.: Jort denim bordado" },
      { k: "lavado", label: "Lavado / color", wide: true, ph: "Ej.: Azul medio lavado vintage (stone wash)" },
      { k: "numero", label: "Número", type: "number" }, { k: "codigo", label: "Código de estilo", ph: "Ej.: DM01-J001" },
      { k: "estado", label: "En qué etapa está", type: "select", opts: HQ.DROP_ST }, { k: "responsable", label: "Responsable", type: "select", opts: HQ.PEOPLE },
      { k: "piezas", label: "Cuántas piezas se hacen", type: "number", ph: "Ej.: 40" }, { k: "meta_preventa", label: "Meta de preventas", type: "number", ph: "Ej.: 20" },
      { k: "fecha_muestra", label: "Fecha de la muestra", type: "date" }, { k: "fecha_produccion", label: "Fecha de producción", type: "date" },
      { k: "fecha_lanzamiento", label: "Fecha de lanzamiento", type: "date" }, { k: "precio", label: "Precio de venta", type: "money" },
      { k: "descripcion", label: "Descripción", wide: true, ph: "Ej.: Jort baggy de denim, bordado antes de coser" },
      { k: "notas", label: "Notas", wide: true, ph: "Ej.: Preventa con seña del 50%" },
    ].forEach(function (f) { f1.appendChild(fieldIn(f, d)); });
    p1.appendChild(f1);
    left.appendChild(p1);

    /* Diseño de bordado: where each embroidery goes and what it shows */
    var pb = HQ.panel("Diseño de bordado");
    pb.appendChild(el("p", { class: "x-psub", text: "Dónde va cada bordado y qué muestra. Los cambios se guardan con «Guardar ficha»." }));
    var bl = el("ol", { class: "x-bord" });
    function drawBord() {
      HQ.clear(bl);
      if (!d.bordados.length) bl.appendChild(el("li", { style: "display:block" }, el("p", { class: "x-mut", style: "margin:0", text: "Todavía no cargaste bordados. Sumá el primero con el botón de abajo." })));
      d.bordados.forEach(function (b, i) {
        var li = el("li", null, el("span", { class: "x-bord__k", "aria-hidden": "true", text: String.fromCharCode(97 + i) }));
        [{ k: "ubicacion", label: "Dónde va", ph: "Ej.: Bolsillo trasero izquierdo" }, { k: "descripcion", label: "Qué muestra", ph: "Ej.: Tigre en estanque con kois" }].forEach(function (f) {
          var n = HQ.input({ k: "bd" + i + f.k, label: f.label, ph: f.ph }, b[f.k]);
          n.setAttribute("aria-label", f.label + " (" + String.fromCharCode(97 + i) + ")");
          n.addEventListener("input", function () { b[f.k] = n.value.trim(); touch(); });
          li.appendChild(n);
        });
        li.appendChild(el("button", { type: "button", class: "x-btn x-btn--ghost x-btn--icon", "aria-label": "Quitar bordado " + String.fromCharCode(97 + i), title: "Quitar", onclick: function () { d.bordados.splice(i, 1); touch(); drawBord(); } }, HQ.icon("delete")));
        bl.appendChild(li);
      });
    }
    drawBord();
    pb.appendChild(bl);
    pb.appendChild(el("div", { class: "x-row", style: "margin-top:16px" }, HQ.btn("+ Sumar bordado", function () { d.bordados.push({ id: HQ.uid("bd"), ubicacion: "", descripcion: "" }); touch(); drawBord(); }, "sm")));
    left.appendChild(pb);

    /* Talles */
    var unitsOut = el("span", { class: "x-num" });
    function upUnits() { unitsOut.textContent = HQ.units(d) + " unidades" + (HQ.has(d.piezas) ? " de " + d.piezas + " planeadas" : ""); }
    var p2 = HQ.panel("Cantidad por talle", unitsOut);
    var sz = el("div", { class: "x-sizes" });
    HQ.SIZES.forEach(function (s) { sz.appendChild(fieldIn({ k: s, label: "Talle " + s, type: "number" }, d.talles, upUnits)); });
    upUnits();
    p2.appendChild(sz);
    left.appendChild(p2);

    /* Materiales from the libraries */
    var p3 = HQ.panel("Molde, tela y bordado", HQ.btn("Abrir biblioteca", function () { HQ.go("biblioteca"); }, "ghost sm"));
    var f3 = el("div", { class: "x-fields", style: "grid-template-columns:repeat(3,1fr)" });
    function libSel(k, kind, label, lib) {
      var opts = [["", "Sin elegir"]].concat(HQ.list(kind).map(function (x) { return [x.id, x.nombre]; }));
      var wrap = fieldIn({ k: k, label: label, type: "select", opts: opts }, d, function () { detail(); });
      var info = el("small", { class: "x-mut" });
      function detail() {
        var x = HQ.get(kind, d[k]);
        info.textContent = !x ? (HQ.list(kind).length ? "" : "La biblioteca está vacía.") :
          kind === "tela" ? [x.proveedor, x.color, HQ.has(x.oz) ? x.oz + " oz" : "", HQ.has(x.precio_metro) ? HQ.money(x.precio_metro) + "/m" : "sin precio", HQ.has(x.metros_prenda) ? x.metros_prenda + " m/prenda" : ""].filter(Boolean).join(" · ") :
          kind === "diseno" ? [x.bordador, HQ.has(x.colores) ? x.colores + " colores" : "", HQ.has(x.precio_unidad) ? HQ.money(x.precio_unidad) + "/u" : "sin precio"].filter(Boolean).join(" · ") :
          [x.taller, HQ.has(x.costo_muestra) ? "Muestra " + HQ.money(x.costo_muestra) : ""].filter(Boolean).join(" · ");
      }
      detail();
      wrap.appendChild(info);
      wrap.appendChild(el("button", { type: "button", class: "x-btn x-btn--ghost x-btn--sm", style: "justify-self:start", onclick: function () { HQ.openLib(lib); } }, HQ.icon("add"), "Nuevo en " + lib));
      return wrap;
    }
    f3.appendChild(libSel("molde", "molde", "Molde", "moldes"));
    f3.appendChild(libSel("tela", "tela", "Tela", "telas"));
    f3.appendChild(libSel("diseno", "diseno", "Diseño de bordado", "disenos"));
    f3.appendChild(fieldIn({ k: "confeccion", label: "Confección por prenda", type: "money" }, d));
    f3.appendChild(fieldIn({ k: "envio", label: "Envío por unidad", type: "money" }, d));
    f3.appendChild(fieldIn({ k: "muestra_desarrollo", label: "Muestra de desarrollo (único, por molde)", type: "money" }, d));
    p3.appendChild(f3);
    left.appendChild(p3);

    /* Agregados and packaging: editable lists */
    function listPanel(title, key, addLabel) {
      var p = HQ.panel(title);
      var box = el("div", { class: "x-stack" });
      function draw() {
        HQ.clear(box);
        if (!d[key].length) box.appendChild(el("p", { class: "x-mut", text: "Todavía no hay nada cargado. Sumá el primero con el botón de abajo." }));
        else box.appendChild(el("div", { class: "x-fields", style: "grid-template-columns:2fr 2fr 1fr 2fr 70px 40px;gap:10px" },
          ["Qué es", "Proveedor", "Costo por unidad", "Nota", "Suma al costo", ""].map(function (h) { return el("span", { class: "x-lab", text: h }); })));
        d[key].forEach(function (a, i) {
          var row = el("div", { class: "x-fields", style: "grid-template-columns:2fr 2fr 1fr 2fr 70px 40px;gap:8px;align-items:center" });
          [{ k: "nombre", label: "Ítem" }, { k: "proveedor", label: "Proveedor" }, { k: "costo", label: "Costo por unidad", type: "money" }, { k: "nota", label: "Nota" }].forEach(function (f) {
            var n = HQ.input({ k: key + i + f.k, label: f.label, type: f.type }, a[f.k]);
            n.setAttribute("aria-label", f.label);
            n.addEventListener("input", function () { try { a[f.k] = HQ.readInput(n); } catch (e) { return; } touch(); });
            row.appendChild(n);
          });
          var c = el("input", { type: "checkbox", class: "x-check", checked: a.incluir !== false, "aria-label": "Incluir en el costo" });
          c.addEventListener("change", function () { a.incluir = c.checked; touch(); });
          row.appendChild(c);
          row.appendChild(el("button", { type: "button", class: "x-btn x-btn--ghost x-btn--sm x-btn--icon", "aria-label": "Quitar", title: "Quitar", onclick: function () { d[key].splice(i, 1); touch(); draw(); } }, HQ.icon("delete")));
          box.appendChild(row);
        });
      }
      draw();
      p.appendChild(box);
      p.appendChild(el("div", { class: "x-row", style: "margin-top:12px" }, HQ.btn(addLabel, function () { d[key].push({ id: HQ.uid("ag"), nombre: "", proveedor: "", costo: "", nota: "", incluir: true }); touch(); draw(); }, "sm")));
      return p;
    }
    left.appendChild(listPanel("Agregados", "agregados", "+ Sumar agregado"));
    left.appendChild(listPanel("Packaging", "packaging", "+ Sumar packaging"));

    /* Dirección creativa (gallery of links and notes) */
    var p6 = HQ.panel("Dirección creativa y diseño", HQ.tag("Ambos", "out"));
    var gal = el("div", { class: "x-gallery" });
    function drawGal() {
      HQ.clear(gal);
      if (!d.creativo.length) gal.appendChild(el("p", { class: "x-mut", text: "Sumá links y notas de bordados, estética, badana, dije koi, lookbook y fotos." }));
      d.creativo.forEach(function (c, i) {
        gal.appendChild(el("div", { class: "x-gitem" }, HQ.tag(c.categoria || "nota", "out"), el("p", { class: "x-h3", text: c.titulo || "" }),
          c.link ? el("a", { href: c.link, target: "_blank", rel: "noopener", text: c.link }) : null, c.nota ? el("p", { class: "x-mut", text: c.nota }) : null,
          el("button", { type: "button", class: "x-btn x-btn--ghost x-btn--sm", style: "justify-self:start", onclick: function () { d.creativo.splice(i, 1); touch(); drawGal(); } }, HQ.icon("delete"), "Quitar")));
      });
    }
    drawGal();
    p6.appendChild(gal);
    var nc = { categoria: "bordados", titulo: "", link: "", nota: "" };
    var cf = el("div", { class: "x-fields", style: "grid-template-columns:1fr 2fr 2fr 2fr auto;gap:8px;margin-top:14px;align-items:end" });
    var cin = [{ k: "categoria", label: "Categoría", type: "select", opts: CREA }, { k: "titulo", label: "Título" }, { k: "link", label: "Link" }, { k: "nota", label: "Nota" }].map(function (f) {
      var n = HQ.input({ k: "crea-" + f.k, label: f.label, type: f.type, opts: f.opts }, nc[f.k]); n._key = f.k;
      cf.appendChild(el("div", { class: "x-field" }, el("label", { class: "x-lab", for: n.id, text: f.label }), n));
      return n;
    });
    cf.appendChild(HQ.btn("+ Sumar", function () {
      var o = { id: HQ.uid("crea") };
      cin.forEach(function (n) { o[n._key] = n.value.trim(); });
      if (!o.titulo && !o.link && !o.nota) return;
      d.creativo.push(o);
      cin.forEach(function (n) { if (n.tagName !== "SELECT") n.value = ""; });
      touch(); drawGal();
    }, "sm"));
    p6.appendChild(cf);
    left.appendChild(p6);

    /* Costs (right column) */
    var pc = HQ.panel("Costo y precio");
    var costBox = el("div", { class: "x-stack" });
    pc.appendChild(costBox);
    var mf = el("div", { class: "x-fields", style: "margin-top:16px" });
    mf.appendChild(fieldIn({ k: "margen", label: "Margen %", type: "number", ph: String(HQ.has(HQ.set("margen")) ? HQ.set("margen") : 50) }, d));
    mf.appendChild(fieldIn({ k: "comision", label: "Comisión de pago %", type: "number", ph: HQ.has(HQ.set("comision")) ? String(HQ.set("comision")) : "Completar" }, d));
    pc.appendChild(mf);
    right.appendChild(pc);
    function updateCost() {
      var c = HQ.cost(d);
      HQ.clear(costBox);
      var kv = el("div", { class: "x-kv" });
      c.parts.forEach(function (p) {
        kv.appendChild(el("div", null, el("p", { text: p[0] }), el("small", { class: "x-mut", text: p[2] })));
        kv.appendChild(el("span", { class: "x-num" + (p[1] == null ? " x-mut" : ""), text: p[1] == null ? "Falta" : HQ.money(p[1]) }));
      });
      kv.appendChild(el("span", { class: "x-tot x-lab", text: "Costo unitario" }));
      kv.appendChild(el("span", { class: "x-tot x-big", style: "font-size:22px", text: HQ.money(c.total) }));
      costBox.appendChild(kv);
      if (c.missing.length) costBox.appendChild(el("p", { class: "x-mut", text: "Falta cargar: " + c.missing.join(", ") + ". El costo todavía no es el real." }));
      var kv2 = el("div", { class: "x-kv", style: "margin-top:8px" });
      kv2.appendChild(el("span", { class: "x-lab", text: "Precio sugerido" }));
      kv2.appendChild(el("span", { class: "x-num", text: c.sugerido == null ? "Margen + comisión ≥ 100%" : HQ.money(c.sugerido) }));
      kv2.appendChild(el("small", { class: "x-mut", style: "grid-column:1/-1;margin-top:-4px", text: "Costo ÷ (1 − " + c.margen + "% margen − " + (c.comision == null ? "comisión sin cargar" : c.comision + "% comisión") + ")" }));
      kv2.appendChild(el("span", { class: "x-lab", text: "Precio elegido" }));
      kv2.appendChild(el("span", { class: "x-num", text: c.precio ? HQ.money(c.precio) : "Sin precio" }));
      kv2.appendChild(el("span", { class: "x-tot x-lab", text: "Ganancia por unidad" }));
      kv2.appendChild(el("span", { class: "x-tot x-big", style: "font-size:22px", text: c.ganancia == null ? "—" : HQ.money(c.ganancia) }));
      costBox.appendChild(kv2);
      if (HQ.has(d.muestra_desarrollo)) costBox.appendChild(el("p", { class: "x-mut", text: "Aparte, una vez: muestra de desarrollo " + HQ.money(d.muestra_desarrollo) + " por molde." }));
    }
    updateCost();

    var pf = HQ.panel("Fábrica", HQ.btn("Ver etapas", function () { HQ.go("fabrica"); }, "ghost sm"));
    pf.appendChild(HQ.dropStages(saved));
    right.appendChild(pf);

    var linked = HQ.list("tarea").filter(function (t) { return t.drop === saved.id; });
    var pt = HQ.panel("Tareas del drop", HQ.tag(linked.filter(function (t) { return t.estado !== "listo"; }).length + " abiertas", "out"));
    if (!linked.length) pt.appendChild(el("p", { class: "x-mut", text: "Tocá «Generar tareas» para crear el checklist estándar." }));
    linked.forEach(function (t) {
      pt.appendChild(el("button", { type: "button", class: "x-alert", style: "width:100%;text-align:left;margin-bottom:6px;" + (t.estado === "listo" ? "text-decoration:line-through;opacity:.6" : ""), onclick: function () { HQ.openTask(t); } },
        HQ.icon(t.estado === "listo" ? "check" : "tareas", "x-alert__ic"), el("span", { text: t.titulo }), HQ.respTag(t.responsable)));
    });
    right.appendChild(pt);

    var prod = HQ.get("producto", "prod-" + saved.id);
    if (prod) {
      var pp = HQ.panel("En la tienda", HQ.btn("Abrir", function () { HQ.go("tienda", prod.id); }, "ghost sm"));
      pp.appendChild(el("p", null, prod.nombre + " · " + HQ.money(prod.precio) + " · " + (prod.estado || "borrador")));
      right.appendChild(pp);
    }
  };
})();
