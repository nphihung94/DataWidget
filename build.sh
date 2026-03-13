#!/usr/bin/env bash
# ═══════════════════════════════════════════════════════════════
# Vibe Widget Library — Build Script
# Concatenates all src/ modules in dependency order → dist/vibe-widget.js
# Usage: bash build.sh
# ═══════════════════════════════════════════════════════════════
set -e

DIST_DIR="dist"
OUTPUT="$DIST_DIR/vibe-widget.js"
CSS_OUT="$DIST_DIR/vibe-widget.css"

mkdir -p "$DIST_DIR"

# ── JavaScript — concatenate in dependency order ──────────────
echo "Building $OUTPUT ..."

{
  echo "/* Vibe Widget Library v1.0.0 | $(date '+%Y-%m-%d') */"
  echo ""
  cat src/core/data-processor.js
  echo ""
  cat src/core/filter-manager.js
  echo ""
  cat src/core/widget-base.js
  echo ""
  cat src/views/view-table.js
  echo ""
  cat src/views/view-pie-chart.js
  echo ""
  cat src/views/view-line-chart.js
  echo ""
  cat src/views/view-bar-chart.js
  echo ""
  cat src/ui/axis-selector.js
  echo ""
  cat src/ui/filter-panel.js
  echo ""
  cat src/ui/drill-breadcrumb.js
  echo ""
  cat src/ui/transaction-modal.js
  echo ""
  cat src/ui/insight-bar.js
  echo ""
  cat src/vibe-widget.js
} > "$OUTPUT"

# ── CSS — copy to dist ────────────────────────────────────────
echo "Copying CSS → $CSS_OUT ..."
cp src/styles/vibe-widget.css "$CSS_OUT"

echo ""
echo "Build complete:"
echo "  JS:  $OUTPUT  ($(wc -c < "$OUTPUT") bytes)"
echo "  CSS: $CSS_OUT  ($(wc -c < "$CSS_OUT") bytes)"
