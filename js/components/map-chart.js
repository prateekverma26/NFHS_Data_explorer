/*
 * Choropleth map of India.
 *   State level:    one shape per state, coloured by the state average.
 *                   Clicking a state opens its districts.
 *   District level: one shape per district. Shapes outside the selection stay
 *                   as soft grey context and the map zooms to the selection.
 *                   After a click on a state, a button leads back to all states.
 * Every shape is always drawn, in the same order, so colours can fade and the
 * zoom can glide when the selection changes.
 */
(function (NFX) {
  'use strict';
  var esc = NFX.esc, mean = NFX.format.mean;

  /** Grow a bounding box to a pleasant aspect ratio and return an SVG viewBox. */
  function fit(bb, minAspect, maxAspect) {
    var pad = 14;
    var x = bb[0] - pad, y = bb[1] - pad, w = bb[2] - bb[0] + pad * 2, h = bb[3] - bb[1] + pad * 2;
    var aspect = Math.max(minAspect, Math.min(maxAspect, w / h));
    if (w / h > aspect) { var nh = w / aspect; y -= (nh - h) / 2; h = nh; }
    else { var nw = h * aspect; x -= (nw - w) / 2; w = nw; }
    return { vb: [x, y, w, h].map(function (n) { return Math.round(n * 10) / 10; }), aspect: aspect };
  }

  // Zoom animation state
  var zoom = { svg: null, current: null, target: null, frame: 0 };

  function reducedMotion() {
    try { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }

  NFX.MapChart = {
    model: function (ctx) {
      var s = ctx.s, D = ctx.D, m = ctx.m, data = ctx.data, ramp = ctx.ramp, miss = ctx.miss, theme = ctx.theme;
      var shapes = [], outlines = [], labels = [], tips = {};
      var bb = null, missing = false, active = 0;
      function extend(b) { bb = bb ? [Math.min(bb[0], b[0]), Math.min(bb[1], b[1]), Math.max(bb[2], b[2]), Math.max(bb[3], b[3])] : b.slice(); }
      function tip(item, hint) {
        tips[item.id] = function () {
          var info = NFX.model.tipInfo(item, m, NFX.store.get());
          if (hint) info.hint = hint;
          return info;
        };
        return item.id;
      }

      if (s.level === 'states') {
        var byState = {};
        m.items.forEach(function (a) { byState[a.si] = a; });
        D.states.forEach(function (st, si) {
          if (!m.inScope.has(si)) { shapes.push({ d: st.d, off: true }); return; }
          var item = byState[si];
          if (item.value == null) missing = true;
          var fill = item.value == null ? miss : ramp[NFX.model.bin(item.value, m.breaks)];
          active++;
          shapes.push({ d: st.d, fill: fill, tip: tip(item, 'Click to see its districts'), drill: si, name: st.n });
          if (!NFX.config.noMapLabel[st.c]) labels.push({ x: st.x, y: st.y, t: st.c, fill: fill, size: 11 });
        });
        bb = [0, 0, D.W, D.H];
      } else {
        var byDistrict = {};
        m.items.forEach(function (a) { byDistrict[a.di] = a; });
        var selected = new Set(m.dSel);
        D.geos.forEach(function (g, gi) {
          if (!m.inScope.has(g.s)) { shapes.push({ d: g.d, off: true }); return; }
          extend(g.bb);
          // A map shape can stand for several survey districts (Delhi, Mumbai): show their mean.
          var members = data.geoMembers[gi].filter(function (i) { return selected.has(i); });
          if (m.selD && !members.length) { shapes.push({ d: g.d, off: true }); return; }
          var vals = members.map(function (i) { return m.v[i]; }).filter(function (x) { return x != null; });
          var value = vals.length ? mean(vals) : null;
          if (value == null) missing = true;
          var fill = value == null ? miss : ramp[NFX.model.bin(value, m.breaks)];
          var item;
          if (members.length === 1) item = byDistrict[members[0]];
          else if (members.length > 1) item = { id: 'g' + gi, name: g.n + ' (' + members.length + ' districts)', si: g.s, n: members.length, value: value, min: vals.length ? Math.min.apply(null, vals) : null, max: vals.length ? Math.max.apply(null, vals) : null };
          else item = { id: 'g' + gi, di: -1, name: g.n, state: D.states[g.s].n, value: null };
          active++;
          shapes.push({ d: g.d, fill: fill, tip: tip(item) });
          labels.push({ x: g.x, y: g.y, t: g.n, fill: fill, size: 9.5, bw: g.bb[2] - g.bb[0] });
        });
        m.scope.forEach(function (si) { outlines.push({ d: D.states[si].d }); });
        if (!bb) bb = [0, 0, D.W, D.H];
      }

      var f = fit(bb, 0.85, 1.7), vb = f.vb;
      var maxW = f.aspect > 1.2 ? 780 : 620;
      // District names only when there are few shapes, and only where the name fits its shape.
      var showLabels = s.level === 'states' || active <= 40;
      var pxPerUnit = maxW / vb[2];
      var labelsRaw = !showLabels ? [] : labels.filter(function (l) {
        return l.bw == null || l.bw * pxPerUnit * 1.1 >= l.t.length * 5.3;
      }).map(function (l) {
        return { x: l.x, y: l.y, t: l.t, size: l.size, ink: NFX.format.isDark(l.fill) ? '#FFFFFF' : '#0A1A4A' };
      });

      return {
        vb: vb, aspect: Math.round(f.aspect * 1000) + ' / 1000', ratio: Math.round(f.aspect * 1000) / 1000, maxW: maxW + 'px',
        shapes: shapes, outlines: outlines, labelsRaw: labelsRaw, missing: missing, tips: tips,
        softFill: theme.soft,
        stroke: s.missing === 'white' && s.theme !== 'dark' ? '#B9C4D6' : theme.stroke,
        aria: 'Map of ' + m.ind.n.toLowerCase() + ' by ' + (s.level === 'states' ? 'state and union territory' : 'district')
      };
    },

    render: function (vm, ctx) {
      var vb = vm.vb;
      var paths = vm.shapes.map(function (g) {
        return g.off
          ? '<path class="nfx-geo nfx-geo--off" d="' + g.d + '"/>'
          : '<path class="nfx-geo" d="' + g.d + '" fill="' + g.fill + '" data-tip="' + g.tip + '"' +
            // A state opens its districts on click, or with Enter when reached by keyboard.
            (g.drill != null ? ' data-action="drillState" data-arg="' + g.drill + '" tabindex="0" role="button" aria-label="' + esc(g.name) + ': show districts"' : '') + '/>';
      }).join('');
      var back = ctx.s.level === 'districts' && ctx.s.drill
        ? '<button type="button" class="nfx-btn-sm nfx-map__back" data-action="backToStates">' + NFX.icon('back', 16) + 'All states</button>'
        : '';
      var outlines = vm.outlines.map(function (g) { return '<path class="nfx-map__outline" d="' + g.d + '"/>'; }).join('');
      var labels = vm.labelsRaw.map(function (l) {
        return '<div class="nfx-map__label" style="left:' + ((l.x - vb[0]) / vb[2] * 100).toFixed(2) + '%;top:' + ((l.y - vb[1]) / vb[3] * 100).toFixed(2) + '%;font-size:' + l.size + 'px;color:' + l.ink + '">' + esc(l.t) + '</div>';
      }).join('');
      return '<div class="nfx-chart nfx-map" data-key="map" data-missing="' + (ctx.s.theme === 'dark' ? '' : ctx.s.missing) + '">' +
        '<div class="nfx-map__box" style="width:min(100%,calc(100cqh * ' + vm.ratio + '));max-width:' + vm.maxW + ';aspect-ratio:' + vm.aspect + '">' +
          '<svg class="nfx-map__svg" role="img" aria-label="' + esc(vm.aria) + '" data-vb="' + vb.join(' ') + '" data-keep="viewBox">' +
            '<g>' + paths + '</g><g>' + outlines + '</g>' +
          '</svg>' +
          '<div class="nfx-map__labels' + (ctx.s.labels ? '' : ' is-off') + '" data-keep="style" aria-hidden="true">' + labels + '</div>' +
          back +
        '</div></div>';
    },

    /** After each draw: move the viewBox to its target, gliding there over 650 ms. */
    afterRender: function (root) {
      var svg = root.querySelector('.nfx-map__svg');
      if (!svg) { cancelAnimationFrame(zoom.frame); zoom.svg = null; return; }
      var target = svg.getAttribute('data-vb').split(' ').map(Number);
      var labels = root.querySelector('.nfx-map__labels');
      var jump = svg !== zoom.svg || !zoom.current || reducedMotion();
      zoom.svg = svg;
      if (jump) {
        cancelAnimationFrame(zoom.frame);
        zoom.current = zoom.target = target;
        svg.setAttribute('viewBox', target.join(' '));
        if (labels) labels.style.opacity = '';
        return;
      }
      if (zoom.target && zoom.target.join(' ') === target.join(' ')) return;
      var from = zoom.current, start = null;
      zoom.target = target;
      cancelAnimationFrame(zoom.frame);
      if (labels) labels.style.opacity = '0';
      function step(ts) {
        if (start == null) start = ts;
        var p = Math.min(1, (ts - start) / 650);
        var e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; // ease in and out
        zoom.current = from.map(function (v, i) { return v + (target[i] - v) * e; });
        svg.setAttribute('viewBox', zoom.current.map(function (n) { return Math.round(n * 10) / 10; }).join(' '));
        if (p < 1) { zoom.frame = requestAnimationFrame(step); return; }
        zoom.current = target;
        var layer = svg.parentNode && svg.parentNode.querySelector('.nfx-map__labels');
        if (layer) layer.style.opacity = '';
      }
      zoom.frame = requestAnimationFrame(step);
    }
  };
})(window.NFX = window.NFX || {});
