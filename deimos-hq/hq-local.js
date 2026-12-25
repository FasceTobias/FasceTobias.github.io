/* deimos HQ: local backend for standalone hosting (GitHub Pages or any static host).
   Same interface as Hark.app: load() and run(action, input), each resolving to {outcome, data, refusal}.
   A plain-JS port of app/app.ts that starts from the same seed and keeps everything in localStorage. */
(function () {
  "use strict";
  var KEY = "deimos-hq:datos:v1";
  var KINDS = ["tarea", "drop", "molde", "tela", "diseno", "proveedor", "objetivo", "producto", "tienda_check", "meta_ads", "contenido", "consulta", "pedido", "movimiento", "impuesto", "evento"];
  var REQUIRED = {
    tarea: ["titulo", "Poné un título a la tarea."], evento: ["titulo", "Escribí qué es el evento."], drop: ["nombre", "Poné un nombre al drop."], molde: ["nombre", "Poné un nombre al molde."],
    tela: ["nombre", "Poné un nombre a la tela."], diseno: ["nombre", "Poné un nombre al diseño."], proveedor: ["nombre", "Poné el nombre del proveedor."],
    objetivo: ["nombre", "Poné un nombre al objetivo."], producto: ["nombre", "Poné un nombre al producto."], tienda_check: ["nombre", "Escribí el paso."],
    movimiento: ["concepto", "Escribí el concepto del movimiento."], impuesto: ["concepto", "Escribí el concepto del impuesto."],
  };
  var SETTINGS = ["pct_taller", "pct_pauta", "pct_ganancia", "margen", "comision", "tope_monotributo", "empresa_logistica", "conexiones"];

  /* Drop 01 with its real design (round 4). Copies saved before it get these fields merged in once. */
  var DROP01 = {"nombre":"Drop 01","producto":"Jort denim bordado","lavado":"Azul medio lavado vintage (stone wash)","portada":"drop01-jort-vistas.jpg","descripcion":"Jort / bermuda baggy de denim, bordada antes de coser","colores":"",
    "bordados":[{"id":"bd-a","ubicacion":"Frente, pierna izquierda abajo","descripcion":"Peonía rosa, flores de cerezo y olas"},{"id":"bd-b","ubicacion":"Bolsillo trasero izquierdo","descripcion":"Tigre en estanque con kois, nenúfares y lotos"},{"id":"bd-c","ubicacion":"Bolsillo trasero derecho","descripcion":"Kois y loto amarillo"},{"id":"bd-d","ubicacion":"Espalda, pierna derecha abajo","descripcion":"Peonía roja con olas"}],
    "agregados":[{"id":"ag-badana","nombre":"Badana de cuero en la pretina trasera","proveedor":"Lavand Etiquetas","costo":798,"nota":"40 por $31.920 · muestra hecha","incluir":true},{"id":"ag-koi","nombre":"Dije koi plateado con mosquetón en la presilla delantera","proveedor":"Llavero koi acero","costo":8500,"nota":"Opcional","incluir":false}]};
  function migrate(s) {
    var changed = false;
    s.rows.forEach(function (r) {
      if (r.kind === "drop" && r.id === "drop-01" && !r.data.portada) {
        var keep = (r.data.agregados || []).filter(function (a) { return a.id !== "ag-badana" && a.id !== "ag-koi"; });
        Object.keys(DROP01).forEach(function (k) { r.data[k] = clone(DROP01[k]); });
        r.data.agregados = r.data.agregados.concat(keep);
        changed = true;
      }
      if (r.kind === "proveedor" && r.id === "prov-lavand" && r.data.cotizacion === 1000) { r.data.cotizacion = 798; r.data.rubro = "Badana de cuero"; changed = true; }
    });
    return changed;
  }

  /* Seed: the same rows as app/schema.sql. */
  var SEED = [["drop","drop-01",{"numero":1,"nombre":"Drop 01","producto":"Jort denim bordado","lavado":"Azul medio lavado vintage (stone wash)","portada":"drop01-jort-vistas.jpg","codigo":"DM01-J001","estado":"muestra","responsable":"Ambos","descripcion":"Jort / bermuda baggy de denim, bordada antes de coser","colores":"","piezas":40,"meta_preventa":20,"precio":120000,"fecha_muestra":"","fecha_produccion":"","fecha_lanzamiento":"","talles":{"S":"","M":"","L":"","XL":""},"molde":"","tela":"","diseno":"","confeccion":"","envio":"","muestra_desarrollo":260000,"bordados":DROP01.bordados,"agregados":DROP01.agregados,"packaging":[{"id":"pk-caja","nombre":"Caja mailer negra 400×300×80 mm","proveedor":"Imprenta a elegir: AllStamp, BIC, Noelia, LaMatricera","costo":"","incluir":true}],"margen":"","comision":"","creativo":[],"etapas":{},"notas":"Preventa con seña 50%. 40 piezas numeradas.","source":"manual"},"2026-12-25T00:00:01"],
["proveedor","prov-lavand",{"nombre":"Lavand Etiquetas","rubro":"Badana de cuero","zona":"","whatsapp":"","minimo":"","cotizacion":798,"ultimo_contacto":"","estado":"muestra","responsable":"Tobías","notas":"40 u por $31.920. Muestra hecha.","source":"manual"},"2026-12-25T00:01:01"],
["proveedor","prov-koi",{"nombre":"Llavero koi acero","rubro":"Dije / llavero koi de acero","zona":"","whatsapp":"+54 9 11 3148-6863","minimo":"","cotizacion":8500,"ultimo_contacto":"","estado":"cotizando","responsable":"Tobías","notas":"$8.500/u x50. Opcional.","source":"manual"},"2026-12-25T00:01:02"],
["proveedor","prov-haus",{"nombre":"HAUS.TEXTIL","rubro":"Jean ancho + bordado","zona":"Cuenca y Av. Gaona","whatsapp":"+54 9 11 7062-6351","minimo":"50","cotizacion":"","ultimo_contacto":"","estado":"contactar","responsable":"Tobías","notas":"","source":"manual"},"2026-12-25T00:01:03"],
["proveedor","prov-kage",{"nombre":"Kage Solutions","rubro":"Producto terminado","zona":"","whatsapp":"+54 9 11 3366-1780","minimo":"15-20","cotizacion":"","ultimo_contacto":"","estado":"contactar","responsable":"Tobías","notas":"","source":"manual"},"2026-12-25T00:01:04"],
["proveedor","prov-patron",{"nombre":"Estudio Patrón","rubro":"Producción","zona":"","whatsapp":"","minimo":"30-50","cotizacion":"","ultimo_contacto":"","estado":"contactar","responsable":"Tobías","notas":"Seña 70%.","source":"manual"},"2026-12-25T00:01:05"],
["proveedor","prov-desa",{"nombre":"Estudio DESA","rubro":"Producción","zona":"","whatsapp":"","minimo":"~40","cotizacion":"","ultimo_contacto":"","estado":"contactar","responsable":"Tobías","notas":"","source":"manual"},"2026-12-25T00:01:06"],
["proveedor","prov-js",{"nombre":"Js Solution","rubro":"Bermudas de jean","zona":"Avellaneda","whatsapp":"11 3852-2222","minimo":"","cotizacion":"","ultimo_contacto":"","estado":"contactar","responsable":"Tobías","notas":"","source":"manual"},"2026-12-25T00:01:07"],
["proveedor","prov-bic",{"nombre":"Bordados BIC","rubro":"Borda piezas cortadas","zona":"Quilmes","whatsapp":"","minimo":"12","cotizacion":"","ultimo_contacto":"","estado":"cotizando","responsable":"Tobías","notas":"","source":"manual"},"2026-12-25T00:01:08"],
["proveedor","prov-noelia",{"nombre":"Noelia","rubro":"Bordado (hasta 6 colores, 20×35 cm)","zona":"Flores","whatsapp":"11 3901-1278","minimo":"","cotizacion":"","ultimo_contacto":"","estado":"cotizando","responsable":"Tobías","notas":"","source":"manual"},"2026-12-25T00:01:09"],
["proveedor","prov-allstamp",{"nombre":"AllStamp","rubro":"Caja","zona":"","whatsapp":"","minimo":"","cotizacion":"","ultimo_contacto":"","estado":"contactar","responsable":"Tobías","notas":"","source":"manual"},"2026-12-25T00:01:10"],
["proveedor","prov-lamatricera",{"nombre":"LaMatricera","rubro":"Caja","zona":"","whatsapp":"11 6893-2959","minimo":"","cotizacion":"","ultimo_contacto":"","estado":"contactar","responsable":"Tobías","notas":"","source":"manual"},"2026-12-25T00:01:11"],
["tarea","tar-flores",{"titulo":"Ir a Flores: muestras de denim índigo y celeste, onzas y precio por metro","estado":"pendiente","fecha":"2026-12-26","prioridad":"alta","tipo":"tarea","responsable":"Tobías","drop":"drop-01","proveedor":"","notas":"","source":"manual"},"2026-12-25T00:02:01"],
["tarea","tar-azul",{"titulo":"Elegir el azul del jort","estado":"pendiente","fecha":"2026-12-27","prioridad":"alta","tipo":"tarea","responsable":"Tobías","drop":"drop-01","proveedor":"","notas":"","source":"manual"},"2026-12-25T00:02:02"],
["tarea","tar-caja-cot",{"titulo":"Pedir cotización de la caja a las 4 imprentas","estado":"pendiente","fecha":"2026-12-28","prioridad":"alta","tipo":"tarea","responsable":"Ambos","drop":"drop-01","proveedor":"","notas":"AllStamp, BIC, Noelia, LaMatricera.","source":"manual"},"2026-12-25T00:02:03"],
["tarea","tar-caja-arch",{"titulo":"Archivo final de la caja con logo vectorial","estado":"pendiente","fecha":"","prioridad":"media","tipo":"tarea","responsable":"Tobías","drop":"drop-01","proveedor":"","notas":"","source":"manual"},"2026-12-25T00:02:04"],
["tarea","tar-vector",{"titulo":"Vectorizar logotipo e isotipo","estado":"pendiente","fecha":"","prioridad":"media","tipo":"tarea","responsable":"Tobías","drop":"","proveedor":"","notas":"","source":"manual"},"2026-12-25T00:02:05"],
["tarea","tar-reel1",{"titulo":"Subir reel 1 orgánico (teaser)","estado":"pendiente","fecha":"","prioridad":"media","tipo":"contenido","responsable":"Tobías","drop":"drop-01","proveedor":"","notas":"","source":"manual"},"2026-12-25T00:02:06"],
["tarea","tar-frascos",{"titulo":"Definir porcentajes de los frascos","estado":"pendiente","fecha":"","prioridad":"alta","tipo":"tarea","responsable":"Diego","drop":"","proveedor":"","notas":"Se cargan en Ajustes.","source":"manual"},"2026-12-25T00:02:07"],
["tarea","tar-logistica",{"titulo":"Elegir empresa de logística","estado":"pendiente","fecha":"","prioridad":"media","tipo":"tarea","responsable":"Diego","drop":"","proveedor":"","notas":"","source":"manual"},"2026-12-25T00:02:08"],
["tarea","tar-escalafy",{"titulo":"Crear cuenta de Escalafy cuando esté Shopify","estado":"pendiente","fecha":"","prioridad":"media","tipo":"tarea","responsable":"Tobías","drop":"","proveedor":"","notas":"","source":"manual"},"2026-12-25T00:02:09"],
["objetivo","obj-preventas",{"nombre":"Preventas Drop 01","meta":20,"actual":0,"auto":"preventas","formato":"numero","responsable":"Ambos","source":"manual"},"2026-12-25T00:03:01"],
["objetivo","obj-presupuesto",{"nombre":"Presupuesto Drop 01","meta":1500000,"actual":0,"auto":"","formato":"dinero","responsable":"Ambos","source":"manual"},"2026-12-25T00:03:02"],
["tienda_check","tc-landing",{"nombre":"Landing de espera","hecho":false,"responsable":"Tobías","source":"manual"},"2026-12-25T00:04:01"],
["tienda_check","tc-shopify",{"nombre":"Shopify","hecho":false,"responsable":"Tobías","source":"manual"},"2026-12-25T00:04:02"],
["tienda_check","tc-carga",{"nombre":"Carga de productos","hecho":false,"responsable":"Tobías","source":"manual"},"2026-12-25T00:04:03"],
["tienda_check","tc-pixel",{"nombre":"Píxel","hecho":false,"responsable":"Tobías","source":"manual"},"2026-12-25T00:04:04"],
["tienda_check","tc-pagos",{"nombre":"Medios de pago","hecho":false,"responsable":"Tobías","source":"manual"},"2026-12-25T00:04:05"]];

  /* ---------- store ---------- */
  function clone(x) { return JSON.parse(JSON.stringify(x)); }
  function seedStore() {
    return {
      formato: "deimos-hq", version: 1,
      rows: SEED.map(function (r) { return { kind: r[0], id: r[1], data: clone(r[2]), deleted: 0, created: r[3], updated: r[3] }; }),
      settings: { margen: "50" },
    };
  }
  var memory = null;
  function read() {
    if (memory) return memory;
    var raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) { raw = null; }
    if (raw) {
      /* The store moved from Tiendanube to Shopify: rename it in copies saved before the switch. */
      if (/Tiendanube/.test(raw)) { raw = raw.replace(/Tiendanube/g, "Shopify").replace(/tc-tiendanube/g, "tc-shopify"); try { localStorage.setItem(KEY, raw); } catch (e) { /* keep going in memory */ } }
      try { var s = JSON.parse(raw); if (s && Array.isArray(s.rows)) { memory = s; memory.settings = memory.settings || {}; if (migrate(memory)) write(memory); return memory; } } catch (e) { /* broken copy: start over from the seed */ }
    }
    memory = seedStore();
    write(memory);
    return memory;
  }
  function write(s) {
    memory = s;
    try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch (e) { return false; }
  }

  /* ---------- helpers, as in app.ts ---------- */
  function nowIso() { return new Date().toISOString(); }
  function todayIso() { return new Date(Date.now() - 3 * 3600000).toISOString().slice(0, 10); }
  function num(v) {
    var n = typeof v === "number" ? v : parseFloat(String(v == null ? "" : v).replace(/\./g, "").replace(",", "."));
    return isFinite(n) ? n : 0;
  }
  function newId(kind) { return kind.slice(0, 4) + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function Refusal(msg) { this.refusal = msg; }
  function refuse(msg) { throw new Refusal(msg); }

  function rowOf(db, kind, id) { for (var i = 0; i < db.rows.length; i++) if (db.rows[i].kind === kind && db.rows[i].id === id) return db.rows[i]; return null; }
  function rows(db, kind) {
    return db.rows.filter(function (r) { return r.kind === kind && !r.deleted; })
      .sort(function (a, b) { return a.created < b.created ? -1 : a.created > b.created ? 1 : a.id < b.id ? -1 : a.id > b.id ? 1 : 0; })
      .map(function (r) { var o = clone(r.data); o.id = r.id; return o; });
  }
  function find(db, kind, id) {
    var r = rowOf(db, kind, id);
    if (!r) return null;
    var o = clone(r.data); o.id = id; o._deleted = !!r.deleted;
    return o;
  }
  function put(db, kind, id, data) {
    var c = clone(data); delete c.id; delete c._deleted;
    var t = nowIso(), r = rowOf(db, kind, id);
    if (r) { r.data = c; r.deleted = 0; r.updated = t; }
    else db.rows.push({ kind: kind, id: id, data: c, deleted: 0, created: t, updated: t });
  }
  function remove(db, kind, id) { var r = rowOf(db, kind, id); if (r) { r.deleted = 1; r.updated = nowIso(); } }
  function assign() { var o = {}; for (var i = 0; i < arguments.length; i++) { var a = arguments[i] || {}; Object.keys(a).forEach(function (k) { o[k] = a[k]; }); } return o; }

  function effects(db, kind, item, gone) {
    if (kind === "meta_ads") {
      var mid = "ads-" + item.id;
      if (gone || num(item.gasto) <= 0) return remove(db, "movimiento", mid);
      put(db, "movimiento", mid, { fecha: item.fecha || todayIso(), concepto: "Pauta Meta · " + (item.campana || "campaña"), categoria: "pauta",
        tipo: "egreso", monto: num(item.gasto), responsable: "Tobías", frasco: "Pauta", source: item.source || "manual", auto: true });
    }
    if (kind === "impuesto") {
      var iid = "imp-" + item.id;
      if (gone || !item.pagado) return remove(db, "movimiento", iid);
      put(db, "movimiento", iid, { fecha: item.fecha_pago || item.vencimiento || todayIso(), concepto: "Impuesto · " + item.concepto, categoria: "impuesto",
        tipo: "egreso", monto: num(item.monto), responsable: "Diego", frasco: "Ganancia", source: "manual", auto: true });
    }
    if (kind === "pedido") {
      var precio = num(item.precio), sena = Math.round(precio / 2);
      var who = "#" + (item.numero || "") + " · " + (item.cliente || "cliente");
      var sid = "ped-" + item.id + "-sena", lid = "ped-" + item.id + "-saldo";
      if (gone || !item.sena_pagada || !precio) remove(db, "movimiento", sid);
      else put(db, "movimiento", sid, { fecha: item.fecha_pago || todayIso(), concepto: "Seña pedido " + who, categoria: "seña", tipo: "ingreso",
        monto: sena, responsable: "Diego", source: item.source || "manual", auto: true });
      if (gone || !item.saldo_pagado || !precio) remove(db, "movimiento", lid);
      else put(db, "movimiento", lid, { fecha: item.fecha_saldo || item.fecha_pago || todayIso(), concepto: "Saldo pedido " + who, categoria: "venta", tipo: "ingreso",
        monto: precio - sena, responsable: "Diego", source: item.source || "manual", auto: true });
    }
  }

  function sync(db) {
    var today = new Date(todayIso() + "T00:00:00Z").getTime();
    rows(db, "proveedor").forEach(function (p) {
      if (p.estado !== "cotizando" || !p.ultimo_contacto) return;
      var last = new Date(String(p.ultimo_contacto).slice(0, 10) + "T00:00:00Z").getTime();
      if (!isFinite(last) || (today - last) / 86400000 <= 3) return;
      var tid = "auto-prov-" + p.id + "-" + String(p.ultimo_contacto).slice(0, 10);
      if (find(db, "tarea", tid)) return;
      put(db, "tarea", tid, { titulo: "Escribirle a " + p.nombre, estado: "pendiente", fecha: todayIso(), prioridad: "alta", tipo: "tarea",
        responsable: p.responsable || "Tobías", drop: "", proveedor: p.id, notas: "Creada sola: más de 3 días en Cotizando sin contacto.", source: "manual", auto: true });
    });
  }

  function save(db, kind, input) {
    var id = String((input && input.id) || newId(kind));
    var prev = find(db, kind, id);
    var base = prev && !prev._deleted ? prev : {};
    var item = assign({ source: "manual" }, base, input, { id: id });
    var req = REQUIRED[kind];
    if (req && !String(item[req[0]] == null ? "" : item[req[0]]).trim()) refuse(req[1]);
    put(db, kind, id, item);
    effects(db, kind, item, false);
    sync(db);
  }
  function drop(db, kind, input) {
    var id = String((input && input.id) || "");
    if (!id) return;
    var prev = find(db, kind, id);
    if (!prev || prev._deleted) return;
    remove(db, kind, id);
    effects(db, kind, prev, true);
  }
  function getDrop(db, input) {
    var d = find(db, "drop", String((input && input.drop) || ""));
    if (!d || d._deleted) refuse("No encontré ese drop.");
    return d;
  }
  function addDays(iso, n) { var d = new Date(iso.slice(0, 10) + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }

  var STANDARD = [["Confirmar molde", "Tobías"], ["Pedir muestra", "Tobías"], ["Aprobar bordado", "Tobías"], ["Fotos / lookbook", "Tobías"], ["Cargar productos", "Tobías"],
    ["Plan de contenido", "Tobías"], ["Campaña", "Tobías"], ["Presupuesto y frascos", "Diego"], ["Preparar envíos", "Diego"], ["Facturación", "Diego"]];
  var PLAN = [[-14, "reel", "Teaser 1: detalle del bordado"], [-10, "historia", "Teaser: encuesta de color"], [-7, "reel", "Teaser 2: proceso en el taller"],
    [-3, "Canal VIP", "Aviso al Canal de Difusión VIP: fecha y hora de lanzamiento"], [-1, "historia", "Cuenta regresiva"], [0, "reel", "Lanzamiento: el drop completo"],
    [0, "Canal VIP", "Canal VIP: link de compra antes que nadie"], [0, "post", "Carrusel del lookbook"], [1, "historia", "Reposteos y primeras entregas"],
    [3, "reel", "Post-lanzamiento: cómo queda puesto"], [7, "post", "Post-lanzamiento: últimos talles"]];

  var actions = {
    guardar_ajustes: function (db, input) {
      SETTINGS.forEach(function (k) { if (input && k in input) db.settings[k] = JSON.stringify(input[k] == null ? "" : input[k]); });
    },
    sincronizar: function (db) { sync(db); },
    generar_tareas: function (db, input) {
      var d = getDrop(db, input);
      var tag = "Drop " + String(d.numero || "").padStart(2, "0");
      STANDARD.forEach(function (s, i) {
        var tid = "gen-" + d.id + "-" + (i + 1);
        if (find(db, "tarea", tid)) return;
        put(db, "tarea", tid, { titulo: s[0] + " · " + tag, estado: "pendiente", fecha: "", prioridad: "media", tipo: "drop", responsable: s[1], drop: d.id, proveedor: "", notas: "", source: "manual" });
      });
    },
    crear_producto: function (db, input) {
      var d = getDrop(db, input);
      var pid = "prod-" + d.id, prev = find(db, "producto", pid);
      var keep = prev && !prev._deleted ? prev : {};
      var t = d.talles || {}, stock = {};
      ["S", "M", "L", "XL"].forEach(function (s) { stock[s] = t[s] === "" || t[s] == null ? "" : num(t[s]); });
      put(db, "producto", pid, assign({ estado: "borrador", link: "" }, keep, {
        nombre: d.nombre + (d.codigo ? " · " + d.codigo : ""), drop: d.id,
        precio: input && input.precio != null && input.precio !== "" ? num(input.precio) : num(d.precio),
        stock: stock, responsable: "Tobías", source: keep.source || "manual",
      }));
    },
    duplicar_drop: function (db, input) {
      var d = getDrop(db, input);
      var nid = String((input && input.nuevo_id) || newId("drop"));
      if (find(db, "drop", nid)) return;
      var next = Math.max.apply(null, [0].concat(rows(db, "drop").map(function (x) { return num(x.numero); }))) + 1;
      var copy = clone(d); delete copy._deleted;
      put(db, "drop", nid, assign(copy, { numero: next, nombre: d.nombre + " (copia)", estado: "idea", fecha_muestra: "", fecha_produccion: "", fecha_lanzamiento: "", etapas: {} }));
    },
    generar_plan: function (db, input) {
      var d = getDrop(db, input);
      if (!d.fecha_lanzamiento) refuse("Cargá la fecha de lanzamiento del drop primero.");
      PLAN.forEach(function (p, i) {
        var cid = "plan-" + d.id + "-" + (i + 1);
        if (find(db, "contenido", cid)) return;
        put(db, "contenido", cid, { fecha: addDays(d.fecha_lanzamiento, p[0]), formato: p[1], idea: p[2] + " · " + d.nombre, estado: "idea",
          link: "", drop: d.id, vistas: "", guardados: "", compartidos: "", envios: "", responsable: "Tobías", source: "manual" });
      });
    },
  };
  KINDS.forEach(function (k) {
    actions["guardar_" + k] = function (db, input) { save(db, k, input); };
    actions["borrar_" + k] = function (db, input) { drop(db, k, input); };
  });

  function snapshot(db) {
    var items = {};
    KINDS.forEach(function (k) { items[k] = rows(db, k); });
    var ajustes = {};
    Object.keys(db.settings).forEach(function (k) { try { ajustes[k] = JSON.parse(db.settings[k]); } catch (e) { ajustes[k] = db.settings[k]; } });
    return { items: items, ajustes: ajustes, hoy: todayIso() };
  }

  function load() { return Promise.resolve({ outcome: "saved", data: snapshot(read()), refusal: null }); }
  function run(action, input) {
    var fn = actions[action];
    if (!fn) { var e = new Error("Acción desconocida: " + action); e.code = "unknown_action"; return Promise.reject(e); }
    var db = clone(read());
    try { fn(db, input || {}); }
    catch (err) {
      if (err instanceof Refusal) return Promise.resolve({ outcome: "refused", data: snapshot(read()), refusal: err.refusal });
      return Promise.reject(err);
    }
    write(db);
    return Promise.resolve({ outcome: "saved", data: snapshot(db), refusal: null });
  }

  /* Export the whole local store, deleted rows included, so a round trip loses nothing. */
  function exportData() { return assign(clone(read()), { exportado: nowIso() }); }
  /* Import a local export ({rows, settings}) or a load snapshot ({items, ajustes}), such as one exported inside Hark. */
  function importData(obj) {
    var s;
    if (obj && Array.isArray(obj.rows)) {
      s = { formato: "deimos-hq", version: 1, settings: {}, rows: [] };
      obj.rows.forEach(function (r) {
        if (!r || KINDS.indexOf(r.kind) < 0 || !r.id || typeof r.data !== "object") return;
        s.rows.push({ kind: r.kind, id: String(r.id), data: r.data, deleted: r.deleted ? 1 : 0, created: String(r.created || nowIso()), updated: String(r.updated || nowIso()) });
      });
      Object.keys(obj.settings || {}).forEach(function (k) { var v = obj.settings[k]; s.settings[k] = typeof v === "string" ? v : JSON.stringify(v); });
    } else if (obj && obj.items && typeof obj.items === "object") {
      s = { formato: "deimos-hq", version: 1, settings: {}, rows: [] };
      var base = Date.now(), n = 0;
      KINDS.forEach(function (k) {
        (obj.items[k] || []).forEach(function (it) {
          if (!it || !it.id) return;
          var c = clone(it); delete c.id;
          var t = new Date(base + n++).toISOString();
          s.rows.push({ kind: k, id: String(it.id), data: c, deleted: 0, created: t, updated: t });
        });
      });
      Object.keys(obj.ajustes || {}).forEach(function (k) { s.settings[k] = JSON.stringify(obj.ajustes[k]); });
    } else {
      return { ok: false, error: "El archivo no es una copia de deimos HQ." };
    }
    if (!s.rows.length) return { ok: false, error: "El archivo no tiene datos." };
    write(s);
    return { ok: true, count: s.rows.filter(function (r) { return !r.deleted; }).length };
  }

  window.HQLocal = { load: load, run: run, exportData: exportData, importData: importData };
})();
