/* ═══════════════════════════════════════════════════════════════
   Vibe Widget — Insight Bar (KPI chips + expandable panel)
   Exposes: window.VibeInsightBar
   ═══════════════════════════════════════════════════════════════ */
(function(global) {
  'use strict';

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  var CHEVRON_DOWN = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><polyline points="3,5 7,9 11,5"/></svg>';
  var CHEVRON_UP   = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><polyline points="3,9 7,5 11,9"/></svg>';
  var CLOSE_SVG    = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><line x1="2" y1="2" x2="10" y2="10"/><line x1="10" y1="2" x2="2" y2="10"/></svg>';

  // Format a value for display (currency abbreviation, count, percent)
  function formatValue(value, type) {
    if (value === null || value === undefined || value === 'N/A') return String(value || 'N/A');
    if (type === 'currency' || type === 'amount') {
      var num = Number(value);
      if (isNaN(num)) return String(value);
      if (Math.abs(num) >= 1e9)  return (num / 1e9).toFixed(1) + 'B';
      if (Math.abs(num) >= 1e6)  return (num / 1e6).toFixed(1) + 'M';
      if (Math.abs(num) >= 1e3)  return (num / 1e3).toFixed(1) + 'K';
      return num.toLocaleString('vi-VN');
    }
    if (type === 'count') return Number(value).toLocaleString();
    if (type === 'percent') return String(value);
    return String(value);
  }

  /**
   * @param {jQuery} $barEl     The .vw-insight-bar element
   * @param {jQuery} $panelEl   The .vw-insight-panel element
   */
  function VibeInsightBar($barEl, $panelEl) {
    this._$bar    = $barEl;
    this._$panel  = $panelEl;
    this._isOpen  = false;
    this._insights = null;
  }

  /**
   * Render insight bar and panel with computed insights
   * @param {Object} insights  Result from VibeDataProcessor.computeInsights()
   */
  VibeInsightBar.prototype.render = function(insights) {
    this._insights = insights;
    this._renderBar(insights);
    this._renderPanel(insights);
    this._$bar.show();
    this._bindEvents();
  };

  VibeInsightBar.prototype._renderBar = function(ins) {
    if (!ins) return;
    var chips = [
      { label: 'Total',  value: formatValue(ins.total, 'currency') },
      { label: 'Avg',    value: formatValue(ins.avg,   'currency') },
      { label: 'Count',  value: formatValue(ins.count, 'count') }
    ];
    var chipsHtml = chips.map(function(c) {
      return '<span class="vw-insight-chip"><span class="chip-label">' + c.label + '</span> <span class="chip-value">' + c.value + '</span></span>';
    }).join('');

    this._$bar.html(
      chipsHtml +
      '<span class="vw-insight-spacer"></span>' +
      '<button class="vw-insight-expand" data-tooltip="View full insights" aria-expanded="false">' + CHEVRON_DOWN + '</button>'
    );
  };

  VibeInsightBar.prototype._renderPanel = function(ins) {
    if (!ins) return;
    var cards = [
      { label: 'Total Revenue',  value: formatValue(ins.total, 'currency'), badge: null },
      { label: 'Avg Transaction',value: formatValue(ins.avg,   'currency'), badge: null },
      { label: 'Transactions',   value: formatValue(ins.count, 'count'),    badge: null },
      { label: 'Top Category',   value: esc(ins.topCategory  || 'N/A'),     badge: null },
      { label: 'Success Rate',   value: ins.successRate  || 'N/A',         badge: null },
      { label: 'Top Merchant',   value: esc(ins.topMerchant  || 'N/A'),    badge: null }
    ];

    var cardsHtml = cards.map(function(c) {
      return [
        '<div class="vw-insight-card">',
          '<div class="vw-insight-card-label">' + c.label + '</div>',
          '<div class="vw-insight-card-value">' + c.value + '</div>',
          '<div class="vw-insight-card-footer">',
            c.badge ? '<span class="vw-insight-card-badge ' + c.badge.cls + '">' + c.badge.text + '</span>' : '',
          '</div>',
        '</div>'
      ].join('');
    }).join('');

    this._$panel.html([
      '<div class="vw-insight-panel-header">',
        '<span class="vw-insight-panel-title">Auto-computed Insights</span>',
        '<button class="vw-insight-panel-close" aria-label="Close panel">' + CLOSE_SVG + '</button>',
      '</div>',
      '<div class="vw-insight-cards">' + cardsHtml + '</div>'
    ].join(''));
  };

  VibeInsightBar.prototype._bindEvents = function() {
    var self = this;
    this._$bar.off('click.vibeInsight').on('click.vibeInsight', '.vw-insight-expand', function() {
      self.togglePanel();
    });
    this._$panel.off('click.vibeInsight').on('click.vibeInsight', '.vw-insight-panel-close', function() {
      self.closePanel();
    });
  };

  VibeInsightBar.prototype.togglePanel = function() {
    this._isOpen ? this.closePanel() : this.openPanel();
  };

  VibeInsightBar.prototype.openPanel = function() {
    this._isOpen = true;
    this._$panel.addClass('open');
    this._$bar.find('.vw-insight-expand').attr('aria-expanded', 'true').html(CHEVRON_UP);
  };

  VibeInsightBar.prototype.closePanel = function() {
    this._isOpen = false;
    this._$panel.removeClass('open');
    this._$bar.find('.vw-insight-expand').attr('aria-expanded', 'false').html(CHEVRON_DOWN);
  };

  // Update insight values without full re-render
  VibeInsightBar.prototype.update = function(insights) {
    this._insights = insights;
    this._renderBar(insights);
    this._renderPanel(insights);
    this._bindEvents();
    if (this._isOpen) this.openPanel();
  };

  VibeInsightBar.prototype.destroy = function() {
    this._$bar.off('.vibeInsight').hide();
    this._$panel.off('.vibeInsight').removeClass('open');
  };

  global.VibeInsightBar = VibeInsightBar;

})(window);
