# Vibe Widget Library — System Architecture

**Version:** 1.0.0
**Last Updated:** 2026-03-13
**Architecture Pattern:** jQuery Widget Factory with pluggable views

---

## Architecture Overview

The Vibe Widget Library uses a **layered modular architecture** with clear separation of concerns:

```
┌─────────────────────────────────────────────────────────┐
│                    Presentation Layer                    │
│  (Views + UI Components: table, charts, modals, filters) │
└─────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────┐
│                    Widget Core Layer                     │
│     (jQuery widget factory, lifecycle, state mgmt)       │
└─────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────┐
│                   Data & Filter Layer                    │
│   (VibeDataProcessor, VibeFilterManager: stateless ops)  │
└─────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────┐
│                    Transport Layer                       │
│         (AJAX via jQuery, or direct dataset)             │
└─────────────────────────────────────────────────────────┘
```

---

## Layer Responsibilities

### 1. Transport Layer

**Purpose:** Fetch or receive data

**Components:**
- AJAX fetch from endpoint (widget-base.js: `_loadData()`)
- Direct dataset array (widget-base.js: `dataset` option — JSON array)
- CSV string parsing (widget-base.js: `dataset` option — CSV format)

**Responsibility:**
- Parse CSV string to JSON (if `dataset` is a string)
- Normalize response shape (detect 'raw' vs 'aggregated')
- Store raw data in widget instance
- Error handling & retry logic

**API Contract:**
```javascript
// Option 1: Endpoint response (array of objects)
[
  { date: '2026-01-15', category: 'APAC', amount: 1250, merchant: 'Vendor A', ... },
  { date: '2026-01-15', category: 'EMEA', amount: 890, merchant: 'Vendor B', ... },
  ...
]

// Option 2: CSV string (auto-parsed to JSON)
"date,category,amount,merchant\n2026-01-15,APAC,1250,Vendor A\n2026-01-15,EMEA,890,Vendor B\n..."

// Option 3: Pre-aggregated array (same as option 1 shape)
[
  { category: 'APAC', total: 5000, count: 50, ... },
  { category: 'EMEA', total: 3200, count: 32, ... }
]
```

---

### 2. Data & Filter Layer

**Purpose:** Transform and filter raw data

**Components:**

#### VibeDataProcessor (stateless utility)
- `groupBy(data, property, yAxis)` — Aggregate transactions by dimension
- `aggregate(txns, metric, field)` — Sum, average, min, max
- `applyFilters(data, filters)` — Filter by time range + dimension values
- `detectPropertyTypes(data)` — Auto-detect numeric (metrics) vs string (dimensions) properties
- `computeInsights(data, yAxis)` — Calculate statistics (sum, avg, count, min, max)
- `parseCSV(csvString)` — Parse CSV string → array of objects with numeric coercion
- `autoDetectAxes(dataset)` — Detect sensible xAxis/yAxis defaults; prefers date/time keys for xAxis

#### VibeFilterManager (per-widget instance)
- Maintains filter state: time range + dimension selections
- Fires `onChange()` callback on any filter change
- Methods: `setTimeRange()`, `addDimensionFilter()`, `removeDimensionFilter()`, `clearAll()`

**Data Flow in This Layer:**

```
Raw Data Array
      ↓
[Optional] applyFilters(data, filters)  ← Time range + dimension filters
      ↓
[Optional] groupBy(data, xAxis, yAxis)  ← Aggregate by dimension
      ↓
Processed Data Array (ready for view rendering)
      ↓
[Optional] computeInsights(data, yAxis) ← Stats for insight bar
```

**Key Insight:** Processor functions are **pure** (no side effects). Same input always yields same output. Enables:
- Easy testing (no mocks needed)
- Reuse in different contexts
- Deterministic caching (future optimization)

---

### 3. Widget Core Layer

**Purpose:** Coordinate lifecycle, state, and view rendering

**Component:** `$.vibe.dataWidget` (jQuery widget)

**Responsibilities:**
- Build and manage DOM shell
- Coordinate data loading → processing → rendering
- Switch between views (table, pie, line, bar)
- Handle tab clicks and axis changes
- Clean up on destroy

**Lifecycle Hooks:**

