/**
 * Service definition for the icon-based AWS set.
 *
 *   iconService(def)   a service drawn after its official icon; returns an
 *                      asset factory `(o) => item` with catalog data on `.meta`
 *
 * `def.icon` names the reference icon (the file stem in the AWS Architecture
 * Icons package, without "Arch_" and the size suffix). It is a pointer for
 * people who check the drawing; the icon file itself is not in this repo.
 */

import { esc } from "../../core/context.js";
import { awsItem } from "../aws/frame.js";
import { awsGroup } from "../aws/groups.js";

/**
 * Tallest prop of the set, in world units. Same budget as the function-based
 * set: a taller drawing is scaled down about the centre of its footprint so
 * every asset keeps the same frame height and scale in a scene.
 */
export const AWS_ICON_MAX_PROP_H = 56;

/** Version of the AWS Architecture Icons package the drawings follow. */
export const AWS_ICON_PACKAGE = "Architecture-Service-Icons_07312026";

/**
 * @param {object} def
 * @param {string} def.id unique id inside the group, kebab-case
 * @param {string} def.group group key (same keys as the AWS groups)
 * @param {string} def.name full catalog name, e.g. "Amazon EC2"
 * @param {string} def.desc what it does (catalog "Chức năng")
 * @param {string} def.icon reference icon stem, e.g. "Amazon-EC2"
 * @param {Function} def.prop prop drawer `(ctx, c) => svg`
 * @param {number} def.propH prop height
 */
export function iconService(def) {
  for (const k of ["id", "group", "name", "desc", "icon", "prop"]) {
    if (!def[k]) throw new Error(`AWS icon service ${def.id ?? "?"}: missing ${k}`);
  }
  awsGroup(def.group);
  const { prop, propH } = fitProp(def.prop, def.propH);
  const make = (o = {}) => awsItem({
    ...o, group: def.group, prop, propH, serviceId: def.id,
    attrs: [`data-aws-icon="${esc(def.icon)}"`, o.attrs].filter(Boolean).join(" "),
  });
  make.meta = Object.freeze({ id: def.id, group: def.group, name: def.name, desc: def.desc, icon: def.icon, set: "icon" });
  return make;
}

/** Scales a prop taller than the budget down about its footprint centre on the ground. */
function fitProp(prop, propH) {
  if (!(propH > AWS_ICON_MAX_PROP_H)) return { prop, propH };
  const k = AWS_ICON_MAX_PROP_H / propH, f = (v) => Math.round(v * 100) / 100;
  const fitted = (ctx, c) => {
    const [sx, sy] = ctx.P(c.x, c.y, 0);
    return `<g transform="translate(${f(sx)} ${f(sy)}) scale(${f(k * 1000) / 1000}) translate(${f(-sx)} ${f(-sy)})">${prop(ctx, c)}</g>`;
  };
  return { prop: fitted, propH: AWS_ICON_MAX_PROP_H };
}
