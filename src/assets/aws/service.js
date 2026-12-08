/**
 * Service definitions. A group file declares its services with these three
 * helpers; each returns an asset factory `(o) => items` that carries its
 * catalog data on `.meta`.
 *
 *   service(def)            a service with its own prop
 *   variant(base, def)      a ⚪ item: the base service's prop (or a prop of
 *                           its own) plus a badge
 *   reference(target, def)  a service already drawn in an earlier group:
 *                           renders the target asset, records the link
 */

import { awsFrame, AWS_STATUS } from "./frame.js";
import { awsGroup } from "./groups.js";

function check(def) {
  for (const k of ["id", "group", "name", "label", "desc"]) {
    if (!def[k]) throw new Error(`AWS service ${def.id ?? "?"}: missing ${k}`);
  }
  awsGroup(def.group);
  if (def.status && !AWS_STATUS[def.status]) throw new Error(`AWS service ${def.id}: unknown status ${def.status}`);
}

function factory(meta, draw) {
  const make = (o = {}) => awsFrame({ ...draw, ...o, group: draw.group, serviceId: meta.id });
  make.meta = Object.freeze(meta);
  return make;
}

/**
 * @param {object} def
 * @param {string} def.id unique id inside the group, kebab-case
 * @param {string} def.group group key
 * @param {string} def.name full catalog name, e.g. "Amazon EC2"
 * @param {string} def.label short text for the name pill, e.g. "EC2"
 * @param {string} def.desc what it does (catalog "Chức năng")
 * @param {Function} def.prop prop drawer `(ctx, c) => svg`
 * @param {number} def.propH prop height
 * @param {string} [def.status] maintenance | sunset | preview | shutdown
 * @param {string} [def.badge] ⚪ badge text (set for ⚪ items)
 */
export function service(def) {
  check(def);
  const meta = {
    id: def.id, group: def.group, name: def.name, label: def.label, desc: def.desc,
    status: def.status ?? null, component: !!def.badge, variantOf: null, refersTo: null,
  };
  const make = factory(meta, { group: def.group, label: def.label, prop: def.prop, propH: def.propH, badge: def.badge, status: def.status });
  // Kept on the factory so variants can reuse the drawing.
  make.prop = def.prop;
  make.propH = def.propH;
  return make;
}

/**
 * A ⚪ item drawn as a variant of `base`: same prop unless `def.prop` is set,
 * plus the badge.
 */
export function variant(base, def) {
  const b = base.meta;
  const d = { group: b.group, ...def };
  check(d);
  if (!d.badge) throw new Error(`AWS variant ${d.id}: a badge is required`);
  const meta = {
    id: d.id, group: d.group, name: d.name, label: d.label, desc: d.desc,
    status: d.status ?? null, component: true, variantOf: `${b.group}/${b.id}`, refersTo: null,
  };
  const prop = d.prop ?? base.prop;
  const make = factory(meta, {
    group: d.group, label: d.label, badge: d.badge, status: d.status,
    prop: d.detail ? (ctx, c) => prop(ctx, c) + d.detail(ctx, c) : prop,
    propH: d.propH ?? base.propH,
  });
  make.prop = prop;
  make.propH = d.propH ?? base.propH;
  return make;
}

/**
 * A service listed again in a later group. Draws the target asset (in the
 * target's group colour) and records `refersTo`.
 */
export function reference(target, def) {
  const t = target.meta;
  const meta = {
    id: def.id ?? t.id, group: def.group, name: def.name ?? t.name, label: t.label, desc: def.desc ?? t.desc,
    status: t.status, component: t.component, variantOf: t.variantOf, refersTo: `${t.group}/${t.id}`,
  };
  awsGroup(meta.group);
  const make = (o = {}) => target(o);
  make.meta = Object.freeze(meta);
  return make;
}