```
_create()          ← Widget instantiated
  ├── Build DOM shell
  ├── Initialize state (empty data, current view, filters)
  └── Bind tab events

_init()            ← jQuery calls after DOM ready
  └── Call _loadData()

_loadData()        ← Fetch/assign data
  ├── AJAX GET endpoint OR use this.options.dataset
  ├── Parse CSV string (if dataset is string) via VibeDataProcessor.parseCSV()
  ├── Normalize response shape
  └── Call _processData()

_processData()     ← Transform data
  ├── Auto-detect xAxis/yAxis if not in dataset via VibeDataProcessor.autoDetectAxes()
  ├── Apply filters via VibeDataProcessor.applyFilters()
  ├── Group by xAxis via VibeDataProcessor.groupBy()
  ├── Detect metrics via VibeDataProcessor.detectPropertyTypes()
  ├── Call _wireUIComponents() [first time only]
  └── Call _render()

_wireUIComponents() ← Create UI widgets [first render only]
  ├── Create VibeAxisSelector (dropdown)
  ├── Create VibeFilterPanel (time + dimension filters)
  ├── Create VibeInsightBar (statistics)
  └── Update properties on re-render

_render()          ← Delegate to active view
  └── this._views[this.currentView].render(container, data, options)

_updateActiveTab() ← User clicked tab
  ├── Update this.currentView
  ├── Highlight tab UI
  ├── Call _render()
  └── Fire vibeViewChanged event

_onFilterChange()  ← Filter changed (from VibeFilterManager)
  ├── Call _processData()
  ├── Call _render()
  └── Update VibeFilterPanel, VibeInsightBar

_onAxisChange()    ← User changed X/Y axis
  ├── Update this.options.xAxis / yAxis
  ├── Call _processData()
  └── Call _render()

destroy()          ← Cleanup
  ├── Destroy all UI components
  ├── Abort XHR if pending
  └── Remove DOM
```

**State Shape:**

```javascript
this.element        // jQuery wrapper of root .vibe-widget
this.currentView    // 'table' | 'pie' | 'line' | 'bar'
this.rawData        // [{ ... }, ...] from endpoint/dataset
this.processedData  // [{ ... }, ...] after filters & grouping
this.drillStack     // [{ filters, level }, ...] for drill-down navigation

this.filterManager  // VibeFilterManager instance
this._views         // { table, pie, line, bar } view renderer instances
this._axisSelector  // VibeAxisSelector instance
this._filterPanel   // VibeFilterPanel instance
this._insightBar    // VibeInsightBar instance
this.breadcrumb     // VibeDrillBreadcrumb instance
this.modal          // VibeTransactionModal instance
```

---

### 4. Presentation Layer

**Purpose:** Render data in user-facing formats

**Components:**

#### View Renderers (pluggable)

Each view implements: `render(container, data, options)` and `destroy()`

| View | File | Technology | Responsiveness |
|------|------|-----------|-----------------|
| Table | `view-table.js` | HTML + CSS | Flex layout, scrollable |
| Pie | `view-pie-chart.js` | Chart.js 4.x | Responsive canvas, donut hole |
| Line | `view-line-chart.js` | Chart.js 4.x | Responsive canvas, smooth curves |
| Bar | `view-bar-chart.js` | Chart.js 4.x | Responsive canvas, stacked/grouped |

**Rendering Pipeline:**

```
processedData = [
  { key: 'APAC', total: 5000, count: 50, transactions: [...] },
  { key: 'EMEA', total: 3200, count: 32, transactions: [...] }
]

View Renderer:
  ├── Extract chart-friendly format: { labels: ['APAC', 'EMEA'], datasets: [...] }
  ├── Configure Chart.js options (colors, legend, tooltips, etc.)
  ├── Render to canvas / HTML
  └── Attach click/hover listeners (for modals, drill)
```

#### UI Components (non-view widgets)

| Component | File | Scope | User Interaction |
|-----------|------|-------|------------------|
| Axis Selector | `axis-selector.js` | Dropdown panel | Select X/Y dimensions/metrics |
| Filter Panel | `filter-panel.js` | Horizontal bar | Time presets, dimension chips, clear |
| Drill Breadcrumb | `drill-breadcrumb.js` | Horizontal bar | Navigate drill hierarchy, reset |
| Transaction Modal | `transaction-modal.js` | Overlay | View transaction details, close (Esc/click outside) |
| Insight Bar | `insight-bar.js` | Horizontal bar | Display sum/avg/count/min/max |

---

## Data Flow Diagrams

### Full Load → Render Cycle

