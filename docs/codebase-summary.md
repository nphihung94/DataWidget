# Vibe Widget Library — Codebase Summary

**Version:** 1.0.0
**Last Updated:** 2026-03-13
**Stack:** Pure HTML5 + CSS3 + jQuery 3.x + Chart.js 4.x
**Build:** No build tools required (single-file concatenation)

---

## Project Overview

The Vibe Widget Library is a standalone jQuery widget for visualizing and interacting with transactional financial data. It provides four interactive view modes (table, pie, line, bar charts), drill-down navigation, filtering (time range + dimensions), and detail panels with transaction-level drill access.

**Core Features:**
- Multi-view data visualization (table, pie, line, bar charts)
- Hierarchical drill-down with breadcrumb navigation
- Time range and dimension-based filtering
- Automatic aggregation and grouping of raw transaction data
- Responsive design (adapts to container width)
- Zero external dependencies beyond jQuery and Chart.js (both CDN)

---

## Directory Structure

```
.
├── src/                          # Source modules (load order matters)
│   ├── core/                     # Data processing & filtering logic
│   │   ├── data-processor.js     # Stateless utility: grouping, aggregation
│   │   ├── filter-manager.js     # Per-widget filter state management
│   │   └── widget-base.js        # jQuery widget factory registration
│   ├── ui/                       # UI components (non-view)
│   │   ├── axis-selector.js      # X/Y axis property picker dropdown
│   │   ├── filter-panel.js       # Time + dimension filter UI
│   │   ├── drill-breadcrumb.js   # Breadcrumb navigation for drill-down
│   │   ├── transaction-modal.js  # Detail panel overlay for transactions
│   │   └── insight-bar.js        # Statistics bar (sum, avg, count, min, max)
│   ├── views/                    # View renderers (pluggable architecture)
│   │   ├── view-table.js         # Table view with drill access
│   │   ├── view-pie-chart.js     # Pie/donut chart (Chart.js)
│   │   ├── view-line-chart.js    # Line chart (Chart.js)
│   │   └── view-bar-chart.js     # Bar chart (Chart.js)
│   ├── styles/                   # Styling
│   │   └── vibe-widget.css       # All component styles (BEM naming)
│   └── vibe-widget.js            # Assembly: wires all modules together
├── demo/                         # Demo & documentation pages
│   ├── index.html                # Full documentation page with examples
│   ├── playground.html           # CSV playground for live testing
│   ├── demo-styles.css           # Shared demo styling
│   └── demo-mock-data.js         # Shared mock dataset for examples
├── dist/                         # Generated artifacts (post-build)
│   ├── vibe-widget.js            # Concatenated JS output
│   └── vibe-widget.css           # CSS output
├── build.sh                      # Build script (bash)
├── CLAUDE.md                     # Development instructions
├── AGENTS.md                     # Team agent roles
└── docs/                         # Documentation
    ├── tech-stack.md             # Stack rationale & APIs
    ├── design-guidelines.md       # Design tokens & component specs
    ├── codebase-summary.md        # This file
    ├── system-architecture.md     # Module hierarchy & data flow
    └── code-standards.md          # Naming, patterns, style

```

---

## Module Dependency Graph

**Load Order (enforced by build.sh):**

```
1. data-processor.js          (No dependencies)
   ↓
2. filter-manager.js          (Uses: VibeDataProcessor)
   ↓
3. widget-base.js             (Uses: FilterManager, jQuery UI)
   ↓
4. view-*.js                  (Each uses: widget-base, VibeDataProcessor)
   ├── view-table.js
   ├── view-pie-chart.js
   ├── view-line-chart.js
   └── view-bar-chart.js
   ↓
5. ui/*.js                    (Each uses: widget-base, VibeFilterManager)
   ├── axis-selector.js
   ├── filter-panel.js
   ├── drill-breadcrumb.js
   ├── transaction-modal.js
   └── insight-bar.js
   ↓
6. vibe-widget.js             (Assembly: wires all above into $.vibe.dataWidget)
```

