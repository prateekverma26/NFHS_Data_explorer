/*
 * Correlation (and Scatter in Make your own report). Y is the selected indicator,
 * X is the "Compare with" indicator. Each point is a state or a district.
 * The dashed trend line is a least-squares fit; r is the Pearson correlation.
 */
(function (NFX) {
  'use strict';
  var esc = NFX.esc, mean = NFX.format.mean;

  NFX.ScatterChart = {
    model: function (ctx) {
      var s = ctx.s, D = ctx.D, m = ctx.m, data = ctx.data, xInd = ctx.xInd, xv = xInd.v, isS = ctx.isS, tips = {};
      var raw = [];
      if (isS) {
        m.stats.forEach(function (st) {
          if (st.value == null) return;
          var xs = data.byState[st.si].map(function (i) { return xv[i]; }).filter(function (x) { return x != null; });
          if (xs.length) raw.push({ id: 's' + st.si, name: D.states[st.si].n, code: D.states[st.si].c, state: '', si: st.si, x: mean(xs), y: st.value });
        });
      } else {
        m.dSel.forEach(function (i) {
          if (m.v[i] == null || xv[i] == null) return;
          raw.push({ id: 'd' + i, name: D.dists[i].n, code: '', state: D.states[D.dists[i].s].n, si: D.dists[i].s, x: xv[i], y: m.v[i] });
        });
      }
      var values = function (key) { return raw.map(function (p) { return p[key]; }); };
      var domain = function (arr) { return arr.length ? NFX.model.nice(Math.min.apply(null, arr), Math.max.apply(null, arr)) : [0, 10]; };
      var dx = domain(values('x')), dy = domain(values('y'));
      var X = function (x) { return (x - dx[0]) / (dx[1] - dx[0]); };
      var Y = function (y) { return (y - dy[0]) / (dy[1] - dy[0]); };

      // Colour by state only when up to three states are selected; more colours cannot be told apart reliably.
      var byState = !isS && !m.all && m.scope.length <= 3;
      var cat = NFX.config.categorical[s.theme === 'dark' ? 'dark' : 'light'];
      var colorOf = function (si) { return byState ? cat[m.scope.indexOf(si)] : ctx.theme.point; };

      var trend = null, rText = '', n = raw.length;
      if (n >= 3) {
        var mx = mean(values('x')), my = mean(values('y')), sxx = 0, sxy = 0, syy = 0;
        raw.forEach(function (p) { sxx += (p.x - mx) * (p.x - mx); sxy += (p.x - mx) * (p.y - my); syy += (p.y - my) * (p.y - my); });
        if (sxx > 0 && syy > 0) {
          var b = sxy / sxx, a = my - b * mx, r = sxy / Math.sqrt(sxx * syy);
          // Keep the line inside the plot
          var clip = function (x) {
            var y = a + b * x;
            if (b !== 0 && y > dy[1]) return (dy[1] - a) / b;
            if (b !== 0 && y < dy[0]) return (dy[0] - a) / b;
            return x;
          };
          var xa = clip(Math.min.apply(null, values('x'))), xb = clip(Math.max.apply(null, values('x')));
          trend = { x1: X(xa), y1: 1 - Y(a + b * xa), x2: X(xb), y2: 1 - Y(a + b * xb) };
          rText = 'Correlation coefficient (r) = ' + (r < 0 ? '−' : '') + Math.abs(r).toFixed(2) + ' across ' + n + (isS ? ' states / UTs' : ' districts') + '. The trend line shows association, not causation.';
        }
      }

      return {
        points: raw.map(function (p) {
          tips[p.id] = function () {
            var st = NFX.store.get();
            return { title: p.name, sub: p.state, value: NFX.format.value(p.y, st.decimals), lines: [xInd.n + ': ' + NFX.format.value(p.x, st.decimals)] };
          };
          return { x: X(p.x), y: Y(p.y), color: colorOf(p.si), code: p.code, tip: p.id };
        }),
        xTicks: NFX.model.axis(dx[0], dx[1]).map(function (k) { return { f: k.f, text: String(k.v) }; }),
        yTicks: NFX.model.axis(dy[0], dy[1]).map(function (k) { return { f: k.f, text: String(k.v) }; }),
        trend: trend, showTrend: !!trend && s.trend, rText: rText,
        xLabel: xInd.n + ' (%)', yLabel: m.ind.n + ' (%)',
        stateKey: byState ? m.scope.map(function (si, k) { return { color: cat[k], name: D.states[si].n }; }) : [],
        showCodes: s.labels && isS,
        tips: tips
      };
    },

    render: function (vm) {
      var pct = function (n) { return (n * 100).toFixed(2) + '%'; };
      var num = function (n) { return (n * 100).toFixed(2); };
      var points = vm.points.map(function (p) {
        return '<span class="nfx-point" data-tip="' + p.tip + '" style="left:' + pct(p.x) + ';bottom:' + pct(p.y) + ';background:' + p.color + '"></span>';
      }).join('');
      var codes = !vm.showCodes ? '' : vm.points.map(function (p) {
        return '<span class="nfx-scatter__code nfx-glide" aria-hidden="true" style="left:' + pct(p.x) + ';bottom:' + pct(p.y) + '">' + esc(p.code) + '</span>';
      }).join('');
      var t = vm.trend;
      return '<div class="nfx-chart nfx-scatter" data-key="scatter">' +
        '<div class="nfx-scatter__ylabel" aria-hidden="true">' + esc(vm.yLabel) + '</div>' +
        '<div class="nfx-scatter__main">' +
          '<div class="nfx-scatter__row">' +
            '<div class="nfx-scatter__yaxis" aria-hidden="true">' + vm.yTicks.map(function (k) { return '<span class="nfx-scatter__ytick" style="bottom:' + pct(k.f) + '">' + k.text + '</span>'; }).join('') + '</div>' +
            '<div class="nfx-scatter__plot">' +
              vm.xTicks.map(function (k) { return '<span class="nfx-scatter__vline" style="left:' + pct(k.f) + '"></span>'; }).join('') +
              vm.yTicks.map(function (k) { return '<span class="nfx-scatter__hline" style="bottom:' + pct(k.f) + '"></span>'; }).join('') +
              (vm.showTrend ? '<svg class="nfx-scatter__trend" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><line x1="' + num(t.x1) + '" y1="' + num(t.y1) + '" x2="' + num(t.x2) + '" y2="' + num(t.y2) + '"/></svg>' : '') +
              points + codes +
              (vm.points.length ? '' : '<div class="nfx-scatter__empty">No points to show for this selection.</div>') +
            '</div>' +
          '</div>' +
          '<div class="nfx-scatter__xaxis" aria-hidden="true">' + vm.xTicks.map(function (k) { return '<span class="nfx-scatter__xtick" style="left:' + pct(k.f) + '">' + k.text + '</span>'; }).join('') + '</div>' +
          '<div class="nfx-scatter__xlabel">' + esc(vm.xLabel) + '</div>' +
          (vm.stateKey.length ? '<div class="nfx-scatter__key"><span class="nfx-scatter__key-title">District points coloured by state / UT</span>' +
            vm.stateKey.map(function (c) { return '<span class="nfx-scatter__key-item"><span class="nfx-scatter__key-dot" style="background:' + c.color + '"></span>' + esc(c.name) + '</span>'; }).join('') + '</div>' : '') +
        '</div></div>';
    }
  };
})(window.NFX = window.NFX || {});
