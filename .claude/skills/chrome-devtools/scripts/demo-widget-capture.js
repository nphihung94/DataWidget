/**
 * Demo widget capture script - captures Vibe Widget demo UI flow screenshots
 * Navigates demo page, interacts with widgets, saves screenshots for review
 */
import { getBrowser, getPage, disconnectBrowser, outputJSON } from './lib/browser.js';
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

  // Set viewport for wide desktop view
  await page.setViewport({ width: 1440, height: 900 });

  // 1. Navigate to demo page and wait for render
  await page.goto(BASE_URL, { waitUntil: 'networkidle2', timeout: 30000 });
  await wait(2000);

  // 2. Full-page screenshot of initial state
  await captureFullPage(page, '01-initial-state-full-page.png', 'Full page initial state - all widgets visible');

  // 3. Viewport screenshot at top
  await capture(page, '02-initial-viewport.png', 'Initial viewport - top of page');

  // 4. Gather page structure info
  const pageInfo = await page.evaluate(() => {
    const allIds = Array.from(document.querySelectorAll('[id]')).map(el => el.id);
    const tables = Array.from(document.querySelectorAll('table')).map(t => ({
      id: t.id,
      cls: t.className?.toString().substring(0, 80),
      rows: t.querySelectorAll('tbody tr').length
    }));
    const svgs = Array.from(document.querySelectorAll('svg')).map(s => ({
      id: s.id,
      cls: s.className?.toString?.()?.substring(0, 60) ?? '',
      paths: s.querySelectorAll('path').length
    }));
    const canvases = Array.from(document.querySelectorAll('canvas')).map(c => ({
      id: c.id,
      cls: c.className?.toString().substring(0, 60)
    }));
    const buttons = Array.from(document.querySelectorAll('button')).map(b => ({
      id: b.id,
      cls: b.className?.toString().substring(0, 60),
      text: b.textContent?.trim().substring(0, 40),
      ariaLabel: b.getAttribute('aria-label')
    }));
    const dialogs = Array.from(document.querySelectorAll('[role="dialog"], dialog, [class*="modal"], [class*="Modal"]')).map(d => ({
      id: d.id,
      cls: d.className?.toString().substring(0, 60),
      visible: d.style.display !== 'none' && !d.hidden
    }));
    const clickableRows = Array.from(document.querySelectorAll('tbody tr, [class*="row"][onclick], [class*="row"][class*="click"]')).map(r => ({
      tag: r.tagName,
      cls: r.className?.toString().substring(0, 60)
    })).slice(0, 5);

    return {
      title: document.title,
      allIds: allIds.slice(0, 60),
      tables,
      svgs,
      canvases,
      buttons,
      dialogs,
      clickableRows,
      bodyHTML: document.body.innerHTML.substring(0, 500)
    };
  });

  results.push({ type: 'pageInfo', data: pageInfo });

  // 5. Scroll mid-page screenshot
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2));
  await wait(600);
  await capture(page, '03-scrolled-mid.png', 'Page scrolled to middle section');

  // 6. Scroll to bottom
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await wait(600);
  await capture(page, '04-scrolled-bottom.png', 'Page scrolled to bottom');

  // 7. Back to top
  await page.evaluate(() => window.scrollTo(0, 0));
  await wait(400);

  // 8. Screenshot the table widget - scroll to it
  const tableEl = await page.$('table');
  if (tableEl) {
    await page.evaluate(el => el.scrollIntoView({ behavior: 'smooth', block: 'center' }), tableEl);
    await wait(800);
    await capture(page, '05-table-widget.png', 'Table widget scrolled into view');

    // Click first data row
    const firstRow = await page.$('table tbody tr');
    if (firstRow) {
      await firstRow.click();
      await wait(1000);
      await capture(page, '06-table-row-clicked.png', 'After clicking first table row - breadcrumb/drill-down check');
    }
  } else {
    results.push({ note: 'No <table> element found' });
  }

  // 9. Look for breadcrumb after row click
  const breadcrumb = await page.$('[class*="breadcrumb"], [class*="Breadcrumb"], nav ol, [aria-label*="breadcrumb"]');
  if (breadcrumb) {
    await breadcrumb.scrollIntoView();
    await wait(400);
    await capture(page, '07-breadcrumb.png', 'Breadcrumb navigation visible');
  }

  // 10. Find SVG pie/donut chart and click a slice
  await page.evaluate(() => window.scrollTo(0, 0));
  await wait(300);

  const svgPath = await page.$('svg path[d][fill]:not([fill="none"]):not([fill="transparent"])');
  if (svgPath) {
    try {
      await page.evaluate(el => el.scrollIntoView({ behavior: 'smooth', block: 'center' }), svgPath);
      await wait(600);
      await svgPath.click();
      await wait(1000);
      await capture(page, '08-pie-slice-clicked.png', 'After clicking pie/donut chart slice - drill-down result');
    } catch (e) {
      results.push({ note: `SVG path click error: ${e.message}` });
    }
  } else {
    results.push({ note: 'No clickable SVG path found for pie chart' });
  }

  // 11. Click a table cell to open transaction modal
  const tableCell = await page.$('table tbody tr td');
  if (tableCell) {
    try {
      await page.evaluate(el => el.scrollIntoView({ behavior: 'smooth', block: 'center' }), tableCell);
      await wait(400);
      await tableCell.click();
      await wait(1200);

      // Check if a modal/dialog opened
      const modal = await page.$('[role="dialog"], dialog, [class*="modal"][style*="block"], [class*="Modal"]');
      if (modal) {
        await capture(page, '09-transaction-modal.png', 'Transaction modal open after clicking table cell');

        // Close it
        const closeBtn = await page.$('[aria-label="close"], [aria-label="Close"], button[class*="close"], .modal-close, [data-dismiss="modal"]');
        if (closeBtn) {
          await closeBtn.click();
        } else {
          await page.keyboard.press('Escape');
        }
        await wait(600);
      } else {
        await capture(page, '09-cell-click-result.png', 'After cell click - modal not detected');
      }
    } catch (e) {
      results.push({ note: `Table cell click error: ${e.message}` });
    }
  }

  // 12. Find and click insight bar expand button
  await page.evaluate(() => window.scrollTo(0, 0));
  await wait(300);

  const expandBtn = await page.$('[aria-expanded], button[class*="expand"], button[class*="toggle"], [class*="insight"] button, button[class*="insight"]');
  if (expandBtn) {
    try {
      await page.evaluate(el => el.scrollIntoView({ behavior: 'smooth', block: 'center' }), expandBtn);
      await wait(400);
      await expandBtn.click();
      await wait(1000);
      await capture(page, '10-insight-bar-expanded.png', 'Insight bar expanded after clicking expand button');
    } catch (e) {
      results.push({ note: `Expand button click error: ${e.message}` });
    }
  } else {
    results.push({ note: 'No expand/insight button found with standard selectors' });
  }

  // 13. Final full-page screenshot
  await page.evaluate(() => window.scrollTo(0, 0));
  await wait(600);
  await captureFullPage(page, '11-final-state-full-page.png', 'Final full page state after all interactions');

  outputJSON({
    success: true,
    screenshotsDir: SCREENSHOTS_DIR,
    screenshots: results.filter(r => r.filename),
    notes: results.filter(r => r.note || r.type),
    consoleErrors,
    pageTitle: pageInfo.title,
    pageStructure: {
      tables: pageInfo.tables,
      svgs: pageInfo.svgs,
      canvases: pageInfo.canvases,
      buttonCount: pageInfo.buttons.length,
      buttons: pageInfo.buttons,
      dialogs: pageInfo.dialogs,
      allIds: pageInfo.allIds
    }
  });

  await disconnectBrowser();
}

run().catch(err => {
  outputJSON({ success: false, error: err.message, stack: err.stack });
});
