/* Spread within states (and Dots in Make your own report): a row per state, a dot per district. */
(function (NFX) {
  'use strict';
  var esc = NFX.esc;

  NFX.DotChart = {
    model: function (ctx) {
      var s = ctx.s, D = ctx.D, m = ctx.m, v = m.v, ramp = ctx.ramp, tips = {};
      var rows = m.stats.filter(function (st) { return st.n > 0; }).map(function (st) {
        return { id: 's' + st.si, si: st.si, name: D.states[st.si].n, value: st.value, n: st.n, min: st.min, max: st.max, ids: st.ids };
      });
      rows.slice().sort(function (a, b) { return b.value - a.value; }).forEach(function (a, k) { a.rank = k + 1; });
      rows = NFX.model.sorted(rows, s.sort);

      var lo = m.allAvg, hi = m.allAvg;
      rows.forEach(function (r) { lo = Math.min(lo, r.min); hi = Math.max(hi, r.max); });
      var domain = NFX.model.nice(lo, hi), d0 = domain[0], d1 = domain[1];
      var pos = function (x) { return (x - d0) / (d1 - d0); };
      var mm = { nV: rows.length, allAvg: m.allAvg, natN: m.natN };
      var isDark = NFX.format.isDark;

      return {
        rows: rows.map(function (r) {
          tips[r.id] = function () { return NFX.model.tipInfo(r, mm, NFX.store.get()); };
          return {
            label: r.name, tip: r.id, lo: pos(r.min), hi: pos(r.max), mean: pos(r.value),
            dots: r.ids.filter(function (i) { return v[i] != null; }).map(function (i) {
              tips['d' + i] = function () {
                return NFX.model.tipInfo({ di: i, name: D.dists[i].n, state: r.name, value: v[i], nat: m.natRank[i] }, mm, NFX.store.get());
              };
              return { f: pos(v[i]), tip: 'd' + i };
            })
          };
        }),
        ticks: NFX.model.axis(d0, d1).map(function (k) { return { f: k.f, text: String(k.v) }; }),
        avgF: pos(m.allAvg),
        avgLabel: 'All-district average ' + ctx.fmt(m.allAvg),
        // One colour for every dot: a strong step of the ramp that shows on the card.
        dotColor: s.theme === 'dark' ? (isDark(ramp[2]) ? ramp[1] : ramp[2]) : (isDark(ramp[3]) ? ramp[3] : ramp[1]),
        caption: 'Percentage (%) · one dot per ' + (m.selD ? 'selected ' : '') + 'district',
        tips: tips
      };
    },

    render: function (vm) {
      var pct = function (n) { return (n * 100).toFixed(2) + '%'; };
      var grid = vm.ticks.map(function (k) { return '<span class="nfx-dots__gridline" style="left:' + pct(k.f) + '"></span>'; }).join('');
      var rows = vm.rows.map(function (r) {
        return '<div class="nfx-dots__row nfx-row" data-tip="' + r.tip + '">' +
          '<span class="nfx-dots__label" title="' + esc(r.label) + '">' + esc(r.label) + '</span>' +
          '<span class="nfx-dots__track">' +
            '<span class="nfx-dots__range nfx-glide" style="left:' + pct(r.lo) + ';width:' + pct(r.hi - r.lo) + '"></span>' +
            r.dots.map(function (d) { return '<span class="nfx-dot" data-tip="' + d.tip + '" style="left:' + pct(d.f) + '"></span>'; }).join('') +
            '<span class="nfx-dots__mean nfx-glide" style="left:' + pct(r.mean) + '"></span>' +
          '</span></div>';
      }).join('');
      var axis = vm.ticks.map(function (k) { return '<span class="nfx-dots__tick" style="left:' + pct(k.f) + '">' + k.text + '</span>'; }).join('');
      return '<div class="nfx-chart nfx-dots" data-key="dots" style="--dot:' + vm.dotColor + '">' +
        '<div class="nfx-dots__caption">' + esc(vm.caption) + '</div>' +
        '<div class="nfx-dots__scroll nfx-scroll"><div class="nfx-dots__plot">' +
          '<div class="nfx-dots__grid" aria-hidden="true">' + grid +
            '<span class="nfx-dots__avg nfx-glide" style="left:' + pct(vm.avgF) + '"></span>' +
            '<span class="nfx-dots__avg-label nfx-glide" style="left:' + pct(vm.avgF) + '">' + esc(vm.avgLabel) + '</span>' +
          '</div>' + rows +
          '<div class="nfx-dots__axis" aria-hidden="true">' + axis + '</div>' +
        '</div></div>' +
        '<div class="nfx-dots__key"><span class="nfx-dots__key-item"><span class="nfx-dots__key-dot"></span>District</span>' +
          '<span class="nfx-dots__key-item"><span class="nfx-dots__key-mean"></span>State average</span></div>' +
        '</div>';
    }
  };
})(window.NFX = window.NFX || {});
