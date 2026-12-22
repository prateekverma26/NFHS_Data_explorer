/* States picker: search, Select all states, Clear selection, tick list. Nothing ticked means every state is included. */
(function (NFX) {
  'use strict';
  var esc = NFX.esc;

  NFX.StatePicker = {
    /** Text for the toolbar button. */
    summary: function (ctx) {
      var D = ctx.D, m = ctx.m, n = m.all ? 0 : m.scope.length;
      var names = m.scope.slice(0, 2).map(function (si) { return D.states[si].n; }).join(', ') + (m.scope.length > 2 ? ' +' + (m.scope.length - 2) : '');
      return {
        title: n ? 'States · ' + n + ' selected' : 'States · All',
        sub: n ? names : 'All states and UTs',
        note: n ? n + ' of ' + D.states.length + ' selected' : 'No filter applied',
        hint: n ? 'Only the ticked states and UTs are included' : 'All states and UTs are currently included'
      };
    },

    render: function (ctx) {
      var s = ctx.s, sum = NFX.StatePicker.summary(ctx), open = s.open === 'states';
      var html = '<button type="button" class="nfx-pick" data-action="toggleMenu" data-arg="states" data-pop-trigger aria-haspopup="true" aria-expanded="' + open + '">' +
        '<span class="nfx-pick__text"><span class="nfx-pick__title">' + esc(sum.title) + '</span><span class="nfx-pick__sub">' + esc(sum.sub) + '</span></span>' + NFX.icon('chevronDown', 20) + '</button>';
      if (!open) return html;

      var q = s.q.trim().toLowerCase();
      var rows = [];
      ctx.D.states.forEach(function (st, si) {
        if (q && st.n.toLowerCase().indexOf(q) < 0) return;
        rows.push('<label class="nfx-check"><input type="checkbox"' + (s.selStates.indexOf(si) >= 0 ? ' checked' : '') + ' data-change="toggleState" data-arg="' + si + '"><span>' + esc(st.n) + '</span></label>');
      });
      return html + '<div class="nfx-pop nfx-pop--states">' +
        '<div class="nfx-pop__head"><div class="nfx-pop__title">Select states</div><div class="nfx-pop__note">' + esc(sum.note) + '</div></div>' +
        '<div class="nfx-pop__hint">' + esc(sum.hint) + '</div>' +
        '<input type="search" class="nfx-input" value="' + esc(s.q) + '" data-input="setQuery" placeholder="Search states…" aria-label="Search states">' +
        '<div class="nfx-pop__actions"><button type="button" class="nfx-btn-sm" data-action="selectAllStates">Select all states</button><button type="button" class="nfx-btn-sm" data-action="clearStates">Clear selection</button></div>' +
        '<div class="nfx-ticks nfx-ticks--states nfx-scroll">' + rows.join('') + '</div>' +
        (rows.length ? '' : '<div class="nfx-pop__empty">No states match that search.</div>') +
        '</div>';
    }
  };
})(window.NFX = window.NFX || {});
