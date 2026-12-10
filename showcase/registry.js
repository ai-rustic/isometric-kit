/**
 * Extensible Multi-Pack Registry for @ai-rustic/isometric-kit.
 *
 * Adding a new asset pack (e.g. Kubernetes, DevOps, Hardware, Office)
 * requires only importing its factories from `../src/index.js` and appending
 * one descriptor object to `PACKS`. Search, counts, sub-group filters, URL
 * deep-linking, the Inspector drawer, and SVG/JS copy actions adapt automatically.
 */

import * as kit from "../src/index.js";

const {
  CATALOG,
  AWS_GROUPS,
  AWS_CATALOG,
  awsServicesOf,
  AZURE_GROUPS,
  AZURE_CATALOG,
  azureServicesOf,
  GCP_GROUPS,
  GCP_CATALOG,
  gcpServicesOf,
  ICONS,
  MATERIALS,
  THEMES,
  secureMessage,
  toSVG,
  roundedBox,
  cylinder,
  onFace,
  groundShadow,
  esc,
  serverRack,
  bank,
  character,
  envelope,
  packet,
  padlock,
  pill,
  arrow,
  icon,
} = kit;

/** Reverse lookup: factory function -> exact named export in src/index.js. */
const EXPORT_NAME_BY_FN = new Map();
for (const [exportName, value] of Object.entries(kit)) {
  if (typeof value === "function") EXPORT_NAME_BY_FN.set(value, exportName);
}

/** Serialize plain JS option objects cleanly for copy-ready snippets. */
export function formatOpts(obj) {
  const entries = Object.entries(obj).filter(([, v]) => v !== undefined && v !== "");
  if (!entries.length) return "";
  return `{ ${entries.map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join(", ")} }`;
}

const CORE_MATERIAL_OPTIONS = Object.keys(MATERIALS).map((k) => ({ value: k, label: k }));
const PILL_TONE_OPTIONS = ["label", "teal", "yellow", "green", "purple", "red", "blue"].map((k) => ({ value: k, label: k }));
const ICON_OPTIONS = Object.keys(ICONS).map((k) => ({ value: k, label: k }));

/** Concise English descriptions for AWS services (fallback to factory.meta.desc for newly added items). */
const AWS_DESC_EN = {
  // Compute
  "ec2": "Virtual cloud servers",
  "ec2-auto-scaling": "Automated EC2 fleet scaling",
  "ec2-image-builder": "Automated OS image pipelines",
  "ec2-instance-connect": "Browser & SSH access to EC2",
  "ec2-spot-instances": "Spare-capacity compute instances",
  "lightsail": "Simple virtual private servers",
  "lambda": "Serverless event-driven functions",
  "batch": "Managed batch job scheduling",
  "elastic-beanstalk": "Managed web app deployment",
  "app-runner": "Containerized web app hosting",
  "fargate": "Serverless compute for containers",
  "auto-scaling": "Unified resource scaling plans",
  "application-auto-scaling": "Scalable targets across AWS services",
  "parallel-computing-service": "Managed high-performance computing",
  "parallelcluster": "Open-source HPC cluster manager",
  "serverless-application-repository": "Serverless app component catalog",
  "amazon-linux": "AWS-optimized Linux OS",
  "nitro-system": "Hardware-offloaded virtualization",
  "nitro-enclaves": "Isolated compute for sensitive data",
  "nitro-sandboxes": "Sandboxed execution environments",
  "graviton": "Custom AWS ARM processors",
  "inferentia": "Dedicated AI inference silicon",
  "trainium": "Dedicated ML training accelerators",
  // Containers
  "ecs": "Managed container orchestration",
  "ecs-anywhere": "Run ECS on self-managed hardware",
  "eks": "Managed Kubernetes control plane",
  "eks-anywhere": "Self-managed on-premises Kubernetes",
  "eks-distro": "AWS Kubernetes distribution",
  "eks-auto-mode": "Automated Kubernetes node ops",
  "ecr": "Private OCI container registry",
  "ecr-public": "Public container image gallery",
  "rosa": "Managed Red Hat OpenShift on AWS",
  "app2container": "Containerize existing applications",
  // Storage
  "s3": "Scalable cloud object storage",
  "s3-glacier": "Low-cost archival object storage",
  "s3-express-one-zone": "Single-AZ high-speed object store",
  "s3-tables": "Managed Apache Iceberg tables",
  "s3-vectors": "Native vector object storage",
  "ebs": "High-performance block volumes",
  "efs": "Elastic serverless NFS file store",
  "fsx-windows": "Managed Windows SMB file servers",
  "fsx-lustre": "High-throughput Lustre filesystem",
  "fsx-ontap": "Managed NetApp ONTAP storage",
  "fsx-openzfs": "Managed OpenZFS file storage",
  "file-cache": "High-speed cache for on-prem files",
  "storage-gateway": "Hybrid on-premises cloud storage",
  "backup": "Centralized automated backups",
  "data-lifecycle-manager": "Automated snapshot lifecycle rules",
  "ebs-recycle-bin": "Recover deleted snapshots & AMIs",
  "snowball-edge": "Rugged edge compute & data transfer",
  "data-transfer-terminal": "High-speed physical data ingest",
  // Databases
  "rds": "Managed relational databases",
  "rds-proxy": "Pooled database connection proxy",
  "rds-custom": "Managed RDS with OS-level access",
  "aurora": "High-throughput relational engine",
  "aurora-serverless": "Auto-scaling serverless Aurora",
  "aurora-dsql": "Serverless distributed SQL",
  "dynamodb": "Serverless key-value & document DB",
  "dynamodb-accelerator": "In-memory cache for DynamoDB",
  "documentdb": "MongoDB-compatible document DB",
  "elasticache": "Managed Valkey, Redis & Memcached",
  "memorydb": "Durable in-memory database",
  "neptune": "Managed graph database engine",
  "neptune-analytics": "Fast in-memory graph analytics",
  "keyspaces": "Serverless Cassandra-compatible DB",
  "timestream-liveanalytics": "Serverless time-series database",
  "timestream-influxdb": "Managed InfluxDB time-series DB",
  "simpledb": "Lightweight legacy NoSQL store",
  "oracle-database-at-aws": "Dedicated Oracle hardware in AWS",
};

