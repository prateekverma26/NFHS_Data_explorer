/* Left panel: Select indicator, Visualise by (four views), Display labels. */
(function (NFX) {
  'use strict';
  var esc = NFX.esc;

  var VIEWS = [
    { id: 'map', label: 'Map', icon: 'map' },
    { id: 'regional', label: 'Regional Comparison', icon: 'bars' },
    { id: 'corr', label: 'Correlation', icon: 'scatter' },
    { id: 'report', label: 'Make your own report', icon: 'report' }
  ];

  NFX.Sidebar = {
    render: function (ctx) {
      var s = ctx.s, open = s.open === 'ind';
      return '' +
        '<div class="nfx-sidebar__group">' +
          '<div class="nfx-sidebar__heading">Select indicator</div>' +
          '<div class="nfx-indicator">' +
            '<button type="button" class="nfx-indicator__btn" data-action="toggleMenu" data-arg="ind" data-pop-trigger aria-haspopup="listbox" aria-expanded="' + open + '"><span>' + esc(ctx.m.ind.n) + ' (%)</span>' + NFX.icon('chevronDown', 24) + '</button>' +
            (open ? NFX.IndicatorList.render(ctx, { action: 'pickIndicator', current: s.ind, label: 'Indicators', popClass: 'nfx-pop--fill' }) : '') +
          '</div>' +
        '</div>' +
        '<div class="nfx-sidebar__group">' +
          '<div class="nfx-sidebar__heading">Visualise by</div>' +
          VIEWS.map(function (v) {
            return '<button type="button" class="nfx-nav__btn' + (s.view === v.id ? ' is-on' : '') + '" data-action="pickView" data-arg="' + v.id + '" aria-pressed="' + (s.view === v.id) + '">' +
              '<span class="nfx-nav__icon nfx-nav__icon--' + v.id + '">' + NFX.icon(v.icon, 24) + '</span>' +
              '<span class="nfx-nav__label">' + v.label + '</span>' + NFX.icon('chevronRight', 22) + '</button>';
          }).join('') +
        '</div>' +
        '<div class="nfx-sidebar__labels"><span id="nfx-labels-name">Display labels</span>' +
          '<button type="button" class="nfx-switch" role="switch" aria-checked="' + s.labels + '" aria-labelledby="nfx-labels-name" data-action="toggleLabels"><span class="nfx-switch__knob"></span></button>' +
        '</div>';
    }
  };
})(window.NFX = window.NFX || {});
