/*
 * Hover card for chart marks, with small comparison bars (India, state, place). Any element with data-tip="id" shows the text that
 * the current chart registered for that id. The card follows the pointer and is
 * updated directly (no redraw of the page), so it stays smooth over 700 districts.
 */
(function (NFX) {
  'use strict';
  var esc = NFX.esc;

  var el = null, box = null, registry = {}, currentId = null, hideTimer = 0;

  /**
   * Comparison chart: one row per place, the hovered place in blue, and for a state the
   * spread of its districts. Values are printed, so colour is not needed to read them.
   */
  function bars(info) {
    if (!info.bars || !info.bars.length) return '';
    var spoken = info.bars.map(function (b) { return b.spoken || (b.label + ' ' + b.text); }).join(', ');
    return '<div class="nfx-tip__bars" role="img" aria-label="' + esc(spoken) + '">' +
      info.bars.map(function (b) {
        var mark = b.range
          ? '<i class="nfx-tip__range" style="left:' + b.lo + '%;width:' + Math.max(0, Math.round((b.hi - b.lo) * 10) / 10) + '%"></i><i class="nfx-tip__mid" style="left:' + b.mid + '%"></i>'
          : '<i class="nfx-tip__fill" style="width:' + b.pct + '%"></i>';
        return '<span class="nfx-tip__bar-label' + (b.on ? ' is-on' : '') + '">' + esc(b.label) + '</span>' +
          '<span class="nfx-tip__bar-track' + (b.on ? ' is-on' : '') + '">' + mark + '</span>' +
          '<span class="nfx-tip__bar-value' + (b.on ? ' is-on' : '') + '">' + esc(b.text) + '</span>';
      }).join('') + '</div>' +
      (info.barsNote ? '<div class="nfx-tip__note">' + esc(info.barsNote) + '</div>' : '');
  }

  function hideNow() {
    currentId = null;
    if (el) el.classList.remove('is-on');
  }

  NFX.Tooltip = {
    /** @param tipEl the .nfx-tip element  @param boxEl the positioned element it sits in */
    mount: function (tipEl, boxEl) {
      el = tipEl; box = boxEl;
      function over(e) {
        var mark = e.target.closest ? e.target.closest('[data-tip]') : null;
        if (!mark || !box.contains(mark)) { NFX.Tooltip.hide(); return; }
        NFX.Tooltip.show(mark.getAttribute('data-tip'), e);
      }
      box.addEventListener('mousemove', over);
      box.addEventListener('click', over); // tap on touch screens
      box.addEventListener('mouseleave', function () { NFX.Tooltip.hide(); });
    },

    /** The chart that was just drawn hands over { id: function () { return { title, sub, value, lines, bars?, barsNote?, hint? } } }. */
    setRegistry: function (tips) { registry = tips || {}; hideNow(); },

    show: function (id, e) {
      var get = registry[id];
      if (!get || !el) return;
      clearTimeout(hideTimer);
      if (id !== currentId) {
        var info = get();
        el.innerHTML = '<div class="nfx-tip__title">' + esc(info.title) + '</div>' +
          (info.sub ? '<div class="nfx-tip__sub">' + esc(info.sub) + '</div>' : '') +
          '<div class="nfx-tip__value">' + esc(info.value) + '</div>' +
          bars(info) +
          info.lines.map(function (line) { return '<div class="nfx-tip__line">' + esc(line) + '</div>'; }).join('') +
          (info.hint ? '<div class="nfx-tip__hint">' + esc(info.hint) + '</div>' : '');
        currentId = id;
      }
      var r = box.getBoundingClientRect();
      var x = e.clientX - r.left, y = e.clientY - r.top;
      // Flip to the left of the pointer near the right edge
      el.style.left = (x > r.width - 320 ? Math.max(8, x - 306) : x + 16) + 'px';
      el.style.top = (y + 18) + 'px';
      el.classList.add('is-on');
    },

    /** Hide after a short pause so the card does not flicker between neighbouring marks. */
    hide: function () {
      clearTimeout(hideTimer);
      hideTimer = setTimeout(hideNow, 90);
    }
  };
})(window.NFX = window.NFX || {});
