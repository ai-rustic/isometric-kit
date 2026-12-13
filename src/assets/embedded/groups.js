/**
 * The 8 groups of the Embedded pack: electronic parts for system
 * illustrations (sensor → microcontroller → radio → cloud).
 *
 * `key` names the code file (`src/assets/embedded/<key>.js`). The groups use
 * existing group colours, so the pack adds no theme token.
 */
import { GROUP_MATERIALS } from "../../core/group-palette.js";

const G = (no, key, code, name, material) => Object.freeze({ no, key, code, name, material, color: GROUP_MATERIALS[material] });

export const EMBEDDED_GROUPS = Object.freeze([
  G(1, "boards", "BOARDS", "Boards & Microcontrollers", "aws-healthcare"),
  G(2, "sensors", "SENSORS", "Sensors", "aws-storage"),
  G(3, "actuators", "ACTUATORS", "Actuators", "aws-compute"),
  G(4, "displays-controls", "DISPLAYS", "Displays & Controls", "aws-databases"),
  G(5, "connectivity", "CONNECT", "Connectivity", "aws-iot"),
  G(6, "power", "POWER", "Power", "aws-quantum"),
  G(7, "basic-components", "BASICS", "Basic Components", "aws-management"),
  G(8, "interfaces", "INTERFACES", "Interfaces & Modules", "aws-developer-tools"),
]);

/** Group by key. Throws on an unknown key so typos fail early. */
export function embeddedGroup(key) {
  const g = EMBEDDED_GROUPS.find((x) => x.key === key);
  if (!g) throw new Error(`Unknown Embedded group: ${key}`);
  return g;
}