```
User: <div id="widget"></div>
      .vibeWidget({ endpoint: '/api/data' or dataset: csvString or [...], xAxis?, yAxis? })

[1] Transport Layer
    ├─ [If endpoint] XHR GET /api/data → Response: [{ region, amount }, ...]
    ├─ [If CSV string] VibeDataProcessor.parseCSV(csvString) → [{ region, amount }, ...]
    └─ [If array] Use as-is: [{ region, amount }, ...]

[2] Widget Core (store raw)
    └─ this.rawData = [...]

[3] Data Layer (auto-detect axes if needed)
    ├─ [If xAxis/yAxis keys don't exist in data]
    │  └─ VibeDataProcessor.autoDetectAxes(rawData) → { xAxis, yAxis }
    │     └─ Updates this.options.xAxis, this.options.yAxis
    └─ Continue...

[4] Data Layer (process)
    ├─ VibeDataProcessor.applyFilters(rawData, {})  [none initially]
    │  └─ Filtered: [...]
    ├─ VibeDataProcessor.groupBy(filtered, 'region', 'amount')
    │  └─ Grouped: [{ key: 'APAC', total, count, transactions }, ...]
    └─ this.processedData = [...]

[5] Widget Core (wire UI)
    ├─ VibeAxisSelector({ xAxis, yAxis, dimensions, metrics })
    ├─ VibeFilterPanel({ dataset, filterManager, widget })
    └─ VibeInsightBar({...})

[6] Presentation (render)
    └─ VibeTableView.render(container, processedData, options)
       └─ Render <table> to DOM

[7] User sees table (CSV or endpoint, auto-axes if needed)
```

### Filter Change Cycle

```
User clicks "7 days" chip

[1] VibeFilterPanel detects click
    └─ Calls filterManager.setTimeRange('7d')

[2] VibeFilterManager updates state
    └─ Fires onChange() callback

[3] Widget Core (_onFilterChange called)
    ├─ VibeDataProcessor.applyFilters(rawData, newFilters)
    │  └─ Return filtered: [only 7d transactions]
    ├─ this.processedData = filtered
    ├─ VibeDataProcessor.groupBy(filtered, 'region', 'amount')
    │  └─ Updated totals
    └─ this._render()

[4] Presentation (re-render)
    └─ VibeTableView.render(...) with new data

[5] VibeInsightBar.render(newInsights)

[6] User sees updated totals
```

### Axis Change Cycle

```
User selects X axis = 'merchant', Y axis = 'count'

[1] VibeAxisSelector detects change
    └─ Calls onChange(xAxis, yAxis)

[2] Widget Core (_onAxisChange called)
    ├─ this.options.xAxis = 'merchant'
    ├─ this.options.yAxis = 'count'
    ├─ VibeDataProcessor.groupBy(processedData, 'merchant', 'count')
    │  └─ Regroup by merchant, sum counts
    ├─ this.processedData = regrouped
    └─ this._render()

[3] Presentation (re-render with new grouping)
    └─ VibeTableView.render(container, processedData, options)

[4] User sees table grouped by merchant with transaction counts
```

### Drill-Down Cycle

```
User clicks table row: APAC region

[1] VibeTableView row click handler
    ├─ Extract drill context: { dimension: 'region', value: 'APAC' }
    └─ Call widget._onDrill({ region: 'APAC' })

[2] Widget Core (_onDrill called)
    ├─ Push to drillStack: [{ filters: { region: 'APAC' }, level: 1 }]
    ├─ Add to filterManager: addDimensionFilter('region', 'APAC')
    │  └─ Triggers _onFilterChange() (see above)
    ├─ Show breadcrumb: "All › APAC"
    ├─ Show drill context bar
    └─ VibeTableView re-renders with APAC subset

[3] If user clicks APAC cell again (drill deeper):
    ├─ Extract next dimension (auto-detect from remaining properties)
    ├─ Continue drill: drillStack = [level1, level2]
    └─ Breadcrumb: "All › APAC › Vietnam"

[4] User clicks breadcrumb "APAC" to go back:
    ├─ Pop from drillStack
    ├─ Remove dimension filter
    ├─ Re-render at previous level

[5] User clicks "Reset" button:
    ├─ Clear drillStack
    ├─ Clear all filters
    ├─ Hide breadcrumb & drill context bar
    └─ Re-render full dataset
```

---

## Module Dependency Map

