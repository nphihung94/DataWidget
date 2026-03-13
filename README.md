# Vibe Widget Library

A self-contained jQuery plugin that transforms raw transaction arrays into interactive data visualisations — table, pie, bar & line charts in one component. No build step required.

---

## Features

| Feature | Description |
|---------|-------------|
| **4 view types** | Table, Pie/Donut, Line, Bar chart |
| **Inline table search** | Live text filter across all grouped rows (debounced) |
| **Time-range filters** | 7d / 30d / 90d / custom date presets |
| **Dimension filters** | Add/remove multi-value dimension chips |
| **Drill-down** | Click a table row to drill into grouped data |
| **Transaction modal** | Click a value cell → detail popup with field grouping + sub-table search |
| **Axis selector** | Switch X/Y axes at runtime via toolbar dropdown |
| **Insight bar** | KPI chips: total, avg, count, top category, success rate |
| **CSV input** | Pass raw CSV string as `dataset` — auto-parsed |
| **Auto-axis detection** | Axes auto-detected from column types when not specified |
| **SM / MD / LG sizes** | Responsive `data-size` attribute |
| **CSV Playground** | Upload any CSV file and preview the widget live |

---

## Dependencies

```html
<script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
<script src="https://code.jquery.com/ui/1.13.2/jquery-ui.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
<!-- Optional: only needed for the CSV Playground page -->
<script src="https://cdn.jsdelivr.net/npm/papaparse@5/papaparse.min.js"></script>
```

---

## Quick Start

### 1. Include files (in order)

```html
<link rel="stylesheet" href="src/styles/vibe-widget.css">

<!-- Core -->
<script src="src/core/data-processor.js"></script>
<script src="src/core/filter-manager.js"></script>
<script src="src/core/widget-base.js"></script>

<!-- Views -->
<script src="src/views/view-table.js"></script>
<script src="src/views/view-pie-chart.js"></script>
<script src="src/views/view-line-chart.js"></script>
<script src="src/views/view-bar-chart.js"></script>

<!-- UI components -->
<script src="src/ui/axis-selector.js"></script>
<script src="src/ui/filter-panel.js"></script>
<script src="src/ui/drill-breadcrumb.js"></script>
<script src="src/ui/transaction-modal.js"></script>
<script src="src/ui/insight-bar.js"></script>

<!-- Entry point (load last) -->
<script src="src/vibe-widget.js"></script>
```

### 2. Add a container

```html
<div id="my-widget"></div>
```

### 3. Initialise

```js
$('#my-widget').dataWidget({
  dataset: transactions,   // Array of objects OR CSV string
  xAxis:   'category',     // Group-by dimension
  yAxis:   'amount',       // Numeric measure to aggregate
  view:    'table',        // 'table' | 'pie' | 'line' | 'bar'
  size:    'lg',           // 'sm' | 'md' | 'lg'
  title:   'Revenue Overview'
});
```

---

## Data Input Formats

### Array of objects (standard)

```js
var transactions = [
  { id: 'TXN-001', date: '2026-03-01', category: 'Food', amount: 150000, status: 'completed' },
  { id: 'TXN-002', date: '2026-03-02', category: 'Travel', amount: 890000, status: 'pending' }
];

$('#widget').dataWidget({ dataset: transactions, xAxis: 'category', yAxis: 'amount', view: 'bar' });
```

### CSV string (auto-parsed)

```js
var csv = 'category,amount,status\nFood,150000,completed\nTravel,890000,pending';

$('#widget').dataWidget({ dataset: csv, view: 'pie' });
// xAxis/yAxis auto-detected from column types when not specified
```

### Remote endpoint

```js
$('#widget').dataWidget({ endpoint: '/api/transactions', xAxis: 'region', yAxis: 'amount', view: 'bar' });
```

---

## API Reference

### Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `dataset` | Array \| String | `null` | JSON array of objects, or CSV string |
| `endpoint` | String | `null` | URL to fetch JSON data (alternative to `dataset`) |
| `xAxis` | String | `'category'` | Column to group/aggregate on (dimension) |
| `yAxis` | String | `'amount'` | Column to sum/measure (numeric) |
| `view` | String | `'table'` | View type: `table`, `pie`, `line`, `bar` |
| `size` | String | `'md'` | Widget size: `sm`, `md`, `lg` |
| `title` | String | `''` | Heading shown in widget header |
| `filters` | Object | `{}` | Initial filter state — e.g. `{ timeRange: { preset: '30d' } }` |
| `onViewChanged` | Function | `null` | Callback fired when view type switches |
| `onDataUpdate` | Function | `null` | Callback fired after data is processed |
| `onDrillDown` | Function | `null` | Callback fired when user drills into a row group |

### Methods

```js
// Update an option after init — triggers re-render
$('#widget').dataWidget('option', 'size', 'lg');
$('#widget').dataWidget('option', 'dataset', newRows);
$('#widget').dataWidget('option', 'view', 'pie');

// Tear down widget and release all resources
$('#widget').dataWidget('destroy');

// Reload data (useful after endpoint changes)
$('#widget').dataWidget('refresh');
```

