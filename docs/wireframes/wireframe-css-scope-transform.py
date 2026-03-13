"""
wireframe-css-scope-transform.py

Transforms all three Vibe Widget wireframe HTML files:
  1. Replaces <style> block with properly scoped CSS
  2. Scopes every rule under .vibe-widget
  3. Replaces old :root vars + hardcoded hex values with --vw-* tokens
  4. Removes global body/html/* resets (replaced with .vibe-widget scope)

Usage: python wireframe-css-scope-transform.py
"""

import re
import sys

sys.stdout.reconfigure(encoding="utf-8")

BASE = "C:/Workspace/Vibe/Widget/docs/wireframes/"

# ─── New CSS variables block (scoped to .vibe-widget) ────────────────────────
VW_VARS = """.vibe-widget {
  /* === Project Brand Colors (from CSS/config.css) === */
  --vw-blue: #1974d8;
  --vw-red: #D96C6C;
  --vw-green: #17C286;
  --vw-orange: #ED6334;
  --vw-yellow: #FFD000;
  --vw-success: #2cb30b;
  --vw-error: #c34343;
  --vw-key: #F56433;
  --vw-highlight: #FCD32D;
  --vw-warning: #FF9800;

  /* Status colors */
  --vw-status-0: #bbb;
  --vw-status-1: #f24a37;
  --vw-status-2: #f9c134;
  --vw-status-3: #bce222;
  --vw-status-4: #6de21f;
  --vw-status-5: #24d82d;
  --vw-status-6: #0fc118;

  /* Background scale */
  --vw-bg1: #fafafa;
  --vw-bg2: #f8f8f8;
  --vw-bg3: #f4f4f4;
  --vw-bg4: #eeeeee;

  /* Text */
  --vw-dark: #444444;
  --vw-sub: #999999;
  --vw-gray: #eeeeee;
  --vw-xgray: #aaaaaa;

  /* === Semantic Tokens === */
  --vw-color-primary: var(--vw-blue);
  --vw-color-primary-hover: #1560b8;
  --vw-color-text: var(--vw-dark);
  --vw-color-text-secondary: var(--vw-sub);
  --vw-color-text-muted: var(--vw-xgray);
  --vw-color-border: var(--vw-bg4);
  --vw-color-border-strong: #dddddd;
  --vw-color-bg: #ffffff;
  --vw-color-bg-subtle: var(--vw-bg1);
  --vw-color-bg-muted: var(--vw-bg3);
  --vw-color-success: var(--vw-success);
  --vw-color-error: var(--vw-error);
  --vw-color-warning: var(--vw-warning);
  --vw-color-key: var(--vw-key);
  --vw-color-highlight: var(--vw-highlight);

  /* === Layout Tokens === */
  --vw-radius-sm: 4px;
  --vw-radius-md: 6px;
  --vw-radius-lg: 8px;
  --vw-radius-xl: 12px;
  --vw-radius-full: 9999px;
  --vw-shadow-sm: 0 1px 3px rgba(0,0,0,0.10), 0 1px 2px rgba(0,0,0,0.06);
  --vw-shadow-md: 0 4px 6px rgba(0,0,0,0.07), 0 2px 4px rgba(0,0,0,0.06);
  --vw-shadow-lg: 0 10px 15px rgba(0,0,0,0.10), 0 4px 6px rgba(0,0,0,0.05);
  --vw-font: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --vw-transition: 200ms ease;

  /* === Container base === */
  font-family: var(--vw-font);
  font-size: 14px;
  color: var(--vw-color-text);
  box-sizing: border-box;
}
.vibe-widget *, .vibe-widget *::before, .vibe-widget *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}"""

# Extra chart-palette vars injected only for chart-views.html
CHART_VARS_EXTRA = """
  /* Chart palette mapped to project colors */
  --vw-chart-1: var(--vw-blue);
  --vw-chart-2: #8B5CF6;
  --vw-chart-3: var(--vw-green);
  --vw-chart-4: var(--vw-warning);
  --vw-chart-5: var(--vw-error);
  --vw-chart-6: #06B6D4;
  --vw-chart-7: var(--vw-orange);
  --vw-chart-8: #A78BFA;"""

