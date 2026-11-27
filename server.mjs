import http from 'node:http';
import { readFile, realpath, stat } from 'node:fs/promises';
import { extname, isAbsolute, relative, resolve } from 'node:path';

const root = await realpath(process.cwd());
const port = Number(process.env.PORT) || 4173;
const host = process.env.HOST || '127.0.0.1';
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png'
};

let plausibleOrigin = '';
if (process.env.PLAUSIBLE_ORIGIN) {
  const parsed = new URL(process.env.PLAUSIBLE_ORIGIN);
  if (parsed.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(parsed.hostname)) {
    throw new Error('PLAUSIBLE_ORIGIN must use HTTPS outside localhost.');
  }
  plausibleOrigin = parsed.origin;
}

const securityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), geolocation=(), microphone=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Content-Security-Policy': [
    "default-src 'self'",
    `script-src 'self'${plausibleOrigin ? ` ${plausibleOrigin}` : ''}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' https://images.bauerhosting.com data:",
    `connect-src 'self'${plausibleOrigin ? ` ${plausibleOrigin}` : ''}`,
    "font-src 'self' data:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'"
  ].join('; '),
  'Cache-Control': 'no-store'
};
if (process.env.NODE_ENV === 'production') {
  securityHeaders['Strict-Transport-Security'] = 'max-age=31536000';
}

function isWithinRoot(path) {
  const pathFromRoot = relative(root, path);
  return pathFromRoot === '' || (!pathFromRoot.startsWith('..') && !isAbsolute(pathFromRoot));
}

http.createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', securityHeaders['X-Content-Type-Options']);
  res.setHeader('X-Frame-Options', securityHeaders['X-Frame-Options']);
  res.setHeader('Referrer-Policy', securityHeaders['Referrer-Policy']);
  res.setHeader('Permissions-Policy', securityHeaders['Permissions-Policy']);
  res.setHeader('Cross-Origin-Opener-Policy', securityHeaders['Cross-Origin-Opener-Policy']);
  res.setHeader('Content-Security-Policy', securityHeaders['Content-Security-Policy']);
  res.setHeader('Cache-Control', securityHeaders['Cache-Control']);
  if (securityHeaders['Strict-Transport-Security']) {
    res.setHeader('Strict-Transport-Security', securityHeaders['Strict-Transport-Security']);
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD', 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('405 Method Not Allowed');
    return;
  }

  try {
    const url = new URL(req.url, 'http://localhost');
    let pathname = decodeURIComponent(url.pathname);
    if (pathname === '/healthz') {
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(req.method === 'HEAD' ? undefined : 'ok');
      return;
    }
    if (pathname === '/') pathname = '/index.html';
    let file = resolve(root, `.${pathname}`);
    if (!isWithinRoot(file)) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
      return;
    }

    const info = await stat(file);
    if (info.isDirectory()) file = resolve(file, 'index.html');
    file = await realpath(file);
    if (!isWithinRoot(file)) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
      return;
    }

    const body = await readFile(file);
    res.writeHead(200, {
      'Content-Type': types[extname(file)] || 'application/octet-stream',
      'Content-Length': body.length
    });
    res.end(req.method === 'HEAD' ? undefined : body);
  } catch (error) {
    if (error instanceof URIError) {
      res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('400 Bad Request');
      return;
    }
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
      return;
    }
    console.error('Static server request failed:', error);
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('500 Internal Server Error');
  }
}).listen(port, host, () => {
  console.log(`The Movie 100 running at http://${host}:${port}`);
});
