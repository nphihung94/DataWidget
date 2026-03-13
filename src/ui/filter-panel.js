/* ═══════════════════════════════════════════════════════════════
   Vibe Widget — Filter Panel UI (time range + dimension chips)
   Exposes: window.VibeFilterPanel
   ═══════════════════════════════════════════════════════════════ */
(function(global) {
  'use strict';

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  var CLOSE_SVG = '<svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><line x1="2" y1="2" x2="8" y2="8"/><line x1="8" y1="2" x2="2" y2="8"/></svg>';

  var TIME_PRESETS = [
    { key: '7d',  label: '7 days' },
    { key: '30d', label: '30 days' },
    { key: '90d', label: '90 days' },
    { key: 'all', label: 'All' }
  ];

  /**
   * @param {jQuery}            $filterBar     The .vw-filter-bar element
   * @param {VibeFilterManager} filterManager  Filter state manager instance
   * @param {Object}            opts           { dataset, widget }
   */
  function VibeFilterPanel($filterBar, filterManager, opts) {
    this._$bar         = $filterBar;
    this._filterMgr    = filterManager;
    this._opts         = opts || {};
    this._addDropOpen  = false;
    this._selProp      = null;
    this._render();
    this._bindEvents();
  }

  VibeFilterPanel.prototype._render = function() {
    var filters = this._filterMgr.getActiveFilters();
    var preset  = filters.timeRange.preset || 'all';
    var dims    = filters.dimensions || {};

    // Time range chips
    var timeChips = TIME_PRESETS.map(function(p) {
      var active = p.key === preset;
      return '<button class="chip ' + (active ? 'chip-date' : 'chip-inactive') + ' vw-time-chip" data-preset="' + p.key + '">' + p.label + '</button>';
    }).join('');

    // Custom date inputs (shown when preset='custom')
    var customDates = preset === 'custom'
      ? '<input type="date" class="vw-date-from" value="' + (filters.timeRange.from || '') + '"> to <input type="date" class="vw-date-to" value="' + (filters.timeRange.to || '') + '">'
      : '';

    // Active dimension chips
    var dimChips = '';
    for (var prop in dims) {
      if (!dims.hasOwnProperty(prop)) continue;
      dims[prop].forEach(function(val) {
        dimChips += '<span class="chip chip-dim">' + prop + ': ' + val +
          ' <span class="chip-close-svg vw-dim-remove" data-prop="' + prop + '" data-val="' + val + '">' + CLOSE_SVG + '</span></span>';
      });
    }

    var hasFilters = this._filterMgr.hasActiveFilters();

    var html = [
      '<span class="filter-bar__label">Filter</span>',
      timeChips,
      customDates,
      dimChips,
      '<div style="position:relative;display:inline-block">',
        '<button class="filter-add-btn vw-filter-add-btn">+ Add filter</button>',
        '<div class="filter-dropdown vw-add-dropdown" style="display:none"></div>',
      '</div>',
      '<span class="filter-bar__spacer"></span>',
      hasFilters ? '<button class="filter-clear vw-filter-clear">Clear all</button>' : ''
    ].join('');

    this._$bar.html(html).show();
  };

  VibeFilterPanel.prototype._bindEvents = function() {
    var self = this;

    // Time range preset chips
    this._$bar.on('click.vibeFilter', '.vw-time-chip', function() {
      var preset = $(this).data('preset');
      if (preset === 'custom') {
        self._filterMgr.setTimeRange('custom', { from: null, to: null });
      } else {
        self._filterMgr.setTimeRange(preset);
      }
      self._render();
      self._rebindEvents();
    });

    // Custom date inputs
    this._$bar.on('change.vibeFilter', '.vw-date-from, .vw-date-to', function() {
      var from = self._$bar.find('.vw-date-from').val();
      var to   = self._$bar.find('.vw-date-to').val();
      self._filterMgr.setTimeRange('custom', { from: from, to: to });
    });

    // Remove dimension filter chip
    this._$bar.on('click.vibeFilter', '.vw-dim-remove', function(e) {
      e.stopPropagation();
      var prop = $(this).data('prop');
      var val  = $(this).data('val');
      self._filterMgr.removeDimensionFilter(prop, val);
      self._render();
      self._rebindEvents();
    });

    // Clear all filters
    this._$bar.on('click.vibeFilter', '.vw-filter-clear', function() {
      self._filterMgr.clearAll();
      self._render();
      self._rebindEvents();
    });

    // Add filter button — show property list dropdown
    this._$bar.on('click.vibeFilter', '.vw-filter-add-btn', function(e) {
      e.stopPropagation();
      var $dd = self._$bar.find('.vw-add-dropdown');
      if ($dd.is(':visible')) { $dd.hide(); return; }
      self._buildPropertyDropdown($dd);
      $dd.show();
    });

    // Close dropdown on outside click
    $(document).on('click.vibeFilter' + this._uid(), function() {
      self._$bar.find('.vw-add-dropdown').hide();
      self._selProp = null;
    });
  };

  VibeFilterPanel.prototype._buildPropertyDropdown = function($dd) {
    var self    = this;
    var dataset = this._opts.dataset || [];
    var props   = global.VibeDataProcessor ? global.VibeDataProcessor.detectPropertyTypes(dataset) : { dimensions: [] };
    var dims    = props.dimensions.filter(function(d) { return d !== 'id' && d !== 'date'; });

    if (!dims.length) { $dd.html('<div class="filter-dropdown-item" style="color:#999">No filterable properties</div>'); return; }

    if (!this._selProp) {
      // Step 1: show property list
      var html = dims.map(function(d) {
        return '<div class="filter-dropdown-item vw-filter-prop-item" data-prop="' + esc(d) + '">' + esc(d) + '</div>';
      }).join('');
      $dd.html(html);
      $dd.on('click.vibeFilterDd', '.vw-filter-prop-item', function(e) {
        e.stopPropagation();
        self._selProp = $(this).data('prop');
        self._buildValueDropdown($dd, self._selProp, dataset);
      });
    }
  };

  VibeFilterPanel.prototype._buildValueDropdown = function($dd, prop, dataset) {
    var self = this;
    var vals = global.VibeDataProcessor ? global.VibeDataProcessor.getUniqueValues(dataset, prop) : [];
    var filters = this._filterMgr.getActiveFilters();
    var active  = (filters.dimensions[prop] || []);

    var html = '<div class="filter-dropdown-item" style="font-weight:600;color:#999;font-size:11px;cursor:default">' + esc(prop) + '</div>' +
      vals.slice(0, 20).map(function(v) {
        var checked = active.indexOf(v) !== -1;
        return '<div class="filter-dropdown-item vw-filter-val-item" data-val="' + esc(v) + '" style="display:flex;align-items:center;gap:8px">' +
          '<input type="checkbox"' + (checked ? ' checked' : '') + '> ' + esc(v) + '</div>';
      }).join('');
    $dd.html(html);
    $dd.off('click.vibeFilterDd').on('click.vibeFilterDd', '.vw-filter-val-item', function(e) {
      e.stopPropagation();
      var val  = $(this).data('val');
      var $chk = $(this).find('input[type="checkbox"]');
      if ($chk.is(':checked')) {
        $chk.prop('checked', false);
        self._filterMgr.removeDimensionFilter(prop, val);
      } else {
        $chk.prop('checked', true);
        self._filterMgr.addDimensionFilter(prop, val);
      }
      self._render();
      self._rebindEvents();
    });
  };

  // Re-bind after re-render (since HTML is replaced)
  VibeFilterPanel.prototype._rebindEvents = function() {
    this._$bar.off('.vibeFilter');
    this._bindEvents();
  };

  // Called when filter state changes externally
  VibeFilterPanel.prototype.update = function() {
    this._render();
    this._rebindEvents();
  };

  // Update dataset reference (called after data loads)
  VibeFilterPanel.prototype.setDataset = function(dataset) {
    this._opts.dataset = dataset;
  };

  VibeFilterPanel.prototype.destroy = function() {
    this._$bar.off('.vibeFilter').empty().hide();
    $(document).off('click.vibeFilter' + this._uid());
  };

  VibeFilterPanel.prototype._uid = function() {
    if (!this.__uid) this.__uid = Math.random().toString(36).slice(2);
    return this.__uid;
  };

  global.VibeFilterPanel = VibeFilterPanel;

})(window);