**Critical Constraint:** `vibe-widget.js` MUST load last. It extends `$.vibe.dataWidget.prototype` to wire UI components.

---

## API Surface

### Widget Initialization

```javascript
// Via jQuery
$('#container').vibeWidget(options);

// Options
{
  endpoint: '/api/data',           // AJAX URL (fetches raw transaction array)
  dataset: [...] or 'csv...',      // Direct data array OR CSV string (skips AJAX)
  xAxis: 'category',               // Dimension property name (auto-detected if missing)
  yAxis: 'amount',                 // Metric property name (auto-detected if missing)
  view: 'table',                   // Initial view ('table'|'pie'|'line'|'bar')
  size: 'lg',                      // Container size ('sm'|'md'|'lg')
  title: 'Data Widget',            // Toolbar title
  filters: {                       // Initial filter state
    timeRange: { preset: 'all' }
  },
  onViewChanged: fn(view),         // Callback on tab switch
  onDataUpdate: fn(data),          // Callback on filter change
  onDrillDown: fn(level, filters)  // Callback on drill
}
```

### Widget Methods

```javascript
$('#widget').vibeWidget('refresh');           // Reload data from endpoint
$('#widget').vibeWidget('setView', 'pie');    // Switch view
$('#widget').vibeWidget('getData');           // Get current filtered data
$('#widget').vibeWidget('destroy');           // Clean up instance
```

### Events

The widget fires DOM events and callbacks:

- `vibeViewChanged.vibeWidget` — user switched tabs
- `vibeDataUpdate.vibeWidget` — data refreshed or filters applied
- `vibeDrillDown.vibeWidget` — user drilled into a row

---

## Core Classes & Responsibilities

### 1. VibeDataProcessor (stateless utility)

**Location:** `src/core/data-processor.js`
**Exposes:** `window.VibeDataProcessor`

Stateless functions for data transformation:

| Method | Input | Output | Use Case |
|--------|-------|--------|----------|
| `detectResponseShape(data)` | Array | `'raw'\|'aggregated'` | Auto-detect API format |
| `groupBy(data, property, yAxis)` | Array, string, string | Array of groups | Group transactions by dimension |
| `aggregate(txns, metric, field)` | Array, string, string | Number | Compute sum/avg/min/max |
| `applyFilters(data, filters)` | Array, object | Array | Filter by time range + dimensions |
| `detectPropertyTypes(data)` | Array | `{dimensions, metrics}` | Infer dimension/metric properties |
| `computeInsights(data, yAxis)` | Array, string | Object | Calculate statistics for insight bar |
| `parseCSV(csvString)` | String (CSV format) | Array of objects | Parse CSV string to JSON; numeric coercion |
| `autoDetectAxes(dataset)` | Array | `{xAxis, yAxis}` | Detect sensible axis defaults; prefers date/time keys for xAxis |
| `_parseCSVLine(line)` | String (CSV line) | Array of strings | Parse single CSV line (handles quoted fields, escaped quotes) |

**No state.** Pure functions. Enables testability and reuse.

### 2. VibeFilterManager (per-widget instance)

**Location:** `src/core/filter-manager.js`
**Exposes:** `window.VibeFilterManager`

Manages filter state (time range + dimension values). Fires change events.

**State Shape:**
```javascript
{
  timeRange: { preset: '7d'|'30d'|'90d'|'all'|'custom', from: ISO, to: ISO },
  dimensions: { propertyName: [value1, value2, ...], ... }
}
```

**Key Methods:**
- `setTimeRange(preset, customDates)` — Update time range, fire onChange
- `addDimensionFilter(property, value)` — Add dimension value to filter
- `removeDimensionFilter(property, value)` — Remove dimension value
- `clearAll()` — Reset to defaults
- `getActiveFilters()` — Return current state
- `hasActiveFilters()` — Boolean check

### 3. $.vibe.dataWidget (jQuery widget)

**Location:** `src/core/widget-base.js`
**Registration:** `$.widget('vibe.dataWidget', { ... })`

The main widget. Extends jQuery UI widget factory.