/** Core pack assets with interactive inspector controls. */
const CORE_ITEMS = [
  {
    id: "server-rack",
    pack: "core",
    subgroup: "infra",
    subgroupLabel: "Infrastructure",
    name: "Server Rack",
    desc: "Multi-bay server cabinet with status LEDs",
    exportName: "serverRack",
    accent: "var(--iso-metal-top)",
    keywords: ["server", "rack", "cabinet", "infra", "may chu"],
    defaults: { units: 5, material: "metal", light: "green-top" },
    controls: [
      { key: "units", label: "Drive bays (units)", type: "range", min: 2, max: 7, step: 1 },
      { key: "material", label: "Cabinet material", type: "select", options: CORE_MATERIAL_OPTIONS },
      {
        key: "light",
        label: "Status LED",
        type: "select",
        options: [
          { value: "green-top", label: "green-top" },
          { value: "teal-top", label: "teal-top" },
          { value: "yellow-top", label: "yellow-top" },
          { value: "red-top", label: "red-top" },
          { value: "blue-top", label: "blue-top" },
        ],
      },
    ],
    renderItem: (opts) => serverRack(opts),
    snippet: (opts) => `import { toSVG, serverRack } from "@ai-rustic/isometric-kit";\n\nconst svg = toSVG(serverRack(${formatOpts(opts)}));`,
  },
  {
    id: "bank",
    pack: "core",
    subgroup: "infra",
    subgroupLabel: "Infrastructure",
    name: "Bank Building",
    desc: "Classical pillared building with gable roof",
    exportName: "bank",
    accent: "var(--iso-stone-top)",
    keywords: ["bank", "building", "institution", "architecture", "ngan hang"],
    defaults: { sign: "BANK", material: "stone", emblem: "yellow-top" },
    controls: [
      { key: "sign", label: "Facade sign", type: "text", maxLength: 10 },
      { key: "material", label: "Stone material", type: "select", options: CORE_MATERIAL_OPTIONS },
      {
        key: "emblem",
        label: "Roof emblem",
        type: "select",
        options: [
          { value: "yellow-top", label: "yellow-top" },
          { value: "teal-top", label: "teal-top" },
          { value: "red-top", label: "red-top" },
          { value: "green-top", label: "green-top" },
          { value: "purple-top", label: "purple-top" },
        ],
      },
    ],
    renderItem: (opts) => bank(opts),
    snippet: (opts) => `import { toSVG, bank } from "@ai-rustic/isometric-kit";\n\nconst svg = toSVG(bank(${formatOpts(opts)}));`,
  },
  {
    id: "character-user",
    pack: "core",
    subgroup: "characters",
    subgroupLabel: "Characters",
    name: "User Figurine",
    desc: "Standard user character on a teal plinth",
    exportName: "character",
    accent: "var(--iso-teal-top)",
    keywords: ["character", "user", "person", "figurine", "nguoi dung"],
    defaults: { preset: "user", accessory: "hair" },
    controls: [
      {
        key: "preset",
        label: "Preset",
        type: "select",
        options: [
          { value: "user", label: "user" },
          { value: "listener", label: "listener" },
          { value: "attacker", label: "attacker" },
          { value: "clerk", label: "clerk" },
        ],
      },
      {
        key: "accessory",
        label: "Accessory",
        type: "select",
        options: [
          { value: "hair", label: "hair" },
          { value: "headphones", label: "headphones" },
          { value: "hood", label: "hood" },
          { value: "none", label: "none" },
        ],
      },
    ],
    renderItem: (opts) => character(opts),
    snippet: (opts) => `import { toSVG, character } from "@ai-rustic/isometric-kit";\n\nconst svg = toSVG(character(${formatOpts(opts)}));`,
  },
  {
    id: "character-listener",
    pack: "core",
    subgroup: "characters",
    subgroupLabel: "Characters",
    name: "Listener Figurine",
    desc: "Eavesdropper wearing headphones on purple base",
    exportName: "character",
    accent: "var(--iso-purple-top)",
    keywords: ["character", "listener", "eavesdropper", "headphones", "nghe len"],
    defaults: { preset: "listener", accessory: "headphones" },
    controls: [
      {
        key: "preset",
        label: "Preset",
        type: "select",
        options: [
          { value: "listener", label: "listener" },
          { value: "user", label: "user" },
          { value: "attacker", label: "attacker" },
          { value: "clerk", label: "clerk" },
        ],
      },
      {
        key: "accessory",
        label: "Accessory",
        type: "select",
        options: [
          { value: "headphones", label: "headphones" },
          { value: "hair", label: "hair" },
          { value: "hood", label: "hood" },
          { value: "none", label: "none" },
        ],
      },
    ],
    renderItem: (opts) => character(opts),
    snippet: (opts) => `import { toSVG, character } from "@ai-rustic/isometric-kit";\n\nconst svg = toSVG(character(${formatOpts(opts)}));`,
  },
  {
    id: "character-attacker",
    pack: "core",
    subgroup: "characters",
    subgroupLabel: "Characters",
    name: "Attacker Figurine",
    desc: "Hooded threat actor standing on a red base",
    exportName: "character",
    accent: "var(--iso-red-top)",
    keywords: ["character", "attacker", "hacker", "hood", "security", "tan cong"],
    defaults: { preset: "attacker", accessory: "hood" },
    controls: [
      {
        key: "preset",
        label: "Preset",
        type: "select",
        options: [
          { value: "attacker", label: "attacker" },
          { value: "listener", label: "listener" },
          { value: "user", label: "user" },
          { value: "clerk", label: "clerk" },
        ],
      },
      {
        key: "accessory",
        label: "Accessory",
        type: "select",
        options: [
          { value: "hood", label: "hood" },
          { value: "headphones", label: "headphones" },
          { value: "hair", label: "hair" },
          { value: "none", label: "none" },
        ],
      },
    ],
    renderItem: (opts) => character(opts),
    snippet: (opts) => `import { toSVG, character } from "@ai-rustic/isometric-kit";\n\nconst svg = toSVG(character(${formatOpts(opts)}));`,
  },
  {
    id: "character-clerk",
    pack: "core",
    subgroup: "characters",
    subgroupLabel: "Characters",
    name: "Clerk Figurine",
    desc: "Neutral operator or staff figure on yellow base",
    exportName: "character",
    accent: "var(--iso-yellow-top)",
    keywords: ["character", "clerk", "staff", "operator", "nhan vien"],
    defaults: { preset: "clerk", accessory: "hair" },
    controls: [
      {
        key: "preset",
        label: "Preset",
        type: "select",
        options: [
          { value: "clerk", label: "clerk" },
          { value: "user", label: "user" },
          { value: "listener", label: "listener" },
          { value: "attacker", label: "attacker" },
        ],
      },
      {
        key: "accessory",
        label: "Accessory",
        type: "select",
        options: [
          { value: "hair", label: "hair" },
          { value: "headphones", label: "headphones" },
          { value: "hood", label: "hood" },
          { value: "none", label: "none" },
        ],
      },
    ],
    renderItem: (opts) => character(opts),
    snippet: (opts) => `import { toSVG, character } from "@ai-rustic/isometric-kit";\n\nconst svg = toSVG(character(${formatOpts(opts)}));`,
  },
  {
    id: "envelope",
    pack: "core",
    subgroup: "messages",
    subgroupLabel: "Messaging",
    name: "Envelope",
    desc: "Standing letter with optional wax seal & text",
    exportName: "envelope",
    accent: "var(--iso-red-top)",
    opticalScale: 1.55,
    keywords: ["envelope", "mail", "letter", "message", "seal", "phong bi"],
    defaults: { seal: true, scrambled: false, text: "" },
    controls: [
      { key: "seal", label: "Wax seal", type: "toggle" },
      { key: "scrambled", label: "Scrambled ciphertext", type: "toggle" },
      { key: "text", label: "Front text", type: "text", maxLength: 10 },
    ],
    renderItem: (opts) => envelope(opts),
    snippet: (opts) => `import { toSVG, envelope } from "@ai-rustic/isometric-kit";\n\nconst svg = toSVG(envelope(${formatOpts(opts)}));`,
  },
  {
    id: "envelope-scrambled",
    pack: "core",
    subgroup: "messages",
    subgroupLabel: "Messaging",
    name: "Scrambled Envelope",
    desc: "Ciphertext letter showing unreadable noise",
    exportName: "envelope",
    accent: "var(--iso-purple-top)",
    opticalScale: 1.55,
    keywords: ["envelope", "scrambled", "encrypted", "ciphertext", "ma hoa"],
    defaults: { scrambled: true, seal: false },
    controls: [
      { key: "scrambled", label: "Scrambled ciphertext", type: "toggle" },
      { key: "seal", label: "Wax seal", type: "toggle" },
    ],
    renderItem: (opts) => envelope(opts),
    snippet: (opts) => `import { toSVG, envelope } from "@ai-rustic/isometric-kit";\n\nconst svg = toSVG(envelope(${formatOpts(opts)}));`,
  },
  {
    id: "packet",
    pack: "core",
    subgroup: "messages",
    subgroupLabel: "Messaging",
    name: "Data Packet",
    desc: "Taped isometric parcel for network payloads",
    exportName: "packet",
    accent: "var(--iso-yellow-top)",
    opticalScale: 1.5,
    keywords: ["packet", "payload", "box", "network", "data", "goi tin"],
    defaults: { s: 18, material: "yellow" },
    controls: [
      { key: "s", label: "Cube size (s)", type: "range", min: 12, max: 30, step: 2 },
      { key: "material", label: "Material", type: "select", options: CORE_MATERIAL_OPTIONS },
    ],
    renderItem: (opts) => packet(opts),
    snippet: (opts) => `import { toSVG, packet } from "@ai-rustic/isometric-kit";\n\nconst svg = toSVG(packet(${formatOpts(opts)}));`,
  },
  {
    id: "padlock-locked",
    pack: "core",
    subgroup: "messages",
    subgroupLabel: "Messaging",
    name: "Padlock (Locked)",
    desc: "Closed padlock representing encrypted state",
    exportName: "padlock",
    accent: "var(--iso-yellow-top)",
    opticalScale: 1.55,
    keywords: ["padlock", "lock", "security", "tls", "encrypted", "khoa"],
    defaults: { locked: true, material: "yellow" },
    controls: [
      { key: "locked", label: "Locked state", type: "toggle" },
      { key: "material", label: "Body material", type: "select", options: CORE_MATERIAL_OPTIONS },
    ],
    renderItem: (opts) => padlock(opts),
    snippet: (opts) => `import { toSVG, padlock } from "@ai-rustic/isometric-kit";\n\nconst svg = toSVG(padlock(${formatOpts(opts)}));`,
  },
  {
    id: "padlock-open",
    pack: "core",
    subgroup: "messages",
    subgroupLabel: "Messaging",
    name: "Padlock (Open)",
    desc: "Unlocked shackle for decrypted or open state",
    exportName: "padlock",
    accent: "var(--iso-green-top)",
    opticalScale: 1.45,
    keywords: ["padlock", "unlock", "open", "decrypt", "mo khoa"],
    defaults: { locked: false, material: "yellow" },
    controls: [
      { key: "locked", label: "Locked state", type: "toggle" },
      { key: "material", label: "Body material", type: "select", options: CORE_MATERIAL_OPTIONS },
    ],
    renderItem: (opts) => padlock(opts),
    snippet: (opts) => `import { toSVG, padlock } from "@ai-rustic/isometric-kit";\n\nconst svg = toSVG(padlock(${formatOpts(opts)}));`,
  },
  {
    id: "label-pill",
    pack: "core",
    subgroup: "annotations",
    subgroupLabel: "Annotations",
    name: "Label Pill",
    desc: "Screen-space annotation badge with line icon",
    exportName: "pill",
    accent: "var(--iso-blue-top)",
    opticalScale: 1.15,
    keywords: ["pill", "label", "badge", "annotation", "callout", "nhan"],
    defaults: { text: "balance?", icon: "mail", tone: "label" },
    controls: [
      { key: "text", label: "Label text", type: "text", maxLength: 22 },
      { key: "icon", label: "Leading icon", type: "select", options: ICON_OPTIONS },
      { key: "tone", label: "Fill tone", type: "select", options: PILL_TONE_OPTIONS },
    ],
    renderItem: (opts) => pill({ at: [0, 0, 0], ...opts }),
    snippet: (opts) => {
      const inner = formatOpts(opts);
      const rest = inner ? `, ${inner.slice(2, -2)}` : "";
      return `import { toSVG, pill } from "@ai-rustic/isometric-kit";\n\nconst svg = toSVG(pill({ at: [0, 0, 0]${rest} }));`;
    },
  },
  {
    id: "label-pill-tones",
    pack: "core",
    subgroup: "annotations",
    subgroupLabel: "Annotations",
    name: "Pill Tone Set",
    desc: "Teal, yellow, purple, and red pill variants",
    exportName: "pill",
    accent: "var(--iso-teal-top)",
    keywords: ["pill", "tones", "colors", "variants", "annotation"],
    defaults: {},
    controls: [],
    renderItem: () => CATALOG["label-pill-tones"](),
    snippet: () => `import { toSVG, pill } from "@ai-rustic/isometric-kit";\n\nconst svg = toSVG([\n  pill({ at: [0, 0, 0], offset: [0, -42], text: "user", icon: "user", tone: "teal" }),\n  pill({ at: [0, 0, 0], offset: [0, -14], text: "locked", icon: "lock", tone: "yellow" }),\n  pill({ at: [0, 0, 0], offset: [0, 14], text: "x9#Qa%", icon: "noise", tone: "purple" }),\n  pill({ at: [0, 0, 0], offset: [0, 42], text: "attacker", icon: "hood", tone: "red" }),\n]);`,
  },
  {
    id: "dashed-arrow",
    pack: "core",
    subgroup: "annotations",
    subgroupLabel: "Annotations",
    name: "Dashed Flow Arrow",
    desc: "Arched 3D connector with optional CSS motion",
    exportName: "arrow",
    accent: "var(--iso-green-top)",
    keywords: ["arrow", "flow", "dashed", "connector", "wire", "mui ten"],
    defaults: { lift: 14, flow: true },
    controls: [
      { key: "lift", label: "Arch lift (z)", type: "range", min: 0, max: 32, step: 2 },
      { key: "flow", label: "Animated dashes (flow)", type: "toggle" },
    ],
    renderItem: (opts) => [
      packet({ x: 0, y: 0, s: 16 }),
      packet({ x: 90, y: 0, s: 16, material: "green" }),
      arrow({ from: [8, 8, 8], to: [98, 8, 8], lift: opts.lift ?? 14, gap: 16, flow: !!opts.flow }),
    ],
    snippet: (opts) =>
      `import { toSVG, packet, arrow } from "@ai-rustic/isometric-kit";\n\nconst svg = toSVG([\n  packet({ x: 0, y: 0, s: 16 }),\n  packet({ x: 90, y: 0, s: 16, material: "green" }),\n  arrow({ from: [8, 8, 8], to: [98, 8, 8], lift: ${opts.lift ?? 14}, gap: 16${opts.flow ? ", flow: true" : ""} }),\n]);`,
  },
];

