/* ═══════════════════════════════════════════════════════════════
   Vibe Widget — Filter Manager (stateful, per-widget instance)
   Exposes: window.VibeFilterManager
   ═══════════════════════════════════════════════════════════════ */
(function(global) {
  'use strict';

  // Calculate date N days ago as ISO date string
  function daysAgo(n) {
    var d = new Date();
    d.setDate(d.getDate() - n);
    return d.toISOString().split('T')[0];
  }

  function todayStr() {
    return new Date().toISOString().split('T')[0];
  }

  function deepCopy(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  /**
   * VibeFilterManager — manages filter state per widget instance
   * @param {Function} onChange  Called with (filterState) whenever filters change
   */
  function VibeFilterManager(onChange) {
    this._onChange = onChange || function() {};
    this.state = this._defaultState();
  }

  VibeFilterManager.prototype._defaultState = function() {
    return {
      timeRange: { preset: 'all', from: null, to: null },
      dimensions: {}  // { propertyName: [values...] }
    };
  };

  // Set time range preset: '7d', '30d', '90d', 'all', or custom {from, to}
  VibeFilterManager.prototype.setTimeRange = function(preset, customDates) {
    var tr = this.state.timeRange;
    tr.preset = preset;
    if (preset === '7d')  { tr.from = daysAgo(7);  tr.to = todayStr(); }
    else if (preset === '30d') { tr.from = daysAgo(30); tr.to = todayStr(); }
    else if (preset === '90d') { tr.from = daysAgo(90); tr.to = todayStr(); }
    else if (preset === 'all') { tr.from = null; tr.to = null; }
    else if (preset === 'custom' && customDates) {
      tr.from = customDates.from || null;
      tr.to   = customDates.to   || null;
    }
    this._fire();
  };

  // Add a dimension filter value
  VibeFilterManager.prototype.addDimensionFilter = function(property, value) {
    if (!this.state.dimensions[property]) {
      this.state.dimensions[property] = [];
    }
    var arr = this.state.dimensions[property];
    if (arr.indexOf(value) === -1) {
      arr.push(value);
      this._fire();
    }
  };

  // Remove a dimension filter value
  VibeFilterManager.prototype.removeDimensionFilter = function(property, value) {
    if (!this.state.dimensions[property]) return;
    var arr = this.state.dimensions[property];
    var idx = arr.indexOf(value);
    if (idx !== -1) {
      arr.splice(idx, 1);
      if (arr.length === 0) delete this.state.dimensions[property];
      this._fire();
    }
  };

  // Clear all filters to defaults
  VibeFilterManager.prototype.clearAll = function() {
    this.state = this._defaultState();
    this._fire();
  };

  // Return a deep copy of current filter state
  VibeFilterManager.prototype.getActiveFilters = function() {
    return deepCopy(this.state);
  };

  // Apply current filters to a dataset via DataProcessor
  VibeFilterManager.prototype.applyFilters = function(dataset) {
    if (!global.VibeDataProcessor) return dataset;
    return global.VibeDataProcessor.filter(dataset, this.state);
  };

  // Return human-readable filter summary string
  VibeFilterManager.prototype.getFilterSummary = function() {
    var parts = [];
    var tr = this.state.timeRange;
    if (tr.preset && tr.preset !== 'all') {
      if (tr.preset === 'custom' && tr.from && tr.to) {
        parts.push(tr.from + ' to ' + tr.to);
      } else {
        var presetLabels = { '7d': 'Last 7 days', '30d': 'Last 30 days', '90d': 'Last 90 days' };
        parts.push(presetLabels[tr.preset] || tr.preset);
      }
    }
    for (var prop in this.state.dimensions) {
      if (!this.state.dimensions.hasOwnProperty(prop)) continue;
      var vals = this.state.dimensions[prop];
      if (vals && vals.length) {
        var label = prop.charAt(0).toUpperCase() + prop.slice(1);
        parts.push(label + ': ' + vals.join(', '));
      }
    }
    return parts.join(' | ') || 'All data';
  };

  // Check if any filters are active
  VibeFilterManager.prototype.hasActiveFilters = function() {
    if (this.state.timeRange.preset !== 'all') return true;
    for (var prop in this.state.dimensions) {
      if (this.state.dimensions.hasOwnProperty(prop) && this.state.dimensions[prop].length) return true;
    }
    return false;
  };

  VibeFilterManager.prototype._fire = function() {
    this._onChange(this.getActiveFilters());
  };

  global.VibeFilterManager = VibeFilterManager;

})(window);
