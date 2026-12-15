// Gloo's icon set for the prototype: 16px grid, 1.5 stroke, round caps.
const P: Record<string, string> = {
  home: '<path d="M2.5 7.5L8 3l5.5 4.5V13h-11z"/>',
  inbox: '<circle cx="5" cy="4" r="1.5"/><circle cx="5" cy="12" r="1.5"/><circle cx="11" cy="8" r="1.5"/><path d="M5 5.5v5M6.5 4h2a2.5 2.5 0 0 1 2.5 2.5"/>',
  pulse: '<path d="M1.5 8h3l2-4.5 3 9 2-4.5h3"/>',
  star: '<path d="M8 2.5l1.7 3.4 3.8.5-2.7 2.7.6 3.8L8 11.1l-3.4 1.8.6-3.8-2.7-2.7 3.8-.5z"/>',
  layers: '<path d="M8 2.5l5.5 3L8 8.5l-5.5-3z"/><path d="M2.5 8.5l5.5 3 5.5-3"/>',
  grid: '<g transform="rotate(45 8 8)"><rect x="3.6" y="3.6" width="3.6" height="3.6" rx=".8"/><rect x="8.8" y="3.6" width="3.6" height="3.6" rx=".8"/><rect x="3.6" y="8.8" width="3.6" height="3.6" rx=".8"/><rect x="8.8" y="8.8" width="3.6" height="3.6" rx=".8"/></g>',
  brand: '<circle cx="8" cy="8" r="5.5"/><path d="M8 2.5v11M2.5 8h11"/>',
  spark: '<path d="M8 2l1.4 3.6L13 7l-3.6 1.4L8 12 6.6 8.4 3 7l3.6-1.4z"/>',
  folder: '<path d="M2.5 4.5a1 1 0 0 1 1-1h3l1.5 1.5h4.5a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1z"/>',
  route: '<circle cx="4" cy="12" r="1.5"/><circle cx="12" cy="4" r="1.5"/><path d="M5.5 12H10a2 2 0 0 0 0-4H6a2 2 0 0 1 0-4h4.5"/>',
  briefcase: '<rect x="2.5" y="5" width="11" height="8" rx="1.5"/><path d="M6 5V3.5h4V5M2.5 9h11"/>',
  doc: '<path d="M4 2.5h5l3 3v8H4z"/><path d="M9 2.5v3h3M6 9h4M6 11.5h3"/>',
  half: '<circle cx="8" cy="8" r="5.5"/><path d="M8 2.5v11"/><path d="M8 2.5a5.5 5.5 0 0 1 0 11z" fill="currentColor" stroke="none"/>',
  tag: '<path d="M2.5 2.5h5l6 6-5 5-6-6z"/><circle cx="5.5" cy="5.5" r=".8"/>',
  plug: '<path d="M6 2.5v3M10 2.5v3M4.5 5.5h7v2a3.5 3.5 0 0 1-7 0zM8 11v2.5"/>',
  chev: '<path d="M6 4l4 4-4 4"/>',
  down: '<path d="M4 6l4 4 4-4"/>',
  updown: '<path d="M5 6l3-3 3 3M5 10l3 3 3-3"/>',
  plus: '<path d="M8 3v10M3 8h10"/>',
  search: '<circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5L14 14"/>',
  list: '<path d="M3 4h10M3 8h7M3 12h4"/>',
  gear: '<circle cx="8" cy="8" r="2"/><path d="M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M3.4 12.6l1.4-1.4M11.2 4.8l1.4-1.4"/>',
  people: '<circle cx="6" cy="5.5" r="2.2"/><path d="M1.8 13.5a4.2 4.2 0 0 1 8.4 0"/><path d="M10.5 3.6a2.2 2.2 0 0 1 0 4.2M12 9.6a4.2 4.2 0 0 1 2.2 3.9"/>',
  person: '<circle cx="8" cy="5.5" r="2.5"/><path d="M3 13.5a5 5 0 0 1 10 0"/>',
  agent: '<rect x="3" y="5" width="10" height="8" rx="2"/><path d="M8 2.5V5M6 9h0M10 9h0"/>',
  pencil: '<path d="M10.5 2.5l3 3L6 13H3v-3z"/>',
  menu: '<path d="M2.5 4h11M2.5 8h11M2.5 12h11"/>',
  close: '<path d="M4 4l8 8M12 4l-8 8"/>',
  expand: '<path d="M2.5 6V2.5H6M13.5 6V2.5H10M2.5 10v3.5H6M13.5 10v3.5H10"/>',
  collapse: '<path d="M6 2.5V6H2.5M10 2.5V6h3.5M6 13.5V10H2.5M10 13.5V10h3.5"/>',
  sun: '<circle cx="8" cy="8" r="3"/><path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1"/>',
  moon: '<path d="M13 9.5A5.5 5.5 0 0 1 6.5 3a5.5 5.5 0 1 0 6.5 6.5z"/>',
  check: '<path d="M3.5 8.5l3 3 6-7"/>',
  warn: '<path d="M8 2.5l6 11H2z"/><path d="M8 7v2.5M8 11.5h0"/>',
  clock: '<circle cx="8" cy="8" r="5.5"/><path d="M8 5v3l2 1.5"/>',
  fail: '<circle cx="8" cy="8" r="5.5"/><path d="M6 6l4 4M10 6l-4 4"/>',
  arrow: '<path d="M3 8h10M9 4l4 4-4 4"/>',
  up: '<path d="M8 13V3.5M4 7.5l4-4 4 4"/>',
  back: '<path d="M13 8H3M7 4L3 8l4 4"/>',
  code: '<path d="M6 4L2 8l4 4M10 4l4 4-4 4"/>',
  external: '<path d="M9 3h4v4M13 3 7.5 8.5M11 9.5V13H3V5h3.5"/>',
  phone: '<rect x="4.5" y="2" width="7" height="12" rx="1.5"/><path d="M7.5 11.5h1"/>',
  slack: '<path d="M6 2.5v6M10 7.5v6M2.5 10h6M7.5 6h6"/>',
  mcp: '<circle cx="8" cy="8" r="2"/><path d="M8 2.5V6M8 10v3.5M2.5 8H6M10 8h3.5"/>',
  figma: '<path d="M6 2.5h4a2 2 0 0 1 0 4H6zM6 6.5h4a2 2 0 1 1 0 4H6zM6 2.5a2 2 0 0 0 0 4M6 6.5a2 2 0 0 0 0 4M6 10.5a2 2 0 1 0 2 2v-2"/>',
  pin: '<path d="M8 14s4.5-4 4.5-7.5a4.5 4.5 0 0 0-9 0C3.5 10 8 14 8 14z"/><circle cx="8" cy="6.5" r="1.5"/>',
  term: '<rect x="2" y="3" width="12" height="10" rx="2"/><path d="M5 7l2 1.5L5 10M8.5 10.5h2.5"/>',
  eye: '<path d="M1.5 8s2.5-4.5 6.5-4.5S14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8z"/><circle cx="8" cy="8" r="2"/>',
  mute: '<path d="M3 6h2.5L9 3v10l-3.5-3H3z"/><path d="M11.5 6l3 4M14.5 6l-3 4"/>',
  trash: '<path d="M3 4.5h10M6 4.5V3h4v1.5M4.5 4.5l.7 9h5.6l.7-9"/>',
};
export type IconName = keyof typeof P;

export function Icon({ name, size = 16 }: { name: IconName; size?: number }) {
  return (
    <svg className="g-icon" width={size} height={size} viewBox="0 0 16 16" aria-hidden
      fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"
      dangerouslySetInnerHTML={{ __html: P[name] }} />
  );
}
