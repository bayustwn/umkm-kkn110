import { spawn } from 'node:child_process';
import fs from 'node:fs';

const chrome = process.env.CHROME_PATH || '/opt/thorium-browser-avx2/thorium';
const baseUrl = (process.env.BASE_URL || 'http://localhost:5173').replace(/\/$/, '');
const profileRoot = process.env.E2E_PROFILE_DIR || '/tmp/opencode';

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function launch({ width = 1440, height = 1000, mobile = false } = {}) {
  const port = 9500 + Math.floor(Math.random() * 300);
  const profile = `${profileRoot}/cdp-profile-${port}`;
  fs.mkdirSync(profileRoot, { recursive: true });
  fs.rmSync(profile, { recursive: true, force: true });

  const child = spawn(
    chrome,
    [
      '--headless=new',
      '--no-sandbox',
      '--disable-gpu',
      '--hide-scrollbars',
      '--no-proxy-server',
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${profile}`,
      `--window-size=${width},${height}`,
      'about:blank',
    ],
    { stdio: 'ignore' },
  );

  let target;
  for (let i = 0; i < 80; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      target = list.find((t) => t.type === 'page');
      if (target) break;
    } catch {}
    await sleep(200);
  }
  if (!target) throw new Error('Could not start Chromium');

  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });

  let id = 0;
  let loadFired = false;
  const pending = new Map();
  const consoleErrors = [];
  const pageErrors = [];
  const eventHandlers = new Map();

  const on = (method, handler) => {
    const handlers = eventHandlers.get(method) ?? [];
    handlers.push(handler);
    eventHandlers.set(method, handlers);
    return () => {
      const current = eventHandlers.get(method) ?? [];
      eventHandlers.set(
        method,
        current.filter((entry) => entry !== handler),
      );
    };
  };

  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message));
      else resolve(msg.result);
      return;
    }
    if (msg.method === 'Page.loadEventFired') loadFired = true;
    if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
      consoleErrors.push(msg.params.args.map((a) => a.value ?? a.description).join(' '));
    }
    if (msg.method === 'Runtime.exceptionThrown') {
      pageErrors.push(msg.params.exceptionDetails?.exception?.description || msg.params.exceptionDetails?.text || 'exception');
    }
    const handlers = msg.method ? eventHandlers.get(msg.method) : undefined;
    if (handlers) {
      for (const handler of handlers) {
        try {
          const result = handler(msg.params);
          if (result && typeof result.catch === 'function') {
            result.catch((error) => console.error(`[cdp:${msg.method}]`, error));
          }
        } catch (error) {
          console.error(`[cdp:${msg.method}]`, error);
        }
      }
    }
  };

  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const mid = ++id;
      pending.set(mid, { resolve, reject });
      ws.send(JSON.stringify({ id: mid, method, params }));
    });

  const evaluate = async (expression) => {
    const { result, exceptionDetails } = await send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
      userGesture: true,
    });
    if (exceptionDetails) {
      throw new Error(exceptionDetails.exception?.description || exceptionDetails.text || 'evaluate failed');
    }
    return result.value;
  };

  const waitFor = async (expression, { timeout = 15000, interval = 150, label = expression } = {}) => {
    const start = Date.now();
    let last;
    while (Date.now() - start < timeout) {
      try {
        last = await evaluate(expression);
        if (last) return last;
      } catch (error) {
        last = String(error);
      }
      await sleep(interval);
    }
    throw new Error(`waitFor timeout: ${label} (last=${JSON.stringify(last)})`);
  };

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile,
  });

  const navigate = async (path, { wait = 300 } = {}) => {
    loadFired = false;
    await send('Page.navigate', { url: `${baseUrl}${path}` });
    for (let i = 0; i < 150 && !loadFired; i++) await sleep(100);
    await sleep(wait);
  };

  const screenshot = async (file, { full = false } = {}) => {
    const res = await send('Page.captureScreenshot', {
      format: 'png',
      fromSurface: true,
      captureBeyondViewport: full,
    });
    fs.mkdirSync(file.replace(/\/[^/]+$/, ''), { recursive: true });
    fs.writeFileSync(file, Buffer.from(res.data, 'base64'));
    return file;
  };

  const close = async () => {
    try { ws.close(); } catch {}
    child.kill();
    await sleep(100);
    fs.rmSync(profile, { recursive: true, force: true });
  };

  return { send, evaluate, waitFor, navigate, screenshot, close, on, consoleErrors, pageErrors, width, height };
}

export function assert(condition, message) {
  if (!condition) throw new Error(`ASSERTION FAILED: ${message}`);
  console.log(`  ok - ${message}`);
}

export function section(title) {
  console.log(`\n=== ${title} ===`);
}
