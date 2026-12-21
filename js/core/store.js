/* The explorer's state. Everything on screen is drawn from this one object. */
(function (NFX) {
  'use strict';

  var DEFAULTS = {
    // What is shown
    ind: 'anaemia_w1519',      // indicator id (see data/nfhs5-data.js > inds)
    xind: 'schooling10',       // second indicator, for Correlation / Scatter
    view: 'map',               // 'map' | 'regional' | 'corr' | 'report'
    level: 'states',           // 'states' | 'districts'
    regMode: 'ranking',        // Regional Comparison: 'ranking' | 'spread'
    reportKind: 'map',         // Make your own report: 'map' | 'bars' | 'dots' | 'scatter' | 'table'

    // Geography filter. An empty list means "no filter" (everything included).
    selStates: [],             // state indexes
    selDists: [],              // district indexes
    distNone: false,           // true after "Clear selection" in the district picker
    drill: null,               // set after a click on a state in the map: { prev: the state filter before the click }

    // List charts
    sort: 'desc',              // 'desc' | 'asc' | 'az'
    showAll: false,            // show every row instead of the first 40 (bars) / 60 (table)

    // Sidebar
    labels: true,              // Display labels

    // Menus
    open: null,                // null | 'ind' | 'x' | 'states' | 'dists'
    q: '',                     // search text in the open menu

    // Customise chart
    cust: true,                // panel open
    tab: 'refine',             // 'refine' | 'layout' | 'publish'
    palette: 'auto',
    reverse: false,
    missing: 'light',          // 'light' | 'white' | 'mid'
    legendPos: 'above',        // 'above' | 'below' | 'hidden'
    legendTitle: '',
    decimals: 'auto',          // 'auto' | '0' | '1' | '2'
    tipCount: true,
    tipRank: true,
    tipDiff: true,
    trend: true,
    theme: 'light',            // 'light' | 'dark'
    textSize: 'm',             // 's' | 'm' | 'l'
    showTitle: true,
    showNotes: true,
    exportW: '1200',

    // Publish feedback
    copied: false,
    linkText: '',
    exportMsg: ''
  };

  var state = Object.assign({}, DEFAULTS);
  var listeners = [];
  var queued = false;

  function flush() {
    queued = false;
    listeners.forEach(function (fn) { fn(state); });
  }

  NFX.store = {
    defaults: DEFAULTS,
    get: function () { return state; },
    /** Merge a change into the state and redraw once on the next frame. */
    set: function (patch) {
      state = Object.assign({}, state, patch);
      if (queued) return;
      queued = true;
      if (typeof requestAnimationFrame === 'function') requestAnimationFrame(flush);
      else setTimeout(flush, 0);
    },
    subscribe: function (fn) { listeners.push(fn); }
  };
})(window.NFX = window.NFX || {});
