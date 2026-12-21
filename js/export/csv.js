/* "Download the data": a CSV of what the current view shows, in the current sort order. */
(function (NFX) {
  'use strict';

  NFX.exporters = NFX.exporters || {};

  /** Save a Blob as a file download. */
  NFX.exporters.save = function (blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name; a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { a.remove(); URL.revokeObjectURL(url); }, 1500);
  };

  NFX.exporters.fileBase = function (s) { return 'nfhs5_' + s.ind + '_' + s.level; };

  /** Returns the CSV text. Columns differ for state and district level; scatter adds the second indicator. */
  NFX.exporters.csvText = function (ctx) {
    var s = ctx.s, m = ctx.m, data = ctx.data, xInd = ctx.xInd, withX = ctx.kind === 'scatter';
    var mean = NFX.format.mean, survey = NFX.config.survey;
    var cell = function (x) { x = String(x == null ? '' : x); return /[",\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; };
    var num = function (x) { return x == null ? '' : Math.round(x * 100) / 100; };
    var items = NFX.model.sorted(m.items, s.sort), rows = [];
    if (ctx.isS) {
      rows.push(['State / UT', 'Districts', 'Value (%)', 'Rank (1 = highest)'].concat(withX ? [xInd.n + ' (%)'] : [], ['Indicator', 'Survey']));
      items.forEach(function (it) {
        var xs = withX ? data.byState[it.si].map(function (i) { return xInd.v[i]; }).filter(function (x) { return x != null; }) : [];
        rows.push([it.name, it.n, num(it.value), it.rank || ''].concat(withX ? [xs.length ? num(mean(xs)) : ''] : [], [m.ind.n, survey]));
      });
    } else {
      rows.push(['State / UT', 'District', 'Value (%)', 'Rank in selection (1 = highest)', 'All-India rank'].concat(withX ? [xInd.n + ' (%)'] : [], ['Indicator', 'Survey']));
      items.forEach(function (it) {
        rows.push([it.state, it.name, num(it.value), it.rank || '', it.nat || ''].concat(withX ? [num(xInd.v[it.di])] : [], [m.ind.n, survey]));
      });
    }
    // The leading BOM makes Excel read the file as UTF-8.
    return '\ufeff' + rows.map(function (r) { return r.map(cell).join(','); }).join('\r\n');
  };

  NFX.exporters.downloadCsv = function (ctx) {
    var name = NFX.exporters.fileBase(ctx.s) + '.csv';
    NFX.exporters.save(new Blob([NFX.exporters.csvText(ctx)], { type: 'text/csv;charset=utf-8' }), name);
    return name;
  };
})(window.NFX = window.NFX || {});
