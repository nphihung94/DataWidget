# Vibe Widget Library — Code Standards

**Version:** 1.0.0
**Last Updated:** 2026-03-11

---

## File Organization

### Directory Structure

```
src/
├── core/                    # Data processing & state management
│   ├── data-processor.js    # Stateless utility functions
│   ├── filter-manager.js    # Per-widget filter state
│   └── widget-base.js       # jQuery widget factory registration
├── views/                   # View renderers (pluggable)
│   ├── view-table.js        # Table renderer
│   ├── view-pie-chart.js    # Pie chart renderer
│   ├── view-line-chart.js   # Line chart renderer
│   └── view-bar-chart.js    # Bar chart renderer
├── ui/                      # UI components (non-view widgets)
│   ├── axis-selector.js     # X/Y axis picker dropdown
│   ├── filter-panel.js      # Time + dimension filter UI
│   ├── drill-breadcrumb.js  # Breadcrumb navigation
│   ├── transaction-modal.js # Detail panel overlay
│   └── insight-bar.js       # Statistics bar
├── styles/                  # CSS
│   └── vibe-widget.css      # All component styles (BEM)
├── vibe-widget.js           # Assembly: extends $.vibe.dataWidget
└── README.md                # (For developers: module overview)
```

### Naming Conventions

| Entity | Convention | Example | Usage |
|--------|-----------|---------|-------|
| Files | kebab-case (lowercase) | `filter-panel.js`, `data-processor.js` | Self-documenting for LLM tools |
| Classes/Constructors | PascalCase | `VibeFilterManager`, `VibeTableView` | Constructor function or object |
| Variables/Functions | camelCase | `processedData`, `groupBy()` | Local vars, methods, utilities |
| CSS Classes | BEM + `vw-` prefix | `.vw-filter-bar`, `.vw-filter-bar__chip` | `.vw-{block}__{element}--{modifier}` |
| CSS Custom Props | kebab-case | `--color-primary`, `--shadow-md` | `:root { --color-primary: #3B82F6; }` |
| jQuery Elements | `$CamelCase` | `$filterBar`, `$content` | `this.$toolbar = this.element.find('.toolbar')` |
| Private Methods | `_methodName()` | `_loadData()`, `_render()` | Convention for "private" (not enforced) |
| Constants | UPPER_SNAKE_CASE | `TIME_PRESETS`, `CHART_COLORS` | Global or class-level constants |

### Module Exports

All modules export to `window`:

```javascript
// In data-processor.js:
window.VibeDataProcessor = { groupBy: ..., aggregate: ..., ... };

// In filter-manager.js:
function VibeFilterManager(onChange) { ... }
window.VibeFilterManager = VibeFilterManager;

// In view-table.js:
function VibeTableView() { ... }
window.VibeTableView = VibeTableView;
```

**Rule:** Every class/object must be exposed as `window.VibeXxx` for use in other modules.

---

## Code Patterns

### IIFE Wrapper (every module)

```javascript
/* ═══════════════════════════════════════════════════════════════
   Module Name — Brief description
   Exposes: window.VibeXxx
   ═══════════════════════════════════════════════════════════════ */
(function(global) {
  'use strict';

  // Helper functions (not exposed)
  function helperFunc() { ... }

  // Main class/object
  function VibeXxx(arg1, arg2) {
    this.prop1 = arg1;
    this.prop2 = arg2;
  }

  // Prototype methods
  VibeXxx.prototype.method1 = function() { ... };
  VibeXxx.prototype.method2 = function() { ... };

  // Export to window
  global.VibeXxx = VibeXxx;

})(window);
```

**Benefits:**
- Avoids global scope pollution
- Hides helper functions
- Single export point (`window.VibeXxx`)
- ES5 compatible (no modules needed)

### jQuery Widget Factory Pattern

