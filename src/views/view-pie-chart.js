/* ═══════════════════════════════════════════════════════════════
   Vibe Widget — Pie / Donut Chart View (Chart.js 4.x)
   Exposes: window.VibePieChartView
   ═══════════════════════════════════════════════════════════════ */
(function(global) {
  'use strict';

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  // Shared chart utility helpers
  function getChartColors(widgetEl, count) {
    var colors = [];
    var defaults = ['#1974d8','#8B5CF6','#17C286','#FF9800','#c34343','#06B6D4','#ED6334','#A78BFA'];
    for (var i = 1; i <= 8; i++) {
      var v = getComputedStyle(widgetEl).getPropertyValue('--vw-chart-' + i).trim();
      colors.push(v || defaults[i - 1]);
    }
    var result = [];
    for (var j = 0; j < count; j++) result.push(colors[j % colors.length]);
    return result;
  }

  function getTooltipConfig() {
    return {
      backgroundColor: '#fff',
      borderColor: '#eeeeee',
      borderWidth: 1,
      titleColor: '#444',
      bodyColor: '#999',
      padding: 10,
      cornerRadius: 6,
      boxShadow: '0 4px 6px rgba(0,0,0,0.07)',
      titleFont: { family: '"Inter", sans-serif', size: 12, weight: '600' },
      bodyFont:  { family: '"Inter", sans-serif', size: 12 }
    };
  }

  // Center text plugin for doughnut chart
  var centerTextPlugin = {
    id: 'vibeCenterText',
    afterDraw: function(chart) {
      if (chart.config.type !== 'doughnut') return;
      var meta = chart.getDatasetMeta(0);
      if (!meta || !meta.data || !meta.data.length) return;
      var ctx = chart.ctx;
      var centerX = chart.chartArea ? (chart.chartArea.left + chart.chartArea.right) / 2 : chart.width / 2;
      var centerY = chart.chartArea ? (chart.chartArea.top + chart.chartArea.bottom) / 2 : chart.height / 2;
      var total = chart.config.data.datasets[0].data.reduce(function(a, b) { return a + b; }, 0);
      var label = chart._vibeLabel || 'Total';
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '600 18px "Inter", sans-serif';
      ctx.fillStyle = '#444444';
      ctx.fillText(total.toLocaleString('vi-VN'), centerX, centerY - 8);
      ctx.font = '400 11px "Inter", sans-serif';
      ctx.fillStyle = '#999999';
      ctx.fillText(label, centerX, centerY + 10);
      ctx.restore();
    }
  };

  function VibePieChartView() {
    this._chart     = null;
    this._container = null;
    this._widget    = null;
  }

  VibePieChartView.prototype.render = function(container, data, opts) {
    this._container = container;
    this._widget    = opts.widget;

    if (!global.Chart) {
      container.html('<div class="vw-empty">Chart.js not loaded.</div>');
      return;
    }

    var chartData = (global.VibeDataProcessor && data && data.length)
      ? global.VibeDataProcessor.mapAxes(data, opts.yAxis || 'total')
      : { labels: [], values: [] };

    var widgetEl = opts.widget.element[0];
    var colors   = getChartColors(widgetEl, chartData.labels.length);

    container.html('<div class="chart-area"><div class="vw-chart" style="position:relative;height:280px;width:100%;max-width:400px;margin:0 auto"><canvas></canvas></div><div class="legend"></div></div>');
    var canvas = container.find('canvas')[0];
    var ctx    = canvas.getContext('2d');

    // Register the center text plugin (idempotent)
    if (!Chart.registry.plugins.get('vibeCenterText')) {
      Chart.register(centerTextPlugin);
    }

    var self = this;
    this._chart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels:   chartData.labels,
        datasets: [{ data: chartData.values, backgroundColor: colors, hoverOffset: 8, borderWidth: 2, borderColor: '#fff' }]
      },
      options: {
        cutout: '60%',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend:  { display: false },
          tooltip: getTooltipConfig()
        },
        onClick: function(e, elements) {
          if (elements && elements.length && self._widget) {
            var idx = elements[0].index;
            var label = chartData.labels[idx];
            self._widget.drillDown(self._widget.options.xAxis, label);
          }
        }
      }
    });
    this._chart._vibeLabel = opts.yAxis || 'Total';

    this._buildLegend(container.find('.legend'), chartData, colors);
  };

  VibePieChartView.prototype._buildLegend = function($legend, chartData, colors) {
    var total = chartData.values.reduce(function(a, b) { return a + b; }, 0);
    var html  = chartData.labels.map(function(label, i) {
      var val = chartData.values[i] || 0;
      var pct = total > 0 ? ((val / total) * 100).toFixed(1) : '0.0';
      return '<div class="legend-item" data-idx="' + i + '">' +
        '<span class="legend-dot" style="background:' + colors[i] + '"></span>' +
        '<span class="legend-label">' + esc(label) + '</span>' +
        '<span class="legend-amount">' + val.toLocaleString('vi-VN') + '</span>' +
        '<span class="legend-pct">' + pct + '%</span>' +
        '</div>';
    }).join('');
    $legend.html(html);

    var self = this;
    $legend.on('click', '.legend-item', function() {
      var idx = parseInt($(this).data('idx'));
      if (self._chart) {
        // Toggle visibility of the slice
        var meta = self._chart.getDatasetMeta(0);
        var item = meta.data[idx];
        item.hidden = !item.hidden;
        self._chart.update();
      }
    });
  };

  VibePieChartView.prototype.update = function(data, opts) {
    if (!this._chart) return;
    var chartData = (global.VibeDataProcessor && data && data.length)
      ? global.VibeDataProcessor.mapAxes(data, (opts && opts.yAxis) || 'total')
      : { labels: [], values: [] };
    this._chart.data.labels = chartData.labels;
    this._chart.data.datasets[0].data = chartData.values;
    this._chart.update();
  };

  VibePieChartView.prototype.destroy = function() {
    if (this._chart) { this._chart.destroy(); this._chart = null; }
    if (this._container) this._container.off('click');
  };

  global.VibePieChartView = VibePieChartView;

})(window);
