/* ═══════════════════════════════════════════════════════════════
   Vibe Widget — Transaction Detail Modal
   Exposes: window.VibeTransactionModal
   ═══════════════════════════════════════════════════════════════ */
(function(global) {
  'use strict';

  var CLOSE_SVG = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><line x1="3" y1="3" x2="13" y2="13"/><line x1="13" y1="3" x2="3" y2="13"/></svg>';

  // Fields to skip or show with special rendering
  var SKIP_KEYS   = ['id', 'transactions'];
  var AMOUNT_KEYS = ['amount', 'total', 'revenue', 'value', 'price'];
  var DATE_KEYS   = ['date', 'createdAt', 'updatedAt', 'timestamp'];
  var STATUS_KEYS = ['status', 'state'];

  // Classify a field key into a display section
  function classifyKey(key) {
    if (AMOUNT_KEYS.indexOf(key) !== -1) return 'financial';
    if (DATE_KEYS.indexOf(key) !== -1)   return 'dates';
    if (STATUS_KEYS.indexOf(key) !== -1) return 'details';
    return 'other';
  }

  var SECTION_LABELS = { financial: 'Financial', details: 'Details', dates: 'Dates', other: 'Other' };
  var SECTION_ORDER  = ['financial', 'details', 'dates', 'other'];

  function VibeTransactionModal() {
    this._$backdrop = null;
    this._$panel    = null;
    this._prevFocus = null;
  }

  /**
   * Open modal with transaction data
   * @param {Array}  transactions  Array of raw transaction objects
   * @param {Object} context       { row: groupRow } optional context
   */
  VibeTransactionModal.prototype.open = function(transactions, context) {
    this.close(); // Close any existing modal first
    if (!transactions || !transactions.length) return;

    this._prevFocus = document.activeElement;
    var tx = transactions[0];  // Show first transaction in header
    var self = this;

    var avatarInitials = this._initials(tx.merchant || tx.merchantName || tx.category || '?');
    var merchantName   = tx.merchant || tx.merchantName || tx.category || 'Transaction';
    var txId           = tx.id || tx.transactionId || '';
    var showAll        = transactions.length > 1;

    var headerHtml = [
      '<div class="detail-header">',
        '<div class="detail-avatar">' + avatarInitials + '</div>',
        '<div>',
          '<div class="detail-merchant-name">' + this._esc(merchantName) + '</div>',
          txId ? '<div class="detail-tx-id">' + this._esc(txId) + '</div>' : '',
        '</div>',
        '<button class="detail-close" aria-label="Close">' + CLOSE_SVG + '</button>',
      '</div>'
    ].join('');

    var fieldsHtml = this._buildFields(tx);

    // Sub-table with search for multiple transactions
    var txSlice = showAll ? transactions.slice(0, 50) : [];
    var subTableHtml = '';
    if (showAll) {
      var searchInput = '<div class="detail-sub-search">' +
        '<input type="text" class="detail-sub-search__input" placeholder="Search transactions\u2026">' +
        '</div>';
      subTableHtml = [
        '<div class="sub-header">' + transactions.length + ' transactions in this group</div>',
        searchInput,
        '<div class="sub-table-wrap">',
        this._buildSubTable(txSlice),
        '</div>'
      ].join('');
    }

    var footerHtml = '<div class="detail-footer"><button class="btn-ghost vw-modal-close-btn">Close</button></div>';
    var panelHtml  = headerHtml + fieldsHtml + subTableHtml + footerHtml;

    this._$backdrop = $('<div class="vw-modal-backdrop" role="dialog" aria-modal="true" aria-label="Transaction Details"></div>');
    this._$panel    = $('<div class="detail-panel"></div>').html(panelHtml);
    this._$backdrop.append(this._$panel);
    $('body').append(this._$backdrop);

    // Bind close events
    this._$backdrop.on('click.vibeModal', function(e) {
      if ($(e.target).is(self._$backdrop)) self.close();
    });
    this._$backdrop.on('click.vibeModal', '.detail-close, .vw-modal-close-btn', function() {
      self.close();
    });
    $(document).on('keydown.vibeModal', function(e) {
      if (e.key === 'Escape') self.close();
      if (e.key === 'Tab') self._trapFocus(e);
    });

    // Sub-table live search (client-side, no debounce — max 50 rows)
    if (showAll) {
      this._$panel.on('input.vibeModal', '.detail-sub-search__input', function() {
        var q = $(this).val().toLowerCase().trim();
        var filtered = q ? txSlice.filter(function(t) {
          return Object.keys(t).some(function(k) {
            return String(t[k] != null ? t[k] : '').toLowerCase().indexOf(q) !== -1;
          });
        }) : txSlice;
        self._$panel.find('.sub-table-wrap').html(
          filtered.length
            ? self._buildSubTable(filtered)
            : '<div class="detail-sub-empty">No matching transactions</div>'
        );
      });
    }

    // Focus first focusable element
    var $focusable = this._$panel.find('button, [tabindex]').first();
    if ($focusable.length) $focusable.focus();
  };

  // Build grouped field rows from a transaction object
  VibeTransactionModal.prototype._buildFields = function(tx) {
    var self = this;
    // Collect fields into section groups
    var groups = { financial: [], details: [], dates: [], other: [] };
    Object.keys(tx).forEach(function(key) {
      if (SKIP_KEYS.indexOf(key) !== -1) return;
      var val = tx[key];
      if (val === null || val === undefined) return;
      groups[classifyKey(key)].push({ key: key, val: val });
    });

    var html = '';
    var firstSection = true;
    SECTION_ORDER.forEach(function(section) {
      var fields = groups[section];
      if (!fields.length) return;
      var cls = firstSection ? 'detail-section-header detail-section-first' : 'detail-section-header';
      firstSection = false;
      html += '<div class="' + cls + '">' + self._esc(SECTION_LABELS[section]) + '</div>';
      fields.forEach(function(f) {
        var label = f.key.replace(/([A-Z])/g, ' $1').replace(/^./, function(s) { return s.toUpperCase(); });
        var valueHtml = self._renderFieldValue(f.key, f.val);
        html += '<div class="detail-row"><span class="detail-label">' + self._esc(label) + '</span>' + valueHtml + '</div>';
      });
    });
    return html;
  };

  // Render formatted value for a single field (extracted for reuse)
  VibeTransactionModal.prototype._renderFieldValue = function(key, val) {
    if (AMOUNT_KEYS.indexOf(key) !== -1) {
      var num = Number(val);
      return '<span class="detail-value amount">' + (isNaN(num) ? this._esc(val) : num.toLocaleString('vi-VN')) + '</span>';
    }
    if (DATE_KEYS.indexOf(key) !== -1) {
      try { return '<span class="detail-value">' + new Date(val).toLocaleString() + '</span>'; }
      catch(e) { return '<span class="detail-value">' + this._esc(val) + '</span>'; }
    }
    if (STATUS_KEYS.indexOf(key) !== -1) {
      var s = String(val).toLowerCase();
      var cls = s === 'completed' || s === 'success' ? 'badge-success'
              : s === 'pending' ? 'badge-warning'
              : s === 'failed' || s === 'error' ? 'badge-danger' : 'badge-neutral';
      return '<span class="detail-value"><span class="badge ' + cls + '">' + this._esc(val) + '</span></span>';
    }
    return '<span class="detail-value">' + this._esc(String(val)) + '</span>';
  };

  // Build mini sub-table of multiple transactions
  VibeTransactionModal.prototype._buildSubTable = function(transactions) {
    if (!transactions || !transactions.length) return '';
    // Pick up to 4 key columns for the sub-table
    var cols = ['date', 'merchant', 'amount', 'status'].filter(function(k) {
      return transactions[0] && transactions[0][k] !== undefined;
    });
    if (!cols.length) cols = Object.keys(transactions[0]).slice(0, 4);

    var thead = '<thead><tr>' + cols.map(function(c) {
      return '<th>' + c.charAt(0).toUpperCase() + c.slice(1) + '</th>';
    }).join('') + '</tr></thead>';

    var self = this;
    var tbody = '<tbody>' + transactions.map(function(tx) {
      return '<tr>' + cols.map(function(c) {
        var v = tx[c];
        if (DATE_KEYS.indexOf(c) !== -1)   { try { v = new Date(v).toLocaleDateString(); } catch(e) {} }
        if (AMOUNT_KEYS.indexOf(c) !== -1) { var n = Number(v); if (!isNaN(n)) v = n.toLocaleString('vi-VN'); }
        return '<td>' + self._esc(String(v !== undefined ? v : '')) + '</td>';
      }).join('') + '</tr>';
    }).join('') + '</tbody>';

    return '<table class="sub-table">' + thead + tbody + '</table>';
  };

  // Keep Tab focus inside modal
  VibeTransactionModal.prototype._trapFocus = function(e) {
    if (!this._$panel) return;
    var focusable = this._$panel.find('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])').filter(':visible');
    var first = focusable.first()[0];
    var last  = focusable.last()[0];
    if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault(); }
    else if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault(); }
  };

  VibeTransactionModal.prototype.close = function() {
    if (this._$backdrop) {
      this._$backdrop.remove();
      this._$backdrop = null;
      this._$panel    = null;
    }
    $(document).off('keydown.vibeModal');
    if (this._prevFocus && this._prevFocus.focus) this._prevFocus.focus();
    this._prevFocus = null;
  };

  VibeTransactionModal.prototype._initials = function(str) {
    return String(str).trim().split(/\s+/).slice(0, 2).map(function(w) { return w[0] || ''; }).join('').toUpperCase() || '?';
  };

  VibeTransactionModal.prototype._esc = function(str) {
    return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  };

  global.VibeTransactionModal = VibeTransactionModal;

})(window);