/**
 * Showcase items of a cloud service pack, built from its live catalog and groups.
 * `descOf(meta)` gives the English description.
 */
function serviceItems({ pack, catalog, groups, descOf }) {
  const groupMap = new Map(groups.map((g) => [g.key, g]));
  return Object.entries(catalog).map(([catalogName, factory]) => {
    const m = factory.meta;
    const group = groupMap.get(m.group);
    const exportName = EXPORT_NAME_BY_FN.get(factory) ?? catalogName;
    const descEn = descOf(m);
    return {
      id: catalogName,
      pack,
      subgroup: m.group,
      subgroupLabel: group ? group.name : m.group,
      subgroupNo: group?.no ?? 0,
      name: m.name,
      desc: descEn,
      refersTo: m.refersTo,
      source: m.source ?? null,
      exportName,
      accent: `var(--iso-${group.material}-top)`,
      padding: 14,
      keywords: [
        catalogName,
        m.id,
        m.name,
        descEn,
        m.desc,
        m.group,
        group?.name ?? "",
        group?.nameVi ?? "",
        group?.code ?? "",
        exportName,
        pack,
        "cloud",
      ],
      defaults: { label: "" },
      controls: [
        { key: "label", label: "Attach pill label (optional)", type: "text", maxLength: 24 },
      ],
      renderItem: (opts) => {
        const base = factory();
        if (opts.label && opts.label.trim()) {
          return [base, pill({ at: [28, 28, 0], offset: [0, 44], text: opts.label.trim() })];
        }
        return base;
      },
      snippet: (opts) => {
        if (opts.label && opts.label.trim()) {
          return `import { toSVG, ${exportName}, pill } from "@ai-rustic/isometric-kit";\n\nconst svg = toSVG([\n  ${exportName}({ x: 0, y: 0 }),\n  pill({ at: [28, 28, 0], offset: [0, 44], text: ${JSON.stringify(opts.label.trim())} }),\n]);`;
        }
        return `import { toSVG, ${exportName} } from "@ai-rustic/isometric-kit";\n\nconst svg = toSVG(${exportName}({ x: 0, y: 0 }));`;
      },
    };
  });
}

