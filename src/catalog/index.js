/**
 * Unified searchable asset catalog and metadata manifest across all packs
 * (General, AWS, Azure, Google Cloud, Embedded, Icons).
 *
 * Designed for programmatic discovery by tools, showcase UIs, CLIs, and AI
 * coding agents so they can find exact export names, tree-shakeable import
 * paths, footprints, and pin definitions without scanning source files.
 */

import * as general from "../assets/base.js";
import * as aws from "../assets/aws/index.js";
import * as azure from "../assets/azure/index.js";
import * as gcp from "../assets/gcp/index.js";
import * as embedded from "../assets/embedded/index.js";
import { AWS_DESC_EN } from "./aws-desc-en.js";

export { AWS_DESC_EN };

const PKG = "@ai-rustic/isometric-kit";

/**
 * @typedef {object} CatalogEntry
 * @property {string} id unique catalog id (e.g. "aws-compute-lambda", "embedded-boards-esp32", "server-rack")
 * @property {"general"|"aws"|"azure"|"gcp"|"embedded"|"icons"} pack
 * @property {string} group group key within the pack
 * @property {string} groupName human-readable group name
 * @property {string} name display name
 * @property {string} desc concise English description
 * @property {string} [descVi] optional Vietnamese description
 * @property {string} exportName exact named JS export (e.g. "awsLambda", "serverRack")
 * @property {string} importPath tree-shakeable ESM subpath import
 * @property {{ w: number, d: number, h: number }} [footprint] default 3D bounding box size
 * @property {string} [part] reference hardware part (Embedded pack)
 * @property {readonly import("../assets/shared/pins.js").Pin[]} [pins] electrical pin data (Embedded pack)
 * @property {readonly string[]} keywords searchable keywords
 * @property {import("../assets/shared/service-kit.js").ServiceSource} [source] drawing provenance
 */

