/* ═══════════════════════════════════════════════════════════════
   Vibe Widget — Base Widget Class
   Registers: $.widget('vibe.dataWidget', ...)
   ═══════════════════════════════════════════════════════════════ */
(function($) {
  'use strict';

  $.widget('vibe.dataWidget', {

    options: {
      endpoint: null,      // URL for AJAX data fetch
      dataset:  null,      // Direct data array (alternative to endpoint)
      xAxis:    'category',
      yAxis:    'amount',
      view:     'table',   // 'table' | 'pie' | 'line' | 'bar'
      size:     'lg',      // 'sm' | 'md' | 'lg'
      filters:  {},        // Initial filter state
      title:    'Data Widget',
      // Callbacks
      onViewChanged: null,
      onDataUpdate:  null,
      onDrillDown:   null
    },

    // Tab SVG icons definition (inline SVGs used in toolbar tabs)
    _tabDefs: {
      table: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="1" y="1" width="6" height="6" rx="1"/><rect x="9" y="1" width="6" height="6" rx="1"/><rect x="1" y="9" width="6" height="6" rx="1"/><rect x="9" y="9" width="6" height="6" rx="1"/></svg>',
      pie:   '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M8 8 L8 1.5 A6.5 6.5 0 0 1 14.5 8 Z" fill="currentColor" opacity="0.25" stroke="none"/><path d="M8 8 L8 1.5 A6.5 6.5 0 0 1 14.5 8 Z"/><circle cx="8" cy="8" r="6.5"/></svg>',
      line:  '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="1,12 4.5,6 8,9 11.5,4 15,6"/><circle cx="4.5" cy="6" r="1.5" fill="currentColor" stroke="none"/><circle cx="11.5" cy="4" r="1.5" fill="currentColor" stroke="none"/></svg>',
      bar:   '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><rect x="1" y="6" width="3.5" height="9" rx="1"/><rect x="6.25" y="3" width="3.5" height="12" rx="1"/><rect x="11.5" y="8" width="3.5" height="7" rx="1"/></svg>'
    },

    _create: function() {
      // Add widget class and data-size attribute
      this.element.addClass('vibe-widget').attr('data-size', this.options.size);

      // Internal state
      this.currentView  = this.options.view;
      this.rawData      = [];
      this.processedData = [];
      this.drillStack   = [];
      this.filters      = {};
      this.xhr          = null;
      this._views       = {};  // Registered view renderers

      this._buildShellDOM();
      this._bindTabEvents();
    },

    _init: function() {
      this._loadData();
    },

    // Build the shell DOM structure
    _buildShellDOM: function() {
      var o = this.options;
      var tabsHtml = ['table','pie','line','bar'].map(function(v) {
        return '<button class="tab" data-view="' + v + '" title="' + v.charAt(0).toUpperCase() + v.slice(1) + ' view">' +
          this._tabDefs[v] + '<span class="vw-tab-label">' + v.charAt(0).toUpperCase() + v.slice(1) + '</span></button>';
      }, this).join('');

      var refreshSvg = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 8A6 6 0 1 1 10.5 2.5"/><polyline points="10,1 10.5,2.5 12,2"/></svg>';
      var axisSvg = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><line x1="3" y1="13" x2="3" y2="3"/><line x1="3" y1="3" x2="5.5" y2="5.5"/><line x1="3" y1="3" x2="0.5" y2="5.5"/><line x1="3" y1="13" x2="13" y2="13"/><line x1="13" y1="13" x2="10.5" y2="10.5"/><line x1="13" y1="13" x2="10.5" y2="15.5"/></svg>';

      var html = [
        '<div class="toolbar">',
          '<span class="toolbar__title">' + (o.title || 'Data Widget') + '</span>',
          '<div class="toolbar__divider"></div>',
          tabsHtml,
          '<div class="toolbar__spacer"></div>',
          '<button class="btn-icon vw-refresh-btn" title="Refresh data">' + refreshSvg + '</button>',
          '<div class="axis-dropdown">',
            '<button class="btn-secondary vw-axis-btn">' + axisSvg + ' <span class="vw-axis-label">X: ' + o.xAxis + ' · Y: ' + o.yAxis + '</span></button>',
            '<div class="axis-dropdown-panel"></div>',
          '</div>',
        '</div>',
        '<div class="vw-insight-bar" style="display:none"></div>',
        '<div class="vw-insight-panel"></div>',
        '<div class="vw-filter-bar" style="display:none"></div>',
        '<div class="breadcrumb-bar" style="display:none"></div>',
        '<div class="drill-context-bar" style="display:none"></div>',
        '<div class="vw-content-area"></div>',
        '<div class="footer" style="display:none"></div>'
      ].join('');

      this.element.html(html);

      // Store DOM references
      this.$toolbar    = this.element.find('.toolbar');
      this.$insightBar = this.element.find('.vw-insight-bar');
      this.$insightPanel = this.element.find('.vw-insight-panel');
      this.$filterBar  = this.element.find('.vw-filter-bar');
      this.$breadcrumb = this.element.find('.breadcrumb-bar');
      this.$drillCtx   = this.element.find('.drill-context-bar');
      this.$content    = this.element.find('.vw-content-area');
      this.$footer     = this.element.find('.footer');

      // Set active tab
      this._updateActiveTab(this.currentView);
    },

    _bindTabEvents: function() {
      var self = this;
      this.element.on('click.vibeWidget', '.tab', function() {
        var view = $(this).data('view');
        self.setView(view);
      });
      this.element.on('click.vibeWidget', '.vw-refresh-btn', function() {
        self.refresh();
      });
    },

    _updateActiveTab: function(viewName) {
      this.element.find('.tab').removeClass('active');
      this.element.find('.tab[data-view="' + viewName + '"]').addClass('active');
    },

    // Load data via AJAX or from dataset option
    _loadData: function(extraParams) {
      var self = this;
      // Show loading state
      this.$content.html('<div class="vw-loading"><div class="vw-spinner"></div> Loading…</div>');

      if (this.options.endpoint) {
        // Abort any in-flight request
        if (this.xhr && this.xhr.abort) this.xhr.abort();
        this.xhr = $.ajax({
          url:     this.options.endpoint,
          data:    extraParams || {},
          context: this,
          success: function(data) {
            self.rawData = Array.isArray(data) ? data : (data.data || data.rows || []);
            self._processData();
            self._render();
            self._trigger('dataUpdate', null, { data: self.processedData });
          },
          error: function(jqXHR, status) {
            if (status !== 'abort') {
              self.$content.html('<div class="vw-empty">Failed to load data. Please try again.</div>');
            }
          }
        });
      } else if (this.options.dataset) {
        var ds = this.options.dataset;
        // CSV string support: parse to array of objects before processing
        if (typeof ds === 'string' && window.VibeDataProcessor && window.VibeDataProcessor.parseCSV) {
          this.rawData = window.VibeDataProcessor.parseCSV(ds);
        } else {
          this.rawData = ds;
        }
        this._processData();
        this._render();
        this._trigger('dataUpdate', null, { data: this.processedData });
      } else {
        this.$content.html('<div class="vw-empty">No data source configured.</div>');
      }
    },

    // Process raw data through drill-stack filters
    _processData: function() {
      var dp = window.VibeDataProcessor;
      if (!dp) { this.processedData = this.rawData; return; }

      // Start with raw data, apply drill-stack filters
      var data = this.rawData.slice();
      this.drillStack.forEach(function(level) {
        data = data.filter(function(tx) {
          return String(tx[level.dimension] || '') === String(level.value);
        });
      });

      // Apply current filter manager state if set
      if (this.filterManager) {
        data = this.filterManager.applyFilters(data);
      }

      // Auto-detect axes when current axis keys don't exist in the data
      if (dp.autoDetectAxes && data.length > 0) {
        var firstRow = data[0];
        var detected = dp.autoDetectAxes(data);
        if (firstRow[this.options.xAxis] === undefined && detected.xAxis) {
          this.options.xAxis = detected.xAxis;
        }
        if (firstRow[this.options.yAxis] === undefined && detected.yAxis) {
          this.options.yAxis = detected.yAxis;
        }
        // Sync toolbar axis label with active axes
        this.$toolbar.find('.vw-axis-label').text('X: ' + this.options.xAxis + ' · Y: ' + this.options.yAxis);
      }

      // Detect response shape
      var shape = dp.detectResponseShape(data);
      if (shape === 'aggregated') {
        this.processedData = data;
      } else {
        // Group by xAxis
        this.processedData = dp.groupBy(data, this.options.xAxis, this.options.yAxis);
      }
      this.filteredRaw = data;  // Keep filtered raw data for modals / insights
    },

    // Render current view into content area
    _render: function() {
      if (!this.rawData || !this.rawData.length) {
        this.$content.html('<div class="vw-empty">No data to display.</div>');
        return;
      }
      var renderer = this._views[this.currentView];
      if (renderer) {
        this.$content.empty();
        renderer.render(this.$content, this.processedData, {
          widget: this,
          xAxis:  this.options.xAxis,
          yAxis:  this.options.yAxis,
          rawData: this.filteredRaw || this.rawData
        });
        this.$footer.show();
      } else {
        this.$content.html('<div class="vw-empty">View "' + this.currentView + '" not registered.</div>');
      }
    },

    // Register a view renderer — { render(container, data, opts), destroy() }
    registerView: function(name, viewObj) {
      this._views[name] = viewObj;
    },

    // Switch active view
    setView: function(viewName) {
      var validViews = ['table', 'pie', 'line', 'bar'];
      if (validViews.indexOf(viewName) === -1) return;
      // Destroy current view if it has a destroy method
      if (this._views[this.currentView] && this._views[this.currentView].destroy) {
        this._views[this.currentView].destroy();
      }
      this.currentView = viewName;
      this._updateActiveTab(viewName);
      this._trigger('viewChanged', null, { view: viewName });
      this._render();
    },

    // Drill down into a dimension value
    drillDown: function(dimension, value) {
      this.drillStack.push({ dimension: dimension, value: value });
      this._processData();
      this._render();
      this._updateBreadcrumb();
      this._trigger('drillDown', null, { stack: this.drillStack });
    },

    // Drill up to a specific stack index (0 = root)
    drillUp: function(toIndex) {
      this.drillStack = this.drillStack.slice(0, toIndex);
      this._processData();
      this._render();
      this._updateBreadcrumb();
    },

    // Update breadcrumb bar visibility and content
    _updateBreadcrumb: function() {
      if (this.breadcrumb) {
        this.breadcrumb.update(this.drillStack);
      }
      if (this.drillStack.length > 0) {
        this.$breadcrumb.show();
        this.$drillCtx.show();
      } else {
        this.$breadcrumb.hide();
        this.$drillCtx.hide();
      }
    },

    // Public API
    refresh:    function() { this._loadData(); },
    getData:    function() { return this.processedData; },
    getFilters: function() { return this.filterManager ? this.filterManager.getActiveFilters() : {}; },

    destroy: function() {
      // Abort pending AJAX
      if (this.xhr && this.xhr.abort) this.xhr.abort();
      // Destroy registered views
      for (var v in this._views) {
        if (this._views[v] && this._views[v].destroy) this._views[v].destroy();
      }
      // Remove event listeners
      this.element.off('.vibeWidget');
      // Call widget factory cleanup
      this._super();
    }
  });

})(jQuery);
