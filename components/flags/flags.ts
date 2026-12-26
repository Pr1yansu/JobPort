// The international signal flags, one for each letter, drawn on a 40 x 40 square.
// JobPort uses them as its own sign and for companies that have no logo.

export type Shape = { d: string; fill: string };

const blue = "#1646E0";
const red = "#E0342B";
const yellow = "#FFCB1F";
const white = "#FFFFFF";
const black = "#15171C";

const box = (x: number, y: number, width: number, height: number, fill: string): Shape => ({
  d: `M${x} ${y}h${width}v${height}h-${width}Z`,
  fill,
});

const whole = (fill: string) => box(0, 0, 40, 40, fill);

const circle = (radius: number, fill: string): Shape => ({
  d: `M${20 - radius} 20a${radius} ${radius} 0 1 0 ${radius * 2} 0a${radius} ${radius} 0 1 0 -${radius * 2} 0Z`,
  fill,
});

const saltire = (fill: string): Shape[] => [
  { d: "M0 0H7L40 33V40H33L0 7Z", fill },
  { d: "M40 0V7L7 40H0V33L33 0Z", fill },
];

const checks = [0, 1, 2, 3].flatMap((row) =>
  [0, 1, 2, 3]
    .filter((column) => (row + column) % 2 === 0)
    .map((column) => box(column * 10, row * 10, 10, 10, blue))
);

const stripes = [0, 1, 2, 3, 4, 5].map((i) => box((i * 40) / 6, 0, 40 / 6, 40, i % 2 ? blue : yellow));

export const FLAGS: Record<string, Shape[]> = {
  A: [box(0, 0, 20, 40, white), { d: "M20 0H40L30 20L40 40H20Z", fill: blue }],
  B: [{ d: "M0 0H40L30 20L40 40H0Z", fill: red }],
  C: [whole(white), box(0, 0, 40, 8, blue), box(0, 16, 40, 8, red), box(0, 32, 40, 8, blue)],
  D: [whole(yellow), box(0, 10, 40, 20, blue)],
  E: [box(0, 0, 40, 20, blue), box(0, 20, 40, 20, red)],
  F: [whole(white), { d: "M20 0L40 20L20 40L0 20Z", fill: red }],
  G: stripes,
  H: [box(0, 0, 20, 40, white), box(20, 0, 20, 40, red)],
  I: [whole(yellow), circle(9, black)],
  J: [whole(blue), box(0, 13.4, 40, 13.2, white)],
  K: [box(0, 0, 20, 40, yellow), box(20, 0, 20, 40, blue)],
  L: [whole(yellow), box(20, 0, 20, 20, black), box(0, 20, 20, 20, black)],
  M: [whole(blue), ...saltire(white)],
  N: [whole(white), ...checks],
  O: [
    { d: "M0 0H40V40Z", fill: red },
    { d: "M0 0L40 40H0Z", fill: yellow },
  ],
  P: [whole(blue), box(12, 12, 16, 16, white)],
  Q: [whole(yellow)],
  R: [whole(red), box(16, 0, 8, 40, yellow), box(0, 16, 40, 8, yellow)],
  S: [whole(white), box(12, 12, 16, 16, blue)],
  T: [box(0, 0, 13.4, 40, red), box(13.4, 0, 13.3, 40, white), box(26.7, 0, 13.3, 40, blue)],
  U: [whole(white), box(0, 0, 20, 20, red), box(20, 20, 20, 20, red)],
  V: [whole(white), ...saltire(red)],
  W: [whole(blue), box(8, 8, 24, 24, white), box(14, 14, 12, 12, red)],
  X: [whole(white), box(16, 0, 8, 40, blue), box(0, 16, 40, 8, blue)],
  Y: [
    whole(yellow),
    { d: "M0 0H8L0 8Z", fill: red },
    { d: "M16 0H24L0 24V16Z", fill: red },
    { d: "M32 0H40L0 40V32Z", fill: red },
    { d: "M40 8V16L16 40H8Z", fill: red },
    { d: "M40 24V32L32 40H24Z", fill: red },
  ],
  Z: [
    { d: "M0 0H40L20 20Z", fill: yellow },
    { d: "M40 0V40L20 20Z", fill: blue },
    { d: "M0 40H40L20 20Z", fill: red },
    { d: "M0 0V40L20 20Z", fill: black },
  ],
};

/** A and B are cut like a swallowtail, so a border around the square would look wrong. */
export const isSwallowtail = (letter: string) => letter === "A" || letter === "B";

/** The letter a name flies under: its first one from A to Z, or P for JobPort. */
export const letterOf = (name: string | null | undefined) =>
  name?.toUpperCase().match(/[A-Z]/)?.[0] ?? "P";
