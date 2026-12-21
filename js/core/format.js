/* Small helpers used everywhere: escaping, number formatting, averages. */
(function (NFX) {
  'use strict';

  /** Escape text before putting it into an HTML string. */
  NFX.esc = function (text) {
    return String(text == null ? '' : text)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  };

  NFX.format = {
    /** "68.1%" or "No data". `decimals` is 'auto' (one decimal), '0', '1' or '2'. */
    value: function (v, decimals) {
      if (v == null || isNaN(v)) return 'No data';
      return v.toFixed(decimals === 'auto' ? 1 : +decimals) + '%';
    },
    /** "68.1" with no percent sign; 'auto' drops a trailing ".0". */
    number: function (v, decimals) {
      if (v == null || isNaN(v)) return '–';
      return decimals === 'auto' ? String(Math.round(v * 10) / 10) : v.toFixed(+decimals);
    },
    /** "+9.9 pts" / "−3.2 pts" */
    diff: function (d) {
      return (d >= 0 ? '+' : '−') + Math.abs(d).toFixed(1) + ' pts';
    },
    /** 1 -> "1st", 22 -> "22nd", 113 -> "113th" */
    ordinal: function (n) {
      var t = n % 100, u = n % 10;
      return n + (t >= 11 && t <= 13 ? 'th' : u === 1 ? 'st' : u === 2 ? 'nd' : u === 3 ? 'rd' : 'th');
    },
    mean: function (values) {
      return values.reduce(function (a, b) { return a + b; }, 0) / values.length;
    },
    /** True when white text reads better than navy on this fill. */
    isDark: function (hex) {
      var n = parseInt(String(hex).replace('#', ''), 16);
      if (isNaN(n)) return false;
      return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) < 150;
    }
  };
})(window.NFX = window.NFX || {});
