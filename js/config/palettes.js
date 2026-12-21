/* Colours and fixed text. Edit here to change palettes, the byline or the source line. */
(function (NFX) {
  'use strict';

  NFX.config = {
    /** Five-step colour ramps, lowest value first. */
    palettes: {
      blues: ['#E3EDFB', '#B4CCF3', '#6F9BE3', '#2F62C8', '#12308A'],
      oranges: ['#FDE4D6', '#F8BD9C', '#EC6B34', '#B6481E', '#7A2D10'],
      teal: ['#DDF3EC', '#A6DCCB', '#55B89C', '#1E8A6E', '#0B5644'],
      purples: ['#ECE6F7', '#C9BBE9', '#9A80D3', '#6A48B0', '#412578'],
      magentas: ['#FBE3F0', '#F2B3D4', '#DE6BAA', '#B02E7C', '#74124E'],
      greys: ['#EDEDED', '#C9C9C9', '#969696', '#5F5F5F', '#2B2B2B'],
      ylorrd: ['#FFF3B2', '#FED26B', '#FD8D3C', '#E2311D', '#8F0A26'],
      viridis: ['#FDE725', '#5EC962', '#21918C', '#3B528B', '#440154'],
      bluered: ['#2F62C8', '#A9C6F2', '#EDEDED', '#F2A58E', '#C0392B'],
      tealorange: ['#1E8A6E', '#A6DCCB', '#EDEDED', '#F8BD9C', '#C4561C']
    },
    /** Names shown in the Palette menu, in order. */
    paletteOptions: [
      ['auto', 'Automatic (blue; orange when higher is worse)'],
      ['blues', 'Blues'], ['oranges', 'Oranges'], ['teal', 'Teal-green'], ['purples', 'Purples'],
      ['magentas', 'Magentas'], ['greys', 'Greys'], ['ylorrd', 'Yellow-orange-red'],
      ['viridis', 'Viridis (colour-blind safe)'], ['bluered', 'Blue ↔ red (diverging)'], ['tealorange', 'Teal ↔ orange (diverging)']
    ],
    /** Colours for up to three states in a district scatter. */
    categorical: { light: ['#257de0', '#f47230', '#00b894'], dark: ['#338ced', '#e76624', '#00a888'] },
    missing: { light: '#DADFE7', white: '#FFFFFF', mid: '#9AA3B2' },
    /** Chart theme as plain values, for the PNG export. On screen the same values live in css/tokens.css. */
    themes: {
      light: { bg: '#FFFFFF', ink: '#0A1A4A', sub: '#4A5468', grid: '#E3EAF5', outline: '#0A1A4A', soft: '#F1F4F9', stroke: '#FFFFFF', point: '#1F47B5' },
      dark: { bg: '#0E1A3C', ink: '#F3F6FC', sub: '#B9C6E2', grid: 'rgba(255,255,255,.16)', outline: '#F3F6FC', soft: '#1B2A55', stroke: '#5A6A99', point: '#7FB0F5' }
    },
    /** State codes too small to label on the all-India map. */
    noMapLabel: { CH: 1, DL: 1, DD: 1, LD: 1 },
    rowCap: { bars: 40, table: 60, districtList: 120 },
    survey: 'NFHS-5 (2019-21)',
    period: '2019–21',
    sourceText: 'Source: National Family Health Survey (NFHS-5), 2019–21, district fact sheets.',
    byline: 'Chart: [YOUR BYLINE]'
  };

  /** The colour ramp in use: the chosen palette, or blue / orange by the indicator's direction. */
  NFX.ramp = function (state, indicator) {
    var id = state.palette;
    if (id === 'auto') id = indicator.w ? 'oranges' : 'blues';
    var ramp = NFX.config.palettes[id] || NFX.config.palettes.blues;
    return state.reverse ? ramp.slice().reverse() : ramp;
  };
  NFX.missingColor = function (state) { return NFX.config.missing[state.missing] || NFX.config.missing.light; };
  NFX.theme = function (state) { return NFX.config.themes[state.theme] || NFX.config.themes.light; };
})(window.NFX = window.NFX || {});
