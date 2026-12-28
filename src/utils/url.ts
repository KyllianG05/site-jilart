export function withBase(path: string): string {
  const rawBase = import.meta.env.BASE_URL || '/';
  const base = rawBase === '/' ? '' : rawBase.replace(/\/$/, '');
  if (!base || !path.startsWith('/')) return path;
  return path === '/' ? `${base}/` : `${base}${path}`;
}
