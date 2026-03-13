/* ═══════════════════════════════════════════════════════════════
   Vibe Widget — Drill Breadcrumb Navigation
   Exposes: window.VibeDrillBreadcrumb
   ═══════════════════════════════════════════════════════════════ */
(function(global) {
  'use strict';

  var HOME_SVG    = '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 8.5L8 2.5l6 6"/><path d="M4 7v6h3v-4h2v4h3V7"/></svg>';
  var CHEVRON_SVG = '<svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><polyline points="3,2 7,5 3,8"/></svg>';
  var CLOSE_SVG   = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><line x1="2" y1="2" x2="10" y2="10"/><line x1="10" y1="2" x2="2" y2="10"/></svg>';

  /**
   * @param {jQuery} $container  The breadcrumb-bar element
   * @param {Object} widget      The parent vibeDataWidget instance
   */
  function VibeDrillBreadcrumb($container, widget) {
    this.$container = $container;
    this._widget    = widget;
    this._stack     = [];
    this._bindEvents();
  }

  VibeDrillBreadcrumb.prototype._bindEvents = function() {
    var self = this;
    this.$container.on('click.vwBreadcrumb', '.breadcrumb-item[data-idx]', function() {
      var idx = parseInt($(this).data('idx'));
      self._widget.drillUp(idx);
    });
    this.$container.on('click.vwBreadcrumb', '.breadcrumb-clear', function() {
      self._widget.drillUp(0);
    });
  };

  // Re-render the breadcrumb trail from drillStack
  VibeDrillBreadcrumb.prototype.update = function(stack) {
    this._stack = stack || [];
    if (!this._stack.length) {
      this.$container.hide().empty();
      this._updateDrillContextBar('');
      return;
    }
    var html = '';
    // Root crumb
    html += '<button class="breadcrumb-item" data-idx="0">' + HOME_SVG + ' All</button>';
    // Each drill level
    for (var i = 0; i < this._stack.length; i++) {
      var entry = this._stack[i];
      html += '<span class="breadcrumb-sep">' + CHEVRON_SVG + '</span>';
      if (i === this._stack.length - 1) {
        // Current level — not clickable
        html += '<span class="breadcrumb-item current">' + this._escapeHtml(entry.value) + '</span>';
      } else {
        html += '<button class="breadcrumb-item" data-idx="' + (i + 1) + '">' + this._escapeHtml(entry.value) + '</button>';
      }
    }
    html += '<button class="breadcrumb-clear" title="Reset to all">' + CLOSE_SVG + ' Reset</button>';
    this.$container.html(html).show();
    this._updateDrillContextBar();
  };

  VibeDrillBreadcrumb.prototype._updateDrillContextBar = function() {
    var $ctx = this._widget.$drillCtx;
    if (!this._stack.length) { $ctx.hide(); return; }
    var summary = this._widget.filterManager ? this._widget.filterManager.getFilterSummary() : '';
    var drillPath = this._stack.map(function(s) { return s.dimension + '=' + s.value; }).join(' › ');
    $ctx.html(
      '<span class="drill-context-text">Viewing: <strong>' + this._escapeHtml(drillPath) + '</strong>' + (summary ? ' · ' + this._escapeHtml(summary) : '') + '</span>' +
      '<button class="drill-reset-link">Reset to All Transactions</button>'
    ).show();
    var self = this;
    $ctx.find('.drill-reset-link').one('click', function() { self._widget.drillUp(0); });
  };

  VibeDrillBreadcrumb.prototype._escapeHtml = function(str) {
    return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  };

  VibeDrillBreadcrumb.prototype.destroy = function() {
    this.$container.off('.vwBreadcrumb').empty().hide();
  };

  global.VibeDrillBreadcrumb = VibeDrillBreadcrumb;

})(window);
