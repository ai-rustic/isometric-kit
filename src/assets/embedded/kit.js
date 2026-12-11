/**
 * How this pack declares its components. Each one follows a real part, has
 * search keywords, and lists its key pins. See `../shared/service-kit.js` and
 * `../shared/pins.js`.
 */

import { serviceKit } from "../shared/service-kit.js";
import { embeddedGroup } from "./groups.js";

/** @typedef {import("../shared/service-kit.js").ComponentFactory} ComponentFactory */

export const embeddedKit = serviceKit({ provider: "embedded", label: "Embedded", groupOf: embeddedGroup, noun: "component", hardware: true });

/**
 * The declaring helper of one group.
 * @param {string} group group key
 * @returns {(def: {
 *   id: string, name: string, desc: string, part: string, keywords: string[],
 *   pins: readonly import("../shared/pins.js").Pin[],
 *   prop: (ctx: any, c: { x: number, y: number, z: number }) => string, propH: number,
 * }) => ComponentFactory}
 */
export const componentsOf = (group) => (def) => /** @type {ComponentFactory} */ (embeddedKit.service({ ...def, group }));
