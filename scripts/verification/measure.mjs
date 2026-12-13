import { spawn } from 'node:child_process';
import { accessSync, constants, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';

const measureExpression = [
  '(() => {',
  '  function parseColor(value) {',
  '    const match = String(value).match(/rgba?\\((\\d+),\\s*(\\d+),\\s*(\\d+)(?:,\\s*([\\d.]+))?\\)/);',
  '    if (!match) return null;',
  '    const alpha = match[4] === undefined ? 1 : +match[4];',
  '    return { r: +match[1], g: +match[2], b: +match[3], a: alpha };',
  '  }',
  '  function luminance(color) {',
  '    const parts = [color.r, color.g, color.b].map((channel) => {',
  '      const value = channel / 255;',
  '      return value <= 0.03928 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4);',
  '    });',
  '    return 0.2126 * parts[0] + 0.7152 * parts[1] + 0.0722 * parts[2];',
  '  }',
  '  function contrastRatio(fore, back) {',
  '    const lighter = Math.max(luminance(fore), luminance(back));',
  '    const darker = Math.min(luminance(fore), luminance(back));',
  '    return (lighter + 0.05) / (darker + 0.05);',
  '  }',
  '  function backgroundOf(element) {',
  '    let node = element;',
  '    while (node && node !== document.documentElement.parentElement) {',
  '      const style = getComputedStyle(node);',
  '      const color = parseColor(style.backgroundColor);',
  '      if (color && color.a >= 0.95) return { color, image: style.backgroundImage !== "none" };',
  '      node = node.parentElement;',
  '    }',
  '    return { color: { r: 255, g: 255, b: 255, a: 1 }, image: false };',
  '  }',
  '  function clipped(element) {',
  '    const style = getComputedStyle(element);',
  '    const hiddenX = ["hidden", "clip", "scroll", "auto"].includes(style.overflowX);',
  '    const hiddenY = ["hidden", "clip", "scroll", "auto"].includes(style.overflowY);',
  '    if (!hiddenX && !hiddenY) return false;',
  '    return element.scrollWidth > element.clientWidth + 1 || element.scrollHeight > element.clientHeight + 1;',
  '  }',
  '  function covered(element) {',
  '    const rect = element.getBoundingClientRect();',
  '    if (rect.width < 1 || rect.height < 1) return false;',
  '    const x = rect.left + Math.min(8, rect.width / 2);',
  '    const y = rect.top + rect.height / 2;',
  '    if (x < 0 || y < 0 || x >= window.innerWidth || y >= window.innerHeight) return false;',
  '    const hit = document.elementFromPoint(x, y);',
  '    if (!hit) return false;',
  '    return hit !== element && !element.contains(hit) && !hit.contains(element);',
  '  }',
  '  function textRole(element) {',
  '    let node = element;',
  '    while (node) {',
  '      if (node.getAttribute && node.getAttribute("data-role") === "note") return "note";',
  '      node = node.parentElement;',
  '    }',
  '    return "body";',
  '  }',
  '  const texts = [];',
  '  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);',
  '  let node = walker.nextNode();',
  '  while (node) {',
  '    const text = node.textContent.replace(/\\s+/g, " ").trim();',
  '    if (text && node.parentElement) {',
  '      const element = node.parentElement;',
  '      const style = getComputedStyle(element);',
  '      const fore = parseColor(style.color);',
  '      const back = backgroundOf(element);',
  '      const ratio = fore && back.color && !back.image ? contrastRatio(fore, back.color) : null;',
  '      texts.push({',
  '        text: text.slice(0, 80),',
  '        fontSize: parseFloat(style.fontSize),',
  '        fontWeight: style.fontWeight,',
  '        contrast: ratio === null ? null : Math.round(ratio * 100) / 100,',
  '        clipped: clipped(element),',
  '        covered: covered(element),',
  '        role: textRole(element),',
  '      });',
  '    }',
  '    node = walker.nextNode();',
  '  }',
  '  return {',
  '    scrollWidth: document.documentElement.scrollWidth,',
  '    innerWidth: window.innerWidth,',
  '    overflowX: document.documentElement.scrollWidth > window.innerWidth + 1,',
  '    texts,',
  '  };',
  '})()',
].join('\n');

function findChrome() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const names = ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser'];
  const directories = (process.env.PATH || '').split(path.delimiter);
  for (const directory of directories) {
    for (const name of names) {
      const candidate = path.join(directory, name);
      try {
        accessSync(candidate, constants.X_OK);
        return candidate;
      } catch {
        // Keep looking.
      }
    }
  }
  throw new Error('chrome or chromium was not found on PATH');
}

