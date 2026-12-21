/*
 * Table view. Columns: Rank | State or District | (Districts or State) | (District range or All-India rank) | Value | bar.
 * Click "Value" to flip the order, or the name column for A to Z.
 */
(function (NFX) {
  'use strict';
  var esc = NFX.esc;

  NFX.DataTable = {
    model: function (ctx) {
      var s = ctx.s, m = ctx.m, isS = ctx.isS;
      var all = NFX.model.sorted(m.items, s.sort), cap = NFX.config.rowCap.table;
      var top = Math.max(1, m.max);
      return {
        rows: (s.showAll ? all : all.slice(0, cap)).map(function (it) {
          return {
            rank: it.rank ? String(it.rank) : '–',
            name: it.name,
            a: isS ? String(it.n) : it.state,
            b: isS ? (it.n > 1 ? ctx.fnum(it.min) + ' – ' + ctx.fnum(it.max) : '–') : (it.nat ? String(it.nat) : '–'),
            value: ctx.fmt(it.value),
            width: it.value == null ? 0 : it.value / top * 100,
            color: it.value == null ? 'transparent' : ctx.ramp[NFX.model.bin(it.value, m.breaks)]
          };
        }),
        headName: isS ? 'State / UT' : 'District',
        headA: isS ? 'Districts' : 'State / UT',
        headB: isS ? 'District range' : 'All-India rank',
        sortDir: s.sort === 'asc' ? 'asc' : s.sort === 'desc' ? 'desc' : 'none',
        canShowMore: !s.showAll && all.length > cap,
        canShowLess: s.showAll && all.length > cap,
        total: all.length,
        tips: {}
      };
    },

    render: function (vm) {
      var rows = vm.rows.map(function (r) {
        return '<tr><td class="is-num">' + r.rank + '</td><th scope="row">' + esc(r.name) + '</th>' +
          '<td class="is-muted">' + esc(r.a) + '</td><td class="is-num is-muted">' + esc(r.b) + '</td>' +
          '<td class="is-num is-value">' + r.value + '</td>' +
          '<td><div class="nfx-table__bar" style="width:' + r.width.toFixed(1) + '%;background:' + r.color + '"></div></td></tr>';
      }).join('');
      return '<div class="nfx-chart" data-key="table">' +
        '<div class="nfx-table-wrap nfx-scroll"><table class="nfx-table">' +
          '<thead><tr>' +
            '<th scope="col" class="is-num" style="width:9%">Rank</th>' +
            '<th scope="col" style="width:25%"><button type="button" class="nfx-table__sort" data-action="sortByName" title="Sort A to Z">' + esc(vm.headName) + '</button></th>' +
            '<th scope="col" style="width:20%">' + esc(vm.headA) + '</th>' +
            '<th scope="col" class="is-num" style="width:14%">' + esc(vm.headB) + '</th>' +
            '<th scope="col" class="is-num" style="width:12%"><button type="button" class="nfx-table__sort" data-action="sortByValue" data-dir="' + vm.sortDir + '" title="Sort by value">Value' + NFX.icon('arrowDown', 14) + '</button></th>' +
            '<th scope="col" style="width:20%"><span aria-hidden="true">&nbsp;</span></th>' +
          '</tr></thead><tbody>' + rows + '</tbody></table></div>' +
        (vm.canShowMore ? '<button type="button" class="nfx-btn-sm nfx-chart__more" data-action="showAllRows">Show all ' + vm.total + ' rows</button>' : '') +
        (vm.canShowLess ? '<button type="button" class="nfx-btn-sm nfx-chart__more" data-action="showFewerRows">Show fewer rows</button>' : '') +
        '</div>';
    }
  };
})(window.NFX = window.NFX || {});