```javascript
/* ═══════════════════════════════════════════════════════════════
   Widget-base.js — Main widget registration
   Registers: $.widget('vibe.dataWidget', { ... })
   ═══════════════════════════════════════════════════════════════ */
(function($) {
  'use strict';

  $.widget('vibe.dataWidget', {

    options: {
      endpoint: null,
      dataset: null,
      xAxis: 'category',
      yAxis: 'amount',
      // ... other options
    },

    // Lifecycle hooks (called by jQuery in order)
    _create: function() {
      // Initialize state, build DOM
      this.element.addClass('vibe-widget');
      this.rawData = [];
      this._buildShellDOM();
    },

    _init: function() {
      // Called after _create and after any method call
      // Load data
      this._loadData();
    },

    // Public methods (called via $element.vibeWidget('methodName'))
    refresh: function() {
      this._loadData();
    },

    setView: function(viewName) {
      this.currentView = viewName;
      this._render();
    },

    getData: function() {
      return this.processedData;
    },

    // Private methods (not called externally, but can be)
    _loadData: function() { ... },
    _processData: function() { ... },
    _render: function() { ... },

    // Cleanup
    destroy: function() {
      this._unsubscribeAll();
      this._super('destroy');
    }
  });

})(jQuery);
```

**Rules:**
- All options in `options` object at top
- `_create()` builds DOM and initializes state
- `_init()` is called on initialization and after each method
- Public methods documented in tech-stack.md
- Private methods prefixed with `_`
- Always call `this._super()` in destroy

### Stateless Utility Functions (VibeDataProcessor)

```javascript
var VibeDataProcessor = {

  // Pure function: same input → same output, no side effects
  groupBy: function(dataset, property, yAxis) {
    yAxis = yAxis || 'amount';
    var groups = {};
    var order = [];

    dataset.forEach(function(tx) {
      var key = String(getProp(tx, property) || 'Unknown');
      if (!groups[key]) {
        groups[key] = { key: key, count: 0, total: 0, transactions: [] };
        order.push(key);
      }
      var g = groups[key];
      var val = Number(getProp(tx, yAxis)) || 0;
      g.count++;
      g.total += val;
      g.transactions.push(tx);
    });

    return order.map(function(key) { return groups[key]; });
  },

  // Pure function: no global state accessed
  aggregate: function(transactions, metric, field) {
    metric = metric || 'sum';
    field = field || 'amount';
    var vals = transactions.map(function(tx) {
      return Number(getProp(tx, field)) || 0;
    });
    switch (metric) {
      case 'sum': return vals.reduce(function(a, b) { return a + b; }, 0);
      case 'avg': return vals.length > 0 ? vals.reduce(function(a, b) { return a + b; }, 0) / vals.length : 0;
      // ...
    }
  }
};
```

**Rules:**
- No state mutations (return new arrays/objects)
- No side effects (no DOM changes, no console.log in production)
- Helper functions nested inside or at module level
- Document input/output types in comments

### Event Handling Pattern (jQuery)

```javascript
// Bind events in constructor or _create()
VibeFilterPanel.prototype._bindEvents = function() {
  var self = this;

  // Delegate events (preferred for dynamic DOM)
  this._$bar.on('click', '.vw-time-chip', function(e) {
    var preset = $(this).data('preset');
    self._filterMgr.setTimeRange(preset);
  });

  // Direct events (when element is stable)
  this._$clearBtn.on('click', function() {
    self._filterMgr.clearAll();
  });

  // Listener callbacks
  this._filterMgr._onChange = function(filters) {
    self._onFilterChange(filters);
  };
};

// Unbind in destroy()
VibeFilterPanel.prototype.destroy = function() {
  this._$bar.off('click', '.vw-time-chip');
  this._$clearBtn.off('click');
  this._filterMgr._onChange = null;
};
```

**Rules:**
- Use `$.on()` for event delegation on stable containers
- Use `.off()` to clean up in destroy
- Always store `var self = this` in closures
- Prefer named functions over anonymous for debugging
- Unbind ALL listeners in destroy

### DOM Building (HTML string concatenation)

