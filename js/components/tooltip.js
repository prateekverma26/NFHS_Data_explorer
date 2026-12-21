/*
 * Hover card for chart marks. Any element with data-tip="id" shows the text that
 * the current chart registered for that id. The card follows the pointer and is
 * updated directly (no redraw of the page), so it stays smooth over 700 districts.
 */
(function (NFX) {
  'use strict';
  var esc = NFX.esc;

  var el = null, box = null, registry = {}, currentId = null, hideTimer = 0;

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

    /** The chart that was just drawn hands over { id: function () { return { title, sub, value, lines } } }. */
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
          info.lines.map(function (line) { return '<div class="nfx-tip__line">' + esc(line) + '</div>'; }).join('');
        currentId = id;
      }
      var r = box.getBoundingClientRect();
      var x = e.clientX - r.left, y = e.clientY - r.top;
      // Flip to the left of the pointer near the right edge
      el.style.left = (x > r.width - 280 ? Math.max(8, x - 266) : x + 16) + 'px';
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
