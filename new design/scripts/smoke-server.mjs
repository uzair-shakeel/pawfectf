import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const directory = mkdtempSync(join(tmpdir(), 'rafraf-http-'));
const port = process.env.TEST_PORT || '4319';
const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', port], { env: { ...process.env, RAFRAF_DATA_DIR: directory, NEXT_TELEMETRY_DISABLED: '1' }, stdio: ['ignore', 'pipe', 'pipe'] });
let started = false;
let output = '';
const timeout = setTimeout(() => { process.exitCode = 1; console.error('HTTP smoke timed out.'); server.kill('SIGTERM'); }, 60000);
server.stderr.on('data', chunk => { output += chunk.toString(); });
server.stdout.on('data', async chunk => {
  output += chunk.toString();
  if (!chunk.toString().includes('Ready') || started) return;
  started = true;
  try { process.env.TEST_ORIGIN = 'http://127.0.0.1:'+port; await import('./smoke.mjs'); }
  catch (error) { process.exitCode = 1; console.error(error); console.error(output); }
  finally { server.kill('SIGTERM'); }
});
server.on('exit', code => {
  clearTimeout(timeout);
  rmSync(directory, { recursive: true, force: true });
  if (!started) { process.exitCode = code || 1; console.error(output); }
});