```javascript
VibeWidget.prototype._buildShellDOM = function() {
  var o = this.options;
  var tabsHtml = ['table', 'pie', 'line', 'bar'].map(function(v) {
    return '<button class="tab" data-view="' + v + '">' +
           '<svg>...</svg>' +
           '<span>' + v.charAt(0).toUpperCase() + v.slice(1) + '</span>' +
           '</button>';
  }).join('');

  var html = [
    '<div class="toolbar">',
    '  <span class="toolbar__title">' + o.title + '</span>',
    '  ' + tabsHtml,
    '</div>',
    '<div class="vw-content-area"></div>'
  ].join('');

  this.element.html(html);

  // Store jQuery references
  this.$toolbar = this.element.find('.toolbar');
  this.$content = this.element.find('.vw-content-area');
};
```

**Rules:**
- Use array `.join('')` for multiline HTML (readable)
- **SECURITY:** Escape user data: never embed directly — use `.text()` not `.html()` for untrusted content
- Always store jQuery selector results: `this.$toolbar = ...`
- Use `.find()` for nested selectors, not requery from document
- Sanitize filter values, axis labels, and all user-provided strings before DOM insertion

---

## CSS Standards

### Structure (BEM Naming)

```css
/* Block: standalone component */
.vw-filter-bar { }

/* Element: part of block (two underscores) */
.vw-filter-bar__chip { }

/* Modifier: variation of block/element (two hyphens) */
.vw-filter-bar__chip--active { }
.vw-filter-bar__chip--disabled { }

/* State: interactive state (also two hyphens) */
.vw-filter-bar__chip.is-loading { }
.vw-filter-bar__chip.is-selected { }
```

### Custom Properties (Design Tokens)

```css
:root {
  /* Colors */
  --color-primary: #3B82F6;
  --color-primary-hover: #2563EB;
  --color-text-primary: #212529;
  --color-text-secondary: #868E96;

  /* Spacing (8px grid) */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;

  /* Shadows */
  --shadow-sm: 0 1px 3px rgba(0,0,0,0.10);
  --shadow-md: 0 4px 6px rgba(0,0,0,0.07);

  /* Border radius */
  --radius-sm: 4px;
  --radius-md: 6px;
  --radius-lg: 8px;
}

.vibe-widget {
  color: var(--color-text-primary);
  padding: var(--space-4);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
}
```

### Scoping

```css
/* All styles scoped under .vibe-widget — zero global pollution */
.vibe-widget { /* CSS custom properties */ }
.vibe-widget .vw-toolbar { }
.vibe-widget .vw-toolbar__tab { }
.vibe-widget .vw-filter-bar { }

/* No bare element selectors — always use classes */
/* ✗ Bad:  .vibe-widget button { } */
/* ✓ Good: .vibe-widget .vw-toolbar__btn { } */
```

### Responsive Design

```css
/* Mobile-first: base styles for small screens */
.vibe-widget .vw-filter-bar {
  flex-direction: column;  /* Stack chips vertically */
  gap: var(--space-2);
}

/* Tablet and up */
@media (min-width: 480px) {
  .vibe-widget .vw-filter-bar {
    flex-direction: row;  /* Inline chips */
  }
}

/* Desktop and up */
@media (min-width: 768px) {
  .vibe-widget .vw-filter-bar {
    justify-content: space-between;  /* Spread controls */
  }
}
```

---

## Error Handling

### Try-Catch for Async Operations

```javascript
VibeWidget.prototype._loadData = function() {
  var self = this;
  var endpoint = this.options.endpoint;

  if (!endpoint && !this.options.dataset) {
    this._showError('No endpoint or dataset provided');
    return;
  }

  // Use dataset if provided, otherwise AJAX
  if (this.options.dataset) {
    try {
      this.rawData = this.options.dataset;
      this._processData();
    } catch (e) {
      this._showError('Dataset processing failed: ' + e.message);
      console.error('[VibeWidget]', e);
    }
    return;
  }

  // AJAX fetch
  try {
    this.xhr = $.ajax({
      url: endpoint,
      type: 'GET',
      dataType: 'json',
      timeout: 10000
    })
    .done(function(data) {
      self.rawData = data || [];
      self._processData();
    })
    .fail(function(jqXHR, textStatus, errorThrown) {
      var msg = 'Failed to load data';
      if (jqXHR.status === 404) msg = 'Endpoint not found';
      if (textStatus === 'timeout') msg = 'Request timed out';
      self._showError(msg);
      console.error('[VibeWidget] AJAX error:', textStatus, errorThrown);
    });
  } catch (e) {
    this._showError('AJAX setup failed: ' + e.message);
  }
};

VibeWidget.prototype._showError = function(message) {
  this.$content.html(
    '<div class="vw-error">' +
    '<span class="vw-error__icon">⚠</span>' +
    '<p>' + escapeHtml(message) + '</p>' +
    '</div>'
  );
};
```

