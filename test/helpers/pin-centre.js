/**
 * Screen centre of the one contact drawn for a pin: the mean of its path vertices.
 * Throws when the pin is not drawn exactly once.
 * @param {string} svg
 * @param {string} id unescaped pin id
 * @returns {[number, number]}
 */
export function pinCentre(svg, id) {
  const escaped = id.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const parts = svg.split(`<g data-pin="${escaped}">`);
  if (parts.length !== 2) throw new Error(`Pin ${id} is drawn ${parts.length - 1} times`);
  const pts = [...parts[1].match(/ d="([^"]*)"/)[1].matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
  return [0, 1].map((k) => pts.reduce((sum, p) => sum + p[k], 0) / pts.length);
}
