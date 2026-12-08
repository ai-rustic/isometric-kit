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

import { awsItem } from "../aws/frame.js";
import { awsGroup } from "../aws/groups.js";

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
  const make = (o = {}) => awsItem({
    ...o, group: def.group, prop: def.prop, propH: def.propH, serviceId: def.id,
    attrs: [`data-aws-icon="${def.icon}"`, o.attrs].filter(Boolean).join(" "),
  });
  make.meta = Object.freeze({ id: def.id, group: def.group, name: def.name, desc: def.desc, icon: def.icon, set: "icon" });
  return make;
}
