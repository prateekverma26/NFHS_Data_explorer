/* Ranked bars (Regional Comparison > Ranking, and Bars in Make your own report). */
(function (NFX) {
  'use strict';
  var esc = NFX.esc;

  NFX.BarChart = {
    model: function (ctx) {
      var s = ctx.s, m = ctx.m, tips = {};
      var all = NFX.model.sorted(m.items, s.sort);
      var cap = NFX.config.rowCap.bars;
      // Bars start at zero. The scale ends at the next ten above the largest value or the average.
      var top = Math.min(100, Math.max(10, Math.ceil(Math.max(m.max, m.allAvg) / 10) * 10));
      var rows = all.map(function (it) {
        tips[it.id] = function () { return NFX.model.tipInfo(it, m, NFX.store.get()); };
        return {
          label: it.name, rank: it.rank ? String(it.rank) : '–', tip: it.id,
          f: it.value == null ? 0 : it.value / top,
          color: it.value == null ? 'transparent' : ctx.ramp[NFX.model.bin(it.value, m.breaks)],
          value: ctx.fmt(it.value)
        };
      });
      return {
        allRows: rows,
        rows: s.showAll ? rows : rows.slice(0, cap),
        ticks: NFX.model.axis(0, top).map(function (k) { return { f: k.f, text: String(k.v) }; }),
        avgF: m.allAvg / top,
        avgLabel: 'All-district average ' + ctx.fmt(m.allAvg),
        canShowMore: !s.showAll && all.length > cap,
        canShowLess: s.showAll && all.length > cap,
        total: all.length,
        labelWidth: ctx.isS ? '176px' : '168px',
        tips: tips
      };
    },

    render: function (vm, ctx) {
      var f = function (n) { return n.toFixed(4); };
      var grid = vm.ticks.map(function (k) { return '<span class="nfx-bars__gridline" style="--f:' + f(k.f) + '"></span>'; }).join('');
      var rows = vm.rows.map(function (r) {
        return '<div class="nfx-bars__row nfx-row" data-tip="' + r.tip + '">' +
          '<span class="nfx-bars__rank" aria-hidden="true">' + r.rank + '</span>' +
          '<span class="nfx-bars__label" title="' + esc(r.label) + '">' + esc(r.label) + '</span>' +
          '<span class="nfx-bars__track"><span class="nfx-bar" style="--f:' + f(r.f) + ';--c:' + r.color + '"></span>' +
          (ctx.s.labels ? '<span class="nfx-bars__value">' + r.value + '</span>' : '') + '</span></div>';
      }).join('');
      var axis = vm.ticks.map(function (k) { return '<span class="nfx-bars__tick" style="--f:' + f(k.f) + '">' + k.text + '</span>'; }).join('');
      return '<div class="nfx-chart nfx-bars" data-key="bars">' +
        '<div class="nfx-bars__scroll nfx-scroll"><div class="nfx-bars__plot" style="--label-w:' + vm.labelWidth + '">' +
          '<div class="nfx-bars__grid" aria-hidden="true">' + grid +
            '<span class="nfx-bars__avg nfx-glide" style="--f:' + f(vm.avgF) + '"></span>' +
            '<span class="nfx-bars__avg-label nfx-glide" style="--f:' + f(vm.avgF) + '">' + esc(vm.avgLabel) + '</span>' +
          '</div>' + rows +
          '<div class="nfx-bars__axis" aria-hidden="true">' + axis + '</div>' +
        '</div></div>' +
        (vm.canShowMore ? '<button type="button" class="nfx-btn-sm nfx-chart__more" data-action="showAllRows">Show all ' + vm.total + ' rows</button>' : '') +
        (vm.canShowLess ? '<button type="button" class="nfx-btn-sm nfx-chart__more" data-action="showFewerRows">Show fewer rows</button>' : '') +
        '</div>';
    }
  };
})(window.NFX = window.NFX || {});
