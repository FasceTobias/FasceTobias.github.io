/* deimos HQ: the icon set. Hand-drawn inline SVG in the brand's own motifs (tiger eye, waves, spool,
   hanger, flame, jars, koi), drawn in three layers so they never read as a stock icon library:
   a soft organic blob behind, a pencil "echo" stroke offset under the line, and the main wobbly stroke
   pushed through a low-frequency displacement filter (#x-rough) for an inked, uneven edge.
   Everything is built with createElementNS in currentColor: no icon library, no markup strings. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  /* Each icon: a list of paths on a 24 grid. A path that starts with "." is a dot (a bigger round cap). */
  var W = "c1.2-.7 2.4.7 3.6 0s2.4-.7 3.6 0"; /* one wave unit, 7.2 wide */
  var I = {
    /* Inicio: the tiger's eye, the command center that watches everything */
    inicio: ["M2.6 12.4c2.8-4.2 5.9-6.3 9.4-6.3 3.6 0 6.7 2.1 9.4 6.1-2.7 3.9-5.8 5.8-9.4 5.8-3.5.1-6.6-1.8-9.4-5.6z",
      "M12.2 8.4c-1.3 1.4-1.4 5.9-.1 7.6 1.2-1.5 1.3-6.1.1-7.6z",
      "M4.4 6.2c.6.7 1.1 1.3 1.5 2M19.6 6c-.6.7-1.1 1.4-1.5 2.1M12 2.8c.1.8.1 1.6 0 2.4"],
    /* Tareas: wavy lines with a loose tick and two bullets */
    tareas: ["M10 7.2" + W, "M10 12.4" + W, "M10 17.6" + W,
      "M3.4 7.4c.6.4 1.1 1 1.5 1.7.9-1.6 1.9-2.9 3-3.9", ".M5.2 12.6h.01", ".M5.2 17.8h.01"],
    /* Calendario: a crescent moon and its stars, days and nights */
    calendario: ["M14.2 3.6c-4.8.2-8.6 4-8.6 8.7 0 4.8 3.9 8.3 8.6 8.3 2.6 0 4.8-1 6.4-2.8-4.4.4-8.3-2.8-8.4-7.2-.1-2.8 1-5.3 2-7z",
      "M18.6 4.8v2.8M17.2 6.2H20", ".M20.6 10.6h.01", ".M16.4 10.2h.01"],
    /* Drops: a breaking wave, the brand's own motif */
    drops: ["M2.6 17.4c2.6-.3 3.8-2 4.6-4.6 1.2-3.9 4-6.8 8-6.8 3 0 5.2 2 5.2 4.6 0 2-1.4 3.4-3.2 3.4-1.6 0-2.6-1.1-2.6-2.4 0-1 .7-1.8 1.6-1.8",
      "M2.4 20.6" + W + "s2.4.7 3.6 0 2.4-.7 3.6 0 2.4.7 3.6 0"],
    /* Biblioteca: a thread spool, the library of patterns, fabrics and designs */
    biblioteca: ["M6.2 4.6c3.8-.7 7.8-.7 11.6 0", "M6.2 19.4c3.8.7 7.8.7 11.6 0", "M8 5.2c-.2 4.6-.2 9.2 0 13.6M16 5.2c.2 4.6.2 9.2 0 13.6",
      "M8.2 8.6c2.6.9 5 .9 7.6-.2M8.2 12c2.6.9 5 .9 7.6-.2M8.2 15.4c2.6.9 5 .9 7.6-.2", "M16 15.2c2.6.2 4.2 1.8 4.4 4.4"],
    /* Fábrica: a needle with a looping thread */
    fabrica: ["M19.4 3.8c.5.4.5 1 .1 1.5L8 17l-3.6 2.6L7 16 18 4c.4-.5 1-.5 1.4-.2z", ".M17.8 5.6h.01",
      "M17.2 6.4c-3.2.2-4.4 2.8-2.8 4.6 1.6 1.9.4 4.4-2.4 4.2-2.6-.2-3.4 2.4-1.6 3.8 1.6 1.3 4 .4 4.8-1.4"],
    /* Tienda: a hanger with a wave under it */
    tienda: ["M10 5c.2-1.2 1.3-2 2.5-1.8 1.2.2 2 1.3 1.8 2.5-.2.9-.9 1.4-1.6 1.8-.5.3-.7.8-.7 1.3v.8",
      "M12 9.6c-2.9 1.9-5.9 3.9-8.6 6-.8.6-.4 1.8.6 1.8h16c1 0 1.4-1.2.6-1.8-2.7-2.1-5.7-4.1-8.6-6z",
      "M6.6 20.6" + W],
    /* Meta Ads: a flame, the paid push */
    ads: ["M12 2.8c.7 3.3 4.1 4.9 4.9 8.4.9 3.9-1.6 7.9-4.9 8.1-3.5.2-5.9-2.4-5.7-5.6.1-2 1.2-3.3 2.2-4.1 0 1.6.6 2.6 1.6 3.2-.4-3.6.4-6.7 1.9-10z",
      "M11.7 19.2c-1.4-.4-2.1-1.6-1.9-2.8.2-1.1 1-1.7 1.7-2.3.4 1.2 1.4 1.7 2 2.9.4 1-.2 2-1.8 2.2z"],
    /* Contenido: a camera whose lens is a spiral */
    contenido: ["M3.6 8.6c-.1-1 .7-1.8 1.7-1.8h2.4l1.5-2.1h5.6l1.5 2.1h2.4c1 0 1.7.8 1.7 1.7.2 2.9.2 5.8 0 8.7 0 .9-.7 1.6-1.7 1.6H5.3c-1 0-1.7-.7-1.7-1.6-.2-2.9-.2-5.8 0-8.6z",
      "M12.3 13.2c.3.4 0 1-.6 1-.8 0-1.3-.8-1.1-1.6.3-1.1 1.6-1.6 2.6-1.1 1.4.6 1.8 2.4 1 3.6-1 1.6-3.4 1.8-4.8.6", ".M17.6 9.4h.01"],
    /* Atención: a speech bubble with a wave inside */
    atencion: ["M12 4c4.6 0 8.2 2.9 8.2 6.7 0 3.7-3.6 6.6-8.2 6.6-.9 0-1.7-.1-2.5-.3-1.4 1.2-3.1 2-5 2.2.9-1 1.5-2.1 1.7-3.3-1.6-1.2-2.4-3.1-2.4-5.2C3.8 6.9 7.4 4 12 4z",
      "M8.4 10.8" + W],
    /* Logística: a box riding on speed waves */
    logistica: ["M9.2 7.8l5.4-2.4 5.6 2.3c.2 2.8.2 5.5 0 8.2l-5.6 2.5-5.4-2.4c-.2-2.8-.2-5.5 0-8.2z", "M9.4 7.9l5.2 2.4 5.4-2.4", "M14.6 10.4c.2 2.6.2 5.2 0 7.8",
      "M2.4 9.8c1.2-.6 2.4.6 3.6 0M3.2 12.8c1-.5 2 .5 3 0M2.4 15.8c1.2-.6 2.4.6 3.6 0"],
    /* Finanzas: the three jars */
    finanzas: (function () {
      var out = [];
      [[1.6, 15.6], [9.6, 13.2], [17.6, 11.4]].forEach(function (j) {
        var x = j[0], y = j[1];
        out.push("M" + (x + 0.6) + " 6.6h3.6");
        out.push("M" + (x + 0.8) + " 8.6c-.5.5-.8 1.2-.8 2v7.4c0 .8.6 1.4 1.4 1.4h2c.8 0 1.4-.6 1.4-1.4v-7.4c0-.8-.3-1.5-.8-2");
        out.push("M" + (x + 0.1) + " " + y + "c.8-.5 1.5.5 2.3 0s1.5-.5 2.3 0");
      });
      return out;
    })(),
    /* Impuestos: a torn receipt with a round stamp */
    impuestos: ["M6 3.5c4-.4 8-.4 12 0 .3 5.6.3 11.2 0 16.8-.7.6-1.3.6-2 0s-1.3-.6-2 0-1.3.6-2 0-1.3-.6-2 0-1.3.6-2 0-1.3-.6-2 0c-.3-5.6-.3-11.2 0-16.8z",
      "M9 7.6c2-.3 4 .3 6 0M9 10.8c1.4-.2 2.6.2 4 0", "M14.2 13.4c1.3-.3 2.3.6 2.2 1.8-.1 1.1-1.1 1.8-2.2 1.6-1-.2-1.6-1.1-1.4-2 .1-.7.7-1.3 1.4-1.4z"],
    /* Conexiones: two loops tied in a knot */
    conexiones: ["M11.6 8.4C10.9 7.5 9.8 7 8.6 7 6.3 7 4.4 9.2 4.6 11.8c.2 2.4 2.1 4.4 4.4 4.3 1.2 0 2.2-.5 2.9-1.4",
      "M12.4 15.6c.7.9 1.8 1.4 3 1.4 2.3 0 4.2-2.2 4-4.8-.2-2.4-2.1-4.4-4.4-4.3-1.2 0-2.2.5-2.9 1.4",
      "M9.4 12c1.8-.6 3.4.6 5.2 0"],
    /* Ajustes: a flower-shaped gear */
    ajustes: ["M20.9 12C20.9 12.4 20.7 12.8 20.5 13.1C20.3 13.5 19.9 13.8 19.5 14C19.2 14.3 18.7 14.4 18.4 14.7C18.1 14.9 17.9 15 17.7 15.3C17.6 15.6 17.5 15.9 17.5 16.2C17.5 16.6 17.5 17.1 17.5 17.5C17.5 17.9 17.4 18.4 17.2 18.8C17 19.2 16.8 19.5 16.4 19.7C16.1 19.8 15.6 19.8 15.2 19.7C14.8 19.7 14.3 19.4 13.9 19.2C13.5 19 13.2 18.6 12.8 18.4C12.5 18.3 12.3 18.1 12 18.1C11.7 18.1 11.5 18.3 11.2 18.4C10.8 18.6 10.5 19 10.1 19.2C9.7 19.4 9.2 19.7 8.8 19.7C8.4 19.8 7.9 19.8 7.6 19.7C7.2 19.5 7 19.2 6.8 18.8C6.6 18.4 6.5 17.9 6.5 17.5C6.5 17.1 6.5 16.6 6.5 16.2C6.5 15.9 6.4 15.6 6.3 15.3C6.1 15 5.9 14.9 5.6 14.7C5.3 14.4 4.8 14.3 4.5 14C4.1 13.8 3.7 13.5 3.5 13.1C3.3 12.8 3.1 12.4 3.2 12C3.2 11.6 3.4 11.2 3.7 10.9C4 10.6 4.4 10.3 4.8 10.1C5.2 9.8 5.7 9.7 6 9.5C6.3 9.3 6.6 9.2 6.7 9C6.9 8.7 6.8 8.4 6.9 8.1C6.9 7.7 6.7 7.2 6.8 6.8C6.8 6.3 6.8 5.7 6.9 5.3C7 4.9 7.3 4.5 7.6 4.3C7.9 4.1 8.3 4 8.7 4.1C9.1 4.1 9.6 4.3 10 4.5C10.4 4.7 10.8 5 11.1 5.1C11.4 5.3 11.7 5.4 12 5.4C12.3 5.4 12.6 5.3 12.9 5.1C13.2 5 13.6 4.7 14 4.5C14.4 4.3 14.9 4.1 15.3 4.1C15.7 4 16.1 4.1 16.4 4.3C16.7 4.5 17 4.9 17.1 5.3C17.2 5.7 17.2 6.3 17.2 6.8C17.3 7.2 17.1 7.7 17.1 8.1C17.2 8.4 17.1 8.7 17.3 8.9C17.4 9.2 17.7 9.3 18 9.5C18.3 9.7 18.8 9.8 19.2 10.1C19.6 10.3 20 10.6 20.3 10.9C20.6 11.2 20.8 11.6 20.9 12z",
      "M12 9.6c1.4 0 2.5 1 2.5 2.4s-1.1 2.5-2.5 2.5-2.4-1.1-2.4-2.5 1-2.4 2.4-2.4z"],

    /* small actions */
    add: ["M12 5c-.3 2.3.3 4.7 0 7s.3 4.7 0 7M5 12c2.3.3 4.7-.3 7 0s4.7-.3 7 0"],
    edit: ["M15.6 4.8c.8-.8 2-.8 2.8 0l.8.8c.8.8.8 2 0 2.8L9.4 18.2l-4.4 1 1-4.4z", "M13.8 6.6l3.6 3.6"],
    delete: ["M4.6 6.8c4.9-.5 9.9-.5 14.8 0", "M9.4 6.4c0-1.6.8-2.4 2.6-2.4s2.6.8 2.6 2.4",
      "M6.4 8.8c.2 3.5.6 7 1 10.4.1.6.6 1 1.2 1h6.8c.6 0 1.1-.4 1.2-1 .4-3.4.8-6.9 1-10.4", "M10.2 11.4c-.2 1.9.2 3.7 0 5.6M13.8 11.4c-.2 1.9.2 3.7 0 5.6"],
    duplicate: ["M9 9.4c3.4-.4 6.8-.4 10.2 0 .5.1.9.5.9 1 .4 3.1.4 6.2 0 9.3-.1.5-.4.9-.9 1-3.4.4-6.8.4-10.2 0-.5-.1-.9-.5-.9-1-.4-3.1-.4-6.2 0-9.3 0-.5.4-.9.9-1z",
      "M15.4 6.2c0-.8-.1-1.6-.3-2.4-.1-.5-.4-.9-.9-1-3.4-.4-6.8-.4-10.2 0-.5.1-.9.5-.9 1-.4 3.1-.4 6.2 0 9.3.1.5.4.9.9 1 .8.1 1.6.2 2.4.2"],
    alert: ["M10.4 4.6c.7-1.2 2.5-1.2 3.2 0 2.6 4.4 5.1 8.9 7.4 13.4.6 1.2-.2 2.5-1.5 2.6-4.9.4-9.8.4-14.7 0-1.3-.1-2.1-1.4-1.5-2.6 2.3-4.5 4.5-9 7.1-13.4z",
      "M12 9.2c-.2 1.5.2 3 0 4.6", ".M12 17h.01"],
    check: ["M4.8 12.8c1.6 1.3 3.1 2.8 4.4 4.6 2.6-4.6 6-8.4 10-11.2"],
    close: ["M6.2 6.2c2.1 1.6 3.9 3.7 5.8 5.8s3.7 4.2 5.8 5.8M17.8 6.2c-1.6 2.1-3.7 3.9-5.8 5.8s-4.2 3.7-5.8 5.8"],
    prev: ["M14.6 5.4c-2.1 2.1-4.3 4.3-6.2 6.6 1.9 2.3 4.1 4.5 6.2 6.6"],
    next: ["M9.4 5.4c2.1 2.1 4.3 4.3 6.2 6.6-1.9 2.3-4.1 4.5-6.2 6.6"],
    collapse: ["M15.6 5.4c-2.3 2.1-4.6 4.3-6.6 6.6 2 2.3 4.3 4.5 6.6 6.6", "M20 5.6c-.4 4.3-.4 8.5 0 12.8"],
    exportar: ["M12 14.6c.3-3.3.3-6.6 0-9.9", "M8.2 8.2c1.3-1.2 2.6-2.4 3.8-3.6 1.2 1.2 2.5 2.4 3.8 3.6",
      "M4.6 13.8c-.3 1.8-.2 3.6.2 5.4.1.6.6 1 1.2 1h12c.6 0 1.1-.4 1.2-1 .4-1.8.5-3.6.2-5.4"],
    importar: ["M12 4.6c.3 3.3.3 6.6 0 9.9", "M8.2 10.9c1.3 1.2 2.6 2.4 3.8 3.6 1.2-1.2 2.5-2.4 3.8-3.6",
      "M4.6 13.8c-.3 1.8-.2 3.6.2 5.4.1.6.6 1 1.2 1h12c.6 0 1.1-.4 1.2-1 .4-1.8.5-3.6.2-5.4"],
  };
  /* Section icons get the blob and the echo stroke; small action icons stay a single clean line. */
  var SECTION = { inicio: 1, tareas: 1, calendario: 1, drops: 1, biblioteca: 1, fabrica: 1, tienda: 1, ads: 1, contenido: 1, atencion: 1, logistica: 1, finanzas: 1, impuestos: 1, conexiones: 1, ajustes: 1 };

  /* A seeded, irregular blob behind each section icon, so every icon has its own pebble shape. */
  function seed(name) { var h = 7; for (var i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0; return function () { h = (h * 1103515245 + 12345) >>> 0; return (h >>> 8) / 16777216; }; }
  function blob(name) {
    var r = seed(name), n = 7, pts = [];
    var cx = 12 + (r() - 0.5) * 2, cy = 12.6 + (r() - 0.5) * 2;
    for (var i = 0; i < n; i++) { var a = (i / n) * Math.PI * 2, rad = 8.2 + r() * 2.6; pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]); }
    var d = "";
    for (var k = 0; k < n; k++) {
      var p0 = pts[(k - 1 + n) % n], p1 = pts[k], p2 = pts[(k + 1) % n], p3 = pts[(k + 2) % n];
      if (!k) d += "M" + p1[0].toFixed(2) + " " + p1[1].toFixed(2);
      var c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += "C" + c1[0].toFixed(2) + " " + c1[1].toFixed(2) + " " + c2[0].toFixed(2) + " " + c2[1].toFixed(2) + " " + p2[0].toFixed(2) + " " + p2[1].toFixed(2);
    }
    return d + "z";
  }

  /* The shared ink filter, added once to the document. */
  var defsReady = false;
  function ensureDefs() {
    if (defsReady || !document.body) return;
    defsReady = true;
    var s = document.createElementNS(NS, "svg");
    s.setAttribute("width", "0"); s.setAttribute("height", "0"); s.setAttribute("aria-hidden", "true");
    s.setAttribute("style", "position:absolute;width:0;height:0;overflow:hidden");
    var f = document.createElementNS(NS, "filter");
    f.setAttribute("id", "x-rough"); f.setAttribute("x", "-20%"); f.setAttribute("y", "-20%"); f.setAttribute("width", "140%"); f.setAttribute("height", "140%");
    var t = document.createElementNS(NS, "feTurbulence");
    t.setAttribute("type", "fractalNoise"); t.setAttribute("baseFrequency", "0.22"); t.setAttribute("numOctaves", "2"); t.setAttribute("seed", "4"); t.setAttribute("result", "n");
    var m = document.createElementNS(NS, "feDisplacementMap");
    m.setAttribute("in", "SourceGraphic"); m.setAttribute("in2", "n"); m.setAttribute("scale", "1.3"); m.setAttribute("xChannelSelector", "R"); m.setAttribute("yChannelSelector", "G");
    f.appendChild(t); f.appendChild(m);
    var defs = document.createElementNS(NS, "defs"); defs.appendChild(f); s.appendChild(defs);
    document.body.appendChild(s);
  }

  function path(d, extra) {
    var p = document.createElementNS(NS, "path");
    var dot = d.charAt(0) === ".";
    p.setAttribute("d", dot ? d.slice(1) : d);
    p.setAttribute("stroke", "currentColor");
    p.setAttribute("stroke-width", dot ? "3" : "2");
    p.setAttribute("stroke-linecap", "round");
    p.setAttribute("stroke-linejoin", "round");
    if (extra) Object.keys(extra).forEach(function (k) { p.setAttribute(k, extra[k]); });
    return p;
  }
  function svg(name, paths, box, cls, label) {
    ensureDefs();
    var s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", box);
    s.setAttribute("class", cls);
    s.setAttribute("fill", "none");
    if (label) { s.setAttribute("role", "img"); s.setAttribute("aria-label", label); }
    else { s.setAttribute("aria-hidden", "true"); s.setAttribute("focusable", "false"); }
    if (SECTION[name]) {
      s.setAttribute("data-deimos", name);
      var b = document.createElementNS(NS, "path");
      b.setAttribute("d", blob(name)); b.setAttribute("fill", "currentColor"); b.setAttribute("class", "x-svg__blob");
      s.appendChild(b);
      var echo = document.createElementNS(NS, "g");
      echo.setAttribute("class", "x-svg__echo"); echo.setAttribute("transform", "translate(.7 .6) rotate(-2 12 12)");
      paths.forEach(function (d) { echo.appendChild(path(d, { "stroke-width": "1", opacity: ".45" })); });
      s.appendChild(echo);
    }
    var g = document.createElementNS(NS, "g");
    g.setAttribute("class", "x-svg__ink");
    if (SECTION[name]) g.setAttribute("filter", "url(#x-rough)");
    paths.forEach(function (d) { g.appendChild(path(d)); });
    s.appendChild(g);
    return s;
  }
  window.HQIcons = {
    names: Object.keys(I),
    icon: function (name, cls, label) { var n = I[name] ? name : "drops"; return svg(n, I[n], "0 0 24 24", "x-svg x-svg--" + n + (cls ? " " + cls : ""), label); },
  };
})();
