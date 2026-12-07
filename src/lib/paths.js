/**
 * Join an Astro base path with a public asset path.
 *
 * `import.meta.env.BASE_URL` is `/portfolio` for this project, or `/` at the
 * domain root. Public files are copied verbatim, so they need the base prefix
 * in both cases. The helper tolerates a trailing slash on either side.
 */
export function assetUrl(base, path) {
  const cleanBase = String(base || '').replace(/\/+$/, '');
  const cleanPath = String(path || '').replace(/^\/+/, '');
  return cleanBase ? `${cleanBase}/${cleanPath}` : `/${cleanPath}`;
}