```
VibeDataProcessor
├── No dependencies (pure utility)
└── Used by: widget-base, all views, filter-manager

VibeFilterManager
├── Depends on: VibeDataProcessor (via widget)
└── Used by: widget-base, filter-panel

$.vibe.dataWidget (widget-base.js)
├── Depends on: jQuery, jQuery UI, VibeDataProcessor, VibeFilterManager
└── Extended by: vibe-widget.js

VibeTableView
├── Depends on: VibeDataProcessor, jQuery
└── Used by: $.vibe.dataWidget._views['table']

VibePieChartView
├── Depends on: Chart.js, VibeDataProcessor
└── Used by: $.vibe.dataWidget._views['pie']

VibeLineChartView
├── Depends on: Chart.js, VibeDataProcessor
└── Used by: $.vibe.dataWidget._views['line']

VibeBarChartView
├── Depends on: Chart.js, VibeDataProcessor
└── Used by: $.vibe.dataWidget._views['bar']

VibeAxisSelector
├── Depends on: jQuery, VibeDataProcessor
└── Used by: widget-base._wireUIComponents()

VibeFilterPanel
├── Depends on: jQuery, VibeFilterManager, VibeDataProcessor
└── Used by: widget-base._wireUIComponents()

VibeDrillBreadcrumb
├── Depends on: jQuery, $.vibe.dataWidget
└── Used by: widget-base._create()

VibeTransactionModal
├── Depends on: jQuery
└── Used by: widget-base._create()

VibeInsightBar
├── Depends on: jQuery, VibeDataProcessor
└── Used by: widget-base._wireUIComponents()

vibe-widget.js (assembly)
├── Extends: $.vibe.dataWidget.prototype
├── Depends on: All above modules
└── Entry point: Must load last
```

---

## State Management

### Widget Instance State

```javascript
// Initialized in _create()
this.element          // jQuery element
this.options          // User options + defaults
this.currentView      // String: 'table' | 'pie' | 'line' | 'bar'
this.rawData          // Array: untransformed data from endpoint/dataset
this.processedData    // Array: after filters & grouping, ready to render
this.drillStack       // Array: drill-down history for breadcrumb
this.xhr              // XHR object: for _loadData(), cleared on abort

// Created in _wireUIComponents() [first render only]
this.filterManager    // VibeFilterManager: maintains filter state
this._views           // Object: { table, pie, line, bar } renderers
this._axisSelector    // VibeAxisSelector: x/y picker
this._filterPanel     // VibeFilterPanel: time + dimension filters
this._insightBar      // VibeInsightBar: statistics

// Created in _create()
this.breadcrumb       // VibeDrillBreadcrumb: drill navigation
this.modal            // VibeTransactionModal: detail overlay

// DOM references (stored in _create())
this.$toolbar         // jQuery: .toolbar
this.$insightBar      // jQuery: .vw-insight-bar
this.$insightPanel    // jQuery: .vw-insight-panel
this.$filterBar       // jQuery: .vw-filter-bar
this.$breadcrumb      // jQuery: .breadcrumb-bar
this.$drillCtx        // jQuery: .drill-context-bar
this.$content         // jQuery: .vw-content-area
this.$footer          // jQuery: .footer
```

### Filter State (in VibeFilterManager)

```javascript
this.state = {
  timeRange: {
    preset: 'all' | '7d' | '30d' | '90d' | 'custom',
    from: ISO date string or null,
    to: ISO date string or null
  },
  dimensions: {
    'region': ['APAC', 'EMEA'],     // Selected values for each dimension
    'merchant': ['Vendor A']
    // ...
  }
}
```

---

## Error Handling Strategy

### Transport Layer
- **AJAX failure:** Widget shows error message, user can retry
- **Invalid response shape:** Auto-detection falls back to 'raw'
- **Empty dataset:** Widget shows "No data" message

### Data Layer
- **Missing property:** Returns 'Unknown' for groupBy, 0 for aggregates
- **Non-numeric metric:** Skips from calculations, 0 in display

### Widget Core
- **Missing jQuery UI:** Throws error in _create() (fail-fast)
- **Missing Chart.js:** Chart views skip rendering, other views work

### View Renderers
- **Chart.js rendering failure:** Canvas shows blank (graceful degradation)
- **DOM container not found:** Widget silently fails to render

---

## Extension Points (for future custom views)

To add a new view (e.g., custom map visualization):