/** General asset metadata table (English descriptions, groups, default props, keywords). */
const GENERAL_DEFS = [
  { id: "server-rack", group: "compute", groupName: "Compute & Infra", name: "Server Rack", desc: "Multi-bay server cabinet with status LEDs", exportName: "serverRack", keywords: ["server", "rack", "cabinet", "infra", "compute"] },
  { id: "server", group: "compute", groupName: "Compute & Infra", name: "Compute Node", desc: "Compact server blade for VMs or microservices", exportName: "server", keywords: ["server", "node", "vm", "compute", "microservice", "backend", "api"] },
  { id: "container", group: "compute", groupName: "Compute & Infra", name: "Container Pod", desc: "Corrugated container block for Docker or Kubernetes workloads", exportName: "container", keywords: ["container", "docker", "pod", "kubernetes", "k8s", "workload"] },
  { id: "cloud", group: "compute", groupName: "Compute & Infra", name: "Cloud / Internet", desc: "Vendor-neutral cloud for Internet or external SaaS", exportName: "cloud", keywords: ["cloud", "internet", "saas", "external", "wan"] },
  { id: "bank", group: "compute", groupName: "Compute & Infra", name: "Bank Building", desc: "Classical pillared building with gable roof", exportName: "bank", keywords: ["bank", "building", "institution", "enterprise"] },
  { id: "gateway", group: "networking", groupName: "Networking", name: "Gateway / Load Balancer", desc: "Traffic router and load balancer with split arrows", exportName: "gateway", keywords: ["gateway", "load balancer", "lb", "proxy", "nginx", "ingress", "router"] },
  { id: "firewall", group: "networking", groupName: "Networking", name: "Firewall / WAF", desc: "Brick security barrier with shield emblem", exportName: "firewall", keywords: ["firewall", "waf", "barrier", "security", "filter"] },
  { id: "dns", group: "networking", groupName: "Networking", name: "DNS / Signpost", desc: "Directional signpost for DNS or service discovery", exportName: "dns", keywords: ["dns", "domain", "routing", "discovery", "signpost"] },
  { id: "cdn", group: "networking", groupName: "Networking", name: "CDN / Global Edge", desc: "Pedestal globe with connected edge PoP nodes", exportName: "cdn", keywords: ["cdn", "edge", "globe", "global", "pop"] },
  { id: "database", group: "data", groupName: "Data & Ops", name: "Database", desc: "Stacked-platter SQL or NoSQL database cylinder", exportName: "database", keywords: ["database", "db", "sql", "postgres", "mysql", "nosql"] },
  { id: "storage", group: "data", groupName: "Data & Ops", name: "Object Storage", desc: "Slotted storage vault with tiled object grid top", exportName: "storage", keywords: ["storage", "bucket", "blob", "files", "vault", "disk"] },
  { id: "cache", group: "data", groupName: "Data & Ops", name: "In-Memory Cache", desc: "Fast RAM store module with lightning bolt badge", exportName: "cache", keywords: ["cache", "redis", "valkey", "memcached", "memory", "ram"] },
  { id: "queue", group: "data", groupName: "Data & Ops", name: "Message Queue", desc: "Channeled broker carrying ordered event blocks", exportName: "queue", keywords: ["queue", "broker", "kafka", "rabbitmq", "pubsub", "events"] },
  { id: "monitor", group: "data", groupName: "Data & Ops", name: "Monitoring Dashboard", desc: "Observability screen with bars, sparkline, and logs", exportName: "monitor", keywords: ["monitor", "observability", "metrics", "logs", "telemetry", "grafana", "dashboard"] },
  { id: "laptop", group: "clients", groupName: "Clients", name: "Laptop", desc: "Open developer workstation or desktop client", exportName: "laptop", keywords: ["laptop", "desktop", "workstation", "developer", "client"] },
  { id: "browser", group: "clients", groupName: "Clients", name: "Web Browser", desc: "Standing browser window representing web apps and portals", exportName: "browser", keywords: ["browser", "web", "spa", "frontend", "portal", "http"] },
  { id: "mobile", group: "clients", groupName: "Clients", name: "Mobile App", desc: "Standing smartphone for iOS, Android, or mobile clients", exportName: "mobile", keywords: ["mobile", "phone", "smartphone", "ios", "android", "app"] },
  { id: "terminal", group: "clients", groupName: "Clients", name: "CLI Terminal", desc: "Dark command-line console for DevOps and shell workflows", exportName: "terminal", keywords: ["terminal", "cli", "shell", "console", "bash", "ssh"] },
  { id: "character-user", group: "characters", groupName: "Characters", name: "Character · User", desc: "Everyday end user on a teal pedestal", exportName: "character", defaultProps: { preset: "user" }, keywords: ["character", "user", "actor", "person", "client"] },
  { id: "character-listener", group: "characters", groupName: "Characters", name: "Character · Listener", desc: "Observer wearing headphones on a purple pedestal", exportName: "character", defaultProps: { preset: "listener" }, keywords: ["character", "listener", "observer", "eavesdropper"] },
  { id: "character-attacker", group: "characters", groupName: "Characters", name: "Character · Attacker", desc: "Hooded threat actor on a red pedestal", exportName: "character", defaultProps: { preset: "attacker" }, keywords: ["character", "attacker", "hacker", "threat"] },
  { id: "character-clerk", group: "characters", groupName: "Characters", name: "Character · Clerk", desc: "Operator or support role on a yellow pedestal", exportName: "character", defaultProps: { preset: "clerk" }, keywords: ["character", "clerk", "operator", "admin"] },
  { id: "envelope", group: "security", groupName: "Messages & Security", name: "Envelope", desc: "Standing letter envelope with optional wax seal", exportName: "envelope", defaultProps: { seal: true }, keywords: ["envelope", "mail", "message", "letter", "email"] },
  { id: "envelope-scrambled", group: "security", groupName: "Messages & Security", name: "Encrypted Envelope", desc: "Ciphertext envelope showing scrambled payload", exportName: "envelope", defaultProps: { scrambled: true }, keywords: ["envelope", "encrypted", "ciphertext", "scrambled", "noise"] },
  { id: "packet", group: "security", groupName: "Messages & Security", name: "Data Packet", desc: "Taped isometric payload cube for network traffic", exportName: "packet", keywords: ["packet", "payload", "chunk", "message", "data"] },
  { id: "padlock-locked", group: "security", groupName: "Messages & Security", name: "Padlock (Locked)", desc: "Closed security padlock for encrypted state", exportName: "padlock", defaultProps: { locked: true }, keywords: ["padlock", "lock", "security", "tls", "encrypted"] },
  { id: "padlock-open", group: "security", groupName: "Messages & Security", name: "Padlock (Open)", desc: "Swung-open padlock for decrypted or plaintext state", exportName: "padlock", defaultProps: { locked: false }, keywords: ["padlock", "unlock", "open", "decrypted", "plaintext"] },
  { id: "key", group: "security", groupName: "Messages & Security", name: "Cryptographic Key", desc: "Isometric key for credentials, tokens, or KMS", exportName: "key", keywords: ["key", "crypto", "secret", "token", "auth", "kms"] },
  { id: "shield", group: "security", groupName: "Messages & Security", name: "Security Shield", desc: "Protective crest representing auth, guardrails, or Zero Trust", exportName: "shield", keywords: ["shield", "security", "auth", "guard", "zero trust"] },
  { id: "file", group: "security", groupName: "Messages & Security", name: "Document / Config", desc: "Folded-corner sheet for payloads, configs, or artifacts", exportName: "file", keywords: ["file", "document", "config", "json", "yaml", "artifact"] },
  { id: "zone", group: "annotations", groupName: "Zones & Annotations", name: "Floor Zone", desc: "Dashed isometric ground mat for VPCs, tiers, or clusters", exportName: "zone", keywords: ["zone", "tier", "vpc", "subnet", "cluster", "boundary"] },
  { id: "label-pill", group: "annotations", groupName: "Zones & Annotations", name: "Pill Label", desc: "Upright tactile pill annotation with icon", exportName: "pill", keywords: ["pill", "label", "tag", "callout", "annotation"] },
  { id: "step-badge", group: "annotations", groupName: "Zones & Annotations", name: "Step Badge", desc: "Circular numbered callout badge for flow sequences", exportName: "badge", keywords: ["badge", "step", "number", "callout", "sequence"] },
  { id: "dashed-arrow", group: "annotations", groupName: "Zones & Annotations", name: "Dashed Flow Arrow", desc: "Arched 3D connector with optional CSS motion", exportName: "arrow", keywords: ["arrow", "flow", "dashed", "connector"] },
  { id: "jumper-wire-male-female", group: "annotations", groupName: "Zones & Annotations", name: "Jumper Wire (Male–Female)", desc: "Golden pin on one end, socket on the other", exportName: "wire", defaultProps: { ends: "male-female" }, keywords: ["wire", "jumper", "cable", "dupont", "male-female"] },
  { id: "jumper-wire-male-male", group: "annotations", groupName: "Zones & Annotations", name: "Jumper Wire (Male–Male)", desc: "Golden pin on both ends for breadboards and sockets", exportName: "wire", defaultProps: { ends: "male-male" }, keywords: ["wire", "jumper", "cable", "dupont", "male-male"] },
  { id: "jumper-wire-female-female", group: "annotations", groupName: "Zones & Annotations", name: "Jumper Wire (Female–Female)", desc: "Socket on both ends that slips over component pins", exportName: "wire", defaultProps: { ends: "female-female" }, keywords: ["wire", "jumper", "cable", "dupont", "female-female"] },
];