# Wireframe-only page shell (NOT scoped — intentional, it's the preview host)
PAGE_SHELL_CSS = """/* ─── Wireframe preview page shell (wireframe-only, not production) ── */
body {
  font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-size: 14px;
  background: #f4f4f4;
  padding: 32px;
  min-height: 100vh;
}
"""

# ─── Token replacement maps ───────────────────────────────────────────────────
# Order matters: more-specific patterns first
TOKEN_REPLACEMENTS = [
    # Old CSS var references
    ("var(--color-primary-hover)",  "var(--vw-color-primary-hover)"),
    ("var(--color-primary)",        "var(--vw-color-primary)"),
    ("var(--color-text-primary)",   "var(--vw-color-text)"),
    ("var(--color-text-secondary)", "var(--vw-color-text-secondary)"),
    ("var(--color-text-tertiary)",  "var(--vw-color-text-muted)"),
    ("var(--color-border-strong)",  "var(--vw-color-border-strong)"),
    ("var(--color-border)",         "var(--vw-color-border)"),
    ("var(--color-bg-subtle)",      "var(--vw-color-bg-subtle)"),
    ("var(--color-bg-muted)",       "var(--vw-color-bg-muted)"),
    ("var(--color-bg)",             "var(--vw-color-bg)"),
    ("var(--color-success)",        "var(--vw-color-success)"),
    ("var(--color-warning)",        "var(--vw-color-warning)"),
    ("var(--color-danger)",         "var(--vw-color-error)"),
    ("var(--font-family)",          "var(--vw-font)"),
    ("var(--radius-sm)",            "var(--vw-radius-sm)"),
    ("var(--radius-md)",            "var(--vw-radius-md)"),
    ("var(--radius-lg)",            "var(--vw-radius-lg)"),
    ("var(--radius-xl)",            "var(--vw-radius-xl)"),
    ("var(--shadow-sm)",            "var(--vw-shadow-sm)"),
    ("var(--shadow-md)",            "var(--vw-shadow-md)"),
    ("var(--shadow-lg)",            "var(--vw-shadow-lg)"),
    ("var(--chart-1)",              "var(--vw-chart-1)"),
    ("var(--chart-2)",              "var(--vw-chart-2)"),
    ("var(--chart-3)",              "var(--vw-chart-3)"),
    ("var(--chart-4)",              "var(--vw-chart-4)"),
    ("var(--chart-5)",              "var(--vw-chart-5)"),
    ("var(--chart-6)",              "var(--vw-chart-6)"),
    ("var(--chart-7)",              "var(--vw-chart-7)"),
    ("var(--chart-8)",              "var(--vw-chart-8)"),
]

# Hardcoded hex values → vw tokens (only for property values, not arbitrary text)
HEX_REPLACEMENTS = [
    # Must be ordered longest/most-specific first to avoid partial matches
    ("#3B82F6", "var(--vw-color-primary)"),
    ("#2563EB", "var(--vw-color-primary-hover)"),
    ("#212529", "var(--vw-color-text)"),
    ("#868E96", "var(--vw-color-text-secondary)"),
    ("#ADB5BD", "var(--vw-color-text-muted)"),
    ("#DEE2E6", "var(--vw-color-border-strong)"),
    ("#E9ECEF", "var(--vw-color-border)"),
    ("#F8F9FA", "var(--vw-color-bg-subtle)"),
    ("#F1F3F5", "var(--vw-color-bg-muted)"),
    ("#FFFFFF", "var(--vw-color-bg)"),
    ("#22C55E", "var(--vw-color-success)"),
    ("#F59E0B", "var(--vw-color-warning)"),
    ("#EF4444", "var(--vw-color-error)"),
]

# Selectors to strip entirely (global resets we don't want)
GLOBAL_SELECTORS_TO_DROP = {
    ":root",
    "body",
    "html",
    "*, *::before, *::after",
    "*,*::before,*::after",
    "*, *::before,*::after",
    "*,*::before, *::after",
}


# ─── CSS tokenizer ────────────────────────────────────────────────────────────

