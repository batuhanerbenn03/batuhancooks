const SVG_ATTRS =
  'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"';

const wrap = (inner: string): string => `<svg ${SVG_ATTRS}>${inner}</svg>`;

export const ICONS = {
  arrowUpRight: wrap('<path d="M7 17 17 7"/><path d="M8 7h9v9"/>'),
  play: wrap('<polygon points="7 5 19 12 7 19 7 5"/>'),
  close: wrap('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'),
  copy: wrap(
    '<rect width="13" height="13" x="9" y="9" rx="2.5"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'
  ),
  check: wrap('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
  qr: wrap(
    '<rect width="6" height="6" x="3" y="3" rx="1"/><rect width="6" height="6" x="15" y="3" rx="1"/><rect width="6" height="6" x="3" y="15" rx="1"/><path d="M15 15h2v2h-2z"/><path d="M19 15h2v2h-2z"/><path d="M15 19h2v2h-2z"/><path d="M19 19h2v2h-2z"/><path d="M12 3v6"/><path d="M3 12h6"/><path d="M12 12h3"/>'
  ),
  download: wrap(
    '<path d="M12 4v11"/><path d="m7.5 10.5 4.5 4.5 4.5-4.5"/><path d="M5 19h14"/>'
  ),
  whatsapp: wrap(
    '<path d="M20.5 11.7a8.5 8.5 0 0 1-12.5 7.5L3.5 20.5l1.3-4.3A8.5 8.5 0 1 1 20.5 11.7Z"/><path d="M9.2 8.7c.2-.4.5-.5.8-.5h.5c.2 0 .4.1.5.4l.7 1.6c.1.2.1.5-.1.7l-.5.6c-.2.2-.2.4 0 .7a6.6 6.6 0 0 0 2.7 2.4c.3.1.5.1.7-.1l.6-.7c.2-.2.5-.3.7-.2l1.5.7c.3.1.4.3.4.6 0 .5-.3 1.2-.8 1.5-.6.4-1.4.4-2.3.1a10.2 10.2 0 0 1-5.6-4.9c-.6-1.2-.7-2.2-.1-3.1Z"/>'
  ),
  mail: wrap(
    '<rect width="18" height="14" x="3" y="5" rx="2.5"/><path d="m4 7 8 6 8-6"/>'
  ),
  github: wrap(
    '<path d="M15 21v-3.5a3.2 3.2 0 0 0-.9-2.5c3-.3 6.2-1.5 6.2-6.7a5.2 5.2 0 0 0-1.4-3.6 4.8 4.8 0 0 0-.1-3.6s-1.2-.4-3.8 1.4a13 13 0 0 0-6.8 0C5.6 2.7 4.4 3.1 4.4 3.1a4.8 4.8 0 0 0-.1 3.6 5.2 5.2 0 0 0-1.4 3.6c0 5.2 3.2 6.4 6.2 6.7a3.2 3.2 0 0 0-.9 2.5V21"/><path d="M9 18c-3.8 1.2-4.2-1.7-5.5-2"/>'
  ),
  mapPin: wrap(
    '<path d="M20 10c0 5.2-6.5 11-8 11s-8-5.8-8-11a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.75"/>'
  ),
  sparkles: wrap(
    '<path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z"/><path d="m19 3 .6 1.9L21.5 5.5l-1.9.6L19 8l-.6-1.9-1.9-.6 1.9-.6L19 3Z"/><path d="m5 16 .5 1.5L7 18l-1.5.5L5 20l-.5-1.5L3 18l1.5-.5L5 16Z"/>'
  ),
  layers: wrap(
    '<path d="m12 3 9 4.8-9 4.8-9-4.8L12 3Z"/><path d="m3 12 9 4.8 9-4.8"/><path d="m3 16.5 9 4.8 9-4.8"/>'
  ),
  clock: wrap(
    '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 1.8"/>'
  ),
  external: wrap(
    '<path d="M14 4h6v6"/><path d="M10 14 20 4"/><path d="M19 13.5V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h4.5"/>'
  ),
  filter: wrap(
    '<path d="M4 6h16"/><path d="M7 12h10"/><path d="M10 18h4"/>'
  ),
  chevronRight: wrap('<path d="m9 6 6 6-6 6"/>'),
  flame: wrap(
    '<path d="M12 22c4 0 7-2.9 7-7 0-3.1-1.8-5.7-4-7.8-.4 2-1.6 3.1-2.6 3.5.3-3.2-1.1-6.2-3.4-8.2-.2 3-1.9 5.5-3.4 7.7C4.6 11.7 5 13.5 5 15c0 4.1 3 7 7 7Z"/><path d="M12 22a3.2 3.2 0 0 0 3.2-3.2c0-1.6-.9-2.8-2.2-3.8-.5 1.3-1.4 2-2.2 2.2-.8.2-2 1.1-2 2.5A2.5 2.5 0 0 0 12 22Z"/>'
  ),
  maximize: wrap(
    '<path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/>'
  ),
  minimize: wrap(
    '<path d="M8 3v3a2 2 0 0 1-2 2H3"/><path d="M21 8h-3a2 2 0 0 1-2-2V3"/><path d="M3 16h3a2 2 0 0 1 2 2v3"/><path d="M16 21v-3a2 2 0 0 1 2-2h3"/>'
  ),
  music: wrap(
    '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>'
  ),
  volumeOn: wrap(
    '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>'
  ),
  volumeOff: wrap(
    '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/>'
  ),
  skipForward: wrap(
    '<polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/>'
  ),
  chevronDown: wrap('<path d="m6 9 6 6 6-6"/>'),
} as const;

export type IconName = keyof typeof ICONS;