/**
 * Returns the tree-shakeable ESM subpath import for a pack/group pair.
 * @param {string} pack
 * @param {string} [group]
 * @param {string | null} [refersTo]
 * @returns {string}
 */
export function importPathFor(pack, group, refersTo = null) {
  if (pack === "general" || pack === "icons") return `${PKG}/general`;
  if (refersTo) {
    const targetGroup = refersTo.split("/")[0];
    return `${PKG}/${pack}/${targetGroup}`;
  }
  return group ? `${PKG}/${pack}/${group}` : `${PKG}/${pack}`;
}

function normalizeText(str) {
  return String(str ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/đ/g, "d");
}

function reverseExports(mod) {
  const map = new Map();
  for (const [name, value] of Object.entries(mod)) {
    if (typeof value === "function") map.set(value, name);
  }
  return map;
}

/** @type {{ entries: readonly CatalogEntry[], byKey: Map<string, CatalogEntry>, factories: Map<string, { factory: Function, defaultProps?: object }> } | null} */
let _cache = null;

function buildIndex() {
  if (_cache) return _cache;

  /** @type {CatalogEntry[]} */
  const entries = [];
  const byKey = new Map();
  const factories = new Map();

  const register = (entry, factory, defaultProps) => {
    const frozen = Object.freeze(entry);
    entries.push(frozen);
    byKey.set(entry.id.toLowerCase(), frozen);
    if (!byKey.has(entry.exportName.toLowerCase())) {
      byKey.set(entry.exportName.toLowerCase(), frozen);
    }
    if (factory) {
      factories.set(entry.id.toLowerCase(), { factory, defaultProps });
      if (!factories.has(entry.exportName.toLowerCase())) {
        factories.set(entry.exportName.toLowerCase(), { factory, defaultProps });
      }
    }
  };

  // 1. General pack
  for (const def of GENERAL_DEFS) {
    const fn = /** @type {any} */ (general)[def.exportName];
    let footprint;
    if (typeof fn === "function" && !["pill", "badge", "arrow", "wire", "zone"].includes(def.exportName)) {
      const sample = fn(def.defaultProps ?? {});
      if (sample?.box) footprint = Object.freeze({ w: sample.box.w, d: sample.box.d, h: sample.box.h });
    }
    register(
      {
        id: def.id,
        pack: "general",
        group: def.group,
        groupName: def.groupName,
        name: def.name,
        desc: def.desc,
        exportName: def.exportName,
        importPath: importPathFor("general"),
        ...(footprint ? { footprint } : {}),
        keywords: Object.freeze([...def.keywords]),
      },
      fn,
      def.defaultProps,
    );
  }

  // 2. Service & Hardware packs
  const packSpecs = [
    { pack: /** @type {const} */ ("aws"), mod: aws, catalog: aws.AWS_CATALOG, groups: aws.AWS_GROUPS, descEnOf: (m) => AWS_DESC_EN[m.id] ?? m.desc, descViOf: (m) => m.desc },
    { pack: /** @type {const} */ ("azure"), mod: azure, catalog: azure.AZURE_CATALOG, groups: azure.AZURE_GROUPS, descEnOf: (m) => m.descEn ?? m.desc, descViOf: (m) => m.desc },
    { pack: /** @type {const} */ ("gcp"), mod: gcp, catalog: gcp.GCP_CATALOG, groups: gcp.GCP_GROUPS, descEnOf: (m) => m.descEn ?? m.desc, descViOf: (m) => m.desc },
    { pack: /** @type {const} */ ("embedded"), mod: embedded, catalog: embedded.EMBEDDED_CATALOG, groups: embedded.EMBEDDED_GROUPS, descEnOf: (m) => m.desc, descViOf: () => undefined },
  ];

  for (const spec of packSpecs) {
    const fnNames = reverseExports(spec.mod);
    const groupMap = new Map(spec.groups.map((g) => [g.key, g]));
    for (const [catalogName, factory] of Object.entries(spec.catalog)) {
      const m = factory.meta;
      const g = groupMap.get(m.group);
      const exportName = fnNames.get(factory) ?? catalogName;
      const desc = spec.descEnOf(m);
      const descVi = spec.descViOf(m);
      const sample = factory();
      const footprint = sample?.box ? Object.freeze({ w: sample.box.w, d: sample.box.d, h: sample.box.h }) : undefined;
      const kw = [
        m.id,
        m.group,
        g?.name ?? "",
        ...(m.keywords ?? []),
        ...(m.part ? [m.part] : []),
        ...(m.pins ? m.pins.map((p) => p.id) : []),
      ].filter(Boolean);

      register(
        {
          id: catalogName,
          pack: spec.pack,
          group: m.group,
          groupName: g?.name ?? m.group,
          name: m.name,
          desc,
          ...(descVi && descVi !== desc ? { descVi } : {}),
          exportName,
          importPath: importPathFor(spec.pack, m.group, m.refersTo),
          ...(footprint ? { footprint } : {}),
          ...(m.part ? { part: m.part } : {}),
          ...(m.pins ? { pins: m.pins } : {}),
          ...(m.source ? { source: m.source } : {}),
          keywords: Object.freeze([...new Set(kw)]),
        },
        factory,
      );
      // Also allow short lookups like "aws/compute/lambda" or "embedded/boards/esp32"
      const shortKey = `${spec.pack}/${m.group}/${m.id}`.toLowerCase();
      if (!byKey.has(shortKey)) {
        byKey.set(shortKey, entries[entries.length - 1]);
        factories.set(shortKey, { factory });
      }
    }
  }

  // 3. Icons
  for (const name of Object.keys(general.ICONS)) {
    register(
      {
        id: `icon-${name}`,
        pack: "icons",
        group: "line-16",
        groupName: "16×16 Glyph",
        name: `Icon · ${name}`,
        desc: `16×16 stroke icon ("${name}") for pill labels`,
        exportName: "icon",
        importPath: importPathFor("icons"),
        keywords: Object.freeze(["icon", "glyph", "pill", name]),
      },
      null,
    );
  }

  _cache = { entries: Object.freeze(entries), byKey, factories };
  return _cache;
}

