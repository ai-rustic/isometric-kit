/**
 * General asset catalog (vendor-neutral system building blocks, without cloud
 * provider packs). Every asset is a factory that returns a scene item; use
 * `toSVG(item)` (or `assetSVG(name)`) to get a standalone SVG string.
 */

import { toSVG } from "../core/scene.js";
import { serverRack } from "./server-rack.js";
import { bank } from "./bank.js";
import { character, CHARACTER_PRESETS } from "./character.js";
import { envelope, packet, padlock } from "./message.js";
import { pill, arrow, wire, pillWidth, zone, badge } from "./annotations.js";
import { icon, ICONS } from "./icons.js";
import { server, container, cloud, gateway, firewall, dns, cdn } from "./infra.js";
import { database, storage, cache, queue, monitor } from "./data.js";
import { laptop, browser, mobile, terminal } from "./clients.js";
import { key, shield, file } from "./security.js";

export {
  serverRack,
  bank,
  character,
  CHARACTER_PRESETS,
  envelope,
  packet,
  padlock,
  pill,
  arrow,
  wire,
  pillWidth,
  zone,
  badge,
  icon,
  ICONS,
  server,
  container,
  cloud,
  gateway,
  firewall,
  dns,
  cdn,
  database,
  storage,
  cache,
  queue,
  monitor,
  laptop,
  browser,
  mobile,
  terminal,
  key,
  shield,
  file,
};

/**
 * Named examples: each returns the items for one General asset sheet entry.
 * The preview page and the SVG export both read this list.
 */
export const CATALOG = {
  "server-rack": () => serverRack(),
  server: () => server(),
  container: () => container(),
  cloud: () => cloud(),
  bank: () => bank(),
  gateway: () => gateway(),
  firewall: () => firewall(),
  dns: () => dns(),
  cdn: () => cdn(),
  database: () => database(),
  storage: () => storage(),
  cache: () => cache(),
  queue: () => queue(),
  monitor: () => monitor(),
  laptop: () => laptop(),
  browser: () => browser(),
  mobile: () => mobile(),
  terminal: () => terminal(),
  "character-user": () => character({ preset: "user" }),
  "character-listener": () => character({ preset: "listener" }),
  "character-attacker": () => character({ preset: "attacker" }),
  "character-clerk": () => character({ preset: "clerk" }),
  envelope: () => envelope({ seal: true }),
  "envelope-scrambled": () => envelope({ scrambled: true }),
  packet: () => packet(),
  "padlock-locked": () => padlock({ locked: true }),
  "padlock-open": () => padlock({ locked: false }),
  key: () => key(),
  shield: () => shield(),
  file: () => file(),
  zone: () => zone({ w: 96, d: 76, label: "WEB TIER", tone: "teal" }),
  "label-pill": () => pill({ at: [0, 0, 0], text: "balance?", icon: "mail" }),
  "label-pill-tones": () => [
    pill({ at: [0, 0, 0], offset: [0, -42], text: "user", icon: "user", tone: "teal" }),
    pill({ at: [0, 0, 0], offset: [0, -14], text: "locked", icon: "lock", tone: "yellow" }),
    pill({ at: [0, 0, 0], offset: [0, 14], text: "x9#Qa%", icon: "noise", tone: "purple" }),
    pill({ at: [0, 0, 0], offset: [0, 42], text: "attacker", icon: "hood", tone: "red" }),
  ],
  "step-badge": () => [
    badge({ at: [0, 0, 0], offset: [-30, 0], text: "1", tone: "teal" }),
    badge({ at: [0, 0, 0], offset: [0, 0], text: "2", tone: "yellow" }),
    badge({ at: [0, 0, 0], offset: [30, 0], text: "3", tone: "green" }),
  ],
  "dashed-arrow": () => [
    packet({ x: 0, y: 0, s: 16 }),
    packet({ x: 90, y: 0, s: 16, material: "green" }),
    arrow({ from: [8, 8, 8], to: [98, 8, 8], lift: 14, gap: 16 }),
  ],
  "jumper-wire-male-female": () => wire({ from: [0, 0, 0], to: [64, 0, 0], ends: "male-female", tone: "green" }),
  "jumper-wire-male-male": () => wire({ from: [0, 0, 0], to: [64, 0, 0], ends: "male-male", tone: "blue" }),
  "jumper-wire-female-female": () => wire({ from: [0, 0, 0], to: [64, 0, 0], ends: "female-female", tone: "red" }),
};

/** Alias of `CATALOG` for the General pack. */
export const GENERAL_CATALOG = CATALOG;

/**
 * Standalone SVG of a General catalog entry.
 * @param {string} name
 * @param {import("../core/scene.js").SceneOptions} [opts]
 * @returns {string}
 */
export function assetSVG(name, opts = {}) {
  const make = CATALOG[name];
  if (!make) throw new Error(`Unknown asset: ${name}`);
  return toSVG(make(), { padding: 20, title: name, idPrefix: `iso-${name}`, ...opts });
}