const AWS_ITEMS = serviceItems({ pack: "aws", catalog: AWS_CATALOG, groups: AWS_GROUPS, descOf: (m) => AWS_DESC_EN[m.id] ?? m.desc });
const AZURE_ITEMS = serviceItems({ pack: "azure", catalog: AZURE_CATALOG, groups: AZURE_GROUPS, descOf: (m) => m.descEn });
const GCP_ITEMS = serviceItems({ pack: "gcp", catalog: GCP_CATALOG, groups: GCP_GROUPS, descOf: (m) => m.descEn });

/** Render a standalone 16x16 line icon SVG using the kit's `icon()` helper. */
export function iconStandaloneSVG(name, { size = 44, theme = null } = {}) {
  const ctx = kit.createContext({ theme });
  const inner = icon(ctx, name, 2, 2, 16, "ink");
  return `<svg xmlns="http://www.w3.org/2000/svg" class="iso-svg iso-icon-svg" viewBox="0 0 20 20" width="${size}" height="${size}" role="img" aria-label="icon ${name}">${inner}</svg>`;
}

const ICON_EN = {
  user: { label: "User", desc: "Person silhouette for actor pills" },
  server: { label: "Server", desc: "Stacked dual-bay server glyph" },
  bank: { label: "Bank", desc: "Pillared institution mark" },
  lock: { label: "Lock", desc: "Closed padlock glyph for security" },
  unlock: { label: "Unlock", desc: "Open shackle glyph for plaintext" },
  mail: { label: "Mail", desc: "Envelope outline for messages" },
  eye: { label: "Eye", desc: "Observer or eavesdropper glyph" },
  hood: { label: "Hood", desc: "Anonymous or threat actor glyph" },
  key: { label: "Key", desc: "Cryptographic key symbol" },
  check: { label: "Check", desc: "Verified or delivered indicator" },
  noise: { label: "Noise", desc: "Waveform representing ciphertext" },
  warn: { label: "Warning", desc: "Alert triangle for risk states" },
  packet: { label: "Packet", desc: "Tiny isometric cube glyph" },
  signal: { label: "Signal", desc: "Ascending signal bars glyph" },
};

const ICON_ITEMS = Object.keys(ICONS).map((name) => {
  const info = ICON_EN[name] ?? { label: name, desc: "16×16 stroke icon for pill labels" };
  return {
    id: `icon-${name}`,
    iconKey: name,
    pack: "icons",
    subgroup: "line-16",
    subgroupLabel: "16×16 Glyph",
    name: info.label,
    desc: info.desc,
    exportName: "icon",
    accent: "var(--iso-ink)",
    keywords: ["icon", name, info.label, info.desc, "pill", "glyph"],
    defaults: { text: info.label.toLowerCase(), tone: "yellow" },
    controls: [
      { key: "text", label: "Preview inside pill", type: "text", maxLength: 22 },
      { key: "tone", label: "Pill tone", type: "select", options: PILL_TONE_OPTIONS },
    ],
    isIcon: true,
    renderItem: (opts) => pill({ at: [0, 0, 0], text: opts.text || name, icon: name, tone: opts.tone || "yellow" }),
    snippet: (opts) =>
      `import { toSVG, pill } from "@ai-rustic/isometric-kit";\n\nconst svg = toSVG(\n  pill({ at: [0, 0, 0], text: ${JSON.stringify(opts.text || name)}, icon: ${JSON.stringify(name)}, tone: ${JSON.stringify(opts.tone || "yellow")} })\n);`,
  };
});

/** Pack descriptor of a cloud service pack: tab, group filter and palette text. */
function servicePackEntry({ id, label, items, groups, servicesOf, accent, paletteNote }) {
  const groupCatalog = groups.map((g) => ({ ...g, count: servicesOf(g.key).length }));
  const populated = groupCatalog.filter((g) => g.count > 0);
  return {
    id,
    label,
    shortLabel: label,
    description: `Procedural 30° ${label} service illustrations across ${populated.length} of ${groupCatalog.length} color-coded groups.`,
    accent,
    hasGroupPalette: true,
    paletteToggleLabel: `${groupCatalog.length}-group palette`,
    paletteDescription: `All ${groupCatalog.length} ${label} catalog groups carry distinct pastel materials (ΔE76 ≥ 12).${paletteNote ?? ""} Select any populated group to filter.`,
    groupCatalog,
    subgroups: populated.map((g) => ({ key: g.key, label: g.name, color: `var(--iso-${g.material}-top)`, count: g.count })),
    items,
  };
}

/**
 * Declarative Multi-Pack Registry.
 * Append future asset packs (Kubernetes, Networking, Hardware, etc.) here.
 */
