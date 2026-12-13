/**
 * Declarative JSON scene specification, schema, and renderer.
 * Allows developers, pipelines, and AI coding agents to define isometric
 * diagrams as plain JSON using asset IDs/export names, relative placement,
 * automatic zones, pin-aware wires, and built-in validation.
 */

import { buildScene } from "../core/scene.js";
import { validateScene } from "../core/validate.js";
import { resolveAsset } from "../catalog/index.js";
import { connect, labelFor, pinLabel, placeNextTo, wirePins, zoneAround } from "../layout/index.js";
import { arrow, badge, pill, wire, zone } from "../assets/annotations.js";
import { pinAt } from "../assets/shared/pins.js";
import { breadboardHole } from "../assets/embedded/basic-components.js";

/**
 * JSON Schema (Draft 2020-12) for declarative isometric-kit scenes.
 */
export const SCENE_SCHEMA = Object.freeze({
  $schema: "https://json-schema.org/draft/2020-12/schema",
  title: "IsometricKitScene",
  type: "object",
  required: ["nodes"],
  properties: {
    title: { type: "string", description: "Accessible SVG title." },
    options: {
      type: "object",
      properties: {
        theme: { enum: ["light", "dark", null] },
        padding: { oneOf: [{ type: "number" }, { type: "array", items: { type: "number" }, minItems: 4, maxItems: 4 }] },
        grid: { type: "boolean" },
        gridStep: { type: "number" },
        background: { type: "boolean" },
        idPrefix: { type: "string" },
        size: { type: "array", items: { type: "number" }, minItems: 2, maxItems: 2 },
        step: { type: ["integer", "null"] },
        checkElectrical: { type: "boolean", description: "Check wires for obvious power-to-ground shorts or self-loops." },
      },
    },
    nodes: {
      type: "array",
      items: {
        type: "object",
        required: ["id", "asset"],
        properties: {
          id: { type: "string", description: "Unique node identifier referenced by links, zones, labels, and relative placement." },
          asset: { type: "string", description: "Catalog id (e.g. 'aws-compute-lambda', 'embedded-boards-esp32', 'server-rack') or export name (e.g. 'awsLambda')." },
          x: { type: "number" },
          y: { type: "number" },
          z: { type: "number" },
          nextTo: {
            type: "object",
            required: ["node"],
            properties: {
              node: { type: "string" },
              direction: { enum: ["+x", "-x", "+y", "-y", "+z", "-z"], default: "+x" },
              gap: { type: "number", default: 48 },
              align: { enum: ["start", "center", "end"], default: "center" },
            },
          },
          props: { type: "object", description: "Optional asset factory options (material, units, preset, steps, track, bob, ...)." },
          label: {
            oneOf: [
              { type: "string" },
              {
                type: "object",
                required: ["text"],
                properties: {
                  text: { type: "string" },
                  position: { enum: ["bottom", "top"], default: "bottom" },
                  icon: { type: "string" },
                  tone: { type: "string" },
                  offset: { type: "array", items: { type: "number" }, minItems: 2, maxItems: 2 },
                  steps: { type: "array", items: { type: "integer" } },
                },
              },
            ],
          },
        },
      },
    },
    zones: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: { type: "string" },
          wrap: { type: "array", items: { type: "string" }, description: "Node ids to wrap automatically." },
          margin: { type: "number", default: 18 },
          x: { type: "number" },
          y: { type: "number" },
          w: { type: "number" },
          d: { type: "number" },
          label: { type: "string" },
          tone: { type: "string" },
          dashed: { type: "boolean" },
          steps: { type: "array", items: { type: "integer" } },
        },
      },
    },
    links: {
      type: "array",
      items: {
        type: "object",
        required: ["from", "to"],
        properties: {
          id: { type: "string" },
          kind: { enum: ["arrow", "wire"], default: "arrow" },
          from: {
            oneOf: [
              { type: "string", description: "Source node id." },
              { type: "array", items: { type: "number" }, minItems: 3, maxItems: 3 },
              { type: "object", required: ["node", "pin"], properties: { node: { type: "string" }, pin: { type: "string" } } },
              { type: "object", required: ["node", "hole"], properties: { node: { type: "string" }, hole: { type: "string" } } },
            ],
          },
          to: {
            oneOf: [
              { type: "string", description: "Target node id." },
              { type: "array", items: { type: "number" }, minItems: 3, maxItems: 3 },
              { type: "object", required: ["node", "pin"], properties: { node: { type: "string" }, pin: { type: "string" } } },
              { type: "object", required: ["node", "hole"], properties: { node: { type: "string" }, hole: { type: "string" } } },
            ],
          },
          fromAnchor: { type: "string" },
          toAnchor: { type: "string" },
          via: { type: "array", items: { type: "array", items: { type: "number" }, minItems: 3, maxItems: 3 } },
          cornerRadius: { type: "number" },
          ends: { enum: ["female-female", "male-male", "male-female", "female-male"] },
          lift: { type: "number" },
          gap: { type: "number" },
          tone: { type: "string" },
          flow: { type: "boolean" },
          layer: { enum: ["ground", "overlay"] },
          steps: { type: "array", items: { type: "integer" } },
        },
      },
    },
    labels: {
      type: "array",
      items: {
        type: "object",
        required: ["text"],
        properties: {
          id: { type: "string" },
          kind: { enum: ["pill", "badge"], default: "pill" },
          node: { type: "string", description: "Attach relative to this node id." },
          at: { type: "array", items: { type: "number" }, minItems: 3, maxItems: 3 },
          position: { enum: ["bottom", "top"], default: "bottom" },
          offset: { type: "array", items: { type: "number" }, minItems: 2, maxItems: 2 },
          text: { type: "string" },
          icon: { type: "string" },
          tone: { type: "string" },
          steps: { type: "array", items: { type: "integer" } },
        },
      },
    },
  },
});

