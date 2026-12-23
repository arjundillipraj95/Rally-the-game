// The three classes' icons (inline stroke SVG): the Champions page, the lobby, the dragon's health bar.
export const CLS_ICON = {
  vanguard: '<path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z"/>', striker: '<path d="M5 19L19 5M14 5h5v5M5 14l5 5"/>', raider: '<path d="M13 3L5 13h6l-1 8 8-10h-6z"/>',
};
export const clsIcon = c => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${CLS_ICON[c] || ''}</svg>`;