export const PACKS = [
  {
    id: "core",
    label: "Core",
    shortLabel: "Core",
    description: "Foundational solids, figurines, messaging primitives, and screen-space annotations.",
    accent: "var(--iso-teal-top)",
    subgroups: [
      { key: "infra", label: "Infrastructure", count: CORE_ITEMS.filter((i) => i.subgroup === "infra").length },
      { key: "characters", label: "Characters", count: CORE_ITEMS.filter((i) => i.subgroup === "characters").length },
      { key: "messages", label: "Messaging", count: CORE_ITEMS.filter((i) => i.subgroup === "messages").length },
      { key: "annotations", label: "Annotations", count: CORE_ITEMS.filter((i) => i.subgroup === "annotations").length },
    ],
    items: CORE_ITEMS,
  },
  servicePackEntry({ id: "aws", label: "AWS", items: AWS_ITEMS, groups: AWS_GROUPS, servicesOf: awsServicesOf, accent: "var(--iso-aws-compute-top)" }),
  servicePackEntry({ id: "azure", label: "Azure", items: AZURE_ITEMS, groups: AZURE_GROUPS, servicesOf: azureServicesOf, accent: "var(--iso-aws-storage-top)",
    paletteNote: " Groups with an AWS counterpart share its material." }),
  servicePackEntry({ id: "gcp", label: "Google Cloud", items: GCP_ITEMS, groups: GCP_GROUPS, servicesOf: gcpServicesOf, accent: "var(--iso-aws-migration-top)",
    paletteNote: " Each group shares the material of its AWS counterpart." }),
  {
    id: "icons",
    label: "Icons",
    shortLabel: "Icons",
    description: `${ICON_ITEMS.length} custom 16×16 stroke icons matched to the kit's 1.35px ink weight for pill badges.`,
    accent: "var(--iso-yellow-top)",
    subgroups: [],
    items: ICON_ITEMS,
  },
];

/** Flat index of every searchable asset across all registered packs. */
export const ALL_ITEMS = PACKS.flatMap((p) => p.items);

/** English showcase edition of the 3-step secure-message walkthrough. */
function buildSecureMessageEn() {
  const USER = [0, 172];
  const LISTENER = [-70, -10];
  const RACK = { x: 120, y: 62, w: 38, d: 34, h: 84 };
  const BANK = { x: 226, y: -22, w: 104, d: 78 };
  const STATIONS = { 1: [12, 164, 44], 2: [126, 76, 100], 3: [262, 86, 8] };

  function floatingLetter() {
    const [x, y, z] = STATIONS[1];
    const env = envelope({ x, y, z, seal: false, text: "balance?", shadow: false });
    const sealed = envelope({ x, y, z, seal: true, shadow: false });
    const lockOn = padlock({ x: x + 15, y: y + 4, z: z - 7, scale: 0.72, locked: true });
    const lockOff = padlock({ x: x + 15, y: y + 4, z: z - 7, scale: 0.72, locked: false });
    const part = (steps, ...items) => (ctx) => {
      if (ctx.step != null && !steps.includes(ctx.step)) return "";
      const body = items.map((it) => it.render(ctx)).join("");
      return ctx.step != null ? body : `<g data-steps="${steps.join(" ")}">${body}</g>`;
    };
    const parts = [part([1], env), part([2], sealed, lockOn), part([3], sealed, lockOff)];
    const delta = (s) => STATIONS[s].map((v, i) => v - STATIONS[1][i]);
    return {
      layer: "overlay",
      kind: "letter",
      id: "letter",
      bob: true,
      box: { x, y, z: z - 7, w: 28, d: 12, h: 32 },
      track: { 1: [0, 0, 0], 2: delta(2), 3: delta(3) },
      render: (ctx) => parts.map((p) => p(ctx)).join(""),
    };
  }

  return {
    title: "Encrypted message flow through server to bank",
    sceneOptions: secureMessage.sceneOptions,
    steps: [
      {
        title: "User composes a request",
        text: "The user asks the bank for their account balance. In plaintext, anyone intercepting the message can read it.",
      },
      {
        title: "Encrypted in transit",
        text: "The envelope is locked before crossing the server. The eavesdropper captures a copy but sees only ciphertext noise.",
      },
      {
        title: "Bank unlocks the payload",
        text: "Only the bank holds the key to open and read the letter, while the listener is still left with scrambled noise.",
      },
    ],
    items() {
      const user = character({ preset: "user", x: USER[0], y: USER[1], id: "user" });
      const listener = character({ preset: "listener", x: LISTENER[0], y: LISTENER[1], id: "listener" });
      const rack = serverRack({ ...RACK, id: "server" });
      const hq = bank({ ...BANK, id: "bank" });
      const rackTop = [RACK.x + RACK.w / 2, RACK.y + RACK.d / 2, RACK.h];
      const wireA = [USER[0], USER[1], 30];
      const wireB = [RACK.x + RACK.w / 2, RACK.y + RACK.d, 50];
      const wireC = [BANK.x + 20, BANK.y + BANK.d, 30];
      return [
        user, listener, rack, hq,
        arrow({ from: wireA, to: wireB, lift: 10, gap: 18, flow: true, steps: [2, 3], id: "wire-1" }),
        arrow({ from: wireB, to: wireC, lift: 10, gap: 18, flow: true, steps: [3], id: "wire-2" }),
        { ...envelope({ x: LISTENER[0] - 44, y: LISTENER[1] + 22, z: 40, scrambled: true, shadow: false }), layer: "overlay", steps: [2, 3], id: "noise-copy" },
        floatingLetter(),
        pill({ at: [USER[0], USER[1], 0], offset: [0, 26], text: "user", icon: "user" }),
        pill({ at: [LISTENER[0], LISTENER[1], 0], offset: [0, 26], text: "listener", icon: "eye" }),
        pill({ at: [RACK.x + RACK.w, RACK.y + RACK.d, 0], offset: [0, 22], text: "server", icon: "server" }),
        pill({ at: [BANK.x + BANK.w, BANK.y + BANK.d, 0], offset: [0, 24], text: "bank", icon: "bank" }),
        pill({ at: user.head, offset: [0, -16], text: "balance?", icon: "mail", tone: "yellow", steps: [1] }),
        pill({ at: listener.head, offset: [0, -16], text: "x9#Qa%…", icon: "noise", tone: "purple", steps: [2, 3] }),
        pill({ at: rackTop, offset: [70, -30], text: "locked", icon: "lock", tone: "yellow", steps: [2] }),
        pill({ at: [BANK.x + BANK.w / 2, BANK.y + BANK.d / 2, 76], offset: [0, -18], text: "received", icon: "check", tone: "green", steps: [3] }),
      ];
    },
  };
}

/** Registered interactive step scenes (append new scenes here as the kit grows). */
export const SCENES = [
  {
    id: "secure-message",
    name: "Secure Message Flow",
    subtitle: "3-step explainer — User to Bank via Server with an eavesdropper on the wire.",
    exportName: "secureMessage",
    def: buildSecureMessageEn(),
    snippet: `import {\n  mountStepScene,\n  secureMessage,\n} from "@ai-rustic/isometric-kit";\n\nconst player = mountStepScene(\n  document.querySelector("#demo"),\n  secureMessage,\n);\n\n// player.next() | player.prev()`,
  },
];

