/* ═══════════════════════════════════════════════════════════════
   Vibe Widget — Bar Chart View (Chart.js 4.x)
   Exposes: window.VibeBarChartView
   ═══════════════════════════════════════════════════════════════ */
(function(global) {
  'use strict';

  function getChartColors(widgetEl, count) {
    var defaults = ['#1974d8','#8B5CF6','#17C286','#FF9800','#c34343','#06B6D4','#ED6334','#A78BFA'];
    var colors = [];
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
      titleFont: { family: '"Inter", sans-serif', size: 12, weight: '600' },
      bodyFont:  { family: '"Inter", sans-serif', size: 12 }
    };
  }

  // Brighten a hex color for hover state
  function brighten(hex, amount) {
    hex = hex.replace('#', '');
    if (hex.length === 3) hex = hex.split('').map(function(c) { return c+c; }).join('');
    var r = Math.min(255, parseInt(hex.slice(0,2), 16) + amount);
    var g = Math.min(255, parseInt(hex.slice(2,4), 16) + amount);
    var b = Math.min(255, parseInt(hex.slice(4,6), 16) + amount);
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }

  function VibeBarChartView() {
    this._chart     = null;
    this._container = null;
    this._widget    = null;
  }

  VibeBarChartView.prototype.render = function(container, data, opts) {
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
    var hoverColors = colors.map(function(c) {
      try { return brighten(c, 30); } catch(e) { return c; }
    });

    container.html('<div class="chart-area" style="width:100%"><div class="vw-chart" style="position:relative;height:300px;width:100%"><canvas></canvas></div></div>');
    var canvas = container.find('canvas')[0];
    var ctx    = canvas.getContext('2d');

    var self = this;
    this._chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: chartData.labels,
        datasets: [{
          data:                 chartData.values,
          backgroundColor:      colors,
          hoverBackgroundColor: hoverColors,
          borderRadius:         4,
          barPercentage:        0.7,
          categoryPercentage:   0.8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            grid: { display: false },
            ticks: { font: { size: 11, family: '"Inter", sans-serif' }, color: '#ADB5BD' }
          },
          y: {
            grid: { color: '#E9ECEF' },
            ticks: { font: { size: 11, family: '"Inter", sans-serif' }, color: '#ADB5BD' }
          }
        },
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
  };

  VibeBarChartView.prototype.update = function(data, opts) {
    if (!this._chart) return;
    var chartData = (global.VibeDataProcessor && data && data.length)
      ? global.VibeDataProcessor.mapAxes(data, (opts && opts.yAxis) || 'total')
      : { labels: [], values: [] };
    this._chart.data.labels = chartData.labels;
    this._chart.data.datasets[0].data = chartData.values;
    this._chart.update();
  };

  VibeBarChartView.prototype.destroy = function() {
    if (this._chart) { this._chart.destroy(); this._chart = null; }
  };

  global.VibeBarChartView = VibeBarChartView;

})(window);
