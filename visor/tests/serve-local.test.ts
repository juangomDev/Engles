import { describe, expect, it } from 'vitest';
import path from 'node:path';
import { getContentType, resolveStaticFilePath } from '../scripts/serve-local.mjs';

describe('serve-local static file helper', () => {
  const distDir = path.resolve('/app/visor/dist');

  it('resolves root path to index.html', () => {
    const resolved = resolveStaticFilePath(distDir, '/');
    expect(resolved).toBe(path.join(distDir, 'index.html'));
  });

  it('resolves nested asset path safely inside distDir', () => {
    const resolved = resolveStaticFilePath(distDir, '/assets/app.js?v=123');
    expect(resolved).toBe(path.join(distDir, 'assets', 'app.js'));
  });

  it('blocks directory traversal attempts outside distDir', () => {
    const resolved = resolveStaticFilePath(distDir, '/../../secret.txt');
    expect(resolved).toBeNull();
  });

  it('returns correct MIME types for web assets', () => {
    expect(getContentType('index.html')).toBe('text/html; charset=utf-8');
    expect(getContentType('main.js')).toBe('application/javascript; charset=utf-8');
    expect(getContentType('styles.css')).toBe('text/css; charset=utf-8');
    expect(getContentType('data.json')).toBe('application/json; charset=utf-8');
    expect(getContentType('icon.svg')).toBe('image/svg+xml');
  });
});