def tokenize_css(css: str) -> list[tuple[str, str]]:
    """
    Tokenize CSS into a flat list of (type, value) tokens where type is:
      'comment'   /* ... */
      'atrule'    @charset, @import, @keyframes (full block or statement)
      'rule'      selector { declarations }
      'ws'        whitespace / empty lines between rules
    """
    tokens = []
    i = 0
    n = len(css)

    while i < n:
        # Whitespace between rules
        m = re.match(r'[ \t\n\r]+', css[i:])
        if m:
            tokens.append(('ws', m.group()))
            i += m.end()
            continue

        # Comment
        if css[i:i+2] == '/*':
            end = css.find('*/', i + 2)
            if end == -1:
                tokens.append(('comment', css[i:]))
                i = n
            else:
                tokens.append(('comment', css[i:end+2]))
                i = end + 2
            continue

        # @-rule
        if css[i] == '@':
            tok_type, tok_val, new_i = consume_atrule(css, i)
            tokens.append((tok_type, tok_val))
            i = new_i
            continue

        # Regular rule — collect selector up to first {
        brace = find_top_level_brace(css, i)
        if brace == -1:
            # No brace found — trailing junk
            tokens.append(('ws', css[i:]))
            i = n
            continue

        selector_raw = css[i:brace].strip()
        # Find matching closing brace
        close, block_inner = find_matching_close(css, brace)
        rule_val = css[i:close+1]
        tokens.append(('rule', rule_val, selector_raw, block_inner))
        i = close + 1

    return tokens


def find_top_level_brace(css: str, start: int) -> int:
    """Find index of first '{' that is not inside a string or comment."""
    i = start
    n = len(css)
    while i < n:
        c = css[i]
        if c == '{':
            return i
        if c == '"' or c == "'":
            i = skip_string(css, i)
            continue
        if css[i:i+2] == '/*':
            end = css.find('*/', i+2)
            i = end + 2 if end != -1 else n
            continue
        i += 1
    return -1


def find_matching_close(css: str, open_brace: int) -> tuple[int, str]:
    """Return (index_of_closing_brace, inner_content)."""
    i = open_brace + 1
    n = len(css)
    depth = 1
    while i < n and depth > 0:
        c = css[i]
        if c == '{':
            depth += 1
        elif c == '}':
            depth -= 1
            if depth == 0:
                return i, css[open_brace+1:i]
        elif c in '"\'':
            i = skip_string(css, i)
            continue
        elif css[i:i+2] == '/*':
            end = css.find('*/', i+2)
            i = (end + 2) if end != -1 else n
            continue
        i += 1
    # Unclosed — return end of string
    return n - 1, css[open_brace+1:]


def skip_string(css: str, start: int) -> int:
    """Skip past a quoted string, return index after closing quote."""
    quote = css[start]
    i = start + 1
    n = len(css)
    while i < n:
        if css[i] == '\\':
            i += 2
            continue
        if css[i] == quote:
            return i + 1
        i += 1
    return i


def consume_atrule(css: str, start: int) -> tuple[str, str, int]:
    """
    Consume an @-rule. Returns ('atrule', raw_text, new_position).
    Handles both statement @rules (@import, @charset) and block @rules (@keyframes, @media).
    """
    i = start
    n = len(css)
    # Find the end: either ; (statement) or { ... } (block)
    while i < n:
        c = css[i]
        if c == ';':
            return 'atrule', css[start:i+1], i+1
        if c == '{':
            close, _ = find_matching_close(css, i)
            return 'atrule', css[start:close+1], close+1
        if c in '"\'':
            i = skip_string(css, i)
            continue
        if css[i:i+2] == '/*':
            end = css.find('*/', i+2)
            i = (end + 2) if end != -1 else n
            continue
        i += 1
    return 'atrule', css[start:], n


# ─── Selector prefixing ───────────────────────────────────────────────────────

def prefix_selector(selector: str) -> str:
    """
    Prefix each comma-separated part of a selector with .vibe-widget,
    unless it already starts with .vibe-widget.
    """
    parts = split_selector_list(selector)
    result = []
    for part in parts:
        s = part.strip()
        if not s:
            continue
        if s.startswith('.vibe-widget'):
            result.append(s)
        else:
            result.append(f'.vibe-widget {s}')
    return ', '.join(result)


