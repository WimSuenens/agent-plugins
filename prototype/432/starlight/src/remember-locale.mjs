// Inlined into <head>. The switcher stores the choice; this applies it when someone arrives
// from outside the site on an English (unprefixed) URL. Explicit /nl/ URLs are never rewritten.
// Assumes the site is served from the domain root (no Astro `base`).
export const rememberLocale = `(() => {
  try {
    if (localStorage.getItem('docs-locale') !== 'nl') return;
    const { pathname, search, hash, origin } = location;
    if (pathname === '/nl' || pathname.startsWith('/nl/')) return;
    if (document.referrer && new URL(document.referrer).origin === origin) return;
    location.replace('/nl' + pathname + search + hash);
  } catch {}
})();`;