/**
 * Returns the full normalized catalog across all packs.
 * @returns {readonly CatalogEntry[]}
 */
export function getCatalog() {
  return buildIndex().entries;
}

/**
 * Searches the catalog by free-text query and/or structured filters.
 * @param {string} [query]
 * @param {object} [filters]
 * @param {"general"|"aws"|"azure"|"gcp"|"embedded"|"icons"} [filters.pack]
 * @param {string} [filters.group]
 * @param {string} [filters.hasPin] match Embedded components that expose this pin id (case-insensitive)
 * @param {number} [filters.limit] maximum results (default 25; pass 0 for all)
 * @returns {CatalogEntry[]}
 */
export function searchCatalog(query = "", filters = {}) {
  const { entries } = buildIndex();
  const qNorm = normalizeText(query.trim());
  const tokens = qNorm ? qNorm.split(/\s+/).filter(Boolean) : [];
  const pinNeedle = filters.hasPin ? normalizeText(filters.hasPin.trim()) : "";
  const limit = filters.limit === 0 ? Infinity : (filters.limit ?? 25);

  const scored = [];
  for (const entry of entries) {
    if (filters.pack && entry.pack !== filters.pack) continue;
    if (filters.group && entry.group !== filters.group) continue;
    if (pinNeedle) {
      if (!entry.pins?.some((p) => normalizeText(p.id) === pinNeedle)) continue;
    }

    if (!tokens.length) {
      scored.push({ entry, score: 1 });
      continue;
    }

    const idN = normalizeText(entry.id);
    const expN = normalizeText(entry.exportName);
    const nameN = normalizeText(entry.name);
    const haystack = normalizeText(
      [entry.id, entry.name, entry.desc, entry.descVi, entry.exportName, entry.pack, entry.group, entry.groupName, entry.part, ...entry.keywords].join(" "),
    );
    if (!tokens.every((t) => haystack.includes(t))) continue;

    let score = 10;
    if (idN === qNorm || expN === qNorm || nameN === qNorm) score += 100;
    else if (nameN.startsWith(qNorm) || expN.startsWith(qNorm)) score += 50;
    else if (tokens.every((t) => nameN.includes(t))) score += 30;
    if (entry.pins?.some((p) => tokens.includes(normalizeText(p.id)))) score += 25;
    scored.push({ entry, score });
  }

  scored.sort((a, b) => b.score - a.score || a.entry.id.localeCompare(b.entry.id));
  return scored.slice(0, limit).map((s) => s.entry);
}