/** Swatch Lab entries for the group colours of a service pack. */
const groupPalette = (id, label, groups) => ({
  id,
  label,
  count: groups.length,
  entries: groups.map((g) => ({
    name: g.material,
    label: `${String(g.no).padStart(2, "0")}. ${g.name}`,
    hex: g.color,
    lightTop: THEMES.light[`${g.material}-top`],
    lightLeft: THEMES.light[`${g.material}-left`],
    lightRight: THEMES.light[`${g.material}-right`],
    darkTop: THEMES.dark[`${g.material}-top`],
    darkLeft: THEMES.dark[`${g.material}-left`],
    darkRight: THEMES.dark[`${g.material}-right`],
  })),
});

/** Material groups for the 3D Swatch Lab. */
export const MATERIAL_GROUPS = [
  {
    id: "core",
    label: "Core Materials",
    count: Object.keys(MATERIALS).length,
    entries: Object.entries(MATERIALS).map(([name, hex]) => ({
      name,
      hex,
      lightTop: THEMES.light[`${name}-top`],
      lightLeft: THEMES.light[`${name}-left`],
      lightRight: THEMES.light[`${name}-right`],
      darkTop: THEMES.dark[`${name}-top`],
      darkLeft: THEMES.dark[`${name}-left`],
      darkRight: THEMES.dark[`${name}-right`],
    })),
  },
  groupPalette("aws", "AWS Group Palette", AWS_GROUPS),
  groupPalette("azure", "Azure Group Palette", AZURE_GROUPS),
  groupPalette("gcp", "Google Cloud Group Palette", GCP_GROUPS),
];

/** Render a live isometric 3D cube swatch showing top/left/right faces of a material. */
export function materialCubeSVG(material, idPrefix) {
  return toSVG(
    {
      kind: "swatch-cube",
      box: { x: 0, y: 0, z: 0, w: 28, d: 28, h: 22 },
      render: (ctx) => roundedBox(ctx, { x: 0, y: 0, z: 0, w: 28, d: 28, h: 22, r: 3.5, material }),
    },
    { padding: 5, idPrefix, title: material },
  );
}

/** Render an asset item to SVG (either CSS-variable themed or static hex). */
export function renderAssetSVG(item, opts = {}, sceneOpts = {}) {
  if (item.isIcon && !sceneOpts.asPill) {
    return iconStandaloneSVG(item.iconKey, { size: sceneOpts.iconSize ?? 44, theme: sceneOpts.theme ?? null });
  }
  const merged = { ...(item.defaults ?? {}), ...opts };
  const built = item.renderItem(merged);
  return toSVG(built, {
    padding: item.padding ?? 18,
    title: item.name,
    ...sceneOpts,
  });
}

/**
 * Flow steps for the Hero 3-Tier Website Architecture showcase.
 * Synced across both Light and Dark SVG layers via `data-active-step`.
 */
export const HERO_FLOW_STEPS = [
  {
    id: "all",
    shortLabel: "Overview",
    caption: "3-tier web architecture — Client → Web Gateway → App Cluster → Data & Storage",
  },
  {
    id: "1",
    shortLabel: "1 · Client",
    caption: "Client opens an encrypted HTTPS request to the edge Web Gateway",
  },
  {
    id: "2",
    shortLabel: "2 · Web",
    caption: "Gateway terminates TLS and balances requests across App 1 and App 2",
  },
  {
    id: "3",
    shortLabel: "3 · App",
    caption: "App servers query Primary DB and fetch cached assets from Storage",
  },
  {
    id: "4",
    shortLabel: "4 · Response",
    caption: "Rendered 200 OK payload streams back through Gateway to the Client",
  },
];

/** Isometric floor zone mat drawn on the ground layer under each architectural tier. */
function tierZoneMat({ x, y, w, d, label, tone = "teal", id, flowSteps }) {
  return {
    layer: "ground",
    kind: "tier-zone",
    id,
    attrs: `data-flow-role="tier" data-flow-steps="${flowSteps}"`,
    bounds(ctx) {
      const pts = [
        ctx.P(x, y, 0),
        ctx.P(x + w, y, 0),
        ctx.P(x + w, y + d, 0),
        ctx.P(x, y + d, 0),
      ];
      const xs = pts.map((p) => p[0]);
      const ys = pts.map((p) => p[1]);
      return [Math.min(...xs) - 4, Math.min(...ys) - 4, Math.max(...xs) + 4, Math.max(...ys) + 4];
    },
    render(ctx) {
      return onFace(
        ctx,
        "top",
        x,
        y,
        0,
        `<rect class="iso-tier-fill" x="0" y="0" width="${w}" height="${d}" rx="10" ${ctx.paint({ fill: `${tone}-top`, opacity: 0.14 })}/>` +
          `<rect class="iso-tier-border" x="0" y="0" width="${w}" height="${d}" rx="10" ${ctx.paint({ stroke: "ink", sw: 1.25, dash: "5 4", opacity: 0.34 })}/>` +
          `<text class="iso-tier-label" x="8" y="${d - 7}" font-size="7.8" font-weight="700" letter-spacing="0.08em" ${ctx.paint({ fill: "ink", opacity: 0.64 })}>${esc(label)}</text>`,
      );
    },
  };
}

/** Vendor-neutral isometric Web Gateway / Load Balancer built from core primitives. */
function gatewaySolid({ x, y, id, flowSteps }) {
  const w = 46, d = 46, h = 28;
  return {
    kind: "gateway",
    id,
    attrs: `data-flow-role="node" data-flow-steps="${flowSteps}"`,
    box: { x, y, z: 0, w, d, h },
    shadow: (ctx) => groundShadow(ctx, { x, y, w, d, r: 5 }),
    render(ctx) {
      let out = roundedBox(ctx, { x, y, z: 0, w, d, h: 6, r: 5, material: "panel" });
      out += roundedBox(ctx, { x, y, z: 5, w, d, h: 18, r: 5, material: "stone" });
      out += roundedBox(ctx, { x: x + 2, y: y + 2, z: 22, w: w - 4, d: d - 4, h: 6, r: 4, material: "teal" });

      // Top face: clean load-balancer split-routing arrows pointing toward App tier (+x).
      const topMark =
        `<path d="M9 21h9l7-8h7M18 21l7 8h7" ${ctx.paint({ stroke: "ink", sw: 1.8 })}/>` +
        `<path d="M29.5 10.5 33 13l-3.5 2.5M29.5 26.5 33 29l-3.5 2.5" ${ctx.paint({ stroke: "ink", sw: 1.7 })}/>` +
        `<circle cx="9" cy="21" r="2.2" ${ctx.paint({ fill: "label", stroke: "ink", sw: 1.3 })}/>`;
      out += onFace(ctx, "top", x + 2, y + 2, 28, topMark);

      // Front (left) face: recessed port bar + status LEDs.
      const leds = ["teal-top", "green-top", "green-top", "yellow-top"];
      let front = `<rect x="6" y="10" width="${w - 12}" height="9" rx="2" ${ctx.paint({ fill: "panel-left", stroke: "ink", sw: 1 })}/>`;
      leds.forEach((led, i) => {
        front += `<circle cx="${12 + i * 7.2}" cy="14.5" r="1.8" ${ctx.paint({ fill: led, stroke: "ink", sw: 0.65 })}/>`;
      });
      out += onFace(ctx, "left", x, y + d, 23, front);

      // Right face: subtle cooling slots.
      let side = "";
      for (let i = 0; i < 4; i++) {
        side += `<path d="M${10 + i * 7} 9v9" ${ctx.paint({ stroke: "ink", sw: 1, opacity: 0.42 })}/>`;
      }
      out += onFace(ctx, "right", x + w, y + d, 23, side);
      return out;
    },
  };
}