**Key Methods:**
- `_create()` — Build DOM shell, initialize state
- `_init()` — Fetch data and render
- `_loadData()` — AJAX fetch or use dataset option
- `_processData()` — Apply filters, group by axis, detect metrics
- `_render()` — Delegate to active view renderer
- `_updateActiveTab(viewName)` — Highlight tab, dispatch event
- `destroy()` — Clean up listeners, remove DOM

**DOM Hierarchy:**
```
.vibe-widget (root)
├── .toolbar
│   ├── .toolbar__title
│   ├── .tab (table|pie|line|bar buttons)
│   ├── .vw-refresh-btn
│   └── .axis-dropdown
│       ├── .vw-axis-btn
│       └── .axis-dropdown-panel (hidden until opened)
├── .vw-insight-bar (hidden initially)
├── .vw-insight-panel (insight details)
├── .vw-filter-bar (hidden initially)
├── .breadcrumb-bar (hidden initially)
├── .drill-context-bar (hidden initially)
├── .vw-content-area (active view renders here)
└── .footer (pagination, export)
```

### 4. View Renderers (pluggable)

**Location:** `src/views/view-*.js`

Each view exposes a class implementing a render interface:

```javascript
function VibeTableView() { }
VibeTableView.prototype.render = function(container, data, options) { ... }
VibeTableView.prototype.destroy = function() { ... }
```

The widget stores instances in `this._views = { table, pie, line, bar }` and calls `_views[viewName].render(...)` on tab switch.

| View | File | Chart Library | Drill Access |
|------|------|----------------|--------------|
| Table | `view-table.js` | N/A (HTML) | Yes, per-row |
| Pie | `view-pie-chart.js` | Chart.js 4.x | No, segment click displays modal |
| Line | `view-line-chart.js` | Chart.js 4.x | No, tooltip on hover |
| Bar | `view-bar-chart.js` | Chart.js 4.x | No, segment click displays modal |

### 5. UI Components (child widgets)

**Location:** `src/ui/*.js`

Non-view widgets wired on first data load:

| Component | File | Purpose | Lifecycle |
|-----------|------|---------|-----------|
| Axis Selector | `axis-selector.js` | X/Y dimension picker | Wired post-data-load, survives re-render |
| Filter Panel | `filter-panel.js` | Time + dimension filter chips | Wired post-data-load, updates on dataset change |
| Drill Breadcrumb | `drill-breadcrumb.js` | Drill-down level breadcrumb | Shown only during drill state |
| Transaction Modal | `transaction-modal.js` | Detail panel overlay | Created once, reused for all drills |
| Insight Bar | `insight-bar.js` | Sum/avg/min/max statistics | Wired post-data-load, updates on filter change |

---

## Data Flow

### Initial Load

```
HTML: <div id="container"></div>
      $('container').vibeWidget({ endpoint: '/api/data' or dataset: csvString or [...] })
                          ↓
    widget._create()           Build DOM shell, init state
                          ↓
    widget._init()             Call _loadData()
                          ↓
    [If CSV string]
    VibeDataProcessor.parseCSV() Parse CSV → array of objects
                          ↓
    [If AJAX endpoint]
    AJAX GET /api/data         Fetch raw transactions
                          ↓
    widget._processData()       Auto-detect axes if needed, group by xAxis, apply filters
                          ↓
    widget._wireUIComponents() Create AxisSelector, FilterPanel, InsightBar
                          ↓
    widget._render()           Delegate to active view (e.g., VibeTableView)
                          ↓
    Render table/chart to DOM
```

### Filter Change

```
User clicks filter chip
      ↓
VibeFilterPanel fires onChange()
      ↓
widget._onFilterChange()
      ↓
VibeDataProcessor.applyFilters(rawData, newFilters)
      ↓
widget._processData()    Re-group, re-aggregate
      ↓
widget._render()         Re-render active view
      ↓
Insight bar updates
```

### View Change

```
User clicks tab (e.g., pie)
      ↓
widget._updateActiveTab('pie')
      ↓
widget._render()
      ↓
this._views['pie'].render(container, data, options)
      ↓
Chart.js renders pie chart
```

