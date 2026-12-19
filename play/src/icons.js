// Veldra — inline line icons for the build palette. 24x24, stroke follows the
// button colour so a locked entry dims with its label.

const svg = (body) => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor"
  stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

export const ICONS = {
  lumber: svg('<path d="M4 20l7-7"/><path d="M11 13l3-9 4 3-3 9z"/><path d="M13 6l4 2"/>'),
  quarry: svg('<path d="M3 19l7-11"/><path d="M20 19L13 8"/><path d="M6 8h12"/><path d="M12 4v4"/>'),
  goldmine: svg('<path d="M4 18l5-8 4 5 3-4 4 7z"/><circle cx="12" cy="6" r="2.2"/>'),
  farm: svg('<path d="M12 21V9"/><path d="M12 12c-3 0-4-2-4-4 3 0 4 2 4 4z"/><path d="M12 15c3 0 4-2 4-4-3 0-4 2-4 4z"/>'),
  housing: svg('<path d="M4 11l8-6 8 6"/><path d="M6 10v9h12v-9"/><path d="M10 19v-5h4v5"/>'),
  storage: svg('<path d="M3 8h18v12H3z"/><path d="M3 12h18"/><path d="M9 8V5h6v3"/>'),
  market: svg('<path d="M4 9h16l-2-4H6z"/><path d="M5 9v10h14V9"/><path d="M9 19v-5h6v5"/>'),
  barracks: svg('<path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z"/><path d="M9 12l2 2 4-4"/>'),
  archery: svg('<path d="M5 19L19 5"/><path d="M15 5h4v4"/><path d="M5 19l2-6 4 4z"/>'),
  wall: svg('<path d="M3 20V9h18v11"/><path d="M3 13h18"/><path d="M9 9V6h6v3"/><path d="M9 13v7"/><path d="M15 13v7"/>'),
  gate: svg('<path d="M4 20V9a8 8 0 0116 0v11"/><path d="M8 20V10a4 4 0 018 0v10"/><path d="M3 20h18"/>'),
  tower: svg('<path d="M8 21V8h8v13"/><path d="M6 8h12"/><path d="M6 4h3v4"/><path d="M15 4h3v4"/><path d="M10 21v-4h4v4"/>'),
  centre: svg('<path d="M12 21V6"/><path d="M12 6l7 3-7 3z"/><path d="M7 21h10"/><path d="M9 21v-4h6v4"/>'),
  mill: svg('<path d="M8 21V9h8v12"/><path d="M6 9l6-5 6 5"/><path d="M12 12l6-3"/><path d="M12 12l-6-3"/><path d="M12 12v-6"/><path d="M12 12l3 6"/>'),
  forge: svg('<path d="M4 21h16"/><path d="M6 21V9h12v12"/><path d="M9 21v-6h6v6"/><path d="M12 9V4"/><path d="M9 6l3-3 3 3"/>'),
  ironmine: svg('<path d="M3 21h18"/><path d="M6 21l3-9 4 4 3-7 2 12"/><path d="M9 12l2-2"/>'),
  well: svg('<path d="M5 21h14"/><path d="M7 21V12h10v9"/><path d="M4 12l8-5 8 5"/><path d="M9 8V4h6v4"/>'),
  wonder: svg('<path d="M12 2l3 5h-6z"/><path d="M5 21h14"/><path d="M7 21V12h10v9"/><path d="M4 12l8-5 8 5"/><path d="M10 21v-5h4v5"/>'),
  temple: svg('<path d="M4 21h16"/><path d="M6 21V11l6-4 6 4v10"/><path d="M12 7V3"/><path d="M10 21v-5h4v5"/><path d="M9 12h6"/>'),
  house: svg('<path d="M4 11l8-6 8 6"/><path d="M6 10v9h12v-9"/>'),
};

export function iconFor(type) {
  return ICONS[type] || ICONS.house;
}
