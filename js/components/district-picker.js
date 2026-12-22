/*
 * Districts picker (district level only). The list follows the selected states.
 * Every district starts ticked; untick to leave one out. "Clear selection" unticks all
 * and the chart shows its empty message until at least one district is ticked.
 */
(function (NFX) {
  'use strict';
  var esc = NFX.esc;

  NFX.DistrictPicker = {
    /** Text for the toolbar button. */
    summary: function (ctx) {
      var D = ctx.D, m = ctx.m, s = ctx.s;
      var total = NFX.model.scopeDistricts(m).length;
      var none = s.distNone;
      var count = none ? 0 : (m.selD ? m.selD.size : total);
      var picked = m.selD ? Array.from(m.selD) : [];
      var names = picked.slice(0, 2).map(function (i) { return D.dists[i].n; }).join(', ') + (picked.length > 2 ? ' +' + (picked.length - 2) : '');
      return {
        title: none ? 'Districts · None' : m.selD ? 'Districts · ' + count + ' selected' : 'Districts · All',
        sub: none ? 'No districts selected' : m.selD ? names : 'All ' + total + ' districts',
        note: count + ' of ' + total + ' selected'
      };
    },

    render: function (ctx) {
      var s = ctx.s, D = ctx.D, m = ctx.m, sum = NFX.DistrictPicker.summary(ctx), open = s.open === 'dists';
      var html = '<button type="button" class="nfx-pick" data-action="toggleMenu" data-arg="dists" data-pop-trigger aria-haspopup="true" aria-expanded="' + open + '">' +
        '<span class="nfx-pick__text"><span class="nfx-pick__title">' + esc(sum.title) + '</span><span class="nfx-pick__sub">' + esc(sum.sub) + '</span></span>' + NFX.icon('chevronDown', 20) + '</button>';
      if (!open) return html;

      var all = NFX.model.scopeDistricts(m);
      var q = s.q.trim().toLowerCase();
      var matches = !q ? all : all.filter(function (i) {
        return D.dists[i].n.toLowerCase().indexOf(q) >= 0 || D.states[D.dists[i].s].n.toLowerCase().indexOf(q) >= 0;
      });
      var cap = NFX.config.rowCap.districtList;
      var isOn = function (i) { return s.distNone ? false : (m.selD ? m.selD.has(i) : true); };
      var rows = matches.slice(0, cap).map(function (i) {
        return '<label class="nfx-check"><input type="checkbox"' + (isOn(i) ? ' checked' : '') + ' data-change="toggleDistrict" data-arg="' + i + '"><span>' + esc(D.dists[i].n) + ' <span class="nfx-ticks__state">· ' + esc(D.states[D.dists[i].s].n) + '</span></span></label>';
      });
      var picked = s.distNone ? [] : (m.selD ? Array.from(m.selD) : all);
      var chips = picked.slice(0, 3).map(function (i) {
        return '<button type="button" class="nfx-chip" data-action="toggleDistrict" data-arg="' + i + '" aria-label="Remove ' + esc(D.dists[i].n) + '"><span>' + esc(D.dists[i].n) + '</span>' + NFX.icon('close', 16) + '</button>';
      }).join('');

      return html + '<div class="nfx-pop nfx-pop--districts">' +
        '<div class="nfx-pop__head"><div class="nfx-pop__title">Select districts</div><div class="nfx-pop__note">' + esc(sum.note) + '</div></div>' +
        '<div class="nfx-chips">' + chips + (picked.length > 3 ? '<span class="nfx-chips__more">+' + (picked.length - 3) + ' more</span>' : '') + '</div>' +
        '<input type="search" class="nfx-input" value="' + esc(s.q) + '" data-input="setQuery" placeholder="Search districts or states…" aria-label="Search districts or states">' +
        '<div class="nfx-pop__actions"><button type="button" class="nfx-btn-sm" data-action="selectAllDistricts">Select all</button><button type="button" class="nfx-btn-sm" data-action="clearDistricts">Clear selection</button></div>' +
        '<div class="nfx-ticks nfx-ticks--districts nfx-scroll">' + rows.join('') + '</div>' +
        (matches.length > cap ? '<div class="nfx-pop__more">Showing ' + cap + ' of ' + matches.length + '. Search to find a district.</div>' : '') +
        (rows.length ? '' : '<div class="nfx-pop__empty">No districts match that search.</div>') +
        '</div>';
    }
  };
})(window.NFX = window.NFX || {});
