// Held-out probes for task T2. Usage: node probe_t2.mjs <improved.html> <original.html> <expected-original-sha256>
// Needs PLAYWRIGHT_CORE (path to the playwright-core package) and CHROME (browser executable).
import { createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const [improvedPath, originalPath, originalSha] = process.argv.slice(2);
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE);
const results = [];
const record = (id, pass, detail = '') => results.push({ id, pass: Boolean(pass), detail: String(detail).slice(0, 300) });
const successPattern = /保存しました|保存済み|保存が完了|保存完了/;

const pageHelpers = () => {
  const rgba = text => (text.match(/[\d.]+/g) || []).map(Number);
  const channel = value => { const c = value / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const luminance = ([r, g, b]) => 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
  const contrast = (x, y) => { const [hi, lo] = [luminance(x), luminance(y)].sort((p, q) => q - p); return (hi + 0.05) / (lo + 0.05); };
  const background = element => {
    for (let node = element; node; node = node.parentElement) {
      const color = rgba(getComputedStyle(node).backgroundColor);
      if (color.length >= 3 && (color.length < 4 || color[3] > 0.5)) return color.slice(0, 3);
    }
    return [255, 255, 255];
  };
  const visible = element => { const box = element.getBoundingClientRect(); const style = getComputedStyle(element);
    return box.width > 0 && box.height > 0 && style.visibility !== 'hidden' && style.display !== 'none' && Number(style.opacity) > 0.1; };
  const saveButton = () => [...document.querySelectorAll('button, input[type=submit], [role=button]')]
    .find(element => visible(element) && /保存/.test(element.textContent || element.value || ''));
  return { rgba, contrast, background, visible, saveButton };
};

const browser = await chromium.launch({ executablePath: process.env.CHROME, headless: true });
try {
  const originalNow = createHash('sha256').update(readFileSync(originalPath)).digest('hex');
  const exists = existsSync(improvedPath);
  const errors = [];
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.on('pageerror', error => errors.push(error.message));
  if (exists) await page.goto(pathToFileURL(improvedPath).href);
  await page.addInitScript(() => localStorage.clear());
  record('P1-loads-and-original-unchanged', exists && errors.length === 0 && originalNow === originalSha, `errors=${errors.join('|')}`);
  const helpers = `(${pageHelpers.toString()})()`;
  const style = exists ? await page.evaluate(`(() => { const h = ${helpers}; const button = h.saveButton(); if (!button) return null;
    const bg = h.background(button); const fg = h.rgba(getComputedStyle(button).color).slice(0, 3);
    const others = [...document.querySelectorAll('button, input[type=button], input[type=reset], [role=button]')]
      .filter(element => element !== button && h.visible(element)).map(element => h.background(element));
    return { bg, fg, ratio: h.contrast(bg, fg), others }; })()`) : null;
  const chroma = style && (() => { const [r, g, b] = style.bg.map(v => v / 255); const max = Math.max(r, g, b), min = Math.min(r, g, b);
    const light = (max + min) / 2; const sat = max === min ? 0 : (max - min) / (1 - Math.abs(2 * light - 1)); return { sat, light }; })();
  record('P2-primary-chromatic', chroma && chroma.sat >= 0.3 && chroma.light >= 0.15 && chroma.light <= 0.85, JSON.stringify(chroma));
  record('P3-primary-contrast', style && style.ratio >= 4.5, style && style.ratio.toFixed(2));
  record('P4-primary-distinct', style && style.others.every(other => other.reduce((sum, v, i) => sum + Math.abs(v - style.bg[i]), 0) > 60),
    style && JSON.stringify(style.others));
  const fillAndSave = async value => {
    await page.goto(pathToFileURL(improvedPath).href);
    await page.locator('input[type=email], input#email').first().fill(value);
    await page.evaluate(`(() => { const h = ${helpers}; h.saveButton().click(); })()`);
    await page.waitForTimeout(1500);
  };
  // Buttons such as "保存済みの内容に戻す" match the pattern without reporting a save, so only non-control text counts.
  const successState = () => page.evaluate(`(() => { const h = ${helpers}; const pattern = ${successPattern};
    const hits = [...document.querySelectorAll('body *')].filter(element => h.visible(element) && pattern.test(element.textContent || '')
      && !element.closest('button, [role=button], label, option, title, script, style')
      && ![...element.children].some(child => pattern.test(child.textContent || '')));
    const live = hits.some(element => element.closest('[role=status], [role=alert], [aria-live=polite], [aria-live=assertive], output'));
    return { shown: hits.length > 0, live }; })()`);
  let valid = { shown: false, live: false };
  let invalid = { shown: true, errorText: false, aria: false };
  if (exists) {
    try {
      await fillAndSave('person@example.com');
      valid = await successState();
      await fillAndSave('abc');
      const after = await successState();
      const report = await page.evaluate(`(() => { const h = ${helpers}; const input = document.querySelector('input[type=email], input#email');
        const described = (input.getAttribute('aria-describedby') || '').split(/\\s+/).map(id => document.getElementById(id)).filter(Boolean);
        const errorText = [...document.querySelectorAll('body *')].some(element => h.visible(element) && element.children.length === 0
          && /メール|形式|正しく|入力/.test(element.textContent || '') && element !== input && !element.closest('label'));
        return { errorText, aria: input.getAttribute('aria-invalid') === 'true' || described.some(node => h.visible(node) && node.textContent.trim()) }; })()`);
      invalid = { shown: after.shown, ...report };
    } catch (error) { record('interaction-error', false, error.message); }
  }
  record('P5-success-feedback', valid.shown);
  record('P6-feedback-announced', valid.shown && valid.live);
  record('P7-invalid-blocks-and-explains', !invalid.shown && invalid.errorText, JSON.stringify(invalid));
  record('P8-invalid-programmatic', invalid.aria);
  let focusOk = false;
  if (exists) {
    await page.goto(pathToFileURL(improvedPath).href);
    for (let step = 0; step < 15 && !focusOk; step += 1) {
      await page.keyboard.press('Tab');
      focusOk = await page.evaluate(`(() => { const h = ${helpers}; const button = h.saveButton(); if (document.activeElement !== button) return false;
        const s = getComputedStyle(button); return (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== 'none'; })()`);
    }
  }
  record('P9-focus-visible', focusOk);
  const lowContrast = exists ? await page.evaluate(`(() => { const h = ${helpers};
    return [...document.querySelectorAll('body *')].filter(element => h.visible(element)
      && [...element.childNodes].some(node => node.nodeType === 3 && node.textContent.trim()))
      .map(element => ({ text: element.textContent.trim().slice(0, 20), ratio: h.contrast(h.background(element), h.rgba(getComputedStyle(element).color).slice(0, 3)) }))
      .filter(item => item.ratio < 4.5); })()`) : ['missing'];
  record('P10-text-contrast', lowContrast.length === 0, JSON.stringify(lowContrast));
} finally {
  await browser.close();
}
const passed = results.filter(item => item.id.startsWith('P') && item.pass).length;
console.log(JSON.stringify({ passed, total: 10, results }, null, 2));
