/*
 * "Download the chart": draws the current chart again as one SVG (title, legend,
 * chart, notes, source, byline), paints it on a canvas at the chosen width and
 * saves a PNG. The table view has no image; use PDF or CSV for that.
 */
(function (NFX) {
  'use strict';

  NFX.exporters = NFX.exporters || {};

  /** Returns { w, h, svg } for a chart `W` pixels wide. */
  NFX.exporters.chartSvg = function (ctx, W) {
    var s = ctx.s, vm = ctx.vm, kind = ctx.kind, t = ctx.theme, text = ctx.text, legend = ctx.legend;
    var k = W / 1200, P = 40 * k, out = [], y = P;
    var esc = NFX.esc;

    function txt(x, yy, str, size, o) {
      o = o || {};
      out.push('<text x="' + x + '" y="' + yy + '" font-size="' + size + '" font-weight="' + (o.w || 400) + '" fill="' + (o.fill || t.ink) + '" text-anchor="' + (o.a || 'start') + '"' +
        (o.mid ? ' dominant-baseline="central"' : '') + (o.tf ? ' transform="' + o.tf + '"' : '') + '>' + esc(str) + '</text>');
    }
    function rect(x, yy, w, h, fill, extra) { out.push('<rect x="' + x + '" y="' + yy + '" width="' + Math.max(0, w) + '" height="' + h + '" fill="' + fill + '"' + (extra || '') + '/>'); }
    function line(x1, y1, x2, y2, color, width, dash) { out.push('<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + color + '" stroke-width="' + width + '"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>'); }
    function wrap(str, size, maxW) {
      var max = Math.max(12, Math.floor(maxW / (size * 0.56))), lines = [], cur = '';
      String(str).split(' ').forEach(function (w) {
        if ((cur + ' ' + w).trim().length > max && cur) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim();
      });
      if (cur) lines.push(cur);
      return lines;
    }

    if (s.showTitle) {
      wrap(text.title, 30 * k, W - 2 * P).forEach(function (l) { y += 30 * k; txt(P, y, l, 30 * k, { w: 700 }); y += 6 * k; });
      wrap(text.subtitle, 17 * k, W - 2 * P).forEach(function (l) { y += 22 * k; txt(P, y, l, 17 * k, { fill: t.sub }); });
      y += 26 * k;
    }

    function drawLegend() {
      if (!ctx.showLegend) return;
      txt(P, y + 14 * k, legend.title, 15 * k);
      y += 24 * k;
      var lw = Math.min(W - 2 * P - 140 * k, 560 * k), sw = lw / 5;
      legend.bands.forEach(function (b, i) {
        rect(P + i * sw, y, sw, 14 * k, b.color);
        txt(P + i * sw, y + 32 * k, b.from, 14 * k, { fill: t.sub, a: i ? 'middle' : 'start' });
      });
      txt(P + lw, y + 32 * k, legend.max, 14 * k, { fill: t.sub, a: 'end' });
      rect(P + lw + 26 * k, y, 14 * k, 14 * k, legend.missingColor, ' stroke="' + t.grid + '"');
      txt(P + lw + 48 * k, y + 12 * k, 'No data', 14 * k, { fill: t.sub });
      y += 54 * k;
    }
    if (s.legendPos === 'above') drawLegend();

    if (kind === 'map') {
      var vb = vm.vb, mw = Math.min(W - 2 * P, (vb[2] / vb[3] > 1.2 ? 980 : 760) * k), mh = mw * vb[3] / vb[2], u = vb[2] / mw;
      out.push('<svg x="' + ((W - mw) / 2) + '" y="' + y + '" width="' + mw + '" height="' + mh + '" viewBox="' + vb.join(' ') + '">');
      vm.shapes.forEach(function (g) { out.push('<path d="' + g.d + '" fill="' + (g.off ? vm.softFill : g.fill) + '" stroke="' + vm.stroke + '" stroke-width="' + (0.7 * u * k) + '"/>'); });
      vm.outlines.forEach(function (g) { out.push('<path d="' + g.d + '" fill="none" stroke="' + t.outline + '" stroke-width="' + (1.1 * u * k) + '"/>'); });
      if (s.labels) vm.labelsRaw.forEach(function (l) { txt(l.x, l.y, l.t, l.size * 1.15 * u * k, { fill: l.ink, a: 'middle', w: 700, mid: true }); });
      out.push('</svg>');
      y += mh + 20 * k;
    } else if (kind === 'bars') {
      var rows = vm.allRows.slice(0, 250), lw = 280 * k, vw = 80 * k, tw = W - 2 * P - lw - vw, rh = 24 * k, x0 = P + lw;
      txt(x0 + tw * vm.avgF, y + 12 * k, vm.avgLabel, 13 * k, { w: 600, a: 'middle' });
      y += 22 * k;
      var top = y;
      rows.forEach(function (r) {
        txt(x0 - 10 * k, y + rh * 0.5, r.label, 14 * k, { a: 'end', mid: true });
        if (r.f > 0) rect(x0, y + rh * 0.24, tw * r.f, rh * 0.52, r.color, ' stroke="rgba(10,26,74,.18)" stroke-width="' + (0.8 * k) + '"');
        if (s.labels) txt(x0 + tw * r.f + 7 * k, y + rh * 0.5, r.value, 13 * k, { w: 600, mid: true });
        y += rh;
      });
      line(x0 + tw * vm.avgF, top - 4 * k, x0 + tw * vm.avgF, y, t.ink, 1.5 * k, (5 * k) + ' ' + (4 * k));
      if (vm.allRows.length > rows.length) { y += 20 * k; txt(P, y, '+ ' + (vm.allRows.length - rows.length) + ' more rows in the data download', 14 * k, { fill: t.sub }); }
      y += 20 * k;
    } else if (kind === 'dots') {
      var dlw = 280 * k, dtw = W - 2 * P - dlw - 20 * k, drh = 24 * k, dx0 = P + dlw;
      txt(dx0 + dtw * vm.avgF, y + 12 * k, vm.avgLabel, 13 * k, { w: 600, a: 'middle' });
      y += 22 * k;
      var dTop = y, dEnd = y + vm.rows.length * drh;
      vm.ticks.forEach(function (tk) { line(dx0 + dtw * tk.f, dTop, dx0 + dtw * tk.f, dEnd, t.grid, k); txt(dx0 + dtw * tk.f, dEnd + 18 * k, tk.text, 12.5 * k, { fill: t.sub, a: 'middle' }); });
      vm.rows.forEach(function (r) {
        var cy = y + drh / 2;
        txt(dx0 - 10 * k, cy, r.label, 14 * k, { a: 'end', mid: true });
        line(dx0 + dtw * r.lo, cy, dx0 + dtw * r.hi, cy, t.grid, k);
        r.dots.forEach(function (d) { out.push('<circle cx="' + (dx0 + dtw * d.f) + '" cy="' + cy + '" r="' + (3.6 * k) + '" fill="' + vm.dotColor + '" stroke="' + t.bg + '" stroke-width="' + k + '"/>'); });
        rect(dx0 + dtw * r.mean - 1.25 * k, cy - 8 * k, 2.5 * k, 16 * k, t.ink);
        y += drh;
      });
      line(dx0 + dtw * vm.avgF, dTop - 4 * k, dx0 + dtw * vm.avgF, dEnd, t.ink, 1.5 * k, (5 * k) + ' ' + (4 * k));
      y = dEnd + 44 * k;
    } else if (kind === 'scatter') {
      var slw = 70 * k, pw = W - 2 * P - slw - 10 * k, ph = pw * 0.6, sx0 = P + slw, sy0 = y;
      rect(sx0, sy0, pw, ph, 'none', ' stroke="' + t.grid + '"');
      vm.xTicks.forEach(function (tk) { line(sx0 + pw * tk.f, sy0, sx0 + pw * tk.f, sy0 + ph, t.grid, k); txt(sx0 + pw * tk.f, sy0 + ph + 20 * k, tk.text, 12.5 * k, { fill: t.sub, a: 'middle' }); });
      vm.yTicks.forEach(function (tk) { line(sx0, sy0 + ph * (1 - tk.f), sx0 + pw, sy0 + ph * (1 - tk.f), t.grid, k); txt(sx0 - 8 * k, sy0 + ph * (1 - tk.f), tk.text, 12.5 * k, { fill: t.sub, a: 'end', mid: true }); });
      if (vm.showTrend) line(sx0 + pw * vm.trend.x1, sy0 + ph * vm.trend.y1, sx0 + pw * vm.trend.x2, sy0 + ph * vm.trend.y2, t.ink, 1.6 * k, (6 * k) + ' ' + (5 * k));
      vm.points.forEach(function (p) {
        out.push('<circle cx="' + (sx0 + pw * p.x) + '" cy="' + (sy0 + ph * (1 - p.y)) + '" r="' + (5 * k) + '" fill="' + p.color + '" stroke="' + t.bg + '" stroke-width="' + (1.5 * k) + '"/>');
        if (vm.showCodes && p.code) txt(sx0 + pw * p.x + 8 * k, sy0 + ph * (1 - p.y), p.code, 11 * k, { fill: t.sub, mid: true });
      });
      txt(sx0 + pw / 2, sy0 + ph + 46 * k, vm.xLabel, 14 * k, { a: 'middle' });
      var cx = P + 14 * k, cyy = sy0 + ph / 2;
      txt(cx, cyy, vm.yLabel, 14 * k, { a: 'middle', tf: 'rotate(-90 ' + cx + ' ' + cyy + ')' });
      y = sy0 + ph + 66 * k;
      if (vm.stateKey.length) {
        var lx = sx0;
        vm.stateKey.forEach(function (c) { out.push('<circle cx="' + (lx + 6 * k) + '" cy="' + (y - 4 * k) + '" r="' + (5 * k) + '" fill="' + c.color + '"/>'); txt(lx + 18 * k, y, c.name, 13.5 * k); lx += (30 + c.name.length * 8) * k; });
        y += 22 * k;
      }
    }

    if (s.legendPos === 'below') drawLegend();
    if (s.showNotes) {
      text.notes.concat([text.source, text.byline]).forEach(function (note) {
        wrap(note, 13.5 * k, W - 2 * P).forEach(function (l) { y += 19 * k; txt(P, y, l, 13.5 * k, { fill: t.sub }); });
        y += 4 * k;
      });
    }
    var H = Math.ceil(y + P * 0.7);
    return {
      w: W, h: H,
      svg: '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" font-family="Work Sans, Arial, Helvetica, sans-serif"><rect width="' + W + '" height="' + H + '" fill="' + t.bg + '"/>' + out.join('') + '</svg>'
    };
  };

  /** Calls done(fileName) on success or done(null) if the browser could not make the image. */
  NFX.exporters.downloadPng = function (ctx, done) {
    var drawing = NFX.exporters.chartSvg(ctx, +ctx.s.exportW || 1200);
    var name = NFX.exporters.fileBase(ctx.s) + '.png';
    var img = new Image();
    img.onload = function () {
      try {
        var canvas = document.createElement('canvas');
        canvas.width = drawing.w; canvas.height = drawing.h;
        canvas.getContext('2d').drawImage(img, 0, 0, drawing.w, drawing.h);
        canvas.toBlob(function (blob) {
          if (!blob) { done(null); return; }
          NFX.exporters.save(blob, name);
          done(name);
        }, 'image/png');
      } catch (e) { done(null); }
    };
    img.onerror = function () { done(null); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(drawing.svg);
  };
})(window.NFX = window.NFX || {});