1. **Create new file:** `src/views/view-map.js`
2. **Implement class:**
   ```javascript
   function VibeMapView() { }
   VibeMapView.prototype.render = function(container, data, options) {
     // Render data to container
     // Attach event listeners for drill
   }
   VibeMapView.prototype.destroy = function() {
     // Clean up map instance, listeners
   }
   window.VibeMapView = VibeMapView;
   ```
3. **Register in vibe-widget.js:**
   ```javascript
   this._views.map = new VibeMapView();
   ```
4. **Add tab in widget-base.js:** Update `_tabDefs` and `_buildShellDOM()`
5. **Update build.sh:** Add `cat src/views/view-map.js` to build order

No core changes needed. Widget automatically calls `render()` on view switch.

---

## Scalability & Performance Considerations

### Data Size Limits

| Scenario | Limit | Bottleneck | Mitigation |
|----------|-------|-----------|-----------|
| Raw transactions | 10K+ | DOM rendering (table) | Virtual scroll (future) |
| Group-by cardinality | 100+ | Table rows rendered | Pagination (future) |
| Dimensions | 20+ | Filter panel UI | Searchable dimension picker (future) |
| Metrics | 10+ | Axis selector dropdown | Group metrics into tabs (future) |

### Memory Optimization

- **Single data copy:** Widget stores `rawData` + `processedData` only (no caches)
- **View reuse:** One instance per view type, cleared on destroy
- **DOM cleaning:** Old DOM removed before new render

### Rendering Optimization

- **Debounce filters:** Multiple chips clicked → single re-render (not yet implemented)
- **Lazy breadcrumb:** Breadcrumb only renders during drill state
- **Chart.js caching:** Chart instances reused per view (Chart.js handles this)

---

## Security Considerations

### Data Handling

- **No HTML injection:** All user input (filters, axis selections) used as object keys, never HTML
- **XSS prevention:** jQuery `.text()` used for user data, never `.html()`
- **No eval():** No dynamic code execution

### AJAX

- **CORS:** Relies on browser CORS policy (no control in widget)
- **Credentials:** Widget does not send cookies by default
- **Response validation:** No schema validation (consumer responsibility)

### DOM Pollution

- **Scoped styles:** All CSS rules scoped under `.vibe-widget` (BEM naming)
- **No global state:** No pollution of window or jQuery namespaces

---

## Demo & Documentation

### Demo Pages

The `demo/` directory includes:

- **demo/index.html** — Full documentation page with:
  - Getting started guide
  - API reference with code examples
  - Feature overview
  - Configuration options
  - Links to playground

- **demo/playground.html** — Interactive CSV playground where users can:
  - Upload CSV files
  - Preview widget with custom data
  - Test different configurations
  - Explore all chart types and filters

- **demo-styles.css** — Shared styling for demo pages (documentation layout, hero, code blocks)
- **demo-mock-data.js** — Sample transaction datasets for examples

### Demo Purpose

These pages serve as both:
1. **User documentation** — Learn how to integrate the widget
2. **Interactive testing ground** — Experiment with the widget in real-time without build step

---

## Testing Strategy

### Unit Test Opportunities

1. **VibeDataProcessor** (easiest)
   - Test each function with sample data
   - Verify filter logic, grouping, aggregation
   - No mocks needed (stateless)

2. **VibeFilterManager**
   - Test state mutations
   - Verify onChange callbacks fire
   - Test time range presets, dimension filters

3. **Widget Core**
   - Test _loadData, _processData, _render flow
   - Mock jQuery, VibeDataProcessor, views
   - Verify DOM structure, event binding

### Integration Test Opportunities

- Widget initialization with endpoint + data load
- Filter → re-render → assertions on DOM
- Axis change → re-render → assertions
- Drill-down → breadcrumb → drill back

### E2E Test Opportunities

- Demo page with sample data
- Manual browser testing across browsers/devices
- Performance profiling with large datasets

---

## Future Architecture Enhancements

1. **State Management Layer** (Redux/MobX-like)
   - Decouple filter state from VibeFilterManager
   - Enable time-travel debugging, undo/redo

2. **View Plugin System**
   - Allow third-party views via registration API
   - Dynamic loading of view modules

3. **API Client Abstraction**
   - Replace AJAX with pluggable transport layer
   - Support WebSocket, GraphQL, etc.

4. **Persistence Layer**
   - Save/restore filter state from localStorage
   - Share widget state via URL params

5. **TypeScript Migration**
   - Type safety for all modules
   - Better IDE autocomplete & documentation
