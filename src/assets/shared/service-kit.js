/**
 * How a service pack (AWS, Azure, ...) declares its services. One kit per
 * provider; every helper returns an asset factory `(o) => item`:
 *
 *   service(def)            a service with its own drawing. With `def.from`,
 *                           the drawing was adapted from that other service.
 *   reference(target, def)  the same service listed again in a later group of
 *                           the same pack: shows the target, records the link
 *   reuse(target, def)      a service of this pack that shows the drawing of a
 *                           service of another pack: own name, group and SVG
 *                           attributes, the drawing itself is not copied
 *
 * Catalog data is on `.meta`; `.art` holds the drawing, so another pack can
 * reuse it.
 *
 * Each service is one solid that stands on the ground. No base, label, badge
 * or status tag: the service name lives outside the drawing.
 */

import { esc } from "../../core/context.js";
import { groundShadow } from "../../core/shapes.js";

/** Every prop stands inside a SPAN × SPAN square, centred on the item. */
export const SPAN = 56;

/**
 * @param {object} p
 * @param {string} p.provider short key, e.g. "azure"; used in SVG attributes and item kinds
 * @param {string} p.label provider name for error messages
 * @param {(key:string)=>{key:string}} p.groupOf group lookup; throws on an unknown key
 * @param {boolean} [p.sources] record on `meta.source` where each drawing comes from,
 *   and require an English description (`descEn`)
 */
export function serviceKit({ provider, label, groupOf, sources = false }) {
  /**
   * The scene item of one service.
   * @param {object} o
   * @param {string} o.group group key
   * @param {(ctx:object, c:{x:number,y:number,z:number})=>string} o.prop draws the prop around
   *   c = the centre of its footprint on the ground
   * @param {number} [o.propH] prop height (for depth and framing)
   * @param {string} [o.serviceId] data attribute
   * @param {number} [o.x] @param {number} [o.y] world position of the back corner
   * @param {string} [o.id] item id
   * @param {string} [o.attrs] extra attributes on the item group
   */
  function item(o) {
    const x = o.x ?? 0, y = o.y ?? 0, s = SPAN;
    const g = groupOf(o.group);
    const c = { x: x + s / 2, y: y + s / 2, z: 0 };
    const data = `data-${provider}-group="${esc(g.key)}"${o.serviceId ? ` data-${provider}-service="${esc(o.serviceId)}"` : ""}`;
    return {
      kind: `${provider}-service`,
      id: o.id,
      attrs: [data, o.attrs].filter(Boolean).join(" "),
      box: { x, y, z: 0, w: s, d: s, h: o.propH ?? 30 },
      shadow: (ctx) => groundShadow(ctx, { x: x + 6, y: y + 6, w: s - 12, d: s - 12, r: 6, grow: 5 }),
      render: (ctx) => o.prop(ctx, c),
    };
  }

  const need = (def, keys) => {
    for (const k of sources ? [...keys, "descEn"] : keys) {
      if (!def[k]) throw new Error(`${label} service ${def.id ?? "?"}: missing ${k}`);
    }
    groupOf(def.group);
  };

  /** Where a drawing comes from: `level` is "reuse", "adapted" or "new". */
  const sourceOf = (level, from) => Object.freeze({
    level,
    from: from ? `${from.art.provider}/${from.meta.group}/${from.meta.id}` : null,
    name: from ? from.meta.name : null,
  });

  function build(def, art, level, from) {
    const make = (o = {}) => item({ ...o, group: def.group, prop: art.prop, propH: art.propH, serviceId: def.id });
    make.meta = Object.freeze({
      id: def.id, group: def.group, name: def.name, desc: def.desc, refersTo: null,
      ...(sources ? { descEn: def.descEn, source: sourceOf(level, from) } : {}),
    });
    make.art = Object.freeze({ provider, prop: art.prop, propH: art.propH });
    return make;
  }

  /**
   * @param {object} def
   * @param {string} def.id unique id inside the group, kebab-case
   * @param {string} def.group group key
   * @param {string} def.name full catalog name
   * @param {string} def.desc what it does
   * @param {string} [def.descEn] the same in English (packs with `sources`)
   * @param {Function} def.prop prop drawer `(ctx, c) => svg`
   * @param {number} def.propH prop height
   * @param {Function} [def.from] the service this drawing was adapted from
   */
  function service(def) {
    need(def, ["id", "group", "name", "desc", "prop"]);
    return build(def, def, def.from ? "adapted" : "new", def.from);
  }

  function reference(target, def) {
    const t = target.meta;
    groupOf(def.group);
    const make = (o = {}) => target(o);
    make.meta = Object.freeze({ ...t, id: def.id ?? t.id, group: def.group, name: def.name ?? t.name, desc: def.desc ?? t.desc, refersTo: `${t.group}/${t.id}` });
    make.art = target.art;
    return make;
  }

  function reuse(target, def) {
    need(def, ["id", "group", "name", "desc"]);
    return build(def, target.art, "reuse", target);
  }

  return { item, service, reference, reuse };
}

/**
 * The registry of a pack: its services in catalog order, a name → factory
 * map for the preview page and the SVG export, and a standalone SVG per name.
 * @param {{provider:string, label:string, groups:ReadonlyArray<{key:string}>, groupOf:Function, lists:Record<string, ReadonlyArray<Function>>}} p
 */
export function servicePack({ provider, label, groups, groupOf, lists }) {
  const services = Object.freeze(groups.flatMap((g) => lists[g.key] ?? []));
  const assetName = (make) => `${provider}-${make.meta.group}-${make.meta.id}`;
  const catalog = Object.freeze(Object.fromEntries(services.map((make) => [assetName(make), make])));
  return {
    services,
    catalog,
    assetName,
    /** Services of one group (empty when the group has no assets yet). */
    servicesOf: (key) => (groupOf(key), lists[key] ?? []),
    /** Catalog entry by name. Throws on an unknown name. */
    entry(name) {
      if (!catalog[name]) throw new Error(`Unknown ${label} asset: ${name}`);
      return catalog[name];
    },
  };
}