**Rules:**
- Wrap AJAX in try-catch
- Handle both AJAX failure and success paths
- Log errors to console for debugging
- Show user-friendly messages in UI
- Never expose raw error objects to users

### Defensive Programming

```javascript
// Always null-check before property access
VibeDataProcessor.prototype.groupBy = function(dataset, property) {
  if (!dataset || !Array.isArray(dataset)) return [];
  if (!property) return [];

  return dataset.map(function(item) {
    // getProp handles null/undefined gracefully
    var value = getProp(item, property);
    return value !== undefined ? value : 'Unknown';
  });
};

// Provide defaults for optional parameters
function VibeTableView(options) {
  options = options || {};
  this.pageSize = options.pageSize || 50;
  this.sortColumn = options.sortColumn || null;
}
```

**Rules:**
- Check array/object existence before iterating
- Use || for defaults on primitives
- Use conditional assignment for objects
- Handle missing properties gracefully (return sensible default)

---

## Performance Guidelines

### Avoid Expensive Operations in Loops

```javascript
/* ✗ Bad: O(n²) — getProp called repeatedly */
data.forEach(function(item) {
  for (var i = 0; i < dimensions.length; i++) {
    var val = getProp(item, dimensions[i]);  // Called n*m times
    // ...
  }
});

/* ✓ Good: Pre-fetch outside loop */
var dimensionCount = dimensions.length;
data.forEach(function(item) {
  for (var i = 0; i < dimensionCount; i++) {
    var val = getProp(item, dimensions[i]);
  }
});
```

### Cache jQuery Selectors

```javascript
/* ✗ Bad: Re-query on every call */
VibeWidget.prototype.updateUI = function() {
  this.element.find('.toolbar').show();
  this.element.find('.toolbar .title').text('New Title');
  this.element.find('.toolbar .btn').click(handler);
};

/* ✓ Good: Cache in _create() */
VibeWidget.prototype._create = function() {
  this.$toolbar = this.element.find('.toolbar');
  this.$title = this.$toolbar.find('.title');
  this.$btn = this.$toolbar.find('.btn');
};

VibeWidget.prototype.updateUI = function() {
  this.$toolbar.show();
  this.$title.text('New Title');
  this.$btn.click(handler);
};
```

### Batch DOM Operations

```javascript
/* ✗ Bad: 100 DOM operations (reflow on each) */
data.forEach(function(item) {
  var $row = $('<tr>...' + item.id + '...</tr>');
  container.append($row);  // 1 reflow per row
});

/* ✓ Good: Single batch append */
var html = data.map(function(item) {
  return '<tr>...' + item.id + '...</tr>';
}).join('');
container.html(html);  // 1 reflow
```

---

## Testing & Debugging

### Console Logging

```javascript
// In development, log data transformations
if (window.DEBUG_VIBE) {
  console.log('[VibeDataProcessor] groupBy input:', dataset);
  console.log('[VibeDataProcessor] groupBy output:', groups);
}

// Always use namespace prefix
console.warn('[VibeWidget] XHR timeout after 10s');
console.error('[VibeFilterManager] Invalid filter state:', error);
```

**Rules:**
- Prefix all logs with `[ModuleName]`
- Use `console.warn()` for recoverable errors
- Use `console.error()` for fatal errors
- Wrap debug logs in `if (window.DEBUG_VIBE)` guard

### Browser DevTools

- **Breakpoints:** Set in widget-base.js `_processData()`, filter-panel.js event handlers
- **Watch expressions:** `window.VibeDataProcessor`, `$.vibe.dataWidget.prototype`
- **DOM breakpoints:** Break on subtree modification when filter changes
- **Network tab:** Monitor AJAX calls to endpoint

