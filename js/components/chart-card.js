/*
 * The chart card: title and description, legend, the chart for the current view,
 * then notes, source and byline. Layout-tab choices (theme, text size, show / hide)
 * are applied here as data attributes that css/tokens.css reads.
 */
(function (NFX) {
  'use strict';
  var esc = NFX.esc;

  var CHARTS = { map: 'MapChart', bars: 'BarChart', dots: 'DotChart', scatter: 'ScatterChart', table: 'DataTable' };

  NFX.ChartCard = {
    /** The chart component for a kind ('map' | 'bars' | 'dots' | 'scatter' | 'table'). */
    chart: function (kind) { return NFX[CHARTS[kind]]; },

    /** Title, description, notes: the words around the chart. */
    text: function (ctx) {
      var s = ctx.s, m = ctx.m, kind = ctx.kind, isS = ctx.isS, vm = ctx.vm;
      var scopeLabel = m.all ? 'all states and UTs' : m.scope.length === 1 ? ctx.D.states[m.scope[0]].n : m.scope.length + ' states / UTs';
      var xName = ctx.xInd.n.charAt(0).toLowerCase() + ctx.xInd.n.slice(1);
      var period = NFX.config.period;
      var subtitle = kind === 'scatter'
        ? 'Compared with: ' + xName + '. Each point is a ' + (isS ? 'state / UT' : 'district') + ', ' + period
        : isS ? 'Percent, by state / UT (average of districts), ' + period : 'Percent, by district, ' + scopeLabel + ', ' + period;
      var notes = [];
      if (isS || kind === 'dots') notes.push('State values are unweighted averages of district values and may differ from official NFHS-5 state estimates.');
      if (kind === 'map' && !isS && vm.missing) notes.push('Districts formed after the survey’s district list, or with no published estimate, appear as No data.');
      if (kind === 'dots') notes.push('Each dot is one district. The dark tick marks the average of the districts shown for that state.');
      if (kind === 'scatter' && vm.rText) notes.push(vm.rText);
      return { title: m.ind.n, subtitle: subtitle, notes: notes, source: NFX.config.sourceText, byline: NFX.config.byline };
    },

    render: function (ctx) {
      var s = ctx.s, kind = ctx.kind, text = ctx.text;
      var html = '';
      if (s.showTitle) {
        // data-key changes with the indicator / view / level, so the heading fades in again
        html += '<div class="nfx-card__head" data-key="' + esc([s.ind, kind, s.level, s.xind].join('|')) + '">' +
          '<h2 class="nfx-card__title">' + esc(text.title) + '</h2><p class="nfx-card__subtitle">' + esc(text.subtitle) + '</p></div>';
      }
      if (ctx.showLegend) html += NFX.Legend.render(ctx.legend);
      if (ctx.m.nV === 0) html += '<div class="nfx-card__empty">There is no data for this selection. Choose different states or districts.</div>';
      html += NFX.ChartCard.chart(kind).render(ctx.vm, ctx);
      if (s.showNotes) {
        html += '<div class="nfx-card__notes">' +
          text.notes.map(function (n) { return '<div class="nfx-card__note">' + esc(n) + '</div>'; }).join('') +
          '<div class="nfx-card__source"><span>' + esc(text.source) + '</span><button type="button" class="nfx-card__get-data nfx-noprint" data-action="downloadCsv">Get the data</button></div>' +
          '<div class="nfx-card__byline">' + esc(text.byline) + '</div>' +
          '</div>';
      }
      return html;
    }
  };
})(window.NFX = window.NFX || {});