### Events

```js
$('#widget').on('vibedatawidgetviewchange', function(e, data) {
  console.log('View changed to:', data.view);
});

$('#widget').on('vibedatawidgetdrilldown', function(e, data) {
  console.log('Drilled into:', data.stack);
});
```

---

## View Types

### Table

Groups rows by `xAxis`, displays aggregated columns (count, total, avg). Features:
- **Column sort** — click any header
- **Pagination** — 25 / 50 / 100 rows per page
- **Inline search** — live text filter across all visible columns
- **Drill-down** — click the key column to drill into a group
- **Transaction modal** — click a value column to open detail popup

```js
$('#w').dataWidget({ dataset: data, xAxis: 'merchant', yAxis: 'amount', view: 'table', size: 'lg' });
```

### Pie / Donut

```js
$('#w').dataWidget({ dataset: data, xAxis: 'category', yAxis: 'amount', view: 'pie', size: 'md' });
```

### Line

Best with a date column as `xAxis`.

```js
$('#w').dataWidget({ dataset: data, xAxis: 'date', yAxis: 'amount', view: 'line', size: 'sm' });
```

### Bar

```js
$('#w').dataWidget({
  dataset: data, xAxis: 'region', yAxis: 'amount', view: 'bar', size: 'md',
  filters: { timeRange: { preset: '30d' } }
});
```

---

## Filtering

### Time-range presets

Available presets: `7d`, `30d`, `90d`, `all`, `custom`.

```js
// Via options at init
$('#w').dataWidget({ filters: { timeRange: { preset: '30d' } } });

// Custom date range
$('#w').dataWidget({ filters: { timeRange: { preset: 'custom', from: '2026-01-01', to: '2026-03-31' } } });
```

### Dimension filters

Applied via the **+ Add filter** button in the widget's filter bar. Filters are AND-combined across dimensions, OR-combined within a dimension.

---

## Transaction Detail Modal

Clicking a value cell in table view opens a modal popup with:
- **Header** — avatar initials, merchant name, transaction ID
- **Grouped fields** — Financial / Details / Dates / Other sections
- **Sub-table** — all transactions in the group (up to 50), with live search

---

## Auto-Axis Detection

When `xAxis` / `yAxis` are not set (or don't match data columns), the widget auto-detects:
- **xAxis**: first column whose name contains `date` or `time`; falls back to first string column
- **yAxis**: first numeric column

```js
// Minimal — axes auto-detected from CSV columns
$('#w').dataWidget({ dataset: csvString, view: 'bar' });
```

---

## CSV Playground

Open `demo/playground.html` in a browser to:
1. Drop a `.csv` file or click to browse
2. Configure X/Y axes from detected columns
3. Select view type and size
4. Click **Render Widget** to preview

---

## Project Structure

```
src/
├── core/
│   ├── data-processor.js      # Grouping, filtering, sorting, pagination, CSV parsing
│   ├── filter-manager.js      # Filter state management
│   └── widget-base.js         # jQuery UI widget base ($.widget)
├── views/
│   ├── view-table.js          # Table renderer with search + drill-down
│   ├── view-pie-chart.js      # Pie/donut chart via Chart.js
│   ├── view-line-chart.js     # Line chart via Chart.js
│   └── view-bar-chart.js      # Bar chart via Chart.js
├── ui/
│   ├── axis-selector.js       # X/Y axis switcher dropdown
│   ├── filter-panel.js        # Time range + dimension filter bar
│   ├── drill-breadcrumb.js    # Drill-down breadcrumb navigation
│   ├── transaction-modal.js   # Transaction detail popup
│   └── insight-bar.js         # KPI insight chips
├── styles/
│   └── vibe-widget.css        # All styles (CSS custom properties, scoped to .vibe-widget)
└── vibe-widget.js             # Assembly entry — wires all modules, extends $.widget

demo/
├── index.html                 # Documentation & live examples page
├── playground.html            # CSV upload playground
├── demo-styles.css            # Demo page styles
└── demo-mock-data.js          # Shared 90-row mock dataset

docs/                          # Project documentation
tests/                         # Jest test suite
```

---

## Data Flow

```
dataset (Array | CSV string | endpoint)
        │
        ▼
  _loadData()          ← CSV string → VibeDataProcessor.parseCSV()
        │                endpoint → $.ajax()
        ▼
  _processData()       ← apply drill-stack filters
        │                apply filter-manager state (time range + dimensions)
        │                auto-detect axes if columns missing
        │                groupBy(xAxis) → aggregated rows
        ▼
  _render()            ← select view renderer (table / pie / line / bar)
        │
        ▼
  View renderer        ← table: search → sort → paginate → draw
                         charts: labels + values → Chart.js
```

---

## Browser Support

ES5-compatible. Works in all modern browsers and IE11+. No transpilation required.

---

## License

MIT
