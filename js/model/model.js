/*
 * The rules behind every chart: which places are in scope, their values,
 * ranks, colour bands and the text of a tooltip. No HTML in this file.
 *
 *   State value        = unweighted mean of its districts' values
 *   All-district avg   = mean of every district in India with a value
 *   Rank               = 1 is the highest value, among the places shown
 *   All-India rank     = a district's rank among every district in India
 *   Colour bands       = five bands with equal numbers of places (quintiles of what is shown)
 */
(function (NFX) {
  'use strict';

  var mean = NFX.format.mean;
  var cache = {};

  /** Build the lookups the charts need from the raw data object. Call once. */
  NFX.prepareData = function (D) {
    var byState = D.states.map(function () { return []; });
    var geoMembers = D.geos.map(function () { return []; });
    var indById = {};
    D.dists.forEach(function (d, i) {
      byState[d.s].push(i);
      if (d.g >= 0) geoMembers[d.g].push(i);
    });
    D.inds.forEach(function (x) { indById[x.id] = x; });
    NFX.data = { D: D, byState: byState, geoMembers: geoMembers, indById: indById };
    return NFX.data;
  };

  /** Run `make` only when `key` changes. */
  function memo(name, key, make) {
    var hit = cache[name];
    if (hit && hit.key === key) return hit.value;
    var value = make();
    cache[name] = { key: key, value: value };
    return value;
  }

  NFX.model = {
    memo: memo,

    /** Which chart the current view shows: 'map' | 'bars' | 'dots' | 'scatter' | 'table'. */
    kind: function (s) {
      if (s.view === 'map') return 'map';
      if (s.view === 'regional') return s.regMode === 'ranking' ? 'bars' : 'dots';
      if (s.view === 'corr') return 'scatter';
      return s.reportKind;
    },

    /** Which of the five colour bands a value falls in (0 to 4). */
    bin: function (value, breaks) {
      var i = 0;
      while (i < 4 && value >= breaks[i + 1]) i++;
      return i;
    },

    /** A tidy axis range around [lo, hi] for percentages. */
    nice: function (lo, hi) {
      var a = Math.max(0, Math.floor((lo - 1) / 10) * 10), b = Math.min(100, Math.ceil((hi + 1) / 10) * 10);
      if (b - a > 60) { a = Math.floor(a / 20) * 20; b = Math.min(100, Math.ceil(b / 20) * 20); }
      if (b <= a) b = a + 10;
      return [a, b];
    },

    /** Tick values between lo and hi as [{ v, f }] where f is the 0-to-1 position. */
    axis: function (lo, hi) {
      var span = hi - lo, step = span > 60 ? 20 : span > 25 ? 10 : 5, ticks = [];
      for (var v = lo; v <= hi + 0.001; v += step) ticks.push({ v: v, f: (v - lo) / span });
      return ticks;
    },

    /** Sort places by the Sort control: highest first, lowest first or A to Z. Places with no value go last. */
    sorted: function (list, sort) {
      var out = list.slice();
      if (sort === 'az') return out.sort(function (p, q) { return p.name.localeCompare(q.name); });
      return out.sort(function (p, q) {
        if (p.value == null) return q.value == null ? 0 : 1;
        if (q.value == null) return -1;
        return sort === 'asc' ? p.value - q.value : q.value - p.value;
      });
    },

    /** Every district index in the current state scope. */
    scopeDistricts: function (m) {
      var ids = [];
      m.scope.forEach(function (si) { ids = ids.concat(NFX.data.byState[si]); });
      return ids;
    },

    /**
     * The places in scope and their numbers, for the current indicator, level and filters.
     * Returns { ind, v, all, scope, inScope, allAvg, natN, natRank, dSel, selD, stats, items, withV, nV, breaks, min, max, hasMissing }.
     */
    build: function (s) {
      var data = NFX.data, D = data.D;
      var key = [s.ind, s.level, s.selStates.join(','), s.selDists.join(','), s.distNone].join('|');
      return memo('model', key, function () {
        var ind = data.indById[s.ind], v = ind.v;
        var all = s.selStates.length === 0 || s.selStates.length === D.states.length;
        var scope = all ? D.states.map(function (_, i) { return i; }) : s.selStates.slice().sort(function (a, b) { return a - b; });
        var inScope = new Set(scope);

        // All-India figures
        var allAvg = mean(v.filter(function (x) { return x != null; }));
        var order = v.map(function (x, i) { return [x, i]; }).filter(function (a) { return a[0] != null; }).sort(function (a, b) { return b[0] - a[0]; });
        var natRank = {};
        order.forEach(function (a, k) { natRank[a[1]] = k + 1; });

        // District filter (district level only). selD is null when there is no filter.
        var dIdx = [];
        scope.forEach(function (si) { dIdx = dIdx.concat(data.byState[si]); });
        var picked = s.level === 'districts' ? s.selDists.filter(function (i) { return inScope.has(D.dists[i].s); }) : [];
        var none = s.level === 'districts' && s.distNone;
        var selD = none ? new Set() : (picked.length ? new Set(picked) : null);
        var dSel = selD ? dIdx.filter(function (i) { return selD.has(i); }) : dIdx;

        // One summary per state in scope, from the districts selected in it
        var stats = scope.map(function (si) {
          var ids = selD ? data.byState[si].filter(function (i) { return selD.has(i); }) : data.byState[si];
          var vals = ids.map(function (i) { return v[i]; }).filter(function (x) { return x != null; });
          if (!vals.length) return { si: si, ids: ids, n: 0, value: null };
          return { si: si, ids: ids, n: vals.length, value: mean(vals), min: Math.min.apply(null, vals), max: Math.max.apply(null, vals) };
        });

        // The places the chart shows: states or districts
        var items;
        if (s.level === 'states') {
          items = stats.map(function (st) {
            return { id: 's' + st.si, si: st.si, name: D.states[st.si].n, code: D.states[st.si].c, value: st.value, n: st.n, min: st.min, max: st.max };
          });
        } else {
          items = dSel.map(function (i) {
            return { id: 'd' + i, di: i, si: D.dists[i].s, name: D.dists[i].n, state: D.states[D.dists[i].s].n, value: v[i], nat: natRank[i] };
          });
        }
        var withV = items.filter(function (a) { return a.value != null; }).sort(function (a, b) { return b.value - a.value; });
        withV.forEach(function (a, k) { a.rank = k + 1; });

        // Quintile breaks of the values shown
        var asc = withV.map(function (a) { return a.value; }).sort(function (a, b) { return a - b; });
        function quantile(p) {
          if (!asc.length) return 0;
          var pos = (asc.length - 1) * p, lo = Math.floor(pos), hi = Math.ceil(pos);
          return asc[lo] + (asc[hi] - asc[lo]) * (pos - lo);
        }
        var breaks = [0, 0.2, 0.4, 0.6, 0.8, 1].map(quantile).map(function (x) { return Math.round(x * 10) / 10; });

        return {
          key: key, ind: ind, v: v, all: all, scope: scope, inScope: inScope, allAvg: allAvg,
          natN: order.length, natRank: natRank, dSel: dSel, selD: selD, stats: stats, items: items, withV: withV,
          nV: withV.length, breaks: breaks, min: asc.length ? asc[0] : 0, max: asc.length ? asc[asc.length - 1] : 0,
          hasMissing: items.some(function (a) { return a.value == null; })
        };
      });
    },

    /**
     * What a tooltip says about one place. `it` is a state-like item (has n) or a district (has di).
     * `mm` supplies nV (how many places are ranked), allAvg and natN. The Tooltips options decide the lines
     * and whether the comparison bars are drawn.
     */
    tipInfo: function (it, mm, s) {
      var fmt = function (x) { return NFX.format.value(x, s.decimals); };
      var isDistrict = it.di != null, parts = [];
      if (it.value == null) return { title: it.name, sub: isDistrict ? it.state : '', value: 'No data', lines: [], bars: [] };
      // "3rd highest of 36": says which end of the ranking is 1 without a footnote.
      function place(rank, of) { return (rank === 1 ? 'Highest' : NFX.format.ordinal(rank) + ' highest') + ' of ' + of; }
      if (!isDistrict) {
        if (s.tipRank && it.rank) parts.push(place(it.rank, mm.nV));
        if (s.tipCount) parts.push(it.n + (it.n === 1 ? ' district' : ' districts'));
      } else if (s.tipRank) {
        if (it.rank) parts.push(place(it.rank, mm.nV) + ' shown');
        if (it.nat) parts.push(NFX.format.ordinal(it.nat) + ' of ' + mm.natN + ' in India');
      }
      var cmp = s.tipDiff ? NFX.model.tipBars(it, mm, s) : { bars: [], note: '' };
      return { title: it.name, sub: isDistrict ? it.state : '', value: fmt(it.value), lines: parts.length ? [parts.join(' · ')] : [], bars: cmp.bars, barsNote: cmp.note };
    },

    /**
     * The small comparison chart in a tooltip.
     *   Bars:  India, the state (for a district) and the place itself, which is marked `on`.
     *   Range: for a state, its lowest to highest district, with a dot at the state average.
     * Everything starts at zero; the right edge is the next multiple of 10 above the largest value.
     * Returns { bars: [{ label, text, pct, on } | { label, text, range: true, lo, hi, mid }], note }.
     */
    tipBars: function (it, mm, s) {
      var data = NFX.data, D = data.D, v = data.indById[s.ind].v;
      var isDistrict = it.di != null;
      var si = it.si != null ? it.si : (isDistrict && it.di >= 0 ? D.dists[it.di].s : null);
      // A whole state (or one map shape that stands for all of a state's districts) needs no separate state bar.
      var wholeState = !isDistrict && (String(it.id).charAt(0) === 's' || (si != null && it.n >= data.byState[si].length));
      var rows = [{ label: 'India', value: mm.allAvg }];
      if (!wholeState && si != null) {
        var vals = data.byState[si].map(function (i) { return v[i]; }).filter(function (x) { return x != null; });
        if (vals.length) rows.push({ label: D.states[si].n, value: mean(vals) });
      }
      rows.push({ label: String(it.name).replace(/ \(\d+ districts\)$/, ''), value: it.value, on: true });
      var hasRange = !isDistrict && it.n > 1 && it.min != null && it.max != null;
      var largest = Math.max.apply(null, rows.map(function (r) { return r.value; }).concat(hasRange ? [it.max] : []));
      var top = Math.max(10, Math.ceil(largest / 10) * 10);
      function pct(x) { return Math.max(1, Math.round(x / top * 1000) / 10); }
      var bars = rows.map(function (r) {
        return { label: r.label, text: NFX.format.value(r.value, s.decimals), pct: pct(r.value), on: !!r.on };
      });
      if (hasRange) {
        bars.push({
          label: 'Districts', range: true, lo: pct(it.min), hi: pct(it.max), mid: pct(it.value),
          text: NFX.format.value(it.min, s.decimals).replace('%', '') + '–' + NFX.format.value(it.max, s.decimals),
          spoken: 'districts from ' + NFX.format.value(it.min, s.decimals) + ' to ' + NFX.format.value(it.max, s.decimals)
        });
      }
      return { bars: bars, note: rows.length > 2 ? 'India and state: average of their districts' : 'India: average of all districts' };
    }
  };
})(window.NFX = window.NFX || {});
