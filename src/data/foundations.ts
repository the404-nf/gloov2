// Roda's foundations other than color: type, spacing, radius, elevation and size (handoff 15).
// The values were not in the approved sheet, so they were filled in for the prototype and reported.
// Where a token exists, the page draws it from the token inside the client's area; the rest is demo data.

export type FRow = { token: string; name: string; use: string; values: [string, string, string] | string; draw: string };
export type Foundation = {
  id: string; name: string; purpose: string; meta: string; route: string;
  rows: FRow[]; rule: [string, string]; recommend: [string, string]; history: [string, string][];
};

const T3 = (a: string, b: string, c: string): [string, string, string] => [a, b, c];

export const foundations: Foundation[] = [
  { id: "type", name: "Type", route: "/foundations/type", purpose: "How Ginga writes: titles in the theme's face, everything else in DM Sans.",
    meta: "Nine text styles in four typefaces. Titles change with the theme.",
    rows: [
      { token: "type.display", name: "Display", use: "Campaign headlines", values: T3("Archivo 800, 40/44", "Barlow Condensed 800 italic, 44/44", "Caprasimo 400, 40/44"), draw: "40" },
      { token: "type.title.1", name: "Title 1", use: "The title of a page", values: T3("Archivo 800, 32/36", "Barlow Condensed 800 italic, 36/36", "Caprasimo 400, 32/36"), draw: "32" },
      { token: "type.title.2", name: "Title 2", use: "A product name on its page", values: T3("Archivo 800, 24/28", "Barlow Condensed 800 italic, 28/28", "Caprasimo 400, 24/28"), draw: "24" },
      { token: "type.title.3", name: "Title 3", use: "Section titles and card titles", values: T3("Archivo 700, 18/24", "Barlow Condensed 800 italic, 20/24", "Caprasimo 400, 18/24"), draw: "18" },
      { token: "type.price", name: "Price", use: "Prices, with figures of one width", values: "DM Sans 600, 20/24", draw: "20" },
      { token: "type.body.default", name: "Body", use: "Running text and descriptions", values: "DM Sans 400, 16/24", draw: "16" },
      { token: "type.body.small", name: "Small", use: "Supporting lines and instalments", values: "DM Sans 400, 14/20", draw: "14" },
      { token: "type.label", name: "Label", use: "Buttons, fields and chips", values: "DM Sans 600, 14/16", draw: "14" },
      { token: "type.caption", name: "Caption", use: "Badges, hints and legal lines", values: "DM Sans 500, 12/16", draw: "12" },
    ],
    rule: ["A price uses the Price style.", "Its figures are all one width, so a sale price and the old price line up."],
    recommend: ["Keep titles short in Ginga Joga.", "Capitals in a condensed face get hard to read after six or seven words."],
    history: [["9 Dec", "Faces set per theme, from the Ginga sheet"], ["20 Jan", "Created by Leandro"]] },
  { id: "space", name: "Spacing", route: "/foundations/spacing", purpose: "The gaps between things, on a scale of 4.",
    meta: "Eight steps, the same in every theme.",
    rows: [
      { token: "space.1", name: "4", use: "Between an icon and its label", values: "4 pixels", draw: "var(--space-1)" },
      { token: "space.2", name: "8", use: "Inside small controls, between chips", values: "8 pixels", draw: "var(--space-2)" },
      { token: "space.3", name: "12", use: "Inside controls, inside a card", values: "12 pixels", draw: "var(--space-3)" },
      { token: "space.4", name: "16", use: "Between fields, around a card's content", values: "16 pixels", draw: "var(--space-4)" },
      { token: "space.6", name: "24", use: "Between groups on a page", values: "24 pixels", draw: "var(--space-6)" },
      { token: "space.8", name: "32", use: "Between sections", values: "32 pixels", draw: "var(--space-8)" },
      { token: "space.12", name: "48", use: "Around a page on a large screen", values: "48 pixels", draw: "var(--space-12)" },
      { token: "space.16", name: "64", use: "Between bands of a campaign page", values: "64 pixels", draw: "var(--space-16)" },
    ],
    rule: ["Use a step of the scale, never a number in between.", "Screens built from the same steps line up without anyone measuring."],
    recommend: ["More space between groups than inside them.", "It is how people see what belongs together."],
    history: [["20 Jan", "Created by Leandro"]] },
  { id: "radius", name: "Radius", route: "/foundations/radius", purpose: "Corners, which each theme sets for itself.",
    meta: "Four corners and a pill. The theme sets every corner but the pill.",
    rows: [
      { token: "radius.sm", name: "Small", use: "Checkboxes, chips and size options", values: T3("4", "0", "14"), draw: "var(--radius-sm)" },
      { token: "radius.md", name: "Control", use: "Buttons, inputs and selects", values: T3("4", "0", "14"), draw: "var(--radius-md)" },
      { token: "radius.lg", name: "Card", use: "Product cards and panels", values: T3("8", "0", "18"), draw: "var(--radius-lg)" },
      { token: "radius.xl", name: "Overlay", use: "Dialogs, sheets and menus", values: T3("12", "0", "24"), draw: "var(--radius-xl)" },
      { token: "radius.full", name: "Pill", use: "Badges and the quantity stepper", values: "Round, in every theme", draw: "var(--radius-full)" },
    ],
    rule: ["Use the token, never a number.", "The corner is the quickest way a theme shows itself. A number stays the same when the theme changes."],
    recommend: ["A control inside a card keeps the control corner.", "Nesting the card's corner inside looks swollen in Ginga Rua."],
    history: [["9 Dec", "Corners set per theme, from the Ginga sheet"], ["2 Nov", "One corner per theme, approved by Leandro"]] },
  { id: "elev", name: "Elevation", route: "/foundations/elevation", purpose: "How far something lifts off the page.",
    meta: "Three levels. Ginga Joga lifts with a hard shadow, the others with a soft one.",
    rows: [
      { token: "elevation.1", name: "Resting", use: "Cards on the page", values: T3("Soft, with an edge", "An edge only", "Soft, with an edge"), draw: "var(--elevation-1)" },
      { token: "elevation.2", name: "Raised", use: "Menus and the bag drawer", values: T3("Soft, 24 blur", "Hard, 4 down and right", "Soft, 28 blur"), draw: "var(--elevation-2)" },
      { token: "elevation.3", name: "Floating", use: "Dialogs and toasts", values: T3("Soft, 48 blur", "Hard, 8 down and right", "Soft, 60 blur"), draw: "var(--elevation-3)" },
    ],
    rule: ["One level per layer.", "Two things at the same level read as the same layer, so a menu over a card must be higher."],
    recommend: ["Lift only what moves or floats.", "A page full of shadows has no top."],
    history: [["9 Dec", "Hard shadows for Ginga Joga, filled in for the prototype"], ["20 Jan", "Created by Leandro"]] },
  { id: "size", name: "Size", route: "/foundations/size", purpose: "Heights for controls, icons and touch.",
    meta: "Controls at 32, 40 and 48. Touch targets never under 44.",
    rows: [
      { token: "size.control.sm", name: "Control, small", use: "Filters and chips", values: "32 pixels", draw: "var(--size-control-sm)" },
      { token: "size.control.md", name: "Control", use: "Buttons, inputs and selects", values: "40 pixels", draw: "var(--size-control-md)" },
      { token: "size.control.lg", name: "Control, large", use: "Add to bag and Pay", values: "48 pixels", draw: "var(--size-control-lg)" },
      { token: "size.touch", name: "Touch target", use: "The area a thumb can press, even around a small control", values: "44 pixels", draw: "44px" },
      { token: "size.icon.md", name: "Icon", use: "Icons in controls", values: "20 pixels", draw: "20px" },
      { token: "size.swatch", name: "Color swatch", use: "One color of a product", values: "28 pixels", draw: "28px" },
    ],
    rule: ["Anything a person presses is at least 44 by 44.", "A thumb on a phone needs it, even when the control looks smaller."],
    recommend: ["Large controls for the one main action.", "Add to bag and Pay are the ones people look for."],
    history: [["9 Dec", "Heights 32, 40 and 48, from the Ginga sheet"], ["20 Jan", "Created by Leandro"]] },
];

export const findFoundation = (id: string) => foundations.find((f) => f.id === id || f.route === "/foundations/" + id);