async function waitForChrome(port) {
  for (let attempt = 0; attempt < 80; attempt += 1) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/json/version`);
      if (response.ok) return;
    } catch {
      // Chrome is still starting.
    }
    await delay(150);
  }
  throw new Error('chrome did not open the debugging port');
}

function cdp(socket) {
  let next = 0;
  const pending = new Map();
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(new Error(message.error.message));
      else resolve(message.result);
    }
  });
  return (method, params = {}) => {
    const id = ++next;
    return new Promise((resolve, reject) => {
      pending.set(id, { resolve, reject });
      socket.send(JSON.stringify({ id, method, params }));
    });
  };
}

async function readView(send, width) {
  await send('Emulation.setDeviceMetricsOverride', {
    width,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
  });
  let inner = 0;
  for (let attempt = 0; attempt < 15; attempt += 1) {
    const probe = await send('Runtime.evaluate', {
      expression: 'window.innerWidth',
      returnByValue: true,
    });
    inner = probe.result.value;
    if (inner === width) break;
    await delay(100);
  }
  if (inner !== width) throw new Error(`viewport stayed ${inner}, wanted ${width}`);
  const evaluated = await send('Runtime.evaluate', {
    expression: measureExpression,
    returnByValue: true,
  });
  if (evaluated.exceptionDetails) throw new Error(JSON.stringify(evaluated.exceptionDetails));
  return { viewport: width, ...evaluated.result.value };
}

export async function openBrowser() {
  const port = 9300 + Math.floor(Math.random() * 500);
  const profile = mkdtempSync(path.join(tmpdir(), 'mimic-chrome-'));
  const chrome = spawn(findChrome(), [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--remote-allow-origins=*',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profile}`,
    'about:blank',
  ], { stdio: 'ignore' });
  try {
    await waitForChrome(port);
    const pages = await fetch(`http://127.0.0.1:${port}/json/list`).then((response) => response.json());
    const created = pages.find((page) => page.type === 'page');
    if (!created) throw new Error('chrome has no page target');
    const socket = new WebSocket(created.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      socket.addEventListener('open', resolve);
      socket.addEventListener('error', reject);
    });
    const send = cdp(socket);
    await send('Page.enable');
    await send('Runtime.enable');
    return {
      async measure(htmlPath, widths, shots = {}) {
        await send('Page.navigate', { url: pathToFileURL(htmlPath).href });
        await delay(400);
        const views = [];
        for (const width of widths) {
          const view = await readView(send, width);
          views.push(view);
          const shotPath = shots[width];
          if (shotPath) {
            mkdirSync(path.dirname(shotPath), { recursive: true });
            const shot = await send('Page.captureScreenshot', {
              format: 'png',
              captureBeyondViewport: true,
            });
            writeFileSync(shotPath, Buffer.from(shot.data, 'base64'));
          }
        }
        return { views };
      },
      async close() {
        socket.close();
        chrome.kill('SIGKILL');
      },
    };
  } catch (error) {
    chrome.kill('SIGKILL');
    throw error;
  }
}

function parseArgs(argv) {
  const args = { viewports: [], html: '', screenshot: '' };
  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (token === '--html') args.html = argv[++index];
    else if (token === '--viewport') args.viewports.push(Number(argv[++index]));
    else if (token === '--screenshot') args.screenshot = argv[++index];
    else throw new Error(`unknown arg ${token}`);
  }
  if (!args.html) throw new Error('--html is required');
  if (args.viewports.length === 0) args.viewports = [1280, 390];
  return args;
}

const invokedDirectly = process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url;
if (invokedDirectly) {
  const args = parseArgs(process.argv.slice(2));
  const browser = await openBrowser();
  try {
    const shots = {};
    if (args.screenshot) shots[args.viewports[0]] = args.screenshot;
    const report = await browser.measure(args.html, args.viewports, shots);
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
  } finally {
    await browser.close();
  }
}
