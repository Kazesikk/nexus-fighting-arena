const paths = [
  "M5 2l16 10L5 22z",
  "M3 7l4-4 5 5 5-5 4 4-5 5 5 5-4 4-5-5-5 5-4-4 5-5z",
  "M12 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10M2 22v-3c0-7 20-7 20 0v3z",
  "M6 2h12v2h5v4a6 6 0 0 1-7 6l-3 2v3h5v3H6v-3h5v-3l-3-2a6 6 0 0 1-7-6V4h5zm0 5H3c0 3 1 5 4 5zm12 0-1 5c3 0 4-2 4-5z",
  "M10 1h4l1 3 3 1 3-1 2 4-3 3v2l3 3-2 4-3-1-3 1-1 3h-4l-1-3-3-1-3 1-2-4 3-3v-2L1 8l2-4 3 1 3-1zm2 6a5 5 0 1 0 0 10 5 5 0 1 0 0-10",
  "M2 3h9v8H2zm11 0h9v8h-9zM2 13h9v8H2zm11 0h9v8h-9z",
];
export const icon = (i: number) =>
  '<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="' +
  paths[i] +
  '"/></svg>';
export const logo = `<div class="logo"><svg viewBox="0 0 461 91" aria-label="Nexus">
<g transform="translate(17,5) skewX(-12)">
<path d="M0 80V0H21L59 46V0H80V80H60L21 33V80ZM89 0H163L176 18H111V31H160V48H111V62H174L160 80H89Z"/>
<path fill="var(--accent)" d="M165 0H194L217 26L248 -5H278L231 40L268 80H238L215 54L177 93H147L201 40Z"/>
<path d="M267 18L286 0H290V55Q290 62 299 62H322Q330 62 330 55V0H353V58Q353 80 331 80H290L267 55ZM383 0H449L446 18H388Q382 18 382 24Q382 30 388 30H425Q448 30 448 53V57Q448 80 425 80H357L361 62H419Q426 62 426 55Q426 49 419 49H383Q360 49 360 28V22Q360 0 383 0Z"/></g></svg><span>ULTIMATE FIGHTING ARENA</span></div>`;
