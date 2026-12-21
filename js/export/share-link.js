/*
 * "Share a link": the settings are written after the # of the page address,
 * and read back when the page opens with such a link.
 *   #ind=stunted&view=regional&level=districts&states=AS.BR&pal=viridis
 */
(function (NFX) {
  'use strict';

  NFX.exporters = NFX.exporters || {};

  NFX.exporters.linkFor = function (s) {
    var D = NFX.data.D;
    var o = {
      ind: s.ind, x: s.xind, view: s.view, level: s.level, reg: s.regMode, chart: s.reportKind,
      states: s.selStates.map(function (i) { return D.states[i].c; }).join('.'),
      d: s.selDists.join('.'), dn: s.distNone ? 1 : '', sort: s.sort,
      pal: s.palette, rev: s.reverse ? 1 : '', miss: s.missing, leg: s.legendPos, dec: s.decimals, theme: s.theme, size: s.textSize
    };
    var query = Object.keys(o).filter(function (k) { return o[k] !== '' && o[k] != null; })
      .map(function (k) { return k + '=' + encodeURIComponent(o[k]); }).join('&');
    return String(window.location.href).split('#')[0] + '#' + query;
  };

  /** Read settings from a shared link. Unknown or invalid values are ignored. */
  NFX.exporters.stateFromHash = function (hash) {
    var D = NFX.data.D, next = {}, o = {};
    hash = String(hash || '').replace(/^#/, '');
    if (hash.indexOf('ind=') < 0) return next;
    hash.split('&').forEach(function (part) { var kv = part.split('='); o[kv[0]] = decodeURIComponent(kv[1] || ''); });
    function oneOf(value, list) { return list.indexOf(value) >= 0; }
    if (NFX.data.indById[o.ind]) next.ind = o.ind;
    if (NFX.data.indById[o.x]) next.xind = o.x;
    if (oneOf(o.view, ['map', 'regional', 'corr', 'report'])) next.view = o.view;
    if (oneOf(o.level, ['states', 'districts'])) next.level = o.level;
    if (oneOf(o.reg, ['ranking', 'spread'])) next.regMode = o.reg;
    if (oneOf(o.chart, ['map', 'bars', 'dots', 'scatter', 'table'])) next.reportKind = o.chart;
    if (oneOf(o.sort, ['desc', 'asc', 'az'])) next.sort = o.sort;
    if (o.pal === 'auto' || NFX.config.palettes[o.pal]) next.palette = o.pal;
    if (o.rev === '1') next.reverse = true;
    if (oneOf(o.miss, ['light', 'white', 'mid'])) next.missing = o.miss;
    if (oneOf(o.leg, ['above', 'below', 'hidden'])) next.legendPos = o.leg;
    if (oneOf(o.dec, ['auto', '0', '1', '2'])) next.decimals = o.dec;
    if (oneOf(o.theme, ['light', 'dark'])) next.theme = o.theme;
    if (oneOf(o.size, ['s', 'm', 'l'])) next.textSize = o.size;
    if (o.states) next.selStates = o.states.split('.').map(function (code) { return D.states.findIndex(function (st) { return st.c === code; }); }).filter(function (i) { return i >= 0; });
    if (o.d) next.selDists = o.d.split('.').map(Number).filter(function (i) { return i >= 0 && i < D.dists.length; });
    if (o.dn === '1') next.distNone = true;
    return next;
  };
})(window.NFX = window.NFX || {});
