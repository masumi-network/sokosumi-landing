/* /tools/csv-dashboard: client-only. Nothing leaves the browser: the file
 * is read, parsed and charted entirely here with the File API. A "Download as
 * PNG" export rasterises the dashboard with the canvas API (no libraries, so
 * nothing is sent anywhere). A built-in sample CSV lets people see an outcome
 * before uploading their own data.
 */
(function () {
  "use strict";
  var tk = window.SokosumiToolKit;
  var form = document.getElementById("cdForm");
  if (!form) return;

  var fileInput = document.getElementById("cdFile");
  var sampleBtn = document.getElementById("cdSample");
  var errorBox = document.getElementById("cdError");
  var result = document.getElementById("cdResult");
  var statsEl = document.getElementById("cdStats");
  var barWrap = document.getElementById("cdBarWrap");
  var barTitle = document.getElementById("cdBarTitle");
  var barEl = document.getElementById("cdBar");
  var lineWrap = document.getElementById("cdLineWrap");
  var lineTitle = document.getElementById("cdLineTitle");
  var lineEl = document.getElementById("cdLine");
  var tableEl = document.getElementById("cdTable");
  var pngBtn = document.getElementById("cdDownloadPng");

  // Brand colours, resolved from CSS so the PNG matches the page.
  var css = getComputedStyle(document.documentElement);
  var C = {
    primary: (css.getPropertyValue("--primary") || "#ff51ff").trim(),
    fg: (css.getPropertyValue("--foreground") || "#0f0e0d").trim(),
    muted: "#6b6b6b",
    border: "#e3e2e1",
    track: "#ececeb",
    bg: "#ffffff",
  };

  // Everything the PNG export needs to redraw, stashed as the dashboard renders.
  var state = { ready: false, name: "dashboard", tiles: [], bar: null, line: null };

  var SAMPLE_CSV = [
    "Date,Transaction Type,Amount,Duration (seconds)",
    "2026-01-03,Subscription,49,42",
    "2026-01-11,One-time,120,65",
    "2026-01-22,Subscription,49,39",
    "2026-02-04,Refund,-20,58",
    "2026-02-15,One-time,89,71",
    "2026-02-27,Subscription,49,37",
    "2026-03-09,One-time,150,80",
    "2026-03-18,Subscription,49,41",
    "2026-03-30,Refund,-49,52",
    "2026-04-12,One-time,99,68",
    "2026-04-24,Subscription,49,36",
    "2026-05-06,One-time,210,92",
  ].join("\n");

  function esc(s) {
    return tk ? tk.esc(s) : String(s);
  }

  // ---- CSV parsing: handles quoted fields containing commas/newlines. ----
  function parseCsv(text) {
    var rows = [];
    var row = [];
    var field = "";
    var inQuotes = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (inQuotes) {
        if (c === '"') {
          if (text[i + 1] === '"') {
            field += '"';
            i++;
          } else {
            inQuotes = false;
          }
        } else {
          field += c;
        }
      } else if (c === '"') {
        inQuotes = true;
      } else if (c === ",") {
        row.push(field);
        field = "";
      } else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(field);
        rows.push(row);
        row = [];
        field = "";
      } else {
        field += c;
      }
    }
    if (field.length || row.length) {
      row.push(field);
      rows.push(row);
    }
    return rows.filter(function (r) { return r.length > 1 || (r.length === 1 && r[0] !== ""); });
  }

  function isNumeric(v) {
    return v !== "" && v != null && !isNaN(Number(v));
  }
  function isDateLike(v) {
    if (!v || isNumeric(v)) return false;
    var t = Date.parse(v);
    return !isNaN(t);
  }

  function detectColumns(headers, rows) {
    return headers.map(function (name, i) {
      var values = rows.map(function (r) { return r[i]; }).filter(function (v) { return v != null && v !== ""; });
      var sample = values.slice(0, 200);
      var numericRatio = sample.length ? sample.filter(isNumeric).length / sample.length : 0;
      var dateRatio = sample.length ? sample.filter(isDateLike).length / sample.length : 0;
      var type = numericRatio > 0.8 ? "numeric" : dateRatio > 0.8 ? "date" : "text";
      return { name: name, index: i, type: type };
    });
  }

  function fmtNumber(n) {
    return Number(n).toLocaleString(undefined, { maximumFractionDigits: 2 });
  }

  // Durations, rates, scores and percentages read better as an average than a
  // running total; money and counts read better as a total. Pick the headline
  // aggregate from the column name, and always show the other in the subline.
  var AVG_HINTS = /(^|[^a-z])(avg|average|rate|ratio|percent|percentage|pct|duration|time|seconds?|secs?|ms|millis|minutes?|mins?|hours?|hrs?|age|score|rating|latency|speed|temperature|temp|index)([^a-z]|$)|%|\(s\)|\bper\b/i;
  function aggKind(name) {
    return AVG_HINTS.test(String(name)) ? "average" : "total";
  }

  function renderStats(columns, rows) {
    var numericCols = columns.filter(function (c) { return c.type === "numeric"; }).slice(0, 6);
    state.tiles = numericCols.map(function (col) {
      var values = rows.map(function (r) { return Number(r[col.index]); }).filter(function (v) { return !isNaN(v); });
      var sum = values.reduce(function (a, b) { return a + b; }, 0);
      var avg = values.length ? sum / values.length : 0;
      var kind = aggKind(col.name);
      return {
        name: col.name,
        kind: kind,
        value: kind === "average" ? avg : sum,
        other: kind === "average" ? "Total " + fmtNumber(sum) : "Avg " + fmtNumber(avg),
        rows: values.length,
      };
    });
    statsEl.innerHTML = state.tiles
      .map(function (t) {
        return (
          '<div class="tk-card cd-stat"><div class="cd-stat-head"><span class="cd-stat-label">' +
          esc(t.name) +
          '</span><span class="cd-stat-kind is-' + t.kind + '">' +
          (t.kind === "average" ? "Average" : "Total") +
          '</span></div><div class="cd-stat-value">' +
          fmtNumber(t.value) +
          '</div><div class="cd-stat-sub">' + esc(t.other) + " · " + t.rows + " rows</div></div>"
        );
      })
      .join("");
  }

  function renderBar(columns, rows) {
    var textCol = columns.find(function (c) { return c.type === "text"; });
    var numCol = columns.find(function (c) { return c.type === "numeric"; });
    if (!textCol || !numCol) {
      barWrap.hidden = true;
      state.bar = null;
      return;
    }
    var totals = {};
    rows.forEach(function (r) {
      var key = r[textCol.index] || "(blank)";
      var val = Number(r[numCol.index]);
      if (isNaN(val)) return;
      totals[key] = (totals[key] || 0) + val;
    });
    var entries = Object.keys(totals)
      .map(function (k) { return { label: k, value: totals[k] }; })
      .sort(function (a, b) { return b.value - a.value; })
      .slice(0, 10);
    if (!entries.length) {
      barWrap.hidden = true;
      state.bar = null;
      return;
    }
    var title = numCol.name + " by " + textCol.name;
    barTitle.textContent = title;
    // Scale from 0 (or the smallest negative) to the largest value, so a bar's
    // length is honest even when values are small or negative.
    var vals = entries.map(function (e) { return e.value; });
    var max = Math.max.apply(null, vals);
    var min = Math.min(0, Math.min.apply(null, vals));
    var span = max - min || 1;
    barEl.innerHTML =
      '<div class="cd-bars">' +
      entries
        .map(function (e) {
          var pct = Math.max(1.5, ((e.value - Math.max(0, min)) / span) * 100);
          if (e.value <= 0) pct = 1.5;
          return (
            '<div class="cd-bar-row"><span class="cd-bar-label" title="' +
            esc(e.label) +
            '">' +
            esc(e.label) +
            '</span><span class="cd-bar-track"><span class="cd-bar-fill" style="width:' +
            pct.toFixed(1) +
            '%"></span></span><span class="cd-bar-value">' +
            fmtNumber(e.value) +
            "</span></div>"
          );
        })
        .join("") +
      '<div class="cd-bar-row cd-bar-axis"><span></span><span class="cd-bar-scale"><span>' +
      fmtNumber(Math.max(0, min)) +
      "</span><span>" +
      fmtNumber(max) +
      '</span></span><span></span></div>' +
      "</div>";
    barWrap.hidden = false;
    state.bar = { title: title, entries: entries, max: max, min: Math.max(0, min) };
  }

  function renderLine(columns, rows) {
    var dateCol = columns.find(function (c) { return c.type === "date"; });
    var numCol = columns.find(function (c) { return c.type === "numeric"; });
    if (!dateCol || !numCol) {
      lineWrap.hidden = true;
      state.line = null;
      return;
    }
    var points = rows
      .map(function (r) { return { t: Date.parse(r[dateCol.index]), v: Number(r[numCol.index]) }; })
      .filter(function (p) { return !isNaN(p.t) && !isNaN(p.v); })
      .sort(function (a, b) { return a.t - b.t; });
    if (points.length < 2) {
      lineWrap.hidden = true;
      state.line = null;
      return;
    }
    var title = numCol.name + " over time (" + dateCol.name + ")";
    lineTitle.textContent = title;

    var W = 720;
    var H = 250;
    var padL = 54;
    var padR = 16;
    var padT = 14;
    var padB = 32;
    var minT = points[0].t;
    var maxT = points[points.length - 1].t;
    var minV = Math.min.apply(null, points.map(function (p) { return p.v; }));
    var maxV = Math.max.apply(null, points.map(function (p) { return p.v; }));
    if (minV === maxV) {
      minV -= 1;
      maxV += 1;
    }
    var x = function (t) { return padL + ((t - minT) / (maxT - minT || 1)) * (W - padL - padR); };
    var y = function (v) { return H - padB - ((v - minV) / (maxV - minV || 1)) * (H - padT - padB); };

    var path = points.map(function (p, i) { return (i === 0 ? "M" : "L") + x(p.t).toFixed(1) + "," + y(p.v).toFixed(1); }).join(" ");
    var midV = (minV + maxV) / 2;
    var midT = (minT + maxT) / 2;
    var yTicks = [{ v: maxV }, { v: midV }, { v: minV }];
    var fmtDate = function (t) { return new Date(t).toLocaleDateString(undefined, { month: "short", day: "numeric" }); };

    var gridAndLabels =
      yTicks
        .map(function (tick) {
          var gy = y(tick.v);
          return (
            '<line class="cd-line-grid" x1="' + padL + '" x2="' + (W - padR) + '" y1="' + gy.toFixed(1) + '" y2="' + gy.toFixed(1) + '"/>' +
            '<text class="cd-axis-label cd-axis-y" x="' + (padL - 8) + '" y="' + (gy + 3.5).toFixed(1) + '">' + esc(fmtNumber(tick.v)) + "</text>"
          );
        })
        .join("") +
      // x-axis: first / mid / last date
      '<text class="cd-axis-label cd-axis-x" x="' + padL + '" y="' + (H - 10) + '" text-anchor="start">' + esc(fmtDate(minT)) + "</text>" +
      '<text class="cd-axis-label cd-axis-x" x="' + ((padL + W - padR) / 2).toFixed(0) + '" y="' + (H - 10) + '" text-anchor="middle">' + esc(fmtDate(midT)) + "</text>" +
      '<text class="cd-axis-label cd-axis-x" x="' + (W - padR) + '" y="' + (H - 10) + '" text-anchor="end">' + esc(fmtDate(maxT)) + "</text>";

    lineEl.innerHTML =
      '<div class="cd-line-wrap"><svg class="cd-line-svg" viewBox="0 0 ' + W + " " + H + '" id="cdLineSvg">' +
      gridAndLabels +
      '<path class="cd-line-path" d="' + path + '"/>' +
      points.map(function (p) { return '<circle class="cd-line-dot" r="3" cx="' + x(p.t).toFixed(1) + '" cy="' + y(p.v).toFixed(1) + '"/>'; }).join("") +
      '<circle id="cdHoverDot" r="4.5" fill="var(--primary)" opacity="0"></circle>' +
      "</svg>" +
      '<div class="cd-line-tooltip" id="cdTooltip"></div>' +
      "</div>";

    var svg = document.getElementById("cdLineSvg");
    var hoverDot = document.getElementById("cdHoverDot");
    var tooltip = document.getElementById("cdTooltip");

    svg.addEventListener("mousemove", function (event) {
      var rect = svg.getBoundingClientRect();
      var svgX = ((event.clientX - rect.left) / rect.width) * W;
      var t = minT + ((svgX - padL) / (W - padL - padR)) * (maxT - minT);
      var nearest = points.reduce(function (best, p) {
        return Math.abs(p.t - t) < Math.abs(best.t - t) ? p : best;
      }, points[0]);
      var px = x(nearest.t);
      var py = y(nearest.v);
      hoverDot.setAttribute("cx", px.toFixed(1));
      hoverDot.setAttribute("cy", py.toFixed(1));
      hoverDot.setAttribute("opacity", "1");
      tooltip.textContent = new Date(nearest.t).toLocaleDateString() + ": " + fmtNumber(nearest.v);
      tooltip.style.left = (px / W) * 100 + "%";
      tooltip.style.top = (py / H) * 100 + "%";
      tooltip.classList.add("is-visible");
    });
    svg.addEventListener("mouseleave", function () {
      hoverDot.setAttribute("opacity", "0");
      tooltip.classList.remove("is-visible");
    });

    lineWrap.hidden = false;
    state.line = { title: title, points: points, minV: minV, maxV: maxV, minT: minT, maxT: maxT, fmtDate: fmtDate };
  }

  function renderPreview(headers, rows) {
    tk.renderTable(tableEl, headers, rows.slice(0, 20));
  }

  // ---- PNG export: redraw the dashboard onto a canvas and download it. ------
  function downloadPng() {
    if (!state.ready) return;
    var W = 920;
    var PAD = 28;
    var TILE_W = (W - PAD * 2 - 16 * 2) / 3;
    var TILE_H = 82;
    var tiles = state.tiles;

    // Measure total height first so the canvas is sized exactly.
    var h = PAD + 30; // title
    if (tiles.length) h += Math.ceil(tiles.length / 3) * (TILE_H + 16);
    if (state.bar) h += 34 + state.bar.entries.length * 30 + 22;
    if (state.line) h += 34 + 236;
    h += PAD;

    var ratio = Math.min(2, window.devicePixelRatio || 1);
    var canvas = document.createElement("canvas");
    canvas.width = Math.round(W * ratio);
    canvas.height = Math.round(h * ratio);
    var ctx = canvas.getContext("2d");
    ctx.scale(ratio, ratio);
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, W, h);
    ctx.textBaseline = "alphabetic";

    var y = PAD + 18;
    ctx.fillStyle = C.fg;
    ctx.font = "600 18px Inter, system-ui, sans-serif";
    ctx.fillText("Dashboard · " + state.name, PAD, y);
    y += 24;

    // Tiles
    tiles.forEach(function (t, i) {
      var col = i % 3;
      if (col === 0 && i > 0) y += TILE_H + 16;
      var tx = PAD + col * (TILE_W + 16);
      var ty = y;
      ctx.strokeStyle = C.border;
      ctx.fillStyle = C.bg;
      roundRect(ctx, tx, ty, TILE_W, TILE_H, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = C.muted;
      ctx.font = "500 12px Inter, system-ui, sans-serif";
      ctx.fillText(clip(ctx, t.name, TILE_W - 70), tx + 14, ty + 22);
      ctx.fillStyle = t.kind === "average" ? C.primary : C.fg;
      ctx.font = "600 10px Inter, system-ui, sans-serif";
      var kindLabel = (t.kind === "average" ? "AVERAGE" : "TOTAL");
      ctx.fillText(kindLabel, tx + TILE_W - 14 - ctx.measureText(kindLabel).width, ty + 22);
      ctx.fillStyle = C.fg;
      ctx.font = "600 24px Inter, system-ui, sans-serif";
      ctx.fillText(fmtNumber(t.value), tx + 14, ty + 50);
      ctx.fillStyle = C.muted;
      ctx.font = "400 12px Inter, system-ui, sans-serif";
      ctx.fillText(t.other + " · " + t.rows + " rows", tx + 14, ty + 68);
    });
    if (tiles.length) y += TILE_H + 24;

    // Bar chart
    if (state.bar) {
      ctx.fillStyle = C.fg;
      ctx.font = "600 14px Inter, system-ui, sans-serif";
      ctx.fillText(state.bar.title, PAD, y);
      y += 16;
      var labelW = 150;
      var valueW = 80;
      var trackX = PAD + labelW;
      var trackW = W - PAD * 2 - labelW - valueW;
      var span = (state.bar.max - state.bar.min) || 1;
      state.bar.entries.forEach(function (e) {
        var rowY = y + 8;
        ctx.fillStyle = C.muted;
        ctx.font = "400 12px Inter, system-ui, sans-serif";
        ctx.fillText(clip(ctx, e.label, labelW - 12), PAD, rowY + 11);
        ctx.fillStyle = C.track;
        roundRect(ctx, trackX, rowY, trackW, 14, 7);
        ctx.fill();
        var w = Math.max(3, ((e.value - state.bar.min) / span) * trackW);
        if (e.value <= 0) w = 3;
        ctx.fillStyle = C.primary;
        roundRect(ctx, trackX, rowY, w, 14, 7);
        ctx.fill();
        ctx.fillStyle = C.fg;
        ctx.font = "500 12px Inter, system-ui, sans-serif";
        var vt = fmtNumber(e.value);
        ctx.fillText(vt, W - PAD - ctx.measureText(vt).width, rowY + 11);
        y += 30;
      });
      y += 22;
    }

    // Line chart
    if (state.line) {
      ctx.fillStyle = C.fg;
      ctx.font = "600 14px Inter, system-ui, sans-serif";
      ctx.fillText(state.line.title, PAD, y);
      y += 16;
      drawLineChart(ctx, state.line, PAD, y, W - PAD * 2, 210);
    }

    canvas.toBlob(function (blob) {
      if (!blob) return;
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = (state.name.replace(/\.csv$/i, "") || "dashboard") + "-dashboard.png";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    }, "image/png");
  }

  function drawLineChart(ctx, line, ox, oy, w, hgt) {
    var padL = 54;
    var padR = 10;
    var padB = 26;
    var padT = 8;
    var plotX = ox + padL;
    var plotW = w - padL - padR;
    var plotTop = oy + padT;
    var plotBottom = oy + hgt - padB;
    var minV = line.minV;
    var maxV = line.maxV;
    var minT = line.minT;
    var maxT = line.maxT;
    var X = function (t) { return plotX + ((t - minT) / (maxT - minT || 1)) * plotW; };
    var Y = function (v) { return plotBottom - ((v - minV) / (maxV - minV || 1)) * (plotBottom - plotTop); };
    var ticks = [maxV, (minV + maxV) / 2, minV];
    ctx.strokeStyle = C.border;
    ctx.lineWidth = 1;
    ctx.fillStyle = C.muted;
    ctx.font = "400 11px Inter, system-ui, sans-serif";
    ticks.forEach(function (v) {
      var gy = Y(v);
      ctx.beginPath();
      ctx.moveTo(plotX, gy);
      ctx.lineTo(plotX + plotW, gy);
      ctx.stroke();
      var lbl = fmtNumber(v);
      ctx.fillText(lbl, plotX - 8 - ctx.measureText(lbl).width, gy + 4);
    });
    // x labels
    ctx.fillText(line.fmtDate(minT), plotX, plotBottom + 18);
    var midLbl = line.fmtDate((minT + maxT) / 2);
    ctx.fillText(midLbl, plotX + plotW / 2 - ctx.measureText(midLbl).width / 2, plotBottom + 18);
    var endLbl = line.fmtDate(maxT);
    ctx.fillText(endLbl, plotX + plotW - ctx.measureText(endLbl).width, plotBottom + 18);
    // path
    ctx.strokeStyle = C.primary;
    ctx.lineWidth = 2;
    ctx.lineJoin = "round";
    ctx.beginPath();
    line.points.forEach(function (p, i) {
      var px = X(p.t);
      var py = Y(p.v);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
    ctx.fillStyle = C.primary;
    line.points.forEach(function (p) {
      ctx.beginPath();
      ctx.arc(X(p.t), Y(p.v), 3, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function roundRect(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function clip(ctx, text, maxW) {
    text = String(text);
    if (ctx.measureText(text).width <= maxW) return text;
    while (text.length > 1 && ctx.measureText(text + "…").width > maxW) text = text.slice(0, -1);
    return text + "…";
  }

  // ---- run ------------------------------------------------------------------
  function process(text, name) {
    errorBox.hidden = true;
    var rows = parseCsv(String(text || ""));
    if (rows.length < 2) {
      errorBox.textContent = "Couldn't find a header row and at least one data row in that file.";
      errorBox.hidden = false;
      return;
    }
    var headers = rows[0];
    var data = rows.slice(1);
    var columns = detectColumns(headers, data);
    renderStats(columns, data);
    renderBar(columns, data);
    renderLine(columns, data);
    renderPreview(headers, data);
    state.name = name || "dashboard";
    state.ready = true;
    result.hidden = false;
    result.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    errorBox.hidden = true;
    var file = fileInput.files && fileInput.files[0];
    if (!file) {
      errorBox.textContent = "Choose a CSV file, or try the sample.";
      errorBox.hidden = false;
      return;
    }
    var reader = new FileReader();
    reader.onload = function () { process(reader.result, file.name); };
    reader.onerror = function () {
      errorBox.textContent = "Could not read that file.";
      errorBox.hidden = false;
    };
    reader.readAsText(file);
  });

  if (sampleBtn) {
    sampleBtn.addEventListener("click", function () {
      process(SAMPLE_CSV, "sample.csv");
    });
  }

  if (pngBtn) {
    pngBtn.addEventListener("click", function () {
      pngBtn.textContent = "Rendering…";
      setTimeout(function () {
        try {
          downloadPng();
          pngBtn.textContent = "Downloaded";
        } catch (e) {
          pngBtn.textContent = "Download failed";
        }
        setTimeout(function () { pngBtn.textContent = "Download as PNG"; }, 1600);
      }, 20);
    });
  }
})();
