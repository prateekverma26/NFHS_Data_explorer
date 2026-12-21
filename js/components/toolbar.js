/*
 * Row above the chart. Left: States picker, Districts picker (district level),
 * then the control for the current view. Right: States | Districts and Customise chart.
 */
(function (NFX) {
  'use strict';
  var esc = NFX.esc;

  function seg(label, buttons, extraClass) {
    return '<div class="nfx-seg ' + (extraClass || '') + '" role="group" aria-label="' + label + '">' +
      buttons.map(function (b) {
        return '<button type="button" class="nfx-seg__btn' + (b.on ? ' is-on' : '') + '" data-action="' + b.action + '" data-arg="' + b.arg + '" aria-pressed="' + !!b.on + '">' + b.text + '</button>';
      }).join('') + '</div>';
  }
  NFX.seg = seg;

  NFX.Toolbar = {
    render: function (ctx) {
      var s = ctx.s, kind = ctx.kind, html = '';

      html += '<div class="nfx-toolbar__slot">' + NFX.StatePicker.render(ctx) + '</div>';
      if (!ctx.isS) html += '<div class="nfx-toolbar__slot">' + NFX.DistrictPicker.render(ctx) + '</div>';

      if (s.view === 'regional') {
        html += seg('Comparison type', [
          { text: 'Ranking', action: 'setRegMode', arg: 'ranking', on: s.regMode === 'ranking' },
          { text: 'Spread within states', action: 'setRegMode', arg: 'spread', on: s.regMode === 'spread' }
        ]);
      }
      if (s.view === 'report') {
        html += seg('Chart type', ['map', 'bars', 'dots', 'scatter', 'table'].map(function (k) {
          return { text: k.charAt(0).toUpperCase() + k.slice(1), action: 'setReportKind', arg: k, on: s.reportKind === k };
        }), 'nfx-seg--wrap');
      }
      if (kind === 'scatter') {
        var open = s.open === 'x';
        html += '<div class="nfx-toolbar__slot nfx-toolbar__slot--wide">' +
          '<button type="button" class="nfx-pick nfx-pick--block" data-action="toggleMenu" data-arg="x" data-pop-trigger aria-haspopup="listbox" aria-expanded="' + open + '">' +
            '<span class="nfx-pick__text"><span class="nfx-pick__sub">Compare with (x-axis)</span><span class="nfx-pick__title">' + esc(ctx.xInd.n) + '</span></span>' + NFX.icon('chevronDown', 22) + '</button>' +
          (open ? NFX.IndicatorList.render(ctx, { action: 'pickXIndicator', current: s.xind, exclude: s.ind, label: 'Second indicator', popClass: 'nfx-pop--indicators' }) : '') +
          '</div>';
      }
      if (kind === 'bars' || kind === 'dots' || kind === 'table') {
        html += '<label class="nfx-sort">Sort<select class="nfx-select" data-change="setSort" data-value="' + s.sort + '">' +
          '<option value="desc">Highest first</option><option value="asc">Lowest first</option><option value="az">A to Z</option></select></label>';
      }

      html += '<div class="nfx-toolbar__end">' +
        seg('Geography level', [
          { text: 'States', action: 'setLevel', arg: 'states', on: ctx.isS },
          { text: 'Districts', action: 'setLevel', arg: 'districts', on: !ctx.isS }
        ]) +
        '<button type="button" class="nfx-customise-btn' + (s.cust ? ' is-on' : '') + '" data-action="toggleCustomise" aria-expanded="' + s.cust + '">' + NFX.icon('tune', 20) + 'Customise chart</button>' +
        '</div>';
      return html;
    }
  };
})(window.NFX = window.NFX || {});
