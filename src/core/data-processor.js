/* ═══════════════════════════════════════════════════════════════
   Vibe Widget — Data Processor (stateless utility)
   Exposes: window.VibeDataProcessor
   ═══════════════════════════════════════════════════════════════ */
(function(global) {
  'use strict';

  // Helper: get nested property value via dot notation (e.g., "metadata.vendor")
  function getProp(obj, path) {
    return path.split('.').reduce(function(cur, key) {
      return cur != null ? cur[key] : undefined;
    }, obj);
  }

  // Helper: detect if a value is numeric
  function isNumeric(val) {
    return val !== null && val !== undefined && !isNaN(Number(val)) && typeof val !== 'boolean';
  }

  var VibeDataProcessor = {

    // Detect response shape: 'raw' or 'aggregated'
    detectResponseShape: function(data) {
      if (!data || !data.length) return 'raw';
      var first = data[0];
      // Pre-aggregated if items have 'count' or 'total' or 'transactions' array keys
      if (first.count !== undefined || first.total !== undefined || Array.isArray(first.transactions)) {
        return 'aggregated';
      }
      return 'raw';
    },

    // Group raw transactions by a property, computing aggregates per group
    groupBy: function(dataset, property, yAxis) {
      if (!dataset || !dataset.length) return [];
      yAxis = yAxis || 'amount';
      var groups = {};
      var order = [];

      dataset.forEach(function(tx) {
        var key = String(getProp(tx, property) || 'Unknown');
        if (!groups[key]) {
          groups[key] = { key: key, count: 0, total: 0, min: Infinity, max: -Infinity, transactions: [] };
          order.push(key);
        }
        var g = groups[key];
        var val = Number(getProp(tx, yAxis)) || 0;
        g.count++;
        g.total += val;
        if (val < g.min) g.min = val;
        if (val > g.max) g.max = val;
        g.transactions.push(tx);
      });

      return order.map(function(key) {
        var g = groups[key];
        g.avg = g.count > 0 ? g.total / g.count : 0;
        if (g.min === Infinity) g.min = 0;
        if (g.max === -Infinity) g.max = 0;
        return g;
      });
    },

    // Aggregate a set of transactions on a numeric field
    aggregate: function(transactions, metric, field) {
      field = field || 'amount';
      metric = metric || 'sum';
      if (!transactions || !transactions.length) return 0;
      var vals = transactions.map(function(tx) { return Number(getProp(tx, field)) || 0; });
      switch (metric) {
        case 'sum':   return vals.reduce(function(a, b) { return a + b; }, 0);
        case 'count': return transactions.length;
        case 'avg':   return vals.reduce(function(a, b) { return a + b; }, 0) / vals.length;
        case 'min':   return Math.min.apply(null, vals);
        case 'max':   return Math.max.apply(null, vals);
        default:      return 0;
      }
    },

    // Apply filter state to dataset — returns filtered array
    filter: function(dataset, filterState) {
      if (!dataset || !dataset.length) return [];
      if (!filterState) return dataset;
      var timeRange = filterState.timeRange || {};
      var dimensions = filterState.dimensions || {};

      return dataset.filter(function(tx) {
        // Time range filter
        if (timeRange.from || timeRange.to) {
          var txDate = new Date(tx.date);
          if (timeRange.from && txDate < new Date(timeRange.from)) return false;
          if (timeRange.to   && txDate > new Date(timeRange.to))   return false;
        }
        // Dimension filters (AND-combined)
        for (var prop in dimensions) {
          if (!dimensions.hasOwnProperty(prop)) continue;
          var allowed = dimensions[prop];
          if (allowed && allowed.length > 0) {
            var txVal = String(getProp(tx, prop) || '');
            if (allowed.indexOf(txVal) === -1) return false;
          }
        }
        return true;
      });
    },

    // Map grouped data to Chart.js-ready { labels, values }
    mapAxes: function(groupedData, yAxis) {
      yAxis = yAxis || 'total';
      return {
        labels: groupedData.map(function(g) { return g.key; }),
        values: groupedData.map(function(g) { return g[yAxis] != null ? g[yAxis] : g.total; })
      };
    },

    // Sort data array by column, direction 'asc'|'desc'
    sort: function(data, column, direction) {
      if (!data || !data.length) return data;
      direction = direction || 'asc';
      return data.slice().sort(function(a, b) {
        var av = getProp(a, column);
        var bv = getProp(b, column);
        // Numeric comparison
        if (isNumeric(av) && isNumeric(bv)) {
          return direction === 'asc' ? Number(av) - Number(bv) : Number(bv) - Number(av);
        }
        // String comparison
        av = String(av || '').toLowerCase();
        bv = String(bv || '').toLowerCase();
        if (av < bv) return direction === 'asc' ? -1 : 1;
        if (av > bv) return direction === 'asc' ? 1 : -1;
        return 0;
      });
    },

    // Paginate data, returns { rows, total, page, pages, from, to }
    paginate: function(data, page, pageSize) {
      data = data || [];
      page = Math.max(1, page || 1);
      pageSize = pageSize || 25;
      var total = data.length;
      var pages = Math.max(1, Math.ceil(total / pageSize));
      page = Math.min(page, pages);
      var from = (page - 1) * pageSize;
      var to = Math.min(from + pageSize, total);
      return { rows: data.slice(from, to), total: total, page: page, pages: pages, from: from + 1, to: to };
    },

    // Get unique sorted values for a property (for filter dropdowns)
    getUniqueValues: function(dataset, property) {
      if (!dataset || !dataset.length) return [];
      var seen = {};
      var vals = [];
      dataset.forEach(function(tx) {
        var v = String(getProp(tx, property) || '');
        if (!seen[v]) { seen[v] = true; vals.push(v); }
      });
      return vals.sort();
    },

    // Compute KPI insights from dataset
    computeInsights: function(dataset, yAxisField) {
      yAxisField = yAxisField || 'amount';
      if (!dataset || !dataset.length) {
        return { total: 0, avg: 0, count: 0, topCategory: 'N/A', successRate: 'N/A', topMerchant: 'N/A' };
      }
      var total = 0, count = dataset.length;
      var catCounts = {}, merchantTotals = {}, statusCounts = { completed: 0 };

      dataset.forEach(function(tx) {
        var val = Number(getProp(tx, yAxisField)) || 0;
        total += val;
        var cat = tx.category || tx.type || '';
        if (cat) catCounts[cat] = (catCounts[cat] || 0) + 1;
        var merchant = tx.merchant || tx.merchantName || '';
        if (merchant) merchantTotals[merchant] = (merchantTotals[merchant] || 0) + val;
        if (tx.status && String(tx.status).toLowerCase() === 'completed') statusCounts.completed++;
      });

      var topCategory = Object.keys(catCounts).sort(function(a, b) { return catCounts[b] - catCounts[a]; })[0] || 'N/A';
      var topMerchant = Object.keys(merchantTotals).sort(function(a, b) { return merchantTotals[b] - merchantTotals[a]; })[0] || 'N/A';
      var successRate = count > 0 ? (statusCounts.completed / count * 100).toFixed(1) + '%' : 'N/A';

      return {
        total: total,
        avg: count > 0 ? total / count : 0,
        count: count,
        topCategory: topCategory,
        successRate: successRate,
        topMerchant: topMerchant
      };
    },

    // Detect property types from dataset (dimension=string, metric=numeric)
    detectPropertyTypes: function(dataset, sampleSize) {
      if (!dataset || !dataset.length) return { dimensions: [], metrics: [] };
      sampleSize = Math.min(sampleSize || 10, dataset.length);
      var sample = dataset.slice(0, sampleSize);
      var keys = Object.keys(sample[0]).filter(function(k) { return k !== 'id' && k !== 'transactions'; });
      var dimensions = [], metrics = [];

      keys.forEach(function(key) {
        var numericCount = 0;
        sample.forEach(function(row) {
          if (isNumeric(row[key])) numericCount++;
        });
        if (numericCount >= sampleSize * 0.7) {
          metrics.push(key);
        } else {
          dimensions.push(key);
        }
      });
      return { dimensions: dimensions, metrics: metrics };
    },

    // Auto-detect sensible xAxis/yAxis defaults from dataset
    // Prefers date-named keys for xAxis; first string dimension otherwise
    // Returns { xAxis: string|null, yAxis: string|null }
    autoDetectAxes: function(dataset) {
      var types = this.detectPropertyTypes(dataset);
      var xAxis = null;
      // Prefer a dimension whose name contains 'date' or 'time' for xAxis
      for (var i = 0; i < types.dimensions.length; i++) {
        var key = types.dimensions[i].toLowerCase();
        if (key.indexOf('date') !== -1 || key.indexOf('time') !== -1) {
          xAxis = types.dimensions[i];
          break;
        }
      }
      // Fall back to first dimension
      if (!xAxis && types.dimensions.length > 0) {
        xAxis = types.dimensions[0];
      }
      return {
        xAxis: xAxis,
        yAxis: types.metrics.length > 0 ? types.metrics[0] : null
      };
    },

    // Parse a single CSV line, handling double-quoted fields (commas inside quotes, escaped "" quotes)
    _parseCSVLine: function(line) {
      var result = [];
      var current = '';
      var inQuotes = false;
      for (var i = 0; i < line.length; i++) {
        var ch = line[i];
        if (inQuotes) {
          if (ch === '"' && line[i + 1] === '"') {
            // Escaped double-quote inside quoted field
            current += '"';
            i++;
          } else if (ch === '"') {
            inQuotes = false;
          } else {
            current += ch;
          }
        } else {
          if (ch === '"') {
            inQuotes = true;
          } else if (ch === ',') {
            result.push(current.trim());
            current = '';
          } else {
            current += ch;
          }
        }
      }
      result.push(current.trim());
      return result;
    },

    // Parse a full CSV string into an array of row objects
    // First row = headers; numeric strings are coerced to numbers; blank lines skipped
    parseCSV: function(csvString) {
      if (!csvString || typeof csvString !== 'string') return [];
      var lines = csvString.trim().split('\n');
      if (lines.length < 2) return [];

      var headers = this._parseCSVLine(lines[0]);
      var results = [];

      for (var i = 1; i < lines.length; i++) {
        var line = lines[i].trim();
        if (!line) continue;
        var values = this._parseCSVLine(line);
        var obj = {};
        for (var j = 0; j < headers.length; j++) {
          var raw = values[j] !== undefined ? values[j] : '';
          // Coerce to number when the string is a valid finite number
          var num = parseFloat(raw);
          obj[headers[j]] = (!isNaN(num) && raw !== '' && isNumeric(raw)) ? num : raw;
        }
        results.push(obj);
      }
      return results;
    }
  };

  global.VibeDataProcessor = VibeDataProcessor;

})(window);
