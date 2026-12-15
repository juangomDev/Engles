import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.tsv': 'text/tab-separated-values; charset=utf-8',
};

export function getContentType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return MIME_TYPES[ext] ?? 'application/octet-stream';
}

export function resolveStaticFilePath(distDir, requestUrl) {
  const cleanUrl = (requestUrl || '/').split('?')[0].split('#')[0];
  let decoded;
  try {
    decoded = decodeURIComponent(cleanUrl);
  } catch {
    return null;
  }

  const relativePath = decoded === '/' ? 'index.html' : decoded.replace(/^\/+/, '');
  const normalizedDist = path.resolve(distDir);
  const candidate = path.resolve(normalizedDist, relativePath);

  if (candidate !== normalizedDist && !candidate.startsWith(normalizedDist + path.sep)) {
    return null;
  }

  return candidate;
}

function openBrowserWindows(url) {
  if (process.platform !== 'win32') return;
  const edgePaths = [
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  ];
  const edgeExe = edgePaths.find((candidate) => fs.existsSync(candidate));
  if (edgeExe) {
    execFile(edgeExe, [url], { windowsHide: true }, () => {});
    return;
  }
  execFile('cmd.exe', ['/c', 'start', '', url], { windowsHide: true }, () => {});
}

export function createStaticServer(distDir) {
  return http.createServer((req, res) => {
    const target = resolveStaticFilePath(distDir, req.url || '/');
    if (!target) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Acceso denegado');
      return;
    }

    let fileToServe = target;
    if (!fs.existsSync(fileToServe) || fs.statSync(fileToServe).isDirectory()) {
      fileToServe = path.join(path.resolve(distDir), 'index.html');
    }

    if (!fs.existsSync(fileToServe)) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('No se encontro visor/dist/index.html. Ejecuta npm --prefix visor run build.');
      return;
    }

    res.writeHead(200, {
      'Content-Type': getContentType(fileToServe),
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      Pragma: 'no-cache',
    });
    fs.createReadStream(fileToServe).pipe(res);
  });
}

function startCliServer() {
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const distDir = path.resolve(__dirname, '..', 'dist');
  const shouldOpen = process.argv.includes('--open');
  const portArgIndex = process.argv.indexOf('--port');
  const requestedPort =
    portArgIndex !== -1 && process.argv[portArgIndex + 1]
      ? Number(process.argv[portArgIndex + 1])
      : 4173;

  const server = createStaticServer(distDir);

  function listenOn(port) {
    server.once('error', (err) => {
      if (err && err.code === 'EADDRINUSE' && port < requestedPort + 20) {
        listenOn(port + 1);
        return;
      }
      console.error('Error al iniciar servidor local:', err);
      process.exit(1);
    });

    server.listen(port, '127.0.0.1', () => {
      const url = `http://localhost:${port}`;
      console.log(`Visor listo en: ${url}`);
      if (shouldOpen) {
        openBrowserWindows(url);
      }
    });
  }

  listenOn(requestedPort);
}

const isDirectExecution =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isDirectExecution) {
  startCliServer();
}
