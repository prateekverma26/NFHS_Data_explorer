/*
 * Wires everything together.
 *
 *   click / type  ->  an action below changes NFX.store
 *   store change  ->  render() builds a context from the state and data,
 *                     asks each component for its HTML and patches the page
 *
 * A control names its action in the markup:
 *   data-action="pickView" data-arg="map"     click
 *   data-change="setPalette"                   <select> or checkbox
 *   data-input="setQuery"                      typing in a text box
 * Every action is called as action(arg, value).
 */
(function (NFX) {
  'use strict';

  var store = NFX.store;
  var painted = {};
  var lastOpen = null;
  var flashTimer = 0, copiedTimer = 0;

  function $(id) { return document.getElementById(id); }

  /** Everything the components need for one draw. */
  function context() {
    var s = store.get(), data = NFX.data, D = data.D;
    var m = NFX.model.build(s), kind = NFX.model.kind(s);
    var ctx = {
      s: s, D: D, data: data, m: m, kind: kind,
      isS: s.level === 'states',
      xInd: data.indById[s.xind],
      ramp: NFX.ramp(s, m.ind),
      miss: NFX.missingColor(s),
      theme: NFX.theme(s),
      fmt: function (v) { return NFX.format.value(v, s.decimals); },
      fnum: function (v) { return NFX.format.number(v, s.decimals); }
    };
    // The chart's numbers are rebuilt only when something they depend on changes.
    var styleKey = [s.palette, s.reverse, s.missing, s.decimals, s.theme, s.labels, s.trend].join(',');
    ctx.vm = NFX.model.memo('chart', [kind, m.key, styleKey, s.sort, s.showAll, s.xind].join('|'), function () {
      return NFX.ChartCard.chart(kind).model(ctx);
    });
    ctx.usesColour = kind === 'map' || kind === 'bars' || kind === 'table';
    ctx.showLegend = ctx.usesColour && s.legendPos !== 'hidden' && m.nV > 0;
    ctx.legend = NFX.Legend.model(ctx);
    ctx.text = NFX.ChartCard.text(ctx);
    return ctx;
  }

  /** Patch one region of the page, skipping the work when its HTML has not changed. */
  function paint(id, html) {
    if (painted[id] === html) return false;
    painted[id] = html;
    NFX.morph($(id), html);
    return true;
  }

  function render() {
    if (!NFX.data) return;
    var ctx = NFX.app.ctx = context(), s = ctx.s;

    paint('nfx-sidebar', NFX.Sidebar.render(ctx));
    paint('nfx-toolbar', NFX.Toolbar.render(ctx));

    var card = $('nfx-chart');
    card.setAttribute('data-theme', s.theme);
    card.setAttribute('data-size', s.textSize);
    card.setAttribute('data-legend', s.legendPos);
    card.setAttribute('data-kind', ctx.kind);   // css/responsive.css lays the map view out differently on wide screens
    if (paint('nfx-chart', NFX.ChartCard.render(ctx))) NFX.Tooltip.setRegistry(ctx.vm.tips);
    NFX.MapChart.afterRender(card);

    var panel = $('nfx-panel');
    panel.hidden = !s.cust;
    if (s.cust) paint('nfx-panel', NFX.CustomisePanel.render(ctx));

    // Put the cursor in the search box of a menu that has just opened.
    if (s.open && s.open !== lastOpen) {
      var search = $('nfx').querySelector('.nfx-pop input[type="search"]');
      if (search) search.focus();
    }
    lastOpen = s.open;
  }

  function flash(message) {
    store.set({ exportMsg: message });
    clearTimeout(flashTimer);
    flashTimer = setTimeout(function () { store.set({ exportMsg: '' }); }, 4000);
  }

  function set(patch) { return function () { store.set(patch); }; }
  function setValue(key) { return function (arg, value) { var p = {}; p[key] = value; store.set(p); }; }
  function setArg(key, extra) { return function (arg) { var p = Object.assign({}, extra); p[key] = arg; store.set(p); }; }

  var actions = {
    // Menus
    toggleMenu: function (name) { store.set({ open: store.get().open === name ? null : name, q: '' }); },
    setQuery: setValue('q'),

    // Indicator and view
    pickIndicator: function (id) {
      var s = store.get(), patch = { ind: id, open: null };
      // The two indicators of a scatter must differ.
      if (id === s.xind) patch.xind = id === 'schooling10' ? 'anaemia_w1519' : 'schooling10';
      store.set(patch);
    },
    pickXIndicator: setArg('xind', { open: null }),
    pickView: setArg('view', { open: null, showAll: false }),
    setLevel: setArg('level', { open: null, showAll: false, drill: null }),
    setRegMode: setArg('regMode', { showAll: false }),
    setReportKind: setArg('reportKind', { showAll: false }),

    // Geography. Changing the states resets the district picks, so the district list always follows the states.
    toggleState: function (arg) {
      var si = +arg, cur = store.get().selStates;
      var next = cur.indexOf(si) >= 0 ? cur.filter(function (x) { return x !== si; }) : cur.concat([si]);
      store.set({ selStates: next, selDists: [], distNone: false, showAll: false, drill: null });
    },
    selectAllStates: function () { store.set({ selStates: NFX.data.D.states.map(function (_, i) { return i; }), selDists: [], distNone: false, drill: null }); },
    clearStates: set({ selStates: [], selDists: [], distNone: false, drill: null }),
    // A click on a state in the map: show that state's districts. "All states" on the map undoes it.
    drillState: function (arg) {
      var s = store.get();
      store.set({ drill: { prev: s.selStates.slice() }, selStates: [+arg], selDists: [], distNone: false, level: 'districts', open: null, showAll: false });
    },
    backToStates: function () {
      var d = store.get().drill;
      store.set({ selStates: d ? d.prev : [], selDists: [], distNone: false, level: 'states', drill: null, showAll: false });
    },
    toggleDistrict: function (arg) {
      var i = +arg, s = store.get(), m = NFX.model.build(s);
      var all = NFX.model.scopeDistricts(m);
      var cur = s.distNone ? [] : (m.selD ? Array.from(m.selD) : all);
      var next = cur.indexOf(i) >= 0 ? cur.filter(function (x) { return x !== i; }) : cur.concat([i]);
      if (!next.length) store.set({ selDists: [], distNone: true, showAll: false });
      else if (next.length >= all.length) store.set({ selDists: [], distNone: false, showAll: false });
      else store.set({ selDists: next, distNone: false, showAll: false });
    },
    selectAllDistricts: set({ selDists: [], distNone: false }),
    clearDistricts: set({ selDists: [], distNone: true }),

    // Lists
    setSort: setValue('sort'),
    sortByValue: function () { store.set({ sort: store.get().sort === 'desc' ? 'asc' : 'desc' }); },
    sortByName: set({ sort: 'az' }),
    showAllRows: set({ showAll: true }),
    showFewerRows: set({ showAll: false }),

    // Sidebar and panel
    toggleLabels: function () { store.set({ labels: !store.get().labels }); },
    toggleCustomise: function () { store.set({ cust: !store.get().cust }); },
    closeCustomise: set({ cust: false }),
    setTab: setArg('tab'),

    // Refine
    setPalette: setValue('palette'),
    setReverse: setValue('reverse'),
    setMissing: setValue('missing'),
    setLegendPos: setValue('legendPos'),
    setLegendTitle: setValue('legendTitle'),
    setDecimals: setValue('decimals'),
    setTipCount: setValue('tipCount'),
    setTipRank: setValue('tipRank'),
    setTipDiff: setValue('tipDiff'),
    setTrend: setValue('trend'),

    // Layout
    setTheme: setArg('theme'),
    setTextSize: setArg('textSize'),
    setShowTitle: setValue('showTitle'),
    setShowNotes: setValue('showNotes'),
    setExportWidth: setValue('exportW'),

    // Publish
    downloadCsv: function () {
      try { flash('Saved ' + NFX.exporters.downloadCsv(NFX.app.ctx)); }
      catch (e) { flash('This file could not be saved here.'); }
    },
    downloadPng: function () {
      if (NFX.app.ctx.kind === 'table') return;
      try { NFX.exporters.downloadPng(NFX.app.ctx, function (name) { flash(name ? 'Saved ' + name : 'The image could not be created.'); }); }
      catch (e) { flash('The image could not be created.'); }
    },
    exportPdf: function () {
      // Print every row, not only the first screenful.
      var wait = store.get().showAll ? 0 : 300;
      store.set({ showAll: true });
      setTimeout(function () { try { window.print(); } catch (e) { flash('Printing is not available here.'); } }, wait);
    },
    copyLink: function () {
      var link = NFX.exporters.linkFor(store.get());
      function copied() {
        store.set({ copied: true, linkText: link });
        clearTimeout(copiedTimer);
        copiedTimer = setTimeout(function () { store.set({ copied: false }); }, 2500);
      }
      // If the browser blocks the clipboard, the link is still shown in a box to copy by hand.
      try { navigator.clipboard.writeText(link).then(copied, function () { store.set({ linkText: link }); }); }
      catch (e) { store.set({ linkText: link }); }
    }
  };

  function listen(root) {
    function run(name, arg, value) { if (actions[name]) actions[name](arg, value); }
    root.addEventListener('click', function (e) {
      var el = e.target.closest('[data-action]');
      if (el && root.contains(el) && !el.disabled) run(el.getAttribute('data-action'), el.getAttribute('data-arg'));
    });
    root.addEventListener('input', function (e) {
      var el = e.target.closest('[data-input]');
      if (el) run(el.getAttribute('data-input'), el.getAttribute('data-arg'), el.value);
    });
    root.addEventListener('change', function (e) {
      var el = e.target.closest('[data-change]');
      if (el) run(el.getAttribute('data-change'), el.getAttribute('data-arg'), el.type === 'checkbox' ? el.checked : el.value);
    });
    // Escape or a click elsewhere closes an open menu. Enter or Space works a map shape like a click.
    root.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && store.get().open) store.set({ open: null });
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('path[data-action]')) {
        e.preventDefault();
        run(e.target.getAttribute('data-action'), e.target.getAttribute('data-arg'));
      }
    });
    document.addEventListener('click', function (e) {
      if (!store.get().open) return;
      if (e.target.closest && e.target.closest('.nfx-pop, [data-pop-trigger]')) return;
      store.set({ open: null });
    });
  }

  function boot() {
    var status = $('nfx-status');
    if (!window.NFX_DATA) {
      status.textContent = 'The survey data did not load. Check that data/nfhs5-data.js is next to index.html.';
      return;
    }
    NFX.prepareData(window.NFX_DATA);
    status.hidden = true;
    $('nfx-body').hidden = false;
    $('nfx-header').innerHTML = NFX.Header.render();
    NFX.Tooltip.mount($('nfx-tip'), $('nfx-chart-wrap'));
    listen($('nfx'));
    store.subscribe(render);
    store.set(NFX.exporters.stateFromHash(window.location.hash));
    window.addEventListener('hashchange', function () { store.set(NFX.exporters.stateFromHash(window.location.hash)); });
  }

  NFX.app = { actions: actions, render: render, ctx: null };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(window.NFX = window.NFX || {});
