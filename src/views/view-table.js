/* ═══════════════════════════════════════════════════════════════
   Vibe Widget — Table View
   Exposes: window.VibeTableView
   ═══════════════════════════════════════════════════════════════ */
(function(global) {
  'use strict';

  var SORT_ASC_SVG  = '<svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><polyline points="2,7 5,3 8,7"/></svg>';
  var SORT_DESC_SVG = '<svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><polyline points="2,3 5,7 8,3"/></svg>';
  var SORT_BOTH_SVG = '<svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><polyline points="2,4 5,2 8,4"/><polyline points="2,6 5,8 8,6"/></svg>';

  // Escape HTML special chars to prevent XSS from user-supplied CSV data
  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function VibeTableView() {
    this._container   = null;
    this._widget      = null;
    this._data        = [];
    this._rawData     = [];
    this._columns     = [];
    this._sortCol     = null;
    this._sortDir     = 'asc';
    this._page        = 1;
    this._pageSize    = 25;
    this._searchQuery = '';   // current text-filter query (lowercased)
    this._searchTimer = null; // debounce handle for search input
  }

  VibeTableView.prototype.render = function(container, data, opts) {
    this._container   = container;
    this._widget      = opts.widget;
    this._data        = data || [];
    this._rawData     = opts.rawData || [];
    this._page        = 1;
    this._searchQuery = '';   // clear search on every new render
    this._columns     = this._inferColumns(data);
    this._drawTable();
  };

  // Infer columns from data keys with type detection
  VibeTableView.prototype._inferColumns = function(data) {
    if (!data || !data.length) return [];
    var first = data[0];
    var cols = [];
    // Priority fields first
    var priority = ['key', 'category', 'merchant', 'date', 'count', 'total', 'avg', 'amount', 'status'];
    var keys = Object.keys(first).filter(function(k) {
      return k !== 'transactions' && k !== 'min' && k !== 'max';
    });
    // Sort keys by priority
    keys.sort(function(a, b) {
      var ai = priority.indexOf(a), bi = priority.indexOf(b);
      if (ai === -1) ai = 999;
      if (bi === -1) bi = 999;
      return ai - bi;
    });
    keys.forEach(function(key) {
      var sample = first[key];
      var type = 'string';
      if (typeof sample === 'number' || (typeof sample === 'string' && !isNaN(Number(sample)) && sample !== '')) {
        type = 'number';
      }
      if (key === 'amount' || key === 'total' || key === 'avg' || key === 'revenue') type = 'currency';
      if (key === 'status') type = 'status';
      if (key === 'date' || /date/i.test(key)) type = 'date';
      var label = key.charAt(0).toUpperCase() + key.replace(/([A-Z])/g, ' $1').slice(1);
      cols.push({ key: key, label: label, type: type, sortable: true, align: (type === 'number' || type === 'currency') ? 'right' : 'left' });
    });
    return cols.slice(0, 8);  // Cap at 8 columns
  };

  // Format cell value based on type
  VibeTableView.prototype._formatCell = function(value, type) {
    if (value === null || value === undefined) return '<span class="muted">—</span>';
    switch (type) {
      case 'currency':
        var num = Number(value);
        if (isNaN(num)) return value;
        return num.toLocaleString('vi-VN', { style: 'decimal', maximumFractionDigits: 0 });
      case 'number':
        var n = Number(value);
        return isNaN(n) ? value : n.toLocaleString();
      case 'date':
        try { return new Date(value).toLocaleDateString(); } catch(e) { return value; }
      case 'status':
        var s = String(value).toLowerCase();
        var cls = s === 'completed' || s === 'success' ? 'badge-success'
                : s === 'pending'  || s === 'processing' ? 'badge-warning'
                : s === 'failed'   || s === 'error'   ? 'badge-danger' : 'badge-neutral';
        return '<span class="badge ' + cls + '">' + esc(value) + '</span>';
      default:
        return esc(value);
    }
  };

  VibeTableView.prototype._drawTable = function() {
    var self = this;
    var dp = global.VibeDataProcessor;

    // Filter grouped rows by search query before sort/paginate
    var displayData = this._data;
    if (this._searchQuery) {
      var q = this._searchQuery;
      displayData = this._data.filter(function(row) {
        return self._columns.some(function(col) {
          return String(row[col.key] != null ? row[col.key] : '').toLowerCase().indexOf(q) !== -1;
        });
      });
    }

    var sortedData = this._sortCol && dp
      ? dp.sort(displayData, this._sortCol, this._sortDir)
      : displayData;
    var paginated = dp
      ? dp.paginate(sortedData, this._page, this._pageSize)
      : { rows: sortedData, total: sortedData.length, page: 1, pages: 1, from: 1, to: sortedData.length };
    var rows = paginated.rows;

    var thead = '<thead><tr>' + this._columns.map(function(col) {
      var isSort = self._sortCol === col.key;
      var sortIcon = isSort ? (self._sortDir === 'asc' ? SORT_ASC_SVG : SORT_DESC_SVG) : SORT_BOTH_SVG;
      var cls = ['sortable', isSort ? 'sorted' : '', col.align === 'right' ? 'r' : ''].filter(Boolean).join(' ');
      return '<th class="' + cls + '" data-col="' + esc(col.key) + '">' + esc(col.label) + '<span class="sort-icon-wrap">' + sortIcon + '</span></th>';
    }).join('') + '</tr></thead>';

    var emptyMsg = this._searchQuery ? 'No matching rows' : 'No data';
    var tbody = '<tbody>' + (rows.length > 0
      ? rows.map(function(row, ri) {
          var cells = self._columns.map(function(col, ci) {
            var cls = col.align === 'right' ? 'r' : '';
            return '<td class="' + cls + '" data-col-idx="' + ci + '" data-row-idx="' + ri + '">' + self._formatCell(row[col.key], col.type) + '</td>';
          }).join('');
          return '<tr data-row-idx="' + ri + '">' + cells + '</tr>';
        }).join('')
      : '<tr><td colspan="' + this._columns.length + '" style="text-align:center;color:var(--vw-color-text-secondary);padding:32px">' + emptyMsg + '</td></tr>'
    ) + '</tbody>';

    // Search bar above table
    var searchHtml = '<div class="vw-table-search">' +
      '<input type="text" class="vw-table-search__input" placeholder="Search rows\u2026" value="' + esc(this._searchQuery) + '">' +
      '</div>';

    var html = searchHtml + '<div class="table-wrap"><table>' + thead + tbody + '</table></div>';
    this._container.html(html);
    this._paginated = paginated;

    // Update footer with pagination
    this._drawFooter(paginated);
    this._bindEvents();
  };

  VibeTableView.prototype._drawFooter = function(paginated) {
    var $footer = this._widget.element.find('.footer');
    $footer.show();
    var countText = 'Rows ' + paginated.from + '–' + paginated.to + ' of ' + paginated.total;
    var pageBtns = '';
    if (paginated.page > 1) pageBtns += '<button class="page-btn" data-page="' + (paginated.page - 1) + '">‹</button>';
    for (var p = Math.max(1, paginated.page - 2); p <= Math.min(paginated.pages, paginated.page + 2); p++) {
      pageBtns += '<button class="page-btn' + (p === paginated.page ? ' active' : '') + '" data-page="' + p + '">' + p + '</button>';
    }
    if (paginated.page < paginated.pages) pageBtns += '<button class="page-btn" data-page="' + (paginated.page + 1) + '">›</button>';

    var pageSizes = [25, 50, 100].map(function(s) {
      return '<option value="' + s + '"' + (s === this._pageSize ? ' selected' : '') + '>' + s + ' / page</option>';
    }, this).join('');

    $footer.html(
      '<span class="footer__count">' + countText + '</span>' +
      '<div class="footer__spacer"></div>' +
      '<select class="page-size-select">' + pageSizes + '</select>' +
      '<div class="pagination">' + pageBtns + '</div>'
    );
  };

  VibeTableView.prototype._bindEvents = function() {
    var self = this;
    var $container = this._container;

    // Column sort
    $container.on('click.vibeTable', 'th[data-col]', function() {
      var col = $(this).data('col');
      if (self._sortCol === col) {
        self._sortDir = self._sortDir === 'asc' ? 'desc' : 'asc';
      } else {
        self._sortCol = col;
        self._sortDir = 'asc';
      }
      self._page = 1;
      self._drawTable();
    });

    // Cell click: key column (col 0) → drill-down; value columns → modal
    $container.on('click.vibeTable', 'tbody td', function(e) {
      e.stopPropagation();
      var colIdx = parseInt($(this).data('col-idx'));
      var rowIdx = parseInt($(this).data('row-idx'));
      var row = (self._paginated && self._paginated.rows) ? self._paginated.rows[rowIdx] : null;
      if (!row) return;
      if (colIdx === 0 && self._widget && row.key !== undefined) {
        // Key column click → drill-down
        self._widget.drillDown(self._widget.options.xAxis, row.key);
      } else if (row.transactions && row.transactions.length && self._widget && self._widget.modal) {
        // Value column click → transaction modal
        self._widget.modal.open(row.transactions.slice(0, 50), { row: row });
      }
    });

    // Debounced search input — filters grouped rows in-memory, no re-fetch
    $container.on('input.vibeTable', '.vw-table-search__input', function() {
      var val = $(this).val().toLowerCase().trim();
      clearTimeout(self._searchTimer);
      self._searchTimer = setTimeout(function() {
        if (val !== self._searchQuery) {
          self._searchQuery = val;
          self._page = 1;
          self._drawTable();
          // Restore focus and cursor after re-render
          var $input = $container.find('.vw-table-search__input');
          $input.focus().val('').val(val);
        }
      }, 200);
    });

    // Pagination — off() first to prevent stacking on every _drawTable() call
    var $footer = self._widget.element.find('.footer');
    $footer.off('.vibeTable');
    $footer.on('click.vibeTable', '.page-btn', function() {
      self._page = parseInt($(this).data('page'));
      self._drawTable();
    });
    $footer.on('change.vibeTable', '.page-size-select', function() {
      self._pageSize = parseInt($(this).val());
      self._page = 1;
      self._drawTable();
    });
  };

  VibeTableView.prototype.destroy = function() {
    clearTimeout(this._searchTimer);
    if (this._container) this._container.off('.vibeTable');
    if (this._widget) this._widget.element.find('.footer').off('.vibeTable');
  };

  global.VibeTableView = VibeTableView;

})(window);
