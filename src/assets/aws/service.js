/**
 * Service definitions. A group file declares its services with two helpers;
 * each returns an asset factory `(o) => item` that carries its catalog data
 * on `.meta`.
 *
 *   service(def)            a service with its own prop drawing
 *   reference(target, def)  a service already drawn in an earlier group:
 *                           renders the target asset, records the link
 *
 * Catalog marks (⚪ 🟡 🟠 …) are information only: every service, ⚪ items
 * included, gets its own drawing.
 */

import { awsItem } from "./frame.js";
import { awsGroup } from "./groups.js";

/**
 * @param {object} def
 * @param {string} def.id unique id inside the group, kebab-case
 * @param {string} def.group group key
 * @param {string} def.name full catalog name, e.g. "Amazon EC2"
 * @param {string} def.desc what it does (catalog "Chức năng")
 * @param {Function} def.prop prop drawer `(ctx, c) => svg`
 * @param {number} def.propH prop height
 */
export function service(def) {
  for (const k of ["id", "group", "name", "desc", "prop"]) {
    if (!def[k]) throw new Error(`AWS service ${def.id ?? "?"}: missing ${k}`);
  }
  awsGroup(def.group);
  const make = (o = {}) => awsItem({ ...o, group: def.group, prop: def.prop, propH: def.propH, serviceId: def.id });
  make.meta = Object.freeze({ id: def.id, group: def.group, name: def.name, desc: def.desc, refersTo: null });
  return make;
}

/**
 * A service listed again in a later group. Draws the target asset and
 * records `refersTo`.
 */
export function reference(target, def) {
  const t = target.meta;
  awsGroup(def.group);
  const make = (o = {}) => target(o);
  make.meta = Object.freeze({ id: def.id ?? t.id, group: def.group, name: def.name ?? t.name, desc: def.desc ?? t.desc, refersTo: `${t.group}/${t.id}` });
  return make;
}
