/* Inline SVG icons. NFX.icon('close', 22) returns the markup; icons take the text colour. */
(function (NFX) {
  'use strict';

  var PATHS = {
    chevronDown: '<path d="M6 9l6 6 6-6"/>',
    caretDown: '<path d="M7 10l5 5 5-5z" fill="currentColor" stroke="none"/>',
    chevronRight: '<path d="M9 6l6 6-6 6"/>',
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    arrowDown: '<path d="M12 5v14M6 13l6 6 6-6"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    map: '<path d="M9 4L3 6.5V20l6-2.5 6 2.5 6-2.5V4l-6 2.5L9 4z"/><path d="M9 4v13.5M15 6.5V20"/>',
    bars: '<path d="M5 20V11M12 20V4M19 20v-6"/>',
    scatter: '<g fill="currentColor" stroke="none"><circle cx="6.5" cy="17" r="1.9"/><circle cx="11.5" cy="10.5" r="1.9"/><circle cx="16" cy="14.5" r="1.9"/><circle cx="18" cy="6.5" r="1.9"/></g>',
    report: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 10h16M10 10v10"/>',
    image: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.5"/><path d="M21 16l-5-5-8 8"/>',
    table: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M3 14.5h18M9 5v14"/>',
    tune: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.2"/><circle cx="8" cy="17" r="2.2"/>'
  };

  NFX.icon = function (name, size) {
    size = size || 24;
    return '<svg class="nfx-icon" aria-hidden="true" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (PATHS[name] || '') + '</svg>';
  };
})(window.NFX = window.NFX || {});