---

## Documentation Standards

### JSDoc Comments (optional, for clarity)

```javascript
/**
 * Group transactions by a property, computing aggregates per group.
 * @param {Array} dataset - Array of transaction objects
 * @param {string} property - Property name to group by (e.g., 'region')
 * @param {string} yAxis - Metric property to aggregate (e.g., 'amount')
 * @returns {Array} Array of groups: [{ key, count, total, avg, transactions }, ...]
 */
VibeDataProcessor.groupBy = function(dataset, property, yAxis) { ... };
```

### Method Comments (brief, in code)

```javascript
VibeWidget.prototype._processData = function() {
  // Apply time range + dimension filters to raw data
  var filtered = VibeDataProcessor.applyFilters(this.rawData, this.filterManager.getActiveFilters());

  // Group filtered data by xAxis, compute aggregates
  this.processedData = VibeDataProcessor.groupBy(filtered, this.options.xAxis, this.options.yAxis);

  // Detect which properties are metrics vs dimensions
  var propTypes = VibeDataProcessor.detectPropertyTypes(this.rawData);
  // ...
};
```

**Rules:**
- Comment WHY, not WHAT (code shows what)
- Keep comments adjacent to code (1-2 lines above)
- Update comments if logic changes
- No commented-out code (use git history)

---

## Commit Message Guidelines

```
feat: add drill-down navigation breadcrumb

- Implement VibeDrillBreadcrumb component for multi-level drill-down
- Store drill context in widget.drillStack
- Show/hide breadcrumb based on drill state
- Breadcrumb items are clickable to navigate drill levels

Fixes #42
```

**Format:** `{type}: {subject}` + body + footer

**Types:**
- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation only
- `refactor:` Code restructuring (no behavior change)
- `test:` Test additions/updates
- `chore:` Build, deps, config changes

**Rules:**
- Subject: lowercase, imperative, < 50 chars
- Body: explain WHY the change (not what changed)
- Reference issues: `Fixes #123` or `Relates to #456`
- Wrap body at 72 chars

---

## Browser Support

| Browser | Version | Status |
|---------|---------|--------|
| Chrome | 90+ | Fully supported |
| Firefox | 88+ | Fully supported |
| Safari | 14+ | Fully supported |
| Edge | 90+ | Fully supported |
| IE | 11 | Not supported (uses ES6+ syntax) |

**ES5 target:** Code uses only ES5 features (no arrow functions, no destructuring, no classes).

---

## Version Management

Current version: **1.0.0** (semantic versioning)

**Updating version:**
1. Edit `src/vibe-widget.js`: `$.vibe.version = 'X.Y.Z'`
2. Edit `build.sh`: Update date in concatenation header
3. Edit `demo/index.html`: Update title
4. Commit: `chore: bump version to X.Y.Z`

---

## Common Pitfalls

| Pitfall | Fix |
|---------|-----|
| Forgetting to call `this._super()` in destroy | Always call `this._super('destroy')` at end |
| Modifying shared state in loops | Use `var self = this` in closures, or arrow functions (if ES6) |
| Appending to DOM in loop | Batch HTML into string, then single `.html()` or `.append()` |
| Duplicate jQuery selectors | Cache in `_create()` or first method call |
| Forgetting to bind events in destroy | Always `.off()` all listeners in `destroy()` |
| Hard-coding strings (colors, sizes) | Use CSS custom properties in `:root` |
| Making VibeDataProcessor methods impure | Never mutate input, always return new objects |
| Missing null checks | Test with missing/null data early |

---

## Maintenance Checklist

When adding new features:

- [ ] Add file to `src/{category}/` with kebab-case name
- [ ] Wrap in IIFE, export to `window.Vibe*`
- [ ] Add `cat src/...` line to `build.sh` in correct order
- [ ] Test with demo: `bash build.sh && open demo/index.html`
- [ ] Add CSS to `src/styles/vibe-widget.css` (BEM, scoped to `.vibe-widget`)
- [ ] Add JSDoc comment and code comment
- [ ] Update `docs/` if adding public methods
- [ ] Test in multiple browsers
- [ ] Clean up console logs before merge
