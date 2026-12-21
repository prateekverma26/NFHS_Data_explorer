/*
 * Customise chart panel.
 *   Refine  : colours, legend, number format, tooltips (and the trend line for scatter)
 *   Layout  : theme, text size, show / hide title and notes, image width
 *   Publish : PNG, CSV, PDF, share link
 * Each section only appears for the charts it applies to.
 */
(function (NFX) {
  'use strict';
  var esc = NFX.esc;

  function check(label, action, on) {
    return '<label class="nfx-check"><input type="checkbox"' + (on ? ' checked' : '') + ' data-change="' + action + '"><span>' + label + '</span></label>';
  }
  function select(label, action, value, options) {
    return '<label class="nfx-field"><span class="nfx-field__label">' + label + '</span><select class="nfx-select" data-change="' + action + '" data-value="' + esc(value) + '">' +
      options.map(function (o) { return '<option value="' + esc(o[0]) + '">' + esc(o[1]) + '</option>'; }).join('') + '</select></label>';
  }
  function section(title, body) {
    return '<details class="nfx-section" open><summary>' + title + '</summary><div class="nfx-section__body">' + body + '</div></details>';
  }
  var RULE = '<div class="nfx-panel__rule"></div>';

  function refine(ctx) {
    var s = ctx.s, kind = ctx.kind, parts = [];
    if (ctx.usesColour) {
      parts.push(section('Colors',
        select('Palette', 'setPalette', s.palette, NFX.config.paletteOptions) +
        '<div class="nfx-ramp" aria-hidden="true">' + ctx.ramp.map(function (c) { return '<span style="background:' + c + '"></span>'; }).join('') + '</div>' +
        check('Reverse the palette', 'setReverse', s.reverse) +
        select('Missing values', 'setMissing', s.missing, [['light', 'Light grey (default)'], ['white', 'White'], ['mid', 'Mid grey']])));
      parts.push(section('Legend',
        select('Position', 'setLegendPos', s.legendPos, [['above', 'Above the chart'], ['below', 'Below the chart'], ['hidden', 'Hidden']]) +
        '<label class="nfx-field"><span class="nfx-field__label">Legend title</span><input type="text" class="nfx-input" value="' + esc(s.legendTitle) + '" data-input="setLegendTitle" placeholder="Percentage (%)"></label>'));
    }
    if (kind === 'scatter') {
      parts.push(section('Data',
        check('Show trend line', 'setTrend', s.trend) +
        '<div class="nfx-section__help">Choose the second indicator and the states or districts above the chart.</div>'));
    }
    parts.push(section('Number format',
      select('Number of decimals', 'setDecimals', s.decimals, [['auto', 'Automatic'], ['0', '0'], ['1', '1'], ['2', '2']])));
    if (kind === 'map' || kind === 'bars' || kind === 'dots') {
      parts.push(section('Tooltips',
        (ctx.isS || kind === 'dots' ? check('Number of districts behind a state average', 'setTipCount', s.tipCount) : '') +
        check('Rank', 'setTipRank', s.tipRank) +
        check('Difference from the all-district average and district range', 'setTipDiff', s.tipDiff)));
    }
    return parts.join(RULE);
  }

  function layout(ctx) {
    var s = ctx.s;
    return section('Appearance',
        '<div class="nfx-field"><span class="nfx-field__label">Chart theme</span>' + NFX.seg('Chart theme', [
          { text: 'Light', action: 'setTheme', arg: 'light', on: s.theme === 'light' },
          { text: 'Dark', action: 'setTheme', arg: 'dark', on: s.theme === 'dark' }], 'nfx-seg--fill') + '</div>' +
        '<div class="nfx-field"><span class="nfx-field__label">Text size</span>' + NFX.seg('Text size', [
          { text: 'Small', action: 'setTextSize', arg: 's', on: s.textSize === 's' },
          { text: 'Medium', action: 'setTextSize', arg: 'm', on: s.textSize === 'm' },
          { text: 'Large', action: 'setTextSize', arg: 'l', on: s.textSize === 'l' }], 'nfx-seg--fill') + '</div>' +
        check('Show title and description', 'setShowTitle', s.showTitle) +
        check('Show notes, source and byline', 'setShowNotes', s.showNotes)) +
      RULE +
      section('Image export',
        select('Width in pixels', 'setExportWidth', s.exportW, [['800', '800'], ['1200', '1200 (default)'], ['1600', '1600'], ['2000', '2000']]));
  }

  function publish(ctx) {
    var s = ctx.s, isTable = ctx.kind === 'table';
    function card(title, text, rest) {
      return '<div class="nfx-publish"><div class="nfx-publish__title">' + title + '</div><div class="nfx-publish__text">' + text + '</div>' + rest + '</div>';
    }
    return card('Download the chart', 'Image with title, legend, notes and source.',
        '<button type="button" class="nfx-btn nfx-btn--primary" data-action="downloadPng"' + (isTable ? ' disabled' : '') + '>PNG image</button>' +
        (isTable ? '<div class="nfx-publish__note">Switch to a map, bar, dot or scatter chart to export an image.</div>' : '')) +
      card('Download the data', 'CSV for the current view (what the chart shows). Opens in Excel.',
        '<button type="button" class="nfx-btn nfx-btn--outline" data-action="downloadCsv">CSV</button>') +
      card('Export as PDF', 'Print-ready copy of the current chart or table. Choose “Save as PDF” in the print dialog.',
        '<button type="button" class="nfx-btn nfx-btn--primary" data-action="exportPdf">Export as PDF</button>') +
      card('Share a link', 'Reopens this explorer with every setting you have chosen.',
        '<button type="button" class="nfx-btn nfx-btn--outline" data-action="copyLink">' + (s.copied ? 'Link copied' : 'Copy link') + '</button>' +
        (s.linkText ? '<input type="text" class="nfx-input nfx-publish__link" readonly value="' + esc(s.linkText) + '" aria-label="Link to this view">' : '')) +
      (s.exportMsg ? '<div class="nfx-publish__status" role="status">' + esc(s.exportMsg) + '</div>' : '');
  }

  NFX.CustomisePanel = {
    render: function (ctx) {
      var s = ctx.s;
      var tabs = [['refine', 'Refine'], ['layout', 'Layout'], ['publish', 'Publish']];
      var body = s.tab === 'layout' ? layout(ctx) : s.tab === 'publish' ? publish(ctx) : refine(ctx);
      return '<div class="nfx-panel__head"><div class="nfx-panel__title">Customise chart</div>' +
          '<button type="button" class="nfx-panel__close" data-action="closeCustomise" aria-label="Close customise panel">' + NFX.icon('close', 22) + '</button></div>' +
        '<div class="nfx-tabs" role="tablist" aria-label="Customise sections">' +
          tabs.map(function (t) { return '<button type="button" class="nfx-tab" role="tab" aria-selected="' + (s.tab === t[0]) + '" data-action="setTab" data-arg="' + t[0] + '">' + t[1] + '</button>'; }).join('') +
        '</div>' +
        '<div class="nfx-panel__body' + (s.tab === 'publish' ? ' nfx-panel__body--publish' : '') + '" data-key="' + s.tab + '">' + body + '</div>';
    }
  };
})(window.NFX = window.NFX || {});
