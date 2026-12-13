/**
 * Embedded assets: boards, sensors, motors, displays, radios, power and basic
 * electronic parts. One file per group (`<group>.js`); this file collects them
 * into one registry. Every component lists its key pins; `pinAt(item, id)`
 * gives the world point of a pin, so a `wire()` ends exactly on it.
 *
 * Trademark notice: Arduino is a trademark of Arduino S.r.l. Raspberry Pi is a
 * trademark of Raspberry Pi Ltd. Espressif, ESP32 and ESP8266 are names or
 * trademarks of Espressif Systems (Shanghai) Co., Ltd. STM32 is a name or
 * trademark of STMicroelectronics or its affiliates. All other product names
 * and brands are property of their respective owners. These assets are
 * original procedural illustrations; they contain no vendor logo and are not
 * affiliated with or endorsed by any trademark holder.
 */

import { toSVG } from "../../core/scene.js";
import { servicePack } from "../shared/service-kit.js";
import { EMBEDDED_GROUPS, embeddedGroup } from "./groups.js";
import { EMBEDDED_BOARDS_COMPONENTS } from "./boards.js";
import { EMBEDDED_SENSORS_COMPONENTS } from "./sensors.js";
import { EMBEDDED_ACTUATORS_COMPONENTS } from "./actuators.js";
import { EMBEDDED_DISPLAYS_CONTROLS_COMPONENTS } from "./displays-controls.js";
import { EMBEDDED_CONNECTIVITY_COMPONENTS } from "./connectivity.js";
import { EMBEDDED_POWER_COMPONENTS } from "./power.js";
import { EMBEDDED_BASIC_COMPONENTS_COMPONENTS } from "./basic-components.js";
import { EMBEDDED_INTERFACES_COMPONENTS } from "./interfaces.js";

export { EMBEDDED_GROUPS, embeddedGroup } from "./groups.js";
export { pinAt } from "../shared/pins.js";
export * from "./boards.js";
export * from "./sensors.js";
export * from "./actuators.js";
export * from "./displays-controls.js";
export * from "./connectivity.js";
export * from "./power.js";
export * from "./basic-components.js";
export * from "./interfaces.js";

const pack = servicePack({
  provider: "embedded", label: "Embedded", groups: EMBEDDED_GROUPS, groupOf: embeddedGroup,
  lists: {
    boards: EMBEDDED_BOARDS_COMPONENTS,
    sensors: EMBEDDED_SENSORS_COMPONENTS,
    actuators: EMBEDDED_ACTUATORS_COMPONENTS,
    "displays-controls": EMBEDDED_DISPLAYS_CONTROLS_COMPONENTS,
    connectivity: EMBEDDED_CONNECTIVITY_COMPONENTS,
    power: EMBEDDED_POWER_COMPONENTS,
    "basic-components": EMBEDDED_BASIC_COMPONENTS_COMPONENTS,
    interfaces: EMBEDDED_INTERFACES_COMPONENTS,
  },
});

/** @typedef {import("../shared/service-kit.js").ComponentFactory} ComponentFactory */

/** Every Embedded component factory, in catalog order (group, then item). */
export const EMBEDDED_COMPONENTS = /** @type {readonly ComponentFactory[]} */ (pack.services);

/** Components of one group. */
export const embeddedComponentsOf = /** @type {(key: string) => readonly ComponentFactory[]} */ (pack.servicesOf);

/** Catalog name of a component: `embedded-<group>-<id>`. */
export const embeddedAssetName = pack.assetName;

/** Asset sheet entries for the preview page and the SVG export. */
export const EMBEDDED_CATALOG = /** @type {Readonly<Record<string, ComponentFactory>>} */ (pack.catalog);

/**
 * Standalone SVG of an Embedded catalog entry.
 * @param {string} name
 * @param {import("../../core/scene.js").SceneOptions} [opts]
 * @returns {string}
 */
export function embeddedAssetSVG(name, opts = {}) {
  const make = pack.entry(name);
  return toSVG(make(), { padding: 16, title: `${make.meta.name} — ${make.meta.desc}`, idPrefix: `iso-${name}`, ...opts });
}