def split_selector_list(selector: str) -> list[str]:
    """Split selector list by commas, ignoring commas inside brackets/parens."""
    parts = []
    current = []
    depth = 0
    for ch in selector:
        if ch in '([':
            depth += 1
        elif ch in ')]':
            depth -= 1
        if ch == ',' and depth == 0:
            parts.append(''.join(current))
            current = []
        else:
            current.append(ch)
    if current:
        parts.append(''.join(current))
    return parts


def normalize_selector(s: str) -> str:
    """Normalize whitespace in selector for comparison."""
    return re.sub(r'\s+', ' ', s).strip()


# ─── Token value replacement ──────────────────────────────────────────────────

def replace_tokens_in_css(css: str) -> str:
    """Replace old var() references and hardcoded hex values with --vw-* tokens."""
    for old, new in TOKEN_REPLACEMENTS:
        css = css.replace(old, new)
    for old, new in HEX_REPLACEMENTS:
        css = re.sub(re.escape(old), new, css, flags=re.IGNORECASE)
    return css


# ─── Main transform ───────────────────────────────────────────────────────────

def transform_style_block(original_css: str, add_chart_vars: bool = False) -> str:
    """
    Given the raw content of a <style> block, return the transformed CSS with:
    - New .vibe-widget vars block
    - All rules scoped under .vibe-widget
    - Token values replaced
    """
    tokens = tokenize_css(original_css)

    scoped_rules = []

    for token in tokens:
        kind = token[0]

        if kind == 'ws':
            scoped_rules.append(token[1])
            continue

        if kind == 'comment':
            scoped_rules.append(token[1])
            continue

        if kind == 'atrule':
            raw = token[1]
            # @import, @charset, @keyframes — keep as-is, just replace tokens
            scoped_rules.append(replace_tokens_in_css(raw))
            continue

        if kind == 'rule':
            _, raw, selector_raw, block_inner = token
            norm_sel = normalize_selector(selector_raw)

            # Drop global reset selectors (:root, body, *, etc.)
            if norm_sel in GLOBAL_SELECTORS_TO_DROP:
                continue

            # Replace tokens in the declaration block
            block_transformed = replace_tokens_in_css(block_inner)

            # Prefix selector
            new_selector = prefix_selector(selector_raw)

            scoped_rules.append(f'{new_selector} {{{block_transformed}}}')
            continue

    # Build final vars block (with optional chart vars)
    vars_block = VW_VARS
    if add_chart_vars:
        # Insert chart vars before "/* === Container base ===" line
        marker = "  /* === Container base === */"
        vars_block = vars_block.replace(
            marker,
            CHART_VARS_EXTRA.rstrip() + "\n\n" + marker
        )

    scoped_css = ''.join(scoped_rules).strip()

    return (
        PAGE_SHELL_CSS
        + "\n"
        + "/* ─── Vibe Widget Design Tokens (scoped) ───────────────────── */\n"
        + vars_block
        + "\n\n"
        + "/* ─── Component Styles ──────────────────────────────────────── */\n"
        + scoped_css
        + "\n"
    )


def process_html_file(path: str, add_chart_vars: bool = False) -> None:
    with open(path, "r", encoding="utf-8") as f:
        html = f.read()

    style_match = re.search(r'<style>(.*?)</style>', html, re.DOTALL)
    if not style_match:
        print(f"  WARNING: no <style> block in {path}")
        return

    original_css = style_match.group(1)
    new_css = transform_style_block(original_css, add_chart_vars=add_chart_vars)

    new_html = html[:style_match.start()] + f'<style>\n{new_css}</style>' + html[style_match.end():]

    with open(path, "w", encoding="utf-8") as f:
        f.write(new_html)

    # Count rule lines as a sanity check
    rule_count = new_css.count('{')
    print(f"  OK  {path}")
    print(f"      {rule_count} rule blocks written")


# ─── Entry point ─────────────────────────────────────────────────────────────

print("Transforming wireframe CSS...")
process_html_file(BASE + "widget-overview.html",  add_chart_vars=False)
process_html_file(BASE + "chart-views.html",      add_chart_vars=True)
process_html_file(BASE + "drilldown-flow.html",   add_chart_vars=False)
print("Done.")
