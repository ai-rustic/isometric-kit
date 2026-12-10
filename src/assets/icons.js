/**
 * Small line icons for labels, drawn in a 16 × 16 box. Each value is a list
 * of path data; filled parts start with "F:" (filled with ink).
 * Original drawings for this kit.
 */

export const ICONS = {
  user: ["M8 7.5a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z", "M3.2 14c.4-3 2.3-4.6 4.8-4.6s4.4 1.6 4.8 4.6"],
  server: ["M3 2.5h10v4.5H3Z", "M3 9h10v4.5H3Z", "F:M5 4.2h1.4v1.2H5Z", "F:M5 10.7h1.4v1.2H5Z", "M9 4.8h2.5", "M9 11.3h2.5"],
  bank: ["M2 6 8 2.5 14 6Z", "M3.5 7v5", "M6.5 7v5", "M9.5 7v5", "M12.5 7v5", "M2 13.5h12"],
  lock: ["M4 7.5h8v6H4Z", "M5.6 7.5V5.6a2.4 2.4 0 0 1 4.8 0v1.9", "M8 10v1.4"],
  unlock: ["M4 7.5h8v6H4Z", "M5.6 7.5V5.6a2.4 2.4 0 0 1 4.7-.7", "M8 10v1.4"],
  mail: ["M2.5 4h11v8h-11Z", "M2.5 4.4 8 8.8l5.5-4.4"],
  eye: ["M1.8 8S4.2 3.8 8 3.8 14.2 8 14.2 8 11.8 12.2 8 12.2 1.8 8 1.8 8Z", "M8 9.9a1.9 1.9 0 1 0 0-3.8 1.9 1.9 0 0 0 0 3.8Z"],
  hood: ["M3 14c0-5 1.6-10.5 5-10.5S13 9 13 14", "M5.4 14c0-3 1-5.6 2.6-5.6s2.6 2.6 2.6 5.6", "F:M6.6 10.4h.9v.9h-.9Z", "F:M8.5 10.4h.9v.9h-.9Z"],
  key: ["M5.2 10.8a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z", "M7.8 8.2h6", "M11.6 8.2v2", "M13.6 8.2v1.6"],
  check: ["M3 8.5 6.4 12 13 4.5"],
  noise: ["M1.5 9.5 3.5 5l2 7 2-9 2 8 2-5 1.5 3 1.5-1"],
  warn: ["M8 2.5 14 13.5H2Z", "M8 6.5v3.4", "F:M7.4 11.2h1.2v1.2H7.4Z"],
  packet: ["M2.5 5.2 8 2.5l5.5 2.7v6L8 13.5l-5.5-2.3Z", "M2.5 5.2 8 7.8l5.5-2.6", "M8 7.8v5.7"],
  signal: ["M3 13v-2", "M6 13V9", "M9 13V6.5", "M12 13V4"],
  db: ["M3 4.5C3 3.4 5.2 2.5 8 2.5s5 .9 5 2-2.2 2-5 2-5-.9-5-2Z", "M3 4.5v7c0 1.1 2.2 2 5 2s5-.9 5-2v-7", "M3 8c0 1.1 2.2 2 5 2s5-.9 5-2"],
  cloud: ["M4.5 12.5h7.3a2.7 2.7 0 0 0 .4-5.4A3.8 3.8 0 0 0 4.9 6a2.6 2.6 0 0 0-.4 6.5Z"],
  code: ["M5.5 4.5 2 8l3.5 3.5", "M10.5 4.5 14 8l-3.5 3.5", "M9 3.5 7 12.5"],
  globe: ["M8 2a6 6 0 1 0 0 12 6 6 0 0 0 0-12Z", "M2.2 8h11.6", "M8 2c2 1.8 2 10.2 0 12", "M8 2c-2 1.8-2 10.2 0 12"],
  shield: ["M8 2.2 13 4.3v3.8c0 3-2.1 5-5 6.1-2.9-1.1-5-3.1-5-6.1V4.3Z"],
  queue: ["M2.5 4h11", "M2.5 12h11", "M4 6.4v3.2", "M7.5 6.4v3.2", "M11 6.4v3.2"],
  mobile: ["M5 2.2h6a1 1 0 0 1 1 1v9.6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V3.2a1 1 0 0 1 1-1Z", "M7.2 11.8h1.6"],
  laptop: ["M3.2 3.5h9.6v6.5H3.2Z", "M1.8 12.2h12.4"],
};

/**
 * SVG for an icon at (x, y) with the given size in px.
 * @param {object} ctx render context
 * @param {string} name icon name (see ICONS)
 */
export function icon(ctx, name, x, y, size = 12, color = "ink") {
  const parts = ICONS[name];
  if (!parts) return "";
  const s = size / 16;
  const body = parts
    .map((d) =>
      d.startsWith("F:")
        ? `<path d="${d.slice(2)}" ${ctx.paint({ fill: color })}/>`
        : `<path d="${d}" ${ctx.paint({ stroke: color, sw: 1.35 })}/>`,
    )
    .join("");
  return `<g class="iso-icon" transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
}