---

## Build Process

**Script:** `build.sh`

1. **Concatenate JS modules in dependency order:**
   - All files from `src/core/`, then `src/views/`, then `src/ui/`, then `src/vibe-widget.js`
   - Outputs to `dist/vibe-widget.js`

2. **Copy CSS:**
   - `src/styles/vibe-widget.css` → `dist/vibe-widget.css`

3. **Output Summary:**
   - Reports file sizes and timestamps

**Usage:**
```bash
bash build.sh
# Generates:
#  dist/vibe-widget.js  (all modules)
#  dist/vibe-widget.css
```

**No minification, transpilation, or bundling.** Designed for CDN delivery as-is.

---

## File Size Targets

| File | Size | Rationale |
|------|------|-----------|
| vibe-widget.js | < 50 KB | Single file delivery |
| vibe-widget.css | < 20 KB | No framework overhead |
| Chart.js (CDN) | ~11 KB (gzipped) | Chart rendering |
| jQuery (CDN) | ~85 KB (gzipped) | DOM manipulation |

**Total browser payload: ~150 KB (all assets gzipped)**

---

## Key Design Decisions

1. **jQuery Widget Factory** — Standardized lifecycle, built-in event system
2. **No build tools** — Ship raw concatenated modules for CDN simplicity
3. **Pluggable views** — New chart types can be added without modifying core
4. **Stateless processor** — Data transformations are pure functions (testable)
5. **Per-widget filter state** — Multiple widget instances don't interfere
6. **Drill-down via breadcrumb** — Clear navigation model, no modal stack
7. **Transaction modal reuse** — Single modal instance, cleared/reused per drill
8. **XSS protection** — All user input sanitized using `.text()` not `.html()` (fixes in view-table.js, view-pie-chart.js, filter-panel.js, insight-bar.js)

---

## Dependencies

### Runtime (required)

| Library | Version | CDN | Size (gzipped) | Use |
|---------|---------|-----|----------------|-----|
| jQuery | 3.7.1 | code.jquery.com | ~85 KB | DOM, events |
| jQuery UI (widget factory) | 1.13+ | Embedded in jQuery 3.7 | — | Widget lifecycle |
| Chart.js | 4.4.0 | jsdelivr.net | ~11 KB | Chart rendering |

### Development (optional)

- bash — for `build.sh`
- (No linters, bundlers, or transpilers required)

---

## Testing & Quality

**Current State:** No automated tests in codebase (v1.0.0).

**Manual QA:**
- Demo page (`demo/index.html`) exercises all views and filters
- Browser console logs data flow events
- Visual inspection of responsive behavior across breakpoints

---

## Performance Notes

- **Data grouping:** O(n) per groupBy call (linear scan + aggregation)
- **Filter application:** O(n) per applyFilters call (linear scan with property checks)
- **View rendering:** Depends on view type
  - Table: O(n) DOM element creation
  - Charts: O(n) data processing, then Chart.js handles rendering
- **Memory:** One data copy per widget instance (raw + processed)

**Optimization opportunities:**
- Lazy render off-screen rows (virtual scroll for large tables)
- Memoize groupBy results between renders
- Debounce filter changes to avoid cascading renders

---

## Troubleshooting

| Issue | Likely Cause | Solution |
|-------|-----------|----------|
| Widget not rendering | Missing jQuery or jQuery UI | Ensure jQuery 3.x loaded before vibe-widget.js |
| Charts blank | Chart.js not loaded | Verify CDN script tag in HTML head |
| Drill modal stuck | Modal.close() error | Check browser console for exceptions |
| Data not filtering | Filter state not applied | Verify VibeDataProcessor.applyFilters() is called |
| Axis selector empty | No metrics detected | Ensure data has numeric fields for yAxis |

---

## Future Enhancements

- TypeScript definitions for better IDE support
- Unit tests (Jest or similar)
- Virtual scrolling for large datasets (1M+ rows)
- CSV/Excel export functionality
- Custom color palettes per chart
- Dark mode support
- Accessibility audit & ARIA improvements
