/* ═══════════════════════════════════════════════════════════════
   Vibe Widget — Assembly Entry Point v1.0.0
   Wires all modules into the vibeDataWidget jQuery plugin.
   Load LAST, after all other src/ files.
   ═══════════════════════════════════════════════════════════════ */
(function($) {
  'use strict';

  // Dependency check
  if (!$.widget) {
    throw new Error('[VibeWidget] jQuery UI Widget Factory is required. Include jquery-ui.min.js.');
  }
  if (!window.VibeDataProcessor)  throw new Error('[VibeWidget] VibeDataProcessor not loaded.');
  if (!window.VibeFilterManager)  throw new Error('[VibeWidget] VibeFilterManager not loaded.');

  var proto = $.vibe.dataWidget.prototype;

  // ── Extend _create to wire UI components ──────────────────────
  var _originalCreate = proto._create;
  proto._create = function() {
    _originalCreate.call(this);

    // Create per-instance view renderers (must NOT be shared across instances)
    this._views = {
      table: new VibeTableView(),
      pie:   new VibePieChartView(),
      line:  new VibeLineChartView(),
      bar:   new VibeBarChartView()
    };

    var self = this;

    // FilterManager — fires _onFilterChange on any filter change
    this.filterManager = new VibeFilterManager(function(filters) {
      self._onFilterChange(filters);
    });

    // Apply any initial filters from options
    if (this.options.filters && this.options.filters.timeRange) {
      var tr = this.options.filters.timeRange;
      this.filterManager.setTimeRange(tr.preset || 'all', tr);
    }

    // Breadcrumb navigation
    this.breadcrumb = new VibeDrillBreadcrumb(this.$breadcrumb, this);

    // Transaction detail modal
    this.modal = new VibeTransactionModal();

    // Axis selector (wired after data loads — properties not known yet)
    this._axisSelector = null;
    this._filterPanel  = null;
    this._insightBar   = null;
  };

  // ── Extend _init to run full pipeline after DOM ready ─────────
  var _originalInit = proto._init;
  proto._init = function() {
    _originalInit.call(this);
  };

  // ── Extend _processData to wire UI components post-load ───────
  var _originalProcessData = proto._processData;
  proto._processData = function() {
    _originalProcessData.call(this);
    this._wireUIComponents();
    this._updateInsightBar();
  };

  // Wire UI components once data properties are known
  proto._wireUIComponents = function() {
    var dataset = this.filteredRaw || this.rawData || [];
    var dp = window.VibeDataProcessor;
    var propTypes = dp ? dp.detectPropertyTypes(dataset) : { dimensions: [], metrics: [] };

    // Axis selector (only wire once; update properties on re-render)
    if (!this._axisSelector && window.VibeAxisSelector) {
      var self = this;
      this._axisSelector = new VibeAxisSelector(this.$toolbar, {
        xAxis:      this.options.xAxis,
        yAxis:      this.options.yAxis,
        dimensions: propTypes.dimensions,
        metrics:    propTypes.metrics,
        onChange:   function(xAxis, yAxis) { self._onAxisChange(xAxis, yAxis); }
      });
    } else if (this._axisSelector) {
      this._axisSelector.updateProperties(propTypes.dimensions, propTypes.metrics);
    }

    // Filter panel (only wire once; update dataset on re-load)
    if (!this._filterPanel && window.VibeFilterPanel) {
      this._filterPanel = new VibeFilterPanel(this.$filterBar, this.filterManager, {
        dataset: dataset,
        widget:  this
      });
    } else if (this._filterPanel) {
      this._filterPanel.setDataset(dataset);
      this._filterPanel.update();
    }

    // Insight bar (only wire once)
    if (!this._insightBar && window.VibeInsightBar) {
      this._insightBar = new VibeInsightBar(this.$insightBar, this.$insightPanel);
    }
  };

  // Compute and push insights to insight bar
  proto._updateInsightBar = function() {
    if (!this._insightBar) return;
    var dp = window.VibeDataProcessor;
    if (!dp) return;
    var data = this.filteredRaw || this.rawData || [];
    var insights = dp.computeInsights(data, this.options.yAxis);
    this._insightBar.render(insights);
  };

  // ── Filter change handler ──────────────────────────────────────
  proto._onFilterChange = function() {
    this._processData();
    this._render();
    if (this._filterPanel) this._filterPanel.update();
    this._updateInsightBar();
  };

  // ── Axis change handler ────────────────────────────────────────
  proto._onAxisChange = function(xAxis, yAxis) {
    this.options.xAxis = xAxis;
    this.options.yAxis = yAxis;
    // Update axis label in toolbar
    this.$toolbar.find('.vw-axis-label').text('X: ' + xAxis + ' · Y: ' + yAxis);
    this._processData();
    this._render();
    this._updateInsightBar();
  };

  // ── Extend destroy to clean up all UI components ──────────────
  var _originalDestroy = proto.destroy;
  proto.destroy = function() {
    if (this._axisSelector) { this._axisSelector.destroy(); this._axisSelector = null; }
    if (this._filterPanel)  { this._filterPanel.destroy();  this._filterPanel  = null; }
    if (this._insightBar)   { this._insightBar.destroy();   this._insightBar   = null; }
    if (this.breadcrumb)    { this.breadcrumb.destroy();     this.breadcrumb    = null; }
    if (this.modal)         { this.modal.close();            this.modal         = null; }
    _originalDestroy.call(this);
  };

  // ── Version ────────────────────────────────────────────────────
  $.vibe = $.vibe || {};
  $.vibe.version = '1.0.0';

})(jQuery);
