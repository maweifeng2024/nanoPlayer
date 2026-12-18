import { spawn } from 'node:child_process';
import { createServer as createHttpServer } from 'node:http';
import { createServer as createViteServer } from 'vite';
import { createRequire } from 'node:module';
import { chromium } from '@playwright/test';

const channel = process.env.NANOPLAYER_E2E_CHANNEL;
if (!process.argv.includes('--list')) {
  try {
    const browser = await chromium.launch({ channel });
    await browser.close();
  } catch (error) {
    if (!channel && String(error).includes("Executable doesn't exist")) {
      console.error('Missing Playwright Chromium. Run: pnpm exec playwright install chromium --only-shell');
    }
    throw error;
  }
}

const vite = await createViteServer({
  server: { middlewareMode: true, hmr: false, watch: null },
});
const server = createHttpServer(vite.middlewares);
const require = createRequire(import.meta.url);
const playwrightCli = require.resolve('@playwright/test/cli');

try {
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Vite did not return its temporary E2E port.');

  const baseURL = `http://127.0.0.1:${address.port}`;
  console.log(`Running E2E tests against ${baseURL}.`);

  const exitCode = await new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [playwrightCli, 'test', ...process.argv.slice(2)], {
      stdio: 'inherit',
      env: { ...process.env, NANOPLAYER_E2E_BASE_URL: baseURL },
    });
    child.once('error', reject);
    child.once('exit', (code, signal) => {
      if (signal) reject(new Error(`Playwright exited after signal ${signal}.`));
      else resolve(code ?? 1);
    });
  });

  if (exitCode !== 0) process.exitCode = exitCode;
} finally {
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  await vite.close();
}