/** Vendor-neutral isometric stacked-platter Primary Database built from core cylinders. */
function databaseSolid({ x, y, id, flowSteps }) {
  const r = 21;
  const cx = x + r, cy = y + r;
  const h = 44;
  return {
    kind: "database",
    id,
    attrs: `data-flow-role="node" data-flow-steps="${flowSteps}"`,
    box: { x, y, z: 0, w: r * 2, d: r * 2, h },
    shadow: (ctx) => groundShadow(ctx, { x, y, w: r * 2, d: r * 2, round: true }),
    render(ctx) {
      let out = "";
      // Three stacked blue discs separated by dark recessed collars.
      out += cylinder(ctx, { cx, cy, z: 0, r, h: 12, material: "blue" });
      out += cylinder(ctx, { cx, cy, z: 12, r: r - 2.5, h: 3, material: "panel", sw: 1.2 });
      out += cylinder(ctx, { cx, cy, z: 15, r, h: 12, material: "blue" });
      out += cylinder(ctx, { cx, cy, z: 27, r: r - 2.5, h: 3, material: "panel", sw: 1.2 });
      out += cylinder(ctx, { cx, cy, z: 30, r, h: 12, material: "blue" });

      // Top platter ring detail.
      const cap =
        `<circle cx="0" cy="0" r="${r - 6}" ${ctx.paint({ stroke: "ink", sw: 1.1, opacity: 0.35 })}/>` +
        `<circle cx="0" cy="0" r="3.4" ${ctx.paint({ fill: "label", stroke: "ink", sw: 1.2 })}/>`;
      out += onFace(ctx, "top", cx, cy, 42, cap);

      // Tiny active status dots on the viewer-facing cylinder wall.
      for (const zLed of [6, 21, 36]) {
        const [lx, ly] = ctx.P(cx - 5, cy + r * 0.86, zLed);
        out += `<circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="1.9" ${ctx.paint({ fill: zLed === 36 ? "green-top" : "yellow-top", stroke: "ink", sw: 0.7 })}/>`;
      }
      return out;
    },
  };
}

/** Vendor-neutral isometric Object Storage & Cache Vault built from core roundedBox. */
function storageSolid({ x, y, id, flowSteps }) {
  const w = 42, d = 42, h = 36;
  return {
    kind: "storage",
    id,
    attrs: `data-flow-role="node" data-flow-steps="${flowSteps}"`,
    box: { x, y, z: 0, w, d, h },
    shadow: (ctx) => groundShadow(ctx, { x, y, w, d, r: 4 }),
    render(ctx) {
      let out = roundedBox(ctx, { x, y, z: 0, w, d, h: 5, r: 4, material: "panel" });
      out += roundedBox(ctx, { x, y, z: 4, w, d, h: 27, r: 4, material: "stone" });
      out += roundedBox(ctx, { x: x + 2, y: y + 2, z: 30, w: w - 4, d: d - 4, h: 6, r: 3.5, material: "yellow" });

      // Front (left) face: 3 slotted storage drawers with pull bars.
      let front = "";
      for (let i = 0; i < 3; i++) {
        const dy = 4 + i * 7.5;
        front += `<rect x="5" y="${dy}" width="${w - 10}" height="5.6" rx="1.4" ${ctx.paint({ fill: "yellow-left", stroke: "ink", sw: 0.9 })}/>`;
        front += `<path d="M13 ${dy + 2.8}h12" ${ctx.paint({ stroke: "ink", sw: 1.1, opacity: 0.65 })}/>`;
        front += `<circle cx="${w - 8.5}" cy="${dy + 2.8}" r="1.2" ${ctx.paint({ fill: i === 0 ? "green-top" : "teal-top", stroke: "ink", sw: 0.55 })}/>`;
      }
      out += onFace(ctx, "left", x, y + d, 30, front);

      // Right face: subtle ribbed storage vents.
      let side = "";
      for (let i = 0; i < 3; i++) {
        side += `<path d="M9 ${9 + i * 6.5}h${d - 18}" ${ctx.paint({ stroke: "ink", sw: 1, opacity: 0.4 })}/>`;
      }
      out += onFace(ctx, "right", x + w, y + d, 30, side);

      // Top face: 2×2 tiled object-block grid.
      let top = "";
      for (const bx of [7, 21]) {
        for (const by of [7, 21]) {
          top += `<rect x="${bx}" y="${by}" width="10" height="10" rx="2" ${ctx.paint({ fill: "label", stroke: "ink", sw: 1.1, opacity: 0.88 })}/>`;
        }
      }
      out += onFace(ctx, "top", x + 2, y + 2, 36, top);
      return out;
    },
  };
}

/**
 * Hero Showcase Diorama — Vendor-neutral 3-Tier Website Architecture.
 * Built strictly from core isometric-kit primitives and live `--iso-*` tokens,
 * with synchronized flow-step highlighting across both Light and Dark layers.
 */
