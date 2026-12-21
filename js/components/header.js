/* Header: dataset name, survey period, source, subject tags, Download as (PNG, CSV). */
(function (NFX) {
  'use strict';

  NFX.Header = {
    render: function () {
      return '' +
        '<div class="nfx-header__main">' +
          '<div class="nfx-header__eyebrow">DATA EXPLORER</div>' +
          '<h1 class="nfx-header__title">National Family Health Survey (NFHS-5)</h1>' +
          '<div class="nfx-header__meta"><span>Survey period: 2019–21</span><span>Source: NFHS-5 district fact sheets</span></div>' +
        '</div>' +
        '<div class="nfx-header__side">' +
          '<div class="nfx-header__tags"><span class="nfx-header__tag">Health &amp; Nutrition</span><span class="nfx-header__tag">Health &amp; Family Welfare</span></div>' +
          '<div class="nfx-header__downloads"><span>Download as</span>' +
            '<button type="button" class="nfx-header__download" data-action="downloadPng" aria-label="Download the chart as a PNG image" title="PNG image">' + NFX.icon('image', 22) + '</button>' +
            '<button type="button" class="nfx-header__download" data-action="downloadCsv" aria-label="Download the data as a CSV file" title="CSV data">' + NFX.icon('table', 22) + '</button>' +
          '</div>' +
        '</div>';
    }
  };
})(window.NFX = window.NFX || {});
