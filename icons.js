/* Static artwork bundled with the extension. */
const strokes = {
  trash:'<path d="M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',
  sliders:'<path d="M4 7h6m4 0h6M4 17h10m4 0h2"/><circle cx="12" cy="7" r="2"/><circle cx="16" cy="17" r="2"/>',
  plus:'<path d="M12 5v14M5 12h14"/>', close:'<path d="m6 6 12 12M18 6 6 18"/>',
  check:'<path d="m4 12 5 5L20 6"/>', clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  cloudy:'<path d="M6.5 19a5 5 0 0 1-.3-10A6.5 6.5 0 0 1 18.5 11a4 4 0 0 1-.5 8Z"/>',
  partly:'<path d="M7.5 12a5 5 0 1 1 9-4M10 2V.8M3.7 4.3l-1-1M2 10H.8M16 3.8l1-1"/><path d="M9 21a4.1 4.1 0 0 1-.7-8.1 5.3 5.3 0 0 1 10-.6 4.4 4.4 0 0 1-.4 8.7Z"/>',
  rain:'<path d="M5 15a4 4 0 0 1 0-8 6 6 0 0 1 11-.7 4.4 4.4 0 0 1 2 8.7M7 18l-1 3m6-3-1 3m6-3-1 3"/>',
  location:'<path d="M18.5 10c0 5-6.5 11-6.5 11s-6.5-6-6.5-11a6.5 6.5 0 1 1 13 0Z"/><circle cx="12" cy="10" r="2"/>',
  pause:'<path d="M8.5 6.5v11m7-11v11" stroke-width="3"/>', play:'<path d="m8 5 11 7-11 7Z" fill="currentColor" stroke="none"/>',
  image:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="9" r="1.5"/><path d="m5 18 5-5 3 3 3-4 4 5"/>',
  link:'<path d="m10 13 4-4m-6 2-2 2a4 4 0 0 0 6 6l3-3m-3-8 3-3a4 4 0 1 1 6 6l-2 2"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
  date:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4m8-4v4"/>',
  type:'<path d="m3 19 6.5-15L16 19M6 14h7m3-5h6m-3 0v10"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  upload:'<path d="M12 16V3m-5 5 5-5 5 5M4 16v4h16v-4"/>',
  arrow:'<path d="m9 5 7 7-7 7"/>'
};
function icon(name) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(strokes[name] || '')+'</svg>';
}
const logos = {
  apex:'<path fill="#ff584e" d="M0 19 8.1 5h4.7L4.7 19Zm7.6 0 8.1-14H20l6.7 14h-5.2l-3.9-8.6-5 8.6Z"/>',
  google:'<path fill="#4285F4" d="M21.8 12.2c0-.7-.1-1.4-.2-2.1H12v4h5.5a4.8 4.8 0 0 1-2.1 3.1v2.6h3.4c2-1.8 3-4.5 3-7.6Z"/><path fill="#34A853" d="M12 22c2.7 0 5-1 6.8-2.5l-3.4-2.6c-.9.6-2 1-3.4 1-2.6 0-4.9-1.8-5.7-4.1H2.8v2.7A10.2 10.2 0 0 0 12 22Z"/><path fill="#FBBC05" d="M6.3 13.8a6 6 0 0 1 0-3.6V7.5H2.8a10 10 0 0 0 0 9Z"/><path fill="#EA4335" d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9A9.7 9.7 0 0 0 12 2a10.2 10.2 0 0 0-9.2 5.5l3.5 2.7A6 6 0 0 1 12 6Z"/>',
  youtube:'<path fill="#ff353c" d="M23 7s-.3-2-1.4-2.5c-1.5-.8-9.6-.8-9.6-.8s-8.1 0-9.6.8C1.3 5 1 7 1 7S.5 9.4.5 12s.5 5 .5 5 .3 2 1.4 2.5c1.5.8 9.6.8 9.6.8s8.1 0 9.6-.8C22.7 19 23 17 23 17s.5-2.4.5-5S23 7 23 7Z"/><path fill="white" d="m10 8 6 4-6 4Z"/>',
  gmail:'<path fill="#4285f4" d="M1 5.5 5 8v12H2a1 1 0 0 1-1-1Z"/><path fill="#34a853" d="m19 8 4-2.5V19a1 1 0 0 1-1 1h-3Z"/><path fill="#ea4335" d="m5 5 7 5.2L19 5v5l-7 5-7-5Z"/><path fill="#c5221f" d="M1 6a2.4 2.4 0 0 1 3.8-2L5 4.2V10L1 7Z"/><path fill="#fbbc04" d="M23 6a2.4 2.4 0 0 0-3.8-2l-.2.2V10l4-3Z"/>',
  github:'<path fill="#fff" d="M12 .9a11.2 11.2 0 0 0-3.54 21.82c.56.1.77-.24.77-.54v-2.1c-3.14.68-3.8-1.34-3.8-1.34-.51-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.69.08-.69 1.13.08 1.73 1.16 1.73 1.16 1 1.73 2.63 1.23 3.27.94.1-.73.4-1.23.72-1.51-2.5-.29-5.13-1.25-5.13-5.57 0-1.23.44-2.23 1.16-3.02-.12-.28-.5-1.43.11-2.98 0 0 .95-.3 3.08 1.15a10.7 10.7 0 0 1 5.6 0c2.14-1.45 3.08-1.15 3.08-1.15.61 1.55.23 2.7.12 2.98.72.79 1.15 1.79 1.15 3.02 0 4.33-2.63 5.28-5.14 5.56.4.35.76 1.04.76 2.09v3.11c0 .3.2.65.78.54A11.2 11.2 0 0 0 12 .9Z"/>',
  spotify:'<circle cx="12" cy="12" r="11" fill="#24db74"/><g fill="none" stroke="#103522" stroke-linecap="round"><path stroke-width="2.1" d="M5.5 8.7c4-1.4 9-1.2 13 1"/><path stroke-width="1.8" d="M6.4 12c3.7-1.1 7.8-.8 11.1 1"/><path stroke-width="1.6" d="M7.4 15.2c3.1-.8 6.2-.4 9.2.9"/></g>'
};
function logo(name) {
  return '<svg viewBox="0 0 '+(name === 'apex' ? '27' : '24')+' 24" aria-hidden="true">'+logos[name]+'</svg>';
}
