/*
 * The searchable indicator menu, grouped by subject. Used twice:
 * "Select indicator" in the sidebar and "Compare with (x-axis)" in the toolbar.
 */
(function (NFX) {
  'use strict';
  var esc = NFX.esc;

  NFX.IndicatorList = {
    /**
     * @param ctx     the render context (see js/app.js)
     * @param options { action, current, exclude, label, popClass }
     */
    render: function (ctx, options) {
      var q = ctx.s.q.trim().toLowerCase();
      var groups = [];
      ctx.D.inds.forEach(function (ind) {
        if (ind.id === options.exclude) return;
        if (q && ind.n.toLowerCase().indexOf(q) < 0) return;
        var group = groups.filter(function (g) { return g.name === ind.grp; })[0];
        if (!group) { group = { name: ind.grp, items: [] }; groups.push(group); }
        group.items.push(ind);
      });
      var list = groups.map(function (g) {
        return '<div class="nfx-options__group"><div class="nfx-options__heading">' + esc(g.name) + '</div>' +
          g.items.map(function (ind) {
            var on = ind.id === options.current;
            return '<button type="button" class="nfx-option' + (on ? ' is-on' : '') + '" role="option" aria-selected="' + on + '" data-action="' + options.action + '" data-arg="' + esc(ind.id) + '">' + esc(ind.n) + ' (%)</button>';
          }).join('') + '</div>';
      }).join('');
      return '<div class="nfx-pop ' + options.popClass + '">' +
        '<input type="search" class="nfx-input" value="' + esc(ctx.s.q) + '" data-input="setQuery" placeholder="Search indicators…" aria-label="Search indicators">' +
        '<div class="nfx-options nfx-scroll" role="listbox" aria-label="' + esc(options.label) + '">' + list +
          (groups.length ? '' : '<div class="nfx-pop__empty">No indicators match that search.</div>') +
        '</div></div>';
    }
  };
})(window.NFX = window.NFX || {});
