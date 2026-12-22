# NFHS-5 Data Explorer

An interactive explorer for National Family Health Survey (NFHS-5, 2019–21) district indicators: map, ranked bars, spread within states, correlation and table, with a Customise chart panel and PNG / CSV / PDF / link export.

Plain HTML, CSS and JavaScript. No build step, no framework, no dependencies.

## Run it

Open `index.html` in a browser. That is all; it also works from any static host (GitHub Pages, S3, nginx).

The only outside request is the Work Sans font from Google Fonts. Without it the page falls back to the system font.

## Folder structure

```
index.html                  page shell: mount points, then every CSS and JS file in load order
data/
  nfhs5-data.js             survey values + map shapes (sets window.NFX_DATA)
css/
  tokens.css                colours, type, radii, shadows, chart theme (light / dark), text sizes
  base.css                  page layout and shared controls (segmented control, inputs, checkboxes)
  animations.css            every transition and entrance animation
  responsive.css            adaptive layout: fills the window on large screens, scales the chart to fit
  print.css                 what "Export as PDF" prints
  components/               one file per component (same names as js/components)
js/
  app.js                    actions, render loop, event wiring, start-up
  core/
    store.js                the state object and its defaults
    morph.js                patches the page from an HTML string without replacing elements
    format.js               escaping and number formatting
  config/
    palettes.js             colour palettes, theme values, source line, byline
  model/
    model.js                the rules: scope, averages, ranks, colour bands, tooltip text and bars
  components/               one file per component (see the table below)
  export/
    csv.js                  Download the data
    png.js                  Download the chart
    share-link.js           Share a link (settings in the page address)
```

## Components

| Component | JS | CSS | What it is |
|---|---|---|---|
| Header | `header.js` | `header.css` | Dataset name, period, source, subject tags, Download as |
| Sidebar | `sidebar.js` | `sidebar.css` | Select indicator, Visualise by, Display labels |
| Indicator list | `indicator-list.js` | `picker.css` | Searchable, grouped indicator menu (used twice) |
| Toolbar | `toolbar.js` | `toolbar.css` | Pickers, view controls, States / Districts, Customise chart |
| State picker | `state-picker.js` | `picker.css` | Search, Select all, Clear, tick list |
| District picker | `district-picker.js` | `picker.css` | Same, with chips; follows the selected states |
| Chart card | `chart-card.js` | `chart-card.css` | Title, legend, chart, notes, source, byline |
| Legend | `legend.js` | `legend.css` | Five colour bands and "No data" |
| Map | `map-chart.js` | `map.css` | Choropleth with zoom to the selection. Hover a state for its numbers; click it to see its districts; "All states" goes back |
| Bars | `bar-chart.js` | `bar-chart.css` | Ranked bars with the all-district average line |
| Dots | `dot-chart.js` | `dot-chart.css` | Spread within states |
| Scatter | `scatter-chart.js` | `scatter-chart.css` | Correlation with optional trend line |
| Table | `data-table.js` | `data-table.css` | Rank, place, value, inline bar |
| Tooltip | `tooltip.js` | `tooltip.css` | Hover card for any chart mark, with comparison bars: India, state, district |
| Customise panel | `customise-panel.js` | `customise-panel.css` | Refine, Layout, Publish tabs |
| Icons | `icons.js` | – | Inline SVG icons |

Every component is an object on the `NFX` namespace with a `render(...)` function that returns an HTML string. The five charts also have `model(ctx)`, which turns the data into the numbers their `render` draws.

## How it works

```
click / type  →  action in js/app.js  →  NFX.store.set({...})
                                              ↓
              render():  context = state + data + model
                         each component returns HTML
                         NFX.morph() patches the page
```

- **State** lives in one object (`js/core/store.js`). Its defaults are commented there.
- **Controls** name their action in the markup: `data-action="pickView" data-arg="map"` for clicks, `data-change="setPalette"` for selects and checkboxes, `data-input="setQuery"` for typing. Actions are in `js/app.js`.
- **Patching, not replacing.** `NFX.morph` keeps existing elements and only changes what differs. That is why bars glide, colours fade and the search box keeps its cursor. Give an element a different `data-key` when you want it swapped so its entrance animation plays.
- **Tooltips** are driven by `data-tip="id"` on a mark; the chart's `model` registers what each id says.

## The rules (all in `js/model/model.js`)

| | |
|---|---|
| State value | Unweighted mean of that state's district values |
| All-district average | Mean of every district in India that has a value |
| Rank | 1 = highest value, among the places currently shown |
| All-India rank | A district's rank among all districts in India |
| Colour bands | Five bands with equal numbers of places (quintiles of what is shown) |
| Automatic palette | Blue; orange when a higher value is worse (`w: true` on the indicator) |
| States filter | Nothing ticked means every state is included |
| Districts filter | Every district starts ticked; "Clear selection" unticks all. Changing the states resets it |
| Bars | Start at zero; the first 40 rows show until "Show all" |
| Trend line | Least-squares fit; r is the Pearson correlation |

## Data

`data/nfhs5-data.js` sets one object:

```
NFX_DATA = {
  W, H       size of the drawing space the shapes use
  states[]   { c: code, n: name, d: SVG path, bb: [x0, y0, x1, y1], x, y: label point }     36 states / UTs
  geos[]     { s: state index, n: name, d, bb, x, y }                                       724 district shapes
  dists[]    { s: state index, n: name, g: index into geos, or -1 }                         706 survey districts
  inds[]     { id, n: name, grp: subject, w: true when higher is worse, v: [one value per district, null = missing] }   16 indicators
}
```

To use other data, produce the same shape. To add an indicator, add one entry to `inds` with a value for each district in `dists` order.

Sources used for this build:

- Survey values: NFHS-5 district fact sheets (IIPS / MoHFW), taken from the open compilation at <https://github.com/SaiSiddhardhaKalla/NFHS>.
- Boundaries: <https://github.com/udit-001/india-maps-data>, simplified for the web.

## Before this goes live

- **Map boundaries** come from an open dataset. Replace them with the Survey of India-approved boundary file.
- **Data licence.** Neither source repository states a licence. Confirm reuse terms, or load the values from your own source (the header in your current site says NDAP).
- **Survey name.** The page says NFHS-5 because that is the data loaded. If the product is to be labelled NFHS-6, change `js/components/header.js` and `survey`, `period`, `sourceText` in `js/config/palettes.js` together with the data.
- **Byline** is a placeholder: `byline` in `js/config/palettes.js`.
- **Newer districts.** The map has 724 district shapes; the survey has 706 districts. Districts formed after the survey's list show as "No data". Delhi's 11 survey districts share one map shape.
- **Scatter colours.** Points are coloured by state only when up to three states are selected.
