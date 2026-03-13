/* ═══════════════════════════════════════════════════════════════
   Vibe Widget — Axis Selector Dropdown
   Exposes: window.VibeAxisSelector
   ═══════════════════════════════════════════════════════════════ */
(function(global) {
  'use strict';

  /**
   * @param {jQuery} $toolbar   Widget toolbar element
   * @param {Object} opts       { xAxis, yAxis, dimensions[], metrics[], onChange(xAxis, yAxis) }
   */
  function VibeAxisSelector($toolbar, opts) {
    this._$toolbar   = $toolbar;
    this._opts       = opts || {};
    this._xAxis      = opts.xAxis || '';
    this._yAxis      = opts.yAxis || '';
    this._dimensions = opts.dimensions || [];
    this._metrics    = opts.metrics   || [];
    this._isOpen     = false;
    this._$panel     = $toolbar.find('.axis-dropdown-panel');
    this._$btn       = $toolbar.find('.vw-axis-btn');
    this._render();
    this._bindEvents();
  }

  VibeAxisSelector.prototype._render = function() {
    var self = this;
    var dimItems = this._dimensions.map(function(d) {
      return '<button class="axis-chip' + (d === self._xAxis ? ' selected' : '') + '" data-axis="x" data-val="' + self._esc(d) + '">' + self._esc(d) + '</button>';
    }).join('');
    var metItems = this._metrics.map(function(m) {
      return '<button class="axis-chip' + (m === self._yAxis ? ' selected' : '') + '" data-axis="y" data-val="' + self._esc(m) + '">' + self._esc(m) + '</button>';
    }).join('');

    this._$panel.html([
      '<h4>Axis Configuration</h4>',
      '<div class="axis-row">',
        '<div class="axis-col">',
          '<label>Group by (X)</label>',
          '<div class="axis-chip-list">' + (dimItems || '<span style="font-size:11px;color:#999">No dimensions</span>') + '</div>',
        '</div>',
        '<div class="axis-col">',
          '<label>Measure (Y)</label>',
          '<div class="axis-chip-list">' + (metItems || '<span style="font-size:11px;color:#999">No metrics</span>') + '</div>',
        '</div>',
      '</div>'
    ].join(''));
  };

  VibeAxisSelector.prototype._bindEvents = function() {
    var self = this;

    // Toggle on button click
    this._$btn.on('click.vibeAxis', function(e) {
      e.stopPropagation();
      self.toggle();
    });

    // Axis chip selection
    this._$panel.on('click.vibeAxis', '.axis-chip', function(e) {
      e.stopPropagation();
      var axis = $(this).data('axis');
      var val  = $(this).data('val');
      if (axis === 'x') {
        self._xAxis = val;
        self._$panel.find('[data-axis="x"]').removeClass('selected');
      } else {
        self._yAxis = val;
        self._$panel.find('[data-axis="y"]').removeClass('selected');
      }
      $(this).addClass('selected');
      // Update toolbar label
      self._$btn.find('.vw-axis-label').text('X: ' + self._xAxis + ' · Y: ' + self._yAxis);
      if (typeof self._opts.onChange === 'function') {
        self._opts.onChange(self._xAxis, self._yAxis);
      }
      self.close();
    });

    // Close on outside click
    $(document).on('click.vibeAxis' + this._uid(), function() { self.close(); });

    // Close on Escape
    $(document).on('keydown.vibeAxis' + this._uid(), function(e) {
      if (e.key === 'Escape') self.close();
    });
  };

  VibeAxisSelector.prototype.toggle = function() {
    this._isOpen ? this.close() : this.open();
  };

  VibeAxisSelector.prototype.open = function() {
    this._$panel.addClass('open');
    this._$btn.attr('aria-expanded', 'true');
    this._isOpen = true;
  };

  VibeAxisSelector.prototype.close = function() {
    this._$panel.removeClass('open');
    this._$btn.attr('aria-expanded', 'false');
    this._isOpen = false;
  };

  // Update available properties (called after data loads)
  VibeAxisSelector.prototype.updateProperties = function(dimensions, metrics) {
    this._dimensions = dimensions || [];
    this._metrics    = metrics    || [];
    this._render();
  };

  VibeAxisSelector.prototype.destroy = function() {
    var uid = this._uid();
    this._$btn.off('.vibeAxis');
    this._$panel.off('.vibeAxis');
    $(document).off('click.vibeAxis' + uid).off('keydown.vibeAxis' + uid);
  };

  VibeAxisSelector.prototype._uid = function() {
    if (!this.__uid) this.__uid = Math.random().toString(36).slice(2);
    return this.__uid;
  };

  VibeAxisSelector.prototype._esc = function(str) {
    return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  };

  global.VibeAxisSelector = VibeAxisSelector;

})(window);