/**
 * Looks up metadata for a single asset by catalog id, exportName, or `<pack>/<group>/<id>`.
 * @param {string} idOrExport
 * @returns {CatalogEntry | null}
 */
export function getAssetInfo(idOrExport) {
  if (!idOrExport) return null;
  const { byKey } = buildIndex();
  return byKey.get(String(idOrExport).trim().toLowerCase()) ?? null;
}

/**
 * Resolves an asset id or export name to its executable factory function.
 * Throws a helpful error with close matches if unknown.
 * @param {string} idOrExport
 * @returns {{ entry: CatalogEntry, factory: (o?: any) => any, defaultProps?: object }}
 */
export function resolveAsset(idOrExport) {
  const key = String(idOrExport ?? "").trim().toLowerCase();
  const { byKey, factories } = buildIndex();
  const entry = byKey.get(key);
  const resolved = factories.get(key);
  if (!entry || !resolved?.factory) {
    const suggestions = searchCatalog(String(idOrExport ?? "").replace(/[-_]/g, " "), { limit: 5 })
      .map((e) => `${e.id} (${e.exportName})`);
    const hint = suggestions.length ? ` Did you mean: ${suggestions.join(", ")}?` : "";
    throw new Error(`Unknown asset "${idOrExport}".${hint}`);
  }
  return { entry, factory: resolved.factory, defaultProps: resolved.defaultProps };
}
