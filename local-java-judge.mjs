/**
 * Optional local JDK companion server for running real javac + java locally.
 * Usage: node local-java-judge.mjs
 * Listens on http://127.0.0.1:38888 (CORS enabled for localhost / file:// / GitHub Pages).
 */
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';

const PORT = 38888;

function runProc(cmd, args, cwd, timeoutMs = 6000) {
  return new Promise((resolve) => {
    execFile(cmd, args, { cwd, timeout: timeoutMs, maxBuffer: 1024 * 512 }, (err, stdout, stderr) => {
      resolve({
        code: err ? (typeof err.code === 'number' ? err.code : 1) : 0,
        killed: !!(err && err.killed),
        stdout: String(stdout || ''),
        stderr: String(stderr || '')
      });
    });
  });
}

const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method === 'GET' && req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ ok: true, engine: 'local-jdk' }));
    return;
  }

  if (req.method === 'POST' && req.url === '/compile') {
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', async () => {
      let tmpDir = '';
      try {
        const { code, mainClass = 'Main', files = {} } = JSON.parse(body || '{}');
        tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'java-review-judge-'));
        for (const [fname, content] of Object.entries(files)) {
          fs.writeFileSync(path.join(tmpDir, path.basename(fname)), String(content), 'utf8');
        }
        const javaFile = path.join(tmpDir, `${mainClass}.java`);
        fs.writeFileSync(javaFile, String(code || ''), 'utf8');

        const comp = await runProc('javac', ['-encoding', 'UTF-8', `${mainClass}.java`], tmpDir, 8000);
        if (comp.code !== 0) {
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ ok: false, phase: 'compile', stderr: comp.stderr, stdout: comp.stdout }));
          return;
        }
        const run = await runProc('java', ['-Dfile.encoding=UTF-8', mainClass], tmpDir, 5000);
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({
          ok: run.code === 0 && !run.killed,
          phase: 'run',
          timedOut: run.killed,
          stdout: run.stdout,
          stderr: run.stderr
        }));
      } catch (e) {
        res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ ok: false, phase: 'server', stderr: String(e.message || e) }));
      } finally {
        if (tmpDir) fs.rmSync(tmpDir, { recursive: true, force: true });
      }
    });
    return;
  }

  res.writeHead(404);
  res.end('Not Found');
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`[Java Final Review] Local JDK Judge running at http://127.0.0.1:${PORT}`);
});
