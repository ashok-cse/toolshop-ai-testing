// Supplemental direct MCP transport check; no claim of an interactive client check.
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { appendFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = process.cwd(), dir = path.join(root, 'evidence/setup-dereck');
mkdirSync(dir, { recursive: true });
const transcript = path.join(dir, 'transport-transcript.jsonl');
if (existsSync(transcript)) throw new Error('Refusing to overwrite an existing setup transcript');
const log = (direction, message) => appendFileSync(transcript, JSON.stringify({ at: new Date().toISOString(), direction, message }) + '\n');
const child = spawn(process.execPath, [path.join(root, 'node_modules/@playwright/mcp/cli.js'), '--browser', 'chrome', '--isolated', '--headless', '--viewport-size', '1280x900', '--output-dir', dir], { cwd: root, stdio: ['pipe', 'pipe', 'pipe'] });
child.stderr.on('data', (b) => appendFileSync(path.join(dir, 'server-stderr.txt'), b));
const waiting = new Map(); let sequence = 0;
createInterface({ input: child.stdout }).on('line', (line) => {
  let m; try { m = JSON.parse(line); } catch { log('server-non-json', line); return; }
  log('server', m);
  if (waiting.has(m.id)) { const p = waiting.get(m.id); waiting.delete(m.id); clearTimeout(p.timer); m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result); }
});
child.on('exit', (code) => { for (const p of waiting.values()) { clearTimeout(p.timer); p.reject(new Error(`MCP exited ${code}`)); } waiting.clear(); });
function send(method, params, notification = false) {
  const m = { jsonrpc: '2.0', method, params, ...(notification ? {} : { id: ++sequence }) };
  log('client', m);
  if (notification) { child.stdin.write(JSON.stringify(m) + '\n'); return Promise.resolve(); }
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => { waiting.delete(m.id); reject(new Error(`Timeout: ${method}`)); }, 45_000);
    waiting.set(m.id, { resolve, reject, timer }); child.stdin.write(JSON.stringify(m) + '\n');
  });
}
const call = async (name, args) => {
  const result = await send('tools/call', { name, arguments: args });
  if (result.isError) throw new Error(JSON.stringify(result.content));
  return result;
};
try {
  const init = await send('initialize', { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'codex-scripted-setup-check', version: '1' } });
  await send('notifications/initialized', {}, true);
  const listed = await send('tools/list', {});
  writeFileSync(path.join(dir, 'server-and-tools.json'), JSON.stringify({ init, tools: listed.tools.map(({ name, inputSchema }) => ({ name, inputSchema })) }, null, 2) + '\n');
  await call('browser_navigate', { url: 'https://with-bugs.practicesoftwaretesting.com/' });
  await call('browser_wait_for', { text: 'Combination Pliers' });
  const snapshot = await call('browser_snapshot', {});
  const text = snapshot.content.filter((c) => c.type === 'text').map((c) => c.text).join('\n');
  writeFileSync(path.join(dir, 'snapshot.txt'), text + '\n');
  await call('browser_take_screenshot', { type: 'png', filename: 'mcp-check.png', fullPage: false });
  console.log(text.slice(0, 10000));
} finally {
  await call('browser_close', {}).catch(() => {});
  child.stdin.end(); child.kill('SIGTERM');
}
