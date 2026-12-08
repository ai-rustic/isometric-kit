/**
 * Extensible Multi-Pack Registry for @ai-rustic/isometric-kit.
 *
 * Adding a new asset pack (e.g. GCP, Kubernetes, DevOps, Hardware, Office)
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
  ICONS,
  MATERIALS,
  THEMES,
  secureMessage,
  toSVG,
  roundedBox,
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

/** Dynamically build AWS pack items from live AWS_CATALOG + AWS_GROUPS. */
const AWS_GROUP_MAP = new Map(AWS_GROUPS.map((g) => [g.key, g]));

const AWS_ITEMS = Object.entries(AWS_CATALOG).map(([catalogName, factory]) => {
  const m = factory.meta;
  const group = AWS_GROUP_MAP.get(m.group);
  const exportName = EXPORT_NAME_BY_FN.get(factory) ?? catalogName;
  const descEn = AWS_DESC_EN[m.id] ?? m.desc;
  return {
    id: catalogName,
    pack: "aws",
    subgroup: m.group,
    subgroupLabel: group ? group.name : m.group,
    subgroupNo: group?.no ?? 0,
    name: m.name,
    desc: descEn,
    refersTo: m.refersTo,
    exportName,
    accent: `var(--iso-aws-${m.group}-top)`,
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
      "aws",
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

const AWS_GROUP_CATALOG = AWS_GROUPS.map((g) => ({
  ...g,
  count: awsServicesOf(g.key).length,
}));
const AWS_POPULATED_COUNT = AWS_GROUP_CATALOG.filter((g) => g.count > 0).length;

/**
 * Declarative Multi-Pack Registry.
 * Append future asset packs (GCP, Kubernetes, Networking, Hardware, etc.) here.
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
  {
    id: "aws",
    label: "AWS",
    shortLabel: "AWS",
    description: `Procedural 30° AWS service illustrations across ${AWS_POPULATED_COUNT} of ${AWS_GROUP_CATALOG.length} color-coded groups.`,
    accent: "var(--iso-aws-compute-top)",
    hasGroupPalette: true,
    paletteToggleLabel: `${AWS_GROUP_CATALOG.length}-group palette`,
    paletteDescription: `All ${AWS_GROUP_CATALOG.length} AWS catalog groups carry distinct pastel materials (ΔE76 ≥ 12). Select any populated group to filter.`,
    groupCatalog: AWS_GROUP_CATALOG,
    subgroups: AWS_GROUP_CATALOG.filter((g) => g.count > 0).map((g) => ({
      key: g.key,
      label: g.name,
      color: `var(--iso-aws-${g.key}-top)`,
      count: g.count,
    })),
    items: AWS_ITEMS,
  },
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
  {
    id: "aws",
    label: "AWS Group Palette",
    count: AWS_GROUPS.length,
    entries: AWS_GROUPS.map((g) => ({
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
  },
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
    padding: item.pack === "aws" ? 14 : 18,
    title: item.name,
    ...sceneOpts,
  });
}

/**
 * Clean, unobstructed Hero Showcase Diorama spanning multiple packs (Core + AWS).
 * Deliberately free of oversized floating pills so the split-curtain handle never collides.
 */
export function buildHeroDioramaSVG({ idPrefix = "hero-iso", theme = null } = {}) {
  const user = character({ preset: "user", x: -6, y: 146, id: "hero-user" });
  const rack = serverRack({ x: 64, y: 34, w: 36, d: 32, h: 78, id: "hero-rack" });
  const hq = bank({ x: 186, y: -42, w: 94, d: 70, sign: "ISO", id: "hero-bank" });
  const lam = kit.awsLambda({ x: 90, y: 136, id: "hero-lambda" });
  const eks = kit.awsEks({ x: 204, y: 92, id: "hero-eks" });
  const db = kit.awsRds ? kit.awsRds({ x: 188, y: 184, id: "hero-db" }) : packet({ x: 196, y: 190, s: 22, material: "purple" });
  const env = envelope({ x: 26, y: 102, z: 34, seal: true, shadow: false, id: "hero-env" });
  const lock = padlock({ x: 158, y: 136, z: 34, scale: 0.76, locked: true, id: "hero-lock" });

  const items = [
    user,
    rack,
    hq,
    lam,
    eks,
    db,
    { ...env, layer: "overlay", bob: true },
    { ...lock, layer: "overlay", bob: true },
    arrow({ from: [-6, 146, 28], to: [80, 66, 44], lift: 14, gap: 18, flow: true }),
    arrow({ from: [100, 50, 44], to: [188, 12, 34], lift: 14, gap: 18, flow: true }),
    arrow({ from: [118, 164, 24], to: [232, 120, 26], lift: 16, gap: 22, flow: true }),
    arrow({ from: [232, 120, 20], to: [216, 212, 20], lift: 12, gap: 22, flow: true }),
  ];

  return toSVG(items, {
    padding: [28, 30, 28, 30],
    grid: true,
    gridStep: 26,
    background: true,
    idPrefix,
    theme,
    title: "Multi-pack isometric-kit diorama",
  });
}
