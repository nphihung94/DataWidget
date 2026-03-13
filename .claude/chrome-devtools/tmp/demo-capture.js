import { getBrowser, getPage, disconnectBrowser, outputJSON } from '../../skills/chrome-devtools/scripts/lib/browser.js';
import path from 'path';
import fs from 'fs';

const SCREENSHOTS_DIR = 'C:/Workspace/Vibe/Widget/plans/reports/demo-screenshots';
const BASE_URL = 'http://localhost:8765/demo/index.html';

const consoleErrors = [];
const results = [];

async function wait(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function capture(page, filename, description) {
  const filepath = path.join(SCREENSHOTS_DIR, filename);
  await page.screenshot({ path: filepath, fullPage: false });
  results.push({ filename, description, path: filepath });
  return filepath;
}

async function captureFullPage(page, filename, description) {
  const filepath = path.join(SCREENSHOTS_DIR, filename);
  await page.screenshot({ path: filepath, fullPage: true });
  results.push({ filename, description, path: filepath });
  return filepath;
}

async function run() {
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });

  const browser = await getBrowser();
  const page = await getPage(browser);

  // Capture console errors
  page.on('console', msg => {
    if (msg.type() === 'error') {
      consoleErrors.push({ type: 'error', text: msg.text() });
    } else if (msg.type() === 'warn') {
      consoleErrors.push({ type: 'warn', text: msg.text() });
    }
  });

  page.on('pageerror', err => {
    consoleErrors.push({ type: 'pageerror', text: err.message });
  });

  // Set viewport for a nice wide desktop view
  await page.setViewport({ width: 1440, height: 900 });

  // 1. Navigate to demo page
  await page.goto(BASE_URL, { waitUntil: 'networkidle2', timeout: 30000 });
  await wait(2000);

  // 2. Full-page screenshot of initial state
  await captureFullPage(page, '01-initial-state-full-page.png', 'Full page initial state - all widgets visible');

  // 3. Viewport screenshot
  await capture(page, '02-initial-viewport.png', 'Initial viewport state');

  // 4. Try to scroll to and screenshot the table widget
  // First, get the page structure to find relevant selectors
  const pageInfo = await page.evaluate(() => {
    // Gather info about widgets present
    const widgets = [];
    // Look for common widget container patterns
    const selectors = [
      '[class*="table"]', '[class*="Table"]',
      '[class*="widget"]', '[class*="Widget"]',
      'table', '.vibe-widget', '[data-widget]'
    ];
    for (const sel of selectors) {
      const els = document.querySelectorAll(sel);
      if (els.length > 0) {
        widgets.push({ selector: sel, count: els.length, firstId: els[0].id, firstClass: els[0].className?.substring(0, 100) });
      }
    }

    // Find breadcrumb elements
    const breadcrumbs = document.querySelectorAll('[class*="breadcrumb"], [class*="Breadcrumb"], nav[aria-label*="breadcrumb"]');

    // Find modal triggers
    const modals = document.querySelectorAll('[class*="modal"], [class*="Modal"]');

    // Find pie chart elements
    const charts = document.querySelectorAll('canvas, svg, [class*="chart"], [class*="Chart"], [class*="pie"], [class*="Pie"]');

    // Find insight/expand buttons
    const expandBtns = document.querySelectorAll('[class*="expand"], [class*="Expand"], [class*="insight"], [class*="Insight"]');

    return {
      title: document.title,
      url: location.href,
      bodyClasses: document.body.className,
      widgets,
      breadcrumbCount: breadcrumbs.length,
      modalCount: modals.length,
      chartCount: charts.length,
      expandBtnCount: expandBtns.length,
      allIds: Array.from(document.querySelectorAll('[id]')).map(el => el.id).slice(0, 50),
      allTopLevelClasses: Array.from(document.querySelectorAll('body > *, body > * > *')).map(el => ({ tag: el.tagName, cls: el.className?.toString().substring(0, 80), id: el.id })).slice(0, 30)
    };
  });

  results.push({ type: 'pageInfo', data: pageInfo });

  // 5. Scroll down to see all content, then screenshot
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2));
  await wait(500);
  await capture(page, '03-scrolled-mid.png', 'Page scrolled to middle');

  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await wait(500);
  await capture(page, '04-scrolled-bottom.png', 'Page scrolled to bottom');

  // Scroll back to top
  await page.evaluate(() => window.scrollTo(0, 0));
  await wait(300);

  // 6. Try to find and screenshot table widget specifically
  const tableEl = await page.$('table, [class*="table-widget"], [class*="TableWidget"], [class*="data-table"]');
  if (tableEl) {
    await tableEl.scrollIntoView();
    await wait(500);
    await capture(page, '05-table-widget.png', 'Table widget focused');

    // Try clicking a table row
    const tableRow = await page.$('table tbody tr, [class*="table"] [class*="row"]:not([class*="header"])');
    if (tableRow) {
      await tableRow.click();
      await wait(1000);
      await capture(page, '06-table-row-click.png', 'After clicking table row - possible drill-down/breadcrumb');
    }
  } else {
    results.push({ note: 'No table element found with standard selectors' });
  }

  // 7. Try to find pie chart and click a slice
  await page.evaluate(() => window.scrollTo(0, 0));
  await wait(300);

  const pieSlice = await page.$('svg path[fill], svg [class*="slice"], canvas');
  if (pieSlice) {
    // Try clicking on pie/chart element
    try {
      await pieSlice.click();
      await wait(1000);
      await capture(page, '07-chart-click.png', 'After clicking chart slice');
    } catch (e) {
      results.push({ note: `Chart click failed: ${e.message}` });
    }
  }

  // 8. Look for modal triggers - table cells or specific buttons
  const clickableCell = await page.$('table td, [class*="clickable"], [class*="cell"][role="button"], td[onclick]');
  if (clickableCell) {
    try {
      await clickableCell.click();
      await wait(1000);
      // Check if modal appeared
      const modal = await page.$('[class*="modal"], [class*="Modal"], [role="dialog"]');
      if (modal) {
        await capture(page, '08-modal-open.png', 'Transaction modal open');
        // Close modal
        const closeBtn = await page.$('[class*="close"], [aria-label="close"], button[class*="close"]');
        if (closeBtn) {
          await closeBtn.click();
          await wait(500);
        } else {
          await page.keyboard.press('Escape');
          await wait(500);
        }
      } else {
        await capture(page, '08-cell-click-result.png', 'After clicking cell - checking for modal');
      }
    } catch (e) {
      results.push({ note: `Cell click failed: ${e.message}` });
    }
  }

  // 9. Look for insight bar expand button
  const expandBtn = await page.$('[class*="expand"], [class*="Expand"], button[class*="insight"], [class*="toggle"], [aria-expanded]');
  if (expandBtn) {
    try {
      await expandBtn.scrollIntoView();
      await wait(300);
      await expandBtn.click();
      await wait(1000);
      await capture(page, '09-insight-expanded.png', 'Insight bar expanded');
    } catch (e) {
      results.push({ note: `Expand btn click failed: ${e.message}` });
    }
  }

  // 10. Final full page screenshot
  await page.evaluate(() => window.scrollTo(0, 0));
  await wait(500);
  await captureFullPage(page, '10-final-full-page.png', 'Final full page state');

  outputJSON({
    success: true,
    screenshots: results,
    consoleErrors,
    pageTitle: pageInfo.title,
    pageInfo: pageInfo
  });

  await disconnectBrowser();
}

run().catch(err => {
  outputJSON({ success: false, error: err.message, stack: err.stack });
});