/**
 * Builds and validates a scene from a declarative JSON specification.
 * @param {object} spec declarative scene object conforming to `SCENE_SCHEMA`
 * @param {import("../core/scene.js").SceneOptions} [overrideOpts] optional scene render overrides
 * @returns {{ svg: string, width: number, height: number, items: any[], nodes: Record<string, any>, validation: import("../core/validate.js").ValidationResult }}
 */
export function buildDeclarativeScene(spec, overrideOpts = {}) {
  if (!spec || typeof spec !== "object" || !Array.isArray(spec.nodes)) {
    throw new Error("Declarative scene spec must be an object with a `nodes` array.");
  }

  /** @type {Record<string, any>} */
  const nodesById = {};
  const nodeItems = [];
  const labelItems = [];

  for (const n of spec.nodes) {
    if (!n?.id || !n?.asset) {
      throw new Error(`Every node must specify both "id" and "asset" (got ${JSON.stringify(n)}).`);
    }
    if (nodesById[n.id]) {
      throw new Error(`Duplicate node id "${n.id}" in declarative scene.`);
    }
    const { factory, defaultProps } = resolveAsset(n.asset);
    const props = { ...(defaultProps ?? {}), ...(n.props ?? {}), id: n.id };

    let item;
    if (n.nextTo) {
      const ref = nodesById[n.nextTo.node];
      if (!ref) {
        throw new Error(`Node "${n.id}" references unknown nextTo node "${n.nextTo.node}". Declare "${n.nextTo.node}" earlier in nodes[].`);
      }
      item = placeNextTo(ref, factory, {
        direction: n.nextTo.direction,
        gap: n.nextTo.gap,
        align: n.nextTo.align,
        props,
      });
    } else {
      item = factory({
        ...props,
        x: n.x ?? props.x ?? 0,
        y: n.y ?? props.y ?? 0,
        ...(n.z !== undefined ? { z: n.z } : {}),
      });
    }
    nodesById[n.id] = item;
    nodeItems.push(item);

    if (n.label) {
      const lbl = typeof n.label === "string" ? { text: n.label } : n.label;
      labelItems.push(labelFor(item, lbl.text, {
        position: lbl.position,
        icon: lbl.icon,
        tone: lbl.tone,
        offset: lbl.offset,
        steps: lbl.steps,
        id: `${n.id}-label`,
      }));
    }
  }

  const zoneItems = [];
  for (const z of spec.zones ?? []) {
    if (Array.isArray(z.wrap) && z.wrap.length) {
      const wrapped = z.wrap.map((id) => {
        if (!nodesById[id]) throw new Error(`Zone references unknown node "${id}".`);
        return nodesById[id];
      });
      zoneItems.push(zoneAround(wrapped, {
        margin: z.margin,
        label: z.label,
        tone: z.tone,
        dashed: z.dashed,
        steps: z.steps,
        id: z.id,
      }));
    } else {
      zoneItems.push(zone({
        x: z.x,
        y: z.y,
        w: z.w,
        d: z.d,
        label: z.label,
        tone: z.tone,
        dashed: z.dashed,
        steps: z.steps,
        id: z.id,
      }));
    }
  }

  const linkItems = [];
  const resolveWirePoint = (ep) => {
    if (Array.isArray(ep)) return { point: ep, under: false, kind: null };
    if (ep?.node && ep?.pin) {
      const node = nodesById[ep.node];
      if (!node) throw new Error(`Wire references unknown node "${ep.node}".`);
      const pin = node.pins?.find((p) => p.id === ep.pin);
      return { point: pinAt(node, ep.pin), under: Boolean(pin?.under), kind: pin?.kind ?? null };
    }
    if (ep?.node && ep?.hole) {
      const node = nodesById[ep.node];
      if (!node) throw new Error(`Wire references unknown breadboard node "${ep.node}".`);
      return { point: breadboardHole(node, ep.hole), under: false, kind: null };
    }
    return null;
  };

  for (const l of spec.links ?? []) {
    const kind = l.kind ?? (l.from?.pin || l.to?.pin || l.from?.hole || l.to?.hole ? "wire" : "arrow");
    if (kind === "wire") {
      if (l.from?.node && l.from?.pin && l.to?.node && l.to?.pin) {
        const a = nodesById[l.from.node], b = nodesById[l.to.node];
        if (!a) throw new Error(`Wire references unknown node "${l.from.node}".`);
        if (!b) throw new Error(`Wire references unknown node "${l.to.node}".`);
        linkItems.push(wirePins(a, l.from.pin, b, l.to.pin, {
          ends: l.ends,
          lift: l.lift,
          via: l.via,
          cornerRadius: l.cornerRadius,
          tone: l.tone,
          layer: l.layer,
          steps: l.steps,
          id: l.id,
        }));
      } else {
        const a = resolveWirePoint(l.from), b = resolveWirePoint(l.to);
        if (!a || !b) {
          throw new Error(`Wire link requires { node, pin }, { node, hole }, or [x, y, z] endpoints.`);
        }
        const hasUnder = a.under || b.under;
        const autoTone = (a.kind === "power" || b.kind === "power") ? "red" : (a.kind === "ground" || b.kind === "ground") ? "charcoal" : "blue";
        linkItems.push(wire({
          from: a.point,
          to: b.point,
          via: l.via,
          cornerRadius: l.cornerRadius,
          ends: l.ends ?? (l.from?.hole || l.to?.hole ? (l.from?.hole && l.to?.hole ? "male-male" : l.from?.hole ? "male-female" : "female-male") : undefined),
          lift: l.lift ?? (hasUnder ? -8 : 12),
          tone: l.tone ?? autoTone,
          layer: l.layer ?? (hasUnder ? "ground" : "overlay"),
          steps: l.steps,
          id: l.id,
        }));
      }
    } else if (typeof l.from === "string" && typeof l.to === "string") {
      const a = nodesById[l.from], b = nodesById[l.to];
      if (!a) throw new Error(`Arrow references unknown source node "${l.from}".`);
      if (!b) throw new Error(`Arrow references unknown target node "${l.to}".`);
      linkItems.push(connect(a, b, {
        fromAnchor: l.fromAnchor,
        toAnchor: l.toAnchor,
        lift: l.lift,
        gap: l.gap,
        tone: l.tone,
        flow: l.flow,
        layer: l.layer,
        steps: l.steps,
        id: l.id,
      }));
    } else if (Array.isArray(l.from) && Array.isArray(l.to)) {
      linkItems.push(arrow({
        from: l.from,
        to: l.to,
        lift: l.lift,
        gap: l.gap,
        tone: l.tone,
        flow: l.flow,
        layer: l.layer,
        steps: l.steps,
        id: l.id,
      }));
    } else {
      throw new Error(`Arrow link requires either node id strings or [x, y, z] arrays.`);
    }
  }

  for (const lbl of spec.labels ?? []) {
    if (lbl.kind === "badge") {
      const at = lbl.node ? (nodesById[lbl.node]?.head ?? [nodesById[lbl.node].box.x + nodesById[lbl.node].box.w / 2, nodesById[lbl.node].box.y + nodesById[lbl.node].box.d / 2, nodesById[lbl.node].box.z + nodesById[lbl.node].box.h]) : lbl.at;
      if (!at) throw new Error(`Badge label "${lbl.text}" requires either "node" or "at".`);
      labelItems.push(badge({ at, offset: lbl.offset ?? [0, -18], text: lbl.text, tone: lbl.tone, steps: lbl.steps, id: lbl.id }));
    } else if (lbl.node && lbl.pin) {
      const target = nodesById[lbl.node];
      if (!target) throw new Error(`Label "${lbl.text}" references unknown node "${lbl.node}".`);
      labelItems.push(pinLabel(target, lbl.pin, {
        text: lbl.text,
        offset: lbl.offset,
        icon: lbl.icon,
        tone: lbl.tone,
        steps: lbl.steps,
        id: lbl.id,
      }));
    } else if (lbl.node) {
      const target = nodesById[lbl.node];
      if (!target) throw new Error(`Label "${lbl.text}" references unknown node "${lbl.node}".`);
      labelItems.push(labelFor(target, lbl.text, {
        position: lbl.position,
        offset: lbl.offset,
        icon: lbl.icon,
        tone: lbl.tone,
        steps: lbl.steps,
        id: lbl.id,
      }));
    } else if (Array.isArray(lbl.at)) {
      labelItems.push(pill({
        at: lbl.at,
        offset: lbl.offset,
        text: lbl.text,
        icon: lbl.icon,
        tone: lbl.tone,
        steps: lbl.steps,
        id: lbl.id,
      }));
    } else {
      throw new Error(`Label "${lbl.text}" requires either "node" or "at".`);
    }
  }

  const items = [...zoneItems, ...nodeItems, ...linkItems, ...labelItems];
  const validation = validateScene(items, { checkElectrical: Boolean(spec.options?.checkElectrical) });
  const sceneOpts = {
    grid: true,
    background: true,
    ...(spec.title ? { title: spec.title } : {}),
    ...(spec.options ?? {}),
    ...overrideOpts,
  };
  const built = buildScene(items, sceneOpts);
  return {
    svg: built.svg,
    width: built.width,
    height: built.height,
    items,
    nodes: nodesById,
    validation,
  };
}

/**
 * Shortcut: renders a declarative JSON scene directly to an SVG string.
 * @param {object} spec
 * @param {import("../core/scene.js").SceneOptions} [overrideOpts]
 * @returns {string}
 */
export function renderDeclarativeSVG(spec, overrideOpts = {}) {
  return buildDeclarativeScene(spec, overrideOpts).svg;
}
