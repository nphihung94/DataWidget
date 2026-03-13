# Tech Stack — Vibe Widget Library

## Core Stack

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| Structure | Pure HTML5 | No build tools, CDN-only delivery |
| Styling | CSS3 (custom, no frameworks) | Lightweight, no Tailwind/Bootstrap dependency |
| Behavior | jQuery 3.x | User-specified; widget factory pattern |
| Charts | Chart.js 4.x (CDN) | MIT, 11KB gzipped, built-in update/click API |
| Table | Custom lightweight table | Full drill-down control, no DataTables overhead |

## Architecture Pattern

- **jQuery Widget Factory** (`$.widget`) for all widgets — stateful, lifecycle hooks, event system
- **IIFE namespace**: `$.fn.vibeWidget` → widgets under `$.vibe` namespace
- **No build tools** — single concatenated JS file + CSS file for distribution
- **CDN dependencies only**: jQuery 3.x, Chart.js 4.x

## Widget API Surface

```js
// Init
$('#container').vibeWidget({ endpoint: '/api/data', view: 'table' });

// Methods
$('#container').vibeWidget('refresh');
$('#container').vibeWidget('setView', 'pie');
$('#container').vibeWidget('getData');
$('#container').vibeWidget('destroy');

// Events (callbacks + DOM events)
onViewChanged(view) | onDataUpdate(data) | onDrillDown(level, filters)
```

## File Structure

```
src/
├── core/
│   ├── widget-base.js          # Base widget class, event system, AJAX
│   ├── data-processor.js       # Aggregation, group-by, filter logic
│   └── filter-manager.js       # Time filter + nested dimension filters
├── views/
│   ├── view-table.js           # Table view with drill-down
│   ├── view-pie-chart.js       # Pie chart (Chart.js)
│   ├── view-line-chart.js      # Line chart (Chart.js)
│   └── view-bar-chart.js       # Bar chart (Chart.js)
├── ui/
│   ├── axis-selector.js        # X/Y axis property picker
│   ├── filter-panel.js         # Time + dimension filter UI
│   ├── drill-breadcrumb.js     # Drill-down breadcrumb navigation
│   └── transaction-modal.js    # Cell click → transaction detail modal
├── styles/
│   └── vibe-widget.css         # All styles
└── vibe-widget.js              # Entry point, exports
```

## Dependencies (CDN)

```html
<link rel="stylesheet" href="vibe-widget.css">
<script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
<script src="vibe-widget.js"></script>
```