export function buildHeroDioramaSVG({ idPrefix = "hero-iso", theme = null } = {}) {
  // Architectural coordinates aligned to the 30° isometric grid, with a gentle
  // stair-step diagonal so the 3-tier system fills the 16:9.8 stage generously and
  // the default 50% Light/Dark split lands cleanly in the open aisle between Web & App.
  const client = character({
    preset: "user",
    x: -134,
    y: 162,
    id: "hero-client",
    attrs: 'data-flow-role="node" data-flow-steps="all 1 4"',
  });

  const webTier = tierZoneMat({
    x: -74,
    y: 58,
    w: 72,
    d: 92,
    label: "WEB TIER",
    tone: "teal",
    id: "hero-tier-web",
    flowSteps: "all 1 2 4",
  });

  const appTier = tierZoneMat({
    x: 44,
    y: -16,
    w: 72,
    d: 140,
    label: "APP TIER",
    tone: "green",
    id: "hero-tier-app",
    flowSteps: "all 2 3 4",
  });

  const dataTier = tierZoneMat({
    x: 136,
    y: -56,
    w: 72,
    d: 140,
    label: "DATA TIER",
    tone: "blue",
    id: "hero-tier-data",
    flowSteps: "all 3 4",
  });

  const gateway = gatewaySolid({
    x: -60,
    y: 72,
    id: "hero-gateway",
    flowSteps: "all 1 2 4",
  });

  const app1 = serverRack({
    x: 62,
    y: -2,
    w: 32,
    d: 28,
    h: 62,
    units: 4,
    material: "metal",
    light: "green-top",
    id: "hero-app-1",
    attrs: 'data-flow-role="node" data-flow-steps="all 2 3 4"',
  });

  const app2 = serverRack({
    x: 62,
    y: 56,
    w: 32,
    d: 28,
    h: 62,
    units: 4,
    material: "metal",
    light: "teal-top",
    id: "hero-app-2",
    attrs: 'data-flow-role="node" data-flow-steps="all 2 3"',
  });

  const primaryDb = databaseSolid({
    x: 152,
    y: -42,
    id: "hero-db",
    flowSteps: "all 3 4",
  });

  const storage = storageSolid({
    x: 152,
    y: 20,
    id: "hero-storage",
    flowSteps: "all 3",
  });

  // Forward request arcs (visible in Overview + their active step).
  const edgeClientToWeb = arrow({
    from: [-122, 152, 28],
    to: [-60, 96, 22],
    lift: 14,
    gap: 12,
    flow: true,
    layer: "overlay",
    id: "edge-client-web",
    attrs: 'data-flow-role="edge" data-flow-steps="all 1"',
  });

  const edgeWebToApp1 = arrow({
    from: [-14, 82, 22],
    to: [62, 12, 32],
    lift: 15,
    gap: 12,
    flow: true,
    layer: "overlay",
    id: "edge-web-app1",
    attrs: 'data-flow-role="edge" data-flow-steps="all 2"',
  });

  const edgeWebToApp2 = arrow({
    from: [-14, 102, 22],
    to: [62, 70, 32],
    lift: 10,
    gap: 12,
    flow: true,
    layer: "overlay",
    id: "edge-web-app2",
    attrs: 'data-flow-role="edge" data-flow-steps="all 2"',
  });

  const edgeApp1ToDb = arrow({
    from: [94, 12, 34],
    to: [152, -21, 26],
    lift: 14,
    gap: 12,
    flow: true,
    layer: "overlay",
    id: "edge-app1-db",
    attrs: 'data-flow-role="edge" data-flow-steps="all 3"',
  });

  const edgeApp2ToDb = arrow({
    from: [94, 62, 30],
    to: [152, -14, 22],
    lift: 12,
    gap: 14,
    flow: true,
    layer: "overlay",
    id: "edge-app2-db",
    attrs: 'data-flow-role="edge" data-flow-steps="all 3"',
  });

  const edgeApp2ToStorage = arrow({
    from: [94, 74, 28],
    to: [152, 41, 22],
    lift: 12,
    gap: 12,
    flow: true,
    layer: "overlay",
    id: "edge-app2-storage",
    attrs: 'data-flow-role="edge" data-flow-steps="all 3"',
  });

  // Step 4 return-response path (right-to-left: Primary DB -> App 1 -> Gateway -> Client).
  const edgeReturnDbToApp = arrow({
    from: [152, -24, 34],
    to: [94, 8, 42],
    lift: 16,
    gap: 12,
    flow: true,
    layer: "overlay",
    id: "edge-return-db-app",
    attrs: 'data-flow-role="edge-only" data-flow-kind="return" data-flow-steps="4"',
  });

  const edgeReturnAppToWeb = arrow({
    from: [62, 8, 42],
    to: [-14, 80, 30],
    lift: 19,
    gap: 12,
    flow: true,
    layer: "overlay",
    id: "edge-return-app-web",
    attrs: 'data-flow-role="edge-only" data-flow-kind="return" data-flow-steps="4"',
  });

  const edgeReturnWebToClient = arrow({
    from: [-60, 90, 30],
    to: [-122, 150, 36],
    lift: 18,
    gap: 12,
    flow: true,
    layer: "overlay",
    id: "edge-return-web-client",
    attrs: 'data-flow-role="edge-only" data-flow-kind="return" data-flow-steps="4"',
  });

  // Step-specific floating accents (only revealed on their focused hop).
  const tlsLock = {
    ...padlock({ x: -98, y: 122, z: 38, scale: 0.62, locked: true, id: "hero-tls-lock" }),
    layer: "overlay",
    bob: true,
    attrs: 'data-flow-role="accent-only" data-flow-steps="1"',
  };

  const hop2Packet = {
    ...packet({ x: 16, y: 48, z: 38, s: 13, material: "teal", shadow: false, id: "hero-hop2-pkt" }),
    layer: "overlay",
    bob: true,
    attrs: 'data-flow-role="accent-only" data-flow-steps="2"',
  };

  const hop3Packet = {
    ...packet({ x: 118, y: -14, z: 38, s: 13, material: "yellow", shadow: false, id: "hero-hop3-pkt" }),
    layer: "overlay",
    bob: true,
    attrs: 'data-flow-role="accent-only" data-flow-steps="3"',
  };

  // Crisp upright pill labels for every node + step-only status pills.
  // Positioned cleanly outside floor-zone labels and clear of the 50% split handle.
  const pills = [
    pill({
      at: [-134, 162, 0],
      offset: [0, 26],
      text: "Client",
      icon: "user",
      id: "pill-client",
      attrs: 'data-flow-role="pill" data-flow-steps="all 1 4"',
    }),
    pill({
      at: [-14, 118, 0],
      offset: [10, 34],
      text: "Gateway",
      icon: "signal",
      id: "pill-gateway",
      attrs: 'data-flow-role="pill" data-flow-steps="all 1 2 4"',
    }),
    pill({
      at: [78, 12, 62],
      offset: [0, -21],
      text: "App 1",
      icon: "server",
      id: "pill-app1",
      attrs: 'data-flow-role="pill" data-flow-steps="all 2 3 4"',
    }),
    pill({
      at: [94, 84, 0],
      offset: [22, 32],
      text: "App 2",
      icon: "server",
      id: "pill-app2",
      attrs: 'data-flow-role="pill" data-flow-steps="all 2 3"',
    }),
    pill({
      at: [173, -21, 44],
      offset: [0, -21],
      text: "Primary DB",
      id: "pill-db",
      attrs: 'data-flow-role="pill" data-flow-steps="all 3 4"',
    }),
    pill({
      at: [194, 62, 0],
      offset: [16, 32],
      text: "Storage",
      icon: "packet",
      id: "pill-storage",
      attrs: 'data-flow-role="pill" data-flow-steps="all 3"',
    }),
    pill({
      at: [-134, 162, 52],
      offset: [0, -19],
      text: "HTTPS",
      icon: "lock",
      tone: "teal",
      id: "pill-https",
      attrs: 'data-flow-role="accent-only" data-flow-steps="1"',
    }),
    pill({
      at: [-134, 162, 52],
      offset: [0, -19],
      text: "200 OK",
      icon: "check",
      tone: "green",
      id: "pill-ok",
      attrs: 'data-flow-role="accent-only" data-flow-steps="4"',
    }),
  ];

  const items = [
    webTier,
    appTier,
    dataTier,
    client,
    gateway,
    app1,
    app2,
    primaryDb,
    storage,
    edgeClientToWeb,
    edgeWebToApp1,
    edgeWebToApp2,
    edgeApp1ToDb,
    edgeApp2ToDb,
    edgeApp2ToStorage,
    edgeReturnDbToApp,
    edgeReturnAppToWeb,
    edgeReturnWebToClient,
    tlsLock,
    hop2Packet,
    hop3Packet,
    ...pills,
  ];

  return toSVG(items, {
    padding: [30, 22, 26, 22],
    grid: true,
    gridStep: 26,
    background: true,
    idPrefix,
    theme,
    title: "3-Tier Website Architecture — Client, Web Gateway, App Cluster, Primary DB & Storage",
  });
}
