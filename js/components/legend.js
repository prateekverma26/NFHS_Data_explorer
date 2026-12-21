/* Colour key for the map, bars and table: five bands, their break points and "No data". */
(function (NFX) {
  'use strict';
  var esc = NFX.esc;

  NFX.Legend = {
    model: function (ctx) {
      var m = ctx.m, counts = [0, 0, 0, 0, 0];
      m.withV.forEach(function (a) { counts[NFX.model.bin(a.value, m.breaks)]++; });
      return {
        title: ctx.s.legendTitle || 'Percentage (%)',
        bands: ctx.ramp.map(function (color, i) {
          return {
            color: color,
            from: ctx.fnum(m.breaks[i]),
            // Shown when you rest the pointer on a band
            hint: ctx.fnum(m.breaks[i]) + ' – ' + ctx.fnum(m.breaks[i + 1]) + ': ' + counts[i] + (ctx.isS ? ' states / UTs' : ' districts')
          };
        }),
        max: ctx.fnum(m.breaks[5]),
        missingColor: ctx.miss
      };
    },

    render: function (vm) {
      return '<div class="nfx-legend">' +
        '<div class="nfx-legend__scale"><div class="nfx-legend__title">' + esc(vm.title) + '</div>' +
          '<div class="nfx-legend__bands">' +
            vm.bands.map(function (b) {
              return '<div class="nfx-legend__band" title="' + esc(b.hint) + '"><div class="nfx-legend__swatch" style="background:' + b.color + '"></div><div class="nfx-legend__break"><span>' + b.from + '</span></div></div>';
            }).join('') +
            '<div class="nfx-legend__max">' + vm.max + '</div>' +
          '</div></div>' +
        '<div class="nfx-legend__missing"><span class="nfx-legend__missing-swatch" style="background:' + vm.missingColor + '"></span>No data</div>' +
        '</div>';
    }
  };
})(window.NFX = window.NFX || {});
