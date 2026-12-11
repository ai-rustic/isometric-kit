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
  EMBEDDED_GROUPS,
  EMBEDDED_CATALOG,
  embeddedComponentsOf,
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
  wire,
  zone,
  badge,
  icon,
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

const GENERAL_MATERIAL_OPTIONS = Object.keys(MATERIALS).map((k) => ({ value: k, label: k }));
const PILL_TONE_OPTIONS = ["label", "teal", "yellow", "green", "purple", "red", "blue"].map((k) => ({ value: k, label: k }));
const ZONE_TONE_OPTIONS = ["teal", "green", "blue", "yellow", "purple", "red", "orange", "stone"].map((k) => ({ value: k, label: k }));
const LED_OPTIONS = ["green-top", "teal-top", "yellow-top", "red-top", "blue-top"].map((k) => ({ value: k, label: k }));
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

/** General (vendor-neutral) pack assets with interactive inspector controls. */
const GENERAL_ITEMS = [
  // Compute & Infra
  {
    id: "server-rack",
    pack: "general",
    subgroup: "compute",
    subgroupLabel: "Compute & Infra",
    name: "Server Rack",
    desc: "Multi-bay server cabinet with status LEDs",
    exportName: "serverRack",
    accent: "var(--iso-metal-top)",
    keywords: ["server", "rack", "cabinet", "infra", "compute", "may chu"],
    defaults: { units: 5, material: "metal", light: "green-top" },
    controls: [
      { key: "units", label: "Drive bays (units)", type: "range", min: 2, max: 7, step: 1 },
      { key: "material", label: "Cabinet material", type: "select", options: GENERAL_MATERIAL_OPTIONS },
      { key: "light", label: "Status LED", type: "select", options: LED_OPTIONS },
    ],
    renderItem: (opts) => serverRack(opts),
    snippet: (opts) => `import { toSVG, serverRack } from "@ai-rustic/isometric-kit";\n\nconst svg = toSVG(serverRack(${formatOpts(opts)}));`,
  },
  {
    id: "server",
    pack: "general",
    subgroup: "compute",
    subgroupLabel: "Compute & Infra",
    name: "Compute Node",
    desc: "Compact server blade for VMs or microservices",
    exportName: "server",
    accent: "var(--iso-teal-top)",
    keywords: ["server", "node", "vm", "compute", "microservice", "backend", "api", "host"],
    defaults: { material: "metal", accent: "teal", light: "green-top" },
    controls: [
      { key: "material", label: "Chassis material", type: "select", options: GENERAL_MATERIAL_OPTIONS },
      { key: "accent", label: "Top accent", type: "select", options: GENERAL_MATERIAL_OPTIONS },
      { key: "light", label: "Status LED", type: "select", options: LED_OPTIONS },
    ],
    renderItem: (opts) => server(opts),
    snippet: (opts) => `import { toSVG, server } from "@ai-rustic/isometric-kit";\n\nconst svg = toSVG(server(${formatOpts(opts)}));`,
  },
  {
    id: "container",
    pack: "general",
    subgroup: "compute",
    subgroupLabel: "Compute & Infra",
    name: "Container Pod",
    desc: "Corrugated container block for Docker or K8s workloads",
    exportName: "container",
    accent: "var(--iso-blue-top)",
    keywords: ["container", "docker", "pod", "kubernetes", "k8s", "workload", "compute"],
    defaults: { material: "blue" },
    controls: [
      { key: "material", label: "Container material", type: "select", options: GENERAL_MATERIAL_OPTIONS },
    ],
    renderItem: (opts) => container(opts),
    snippet: (opts) => `import { toSVG, container } from "@ai-rustic/isometric-kit";\n\nconst svg = toSVG(container(${formatOpts(opts)}));`,
  },
  {
    id: "cloud",
    pack: "general",
    subgroup: "compute",
    subgroupLabel: "Compute & Infra",
    name: "Cloud / Internet",
    desc: "Vendor-neutral cloud for Internet or external SaaS",
    exportName: "cloud",
    accent: "var(--iso-paperwhite-top)",
    keywords: ["cloud", "internet", "saas", "external", "wan", "network"],
    defaults: { material: "paperwhite" },
    controls: [
      { key: "material", label: "Cloud material", type: "select", options: GENERAL_MATERIAL_OPTIONS },
    ],
    renderItem: (opts) => cloud(opts),
    snippet: (opts) => `import { toSVG, cloud } from "@ai-rustic/isometric-kit";\n\nconst svg = toSVG(cloud(${formatOpts(opts)}));`,
  },
  {
    id: "bank",
    pack: "general",
    subgroup: "compute",
    subgroupLabel: "Compute & Infra",
    name: "Bank Building",
    desc: "Classical pillared building with gable roof",
    exportName: "bank",
    accent: "var(--iso-stone-top)",
    keywords: ["bank", "building", "institution", "enterprise", "architecture", "ngan hang"],
    defaults: { sign: "BANK", material: "stone", emblem: "yellow-top" },
    controls: [
      { key: "sign", label: "Facade sign", type: "text", maxLength: 10 },
      { key: "material", label: "Stone material", type: "select", options: GENERAL_MATERIAL_OPTIONS },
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
  // Networking
  {
    id: "gateway",
    pack: "general",
    subgroup: "networking",
    subgroupLabel: "Networking",
    name: "Gateway / Load Balancer",
    desc: "Traffic router and load balancer with split arrows",
    exportName: "gateway",
    accent: "var(--iso-teal-top)",
    keywords: ["gateway", "load balancer", "lb", "proxy", "nginx", "ingress", "router", "networking"],
    defaults: { material: "stone", accent: "teal" },
    controls: [
      { key: "material", label: "Body material", type: "select", options: GENERAL_MATERIAL_OPTIONS },
      { key: "accent", label: "Top accent", type: "select", options: GENERAL_MATERIAL_OPTIONS },
    ],
    renderItem: (opts) => gateway(opts),
    snippet: (opts) => `import { toSVG, gateway } from "@ai-rustic/isometric-kit";\n\nconst svg = toSVG(gateway(${formatOpts(opts)}));`,
  },
  {
    id: "firewall",
    pack: "general",
    subgroup: "networking",
    subgroupLabel: "Networking",
    name: "Firewall / WAF",
    desc: "Brick security barrier with shield emblem",
    exportName: "firewall",
    accent: "var(--iso-red-top)",
    keywords: ["firewall", "waf", "barrier", "security", "network", "filter", "tuong lua"],
    defaults: { material: "red" },
    controls: [
      { key: "material", label: "Brick material", type: "select", options: GENERAL_MATERIAL_OPTIONS },
    ],
    renderItem: (opts) => firewall(opts),
    snippet: (opts) => `import { toSVG, firewall } from "@ai-rustic/isometric-kit";\n\nconst svg = toSVG(firewall(${formatOpts(opts)}));`,
  },
  {
    id: "dns",
    pack: "general",
    subgroup: "networking",
    subgroupLabel: "Networking",
    name: "DNS / Signpost",
    desc: "Directional signpost for DNS or service discovery",
    exportName: "dns",
    accent: "var(--iso-purple-top)",
    keywords: ["dns", "domain", "routing", "discovery", "signpost", "networking"],
    defaults: { material: "purple", accent: "teal" },
    controls: [
      { key: "material", label: "Upper sign material", type: "select", options: GENERAL_MATERIAL_OPTIONS },
      { key: "accent", label: "Lower sign material", type: "select", options: GENERAL_MATERIAL_OPTIONS },
    ],
    renderItem: (opts) => dns(opts),
    snippet: (opts) => `import { toSVG, dns } from "@ai-rustic/isometric-kit";\n\nconst svg = toSVG(dns(${formatOpts(opts)}));`,
  },
  {
    id: "cdn",
    pack: "general",
    subgroup: "networking",
    subgroupLabel: "Networking",
    name: "CDN / Global Edge",
    desc: "Pedestal globe with connected edge PoP nodes",
    exportName: "cdn",
    accent: "var(--iso-teal-top)",
    keywords: ["cdn", "edge", "globe", "global", "pop", "network", "distribution"],
    defaults: { material: "teal", base: "stone" },
    controls: [
      { key: "material", label: "Globe material", type: "select", options: GENERAL_MATERIAL_OPTIONS },
      { key: "base", label: "Pedestal material", type: "select", options: GENERAL_MATERIAL_OPTIONS },
    ],
    renderItem: (opts) => cdn(opts),
    snippet: (opts) => `import { toSVG, cdn } from "@ai-rustic/isometric-kit";\n\nconst svg = toSVG(cdn(${formatOpts(opts)}));`,
  },
  // Data & Observability
  {
    id: "database",
    pack: "general",
    subgroup: "data",
    subgroupLabel: "Data & Ops",
    name: "Database",
    desc: "Stacked-platter SQL or NoSQL database cylinder",
    exportName: "database",
    accent: "var(--iso-blue-top)",
    keywords: ["database", "db", "sql", "postgres", "mysql", "nosql", "data", "co so du lieu"],
    defaults: { tiers: 3, material: "blue", light: "green-top" },
    controls: [
      { key: "tiers", label: "Platter tiers", type: "range", min: 2, max: 4, step: 1 },
      { key: "material", label: "Platter material", type: "select", options: GENERAL_MATERIAL_OPTIONS },
      { key: "light", label: "Active LED", type: "select", options: LED_OPTIONS },
    ],
    renderItem: (opts) => database(opts),
    snippet: (opts) => `import { toSVG, database } from "@ai-rustic/isometric-kit";\n\nconst svg = toSVG(database(${formatOpts(opts)}));`,
  },
  {
    id: "storage",
    pack: "general",
    subgroup: "data",
    subgroupLabel: "Data & Ops",
    name: "Object Storage",
    desc: "Slotted storage vault with tiled object grid top",
    exportName: "storage",
    accent: "var(--iso-yellow-top)",
    keywords: ["storage", "bucket", "blob", "files", "vault", "disk", "luu tru"],
    defaults: { material: "stone", accent: "yellow" },
    controls: [
      { key: "material", label: "Cabinet material", type: "select", options: GENERAL_MATERIAL_OPTIONS },
      { key: "accent", label: "Lid & drawers", type: "select", options: GENERAL_MATERIAL_OPTIONS },
    ],
    renderItem: (opts) => storage(opts),
    snippet: (opts) => `import { toSVG, storage } from "@ai-rustic/isometric-kit";\n\nconst svg = toSVG(storage(${formatOpts(opts)}));`,
  },
  {
    id: "cache",
    pack: "general",
    subgroup: "data",
    subgroupLabel: "Data & Ops",
    name: "In-Memory Cache",
    desc: "Fast RAM store module with lightning bolt badge",
    exportName: "cache",
    accent: "var(--iso-orange-top)",
    keywords: ["cache", "redis", "valkey", "memcached", "memory", "ram", "fast"],
    defaults: { material: "orange", accent: "yellow-top" },
    controls: [
      { key: "material", label: "Module material", type: "select", options: GENERAL_MATERIAL_OPTIONS },
      { key: "accent", label: "Bolt color", type: "select", options: LED_OPTIONS },
    ],
    renderItem: (opts) => cache(opts),
    snippet: (opts) => `import { toSVG, cache } from "@ai-rustic/isometric-kit";\n\nconst svg = toSVG(cache(${formatOpts(opts)}));`,
  },
  {
    id: "queue",
    pack: "general",
    subgroup: "data",
    subgroupLabel: "Data & Ops",
    name: "Message Queue",
    desc: "Channeled broker carrying ordered event blocks",
    exportName: "queue",
    accent: "var(--iso-purple-top)",
    keywords: ["queue", "broker", "kafka", "rabbitmq", "pubsub", "events", "async", "hang doi"],
    defaults: { count: 3, material: "stone", accent: "purple" },
    controls: [
      { key: "count", label: "Queued items", type: "range", min: 1, max: 4, step: 1 },
      { key: "material", label: "Channel material", type: "select", options: GENERAL_MATERIAL_OPTIONS },
      { key: "accent", label: "Message material", type: "select", options: GENERAL_MATERIAL_OPTIONS },
    ],
    renderItem: (opts) => queue(opts),
    snippet: (opts) => `import { toSVG, queue } from "@ai-rustic/isometric-kit";\n\nconst svg = toSVG(queue(${formatOpts(opts)}));`,
  },
  {
    id: "monitor",
    pack: "general",
    subgroup: "data",
    subgroupLabel: "Data & Ops",
    name: "Monitoring Dashboard",
    desc: "Observability screen with bars, sparkline, and logs",
    exportName: "monitor",
    accent: "var(--iso-green-top)",
    keywords: ["monitor", "observability", "metrics", "logs", "telemetry", "grafana", "dashboard", "giam sat"],
    defaults: { material: "charcoal", accent: "green-top" },
    controls: [
      { key: "material", label: "Bezel material", type: "select", options: GENERAL_MATERIAL_OPTIONS },
      { key: "accent", label: "Chart accent", type: "select", options: LED_OPTIONS },
    ],
    renderItem: (opts) => monitor(opts),
    snippet: (opts) => `import { toSVG, monitor } from "@ai-rustic/isometric-kit";\n\nconst svg = toSVG(monitor(${formatOpts(opts)}));`,
  },
  // Clients
  {
    id: "laptop",
    pack: "general",
    subgroup: "clients",
    subgroupLabel: "Clients",
    name: "Laptop",
    desc: "Open developer workstation or desktop client",
    exportName: "laptop",
    accent: "var(--iso-blue-top)",
    keywords: ["laptop", "desktop", "workstation", "developer", "client", "device", "may tinh"],
    defaults: { material: "metal", accent: "blue" },
    controls: [
      { key: "material", label: "Shell material", type: "select", options: GENERAL_MATERIAL_OPTIONS },
      { key: "accent", label: "Screen accent", type: "select", options: GENERAL_MATERIAL_OPTIONS },
    ],
    renderItem: (opts) => laptop(opts),
    snippet: (opts) => `import { toSVG, laptop } from "@ai-rustic/isometric-kit";\n\nconst svg = toSVG(laptop(${formatOpts(opts)}));`,
  },
  {
    id: "browser",
    pack: "general",
    subgroup: "clients",
    subgroupLabel: "Clients",
    name: "Web Browser",
    desc: "Standing browser window for web apps and SPAs",
    exportName: "browser",
    accent: "var(--iso-teal-top)",
    keywords: ["browser", "web", "frontend", "spa", "ui", "website", "trinh duyet"],
    defaults: { material: "paperwhite", accent: "teal" },
    controls: [
      { key: "material", label: "Window material", type: "select", options: GENERAL_MATERIAL_OPTIONS },
      { key: "accent", label: "Titlebar accent", type: "select", options: GENERAL_MATERIAL_OPTIONS },
    ],
    renderItem: (opts) => browser(opts),
    snippet: (opts) => `import { toSVG, browser } from "@ai-rustic/isometric-kit";\n\nconst svg = toSVG(browser(${formatOpts(opts)}));`,
  },
  {
    id: "mobile",
    pack: "general",
    subgroup: "clients",
    subgroupLabel: "Clients",
    name: "Mobile App",
    desc: "Upright smartphone representing iOS/Android clients",
    exportName: "mobile",
    accent: "var(--iso-blue-top)",
    keywords: ["mobile", "phone", "smartphone", "ios", "android", "app", "client", "dien thoai"],
    defaults: { material: "charcoal", accent: "blue" },
    controls: [
      { key: "material", label: "Chassis material", type: "select", options: GENERAL_MATERIAL_OPTIONS },
      { key: "accent", label: "Hero tile accent", type: "select", options: GENERAL_MATERIAL_OPTIONS },
    ],
    renderItem: (opts) => mobile(opts),
    snippet: (opts) => `import { toSVG, mobile } from "@ai-rustic/isometric-kit";\n\nconst svg = toSVG(mobile(${formatOpts(opts)}));`,
  },
  {
    id: "terminal",
    pack: "general",
    subgroup: "clients",
    subgroupLabel: "Clients",
    name: "CLI Terminal",
    desc: "Console window with prompt for DevOps and CI/CD",
    exportName: "terminal",
    accent: "var(--iso-green-top)",
    keywords: ["terminal", "cli", "console", "shell", "devops", "cicd", "script"],
    defaults: { material: "charcoal", accent: "green-top" },
    controls: [
      { key: "material", label: "Chassis material", type: "select", options: GENERAL_MATERIAL_OPTIONS },
      { key: "accent", label: "Prompt color", type: "select", options: LED_OPTIONS },
    ],
    renderItem: (opts) => terminal(opts),
    snippet: (opts) => `import { toSVG, terminal } from "@ai-rustic/isometric-kit";\n\nconst svg = toSVG(terminal(${formatOpts(opts)}));`,
  },
  // Characters
  {
    id: "character-user",
    pack: "general",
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
    pack: "general",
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
    pack: "general",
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
    pack: "general",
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
  // Messages & Security
  {
    id: "envelope",
    pack: "general",
    subgroup: "security",
    subgroupLabel: "Messages & Security",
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
    pack: "general",
    subgroup: "security",
    subgroupLabel: "Messages & Security",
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
    pack: "general",
    subgroup: "security",
    subgroupLabel: "Messages & Security",
    name: "Data Packet",
    desc: "Taped isometric parcel for network payloads",
    exportName: "packet",
    accent: "var(--iso-yellow-top)",
    opticalScale: 1.5,
    keywords: ["packet", "payload", "box", "network", "data", "goi tin"],
    defaults: { s: 18, material: "yellow" },
    controls: [
      { key: "s", label: "Cube size (s)", type: "range", min: 12, max: 30, step: 2 },
      { key: "material", label: "Material", type: "select", options: GENERAL_MATERIAL_OPTIONS },
    ],
    renderItem: (opts) => packet(opts),
    snippet: (opts) => `import { toSVG, packet } from "@ai-rustic/isometric-kit";\n\nconst svg = toSVG(packet(${formatOpts(opts)}));`,
  },
  {
    id: "padlock-locked",
    pack: "general",
    subgroup: "security",
    subgroupLabel: "Messages & Security",
    name: "Padlock (Locked)",
    desc: "Closed padlock representing encrypted state",
    exportName: "padlock",
    accent: "var(--iso-yellow-top)",
    opticalScale: 1.55,
    keywords: ["padlock", "lock", "security", "tls", "encrypted", "khoa"],
    defaults: { locked: true, material: "yellow" },
    controls: [
      { key: "locked", label: "Locked state", type: "toggle" },
      { key: "material", label: "Body material", type: "select", options: GENERAL_MATERIAL_OPTIONS },
    ],
    renderItem: (opts) => padlock(opts),
    snippet: (opts) => `import { toSVG, padlock } from "@ai-rustic/isometric-kit";\n\nconst svg = toSVG(padlock(${formatOpts(opts)}));`,
  },
  {
    id: "padlock-open",
    pack: "general",
    subgroup: "security",
    subgroupLabel: "Messages & Security",
    name: "Padlock (Open)",
    desc: "Unlocked shackle for decrypted or open state",
    exportName: "padlock",
    accent: "var(--iso-green-top)",
    opticalScale: 1.45,
    keywords: ["padlock", "unlock", "open", "decrypt", "mo khoa"],
    defaults: { locked: false, material: "yellow" },
    controls: [
      { key: "locked", label: "Locked state", type: "toggle" },
      { key: "material", label: "Body material", type: "select", options: GENERAL_MATERIAL_OPTIONS },
    ],
    renderItem: (opts) => padlock(opts),
    snippet: (opts) => `import { toSVG, padlock } from "@ai-rustic/isometric-kit";\n\nconst svg = toSVG(padlock(${formatOpts(opts)}));`,
  },
  {
    id: "key",
    pack: "general",
    subgroup: "security",
    subgroupLabel: "Messages & Security",
    name: "Crypto Key",
    desc: "Isometric key for API keys, JWTs, or TLS secrets",
    exportName: "key",
    accent: "var(--iso-yellow-top)",
    opticalScale: 1.4,
    keywords: ["key", "secret", "token", "jwt", "auth", "crypto", "kms", "chia khoa"],
    defaults: { material: "yellow" },
    controls: [
      { key: "material", label: "Key material", type: "select", options: GENERAL_MATERIAL_OPTIONS },
    ],
    renderItem: (opts) => key(opts),
    snippet: (opts) => `import { toSVG, key } from "@ai-rustic/isometric-kit";\n\nconst svg = toSVG(key(${formatOpts(opts)}));`,
  },
  {
    id: "shield",
    pack: "general",
    subgroup: "security",
    subgroupLabel: "Messages & Security",
    name: "Security Shield",
    desc: "Protective crest with checkmark for Auth or Zero Trust",
    exportName: "shield",
    accent: "var(--iso-green-top)",
    keywords: ["shield", "security", "auth", "guard", "zero trust", "protect", "khien"],
    defaults: { material: "green", accent: "paperwhite" },
    controls: [
      { key: "material", label: "Shield material", type: "select", options: GENERAL_MATERIAL_OPTIONS },
      { key: "accent", label: "Emblem material", type: "select", options: GENERAL_MATERIAL_OPTIONS },
    ],
    renderItem: (opts) => shield(opts),
    snippet: (opts) => `import { toSVG, shield } from "@ai-rustic/isometric-kit";\n\nconst svg = toSVG(shield(${formatOpts(opts)}));`,
  },
  {
    id: "file",
    pack: "general",
    subgroup: "security",
    subgroupLabel: "Messages & Security",
    name: "Document / File",
    desc: "Stacked sheet for configs, JSON payloads, or docs",
    exportName: "file",
    accent: "var(--iso-blue-top)",
    keywords: ["file", "document", "config", "json", "yaml", "artifact", "rag", "tai lieu"],
    defaults: { material: "paperwhite", accent: "blue" },
    controls: [
      { key: "material", label: "Paper material", type: "select", options: GENERAL_MATERIAL_OPTIONS },
      { key: "accent", label: "Header accent", type: "select", options: GENERAL_MATERIAL_OPTIONS },
    ],
    renderItem: (opts) => file(opts),
    snippet: (opts) => `import { toSVG, file } from "@ai-rustic/isometric-kit";\n\nconst svg = toSVG(file(${formatOpts(opts)}));`,
  },
  // Zones & Annotations
  {
    id: "zone",
    pack: "general",
    subgroup: "annotations",
    subgroupLabel: "Zones & Annotations",
    name: "Floor Zone Mat",
    desc: "Dashed isometric ground boundary for tiers, VPCs, or clusters",
    exportName: "zone",
    accent: "var(--iso-teal-top)",
    keywords: ["zone", "tier", "vpc", "subnet", "cluster", "boundary", "group", "mat", "vung"],
    defaults: { w: 96, d: 76, label: "WEB TIER", tone: "teal", dashed: true },
    controls: [
      { key: "label", label: "Corner label", type: "text", maxLength: 20 },
      { key: "tone", label: "Fill tone", type: "select", options: ZONE_TONE_OPTIONS },
      { key: "dashed", label: "Dashed border", type: "toggle" },
    ],
    renderItem: (opts) => zone(opts),
    snippet: (opts) => `import { toSVG, zone } from "@ai-rustic/isometric-kit";\n\nconst svg = toSVG(zone(${formatOpts(opts)}));`,
  },
  {
    id: "label-pill",
    pack: "general",
    subgroup: "annotations",
    subgroupLabel: "Zones & Annotations",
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
    pack: "general",
    subgroup: "annotations",
    subgroupLabel: "Zones & Annotations",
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
    id: "step-badge",
    pack: "general",
    subgroup: "annotations",
    subgroupLabel: "Zones & Annotations",
    name: "Step Badge",
    desc: "Circular numbered callout badge for flow sequences",
    exportName: "badge",
    accent: "var(--iso-yellow-top)",
    opticalScale: 1.35,
    keywords: ["badge", "step", "number", "callout", "sequence", "annotation"],
    defaults: { text: "1", tone: "yellow" },
    controls: [
      { key: "text", label: "Badge text", type: "text", maxLength: 3 },
      { key: "tone", label: "Fill tone", type: "select", options: PILL_TONE_OPTIONS },
    ],
    renderItem: (opts) => badge({ at: [0, 0, 0], ...opts }),
    snippet: (opts) => {
      const inner = formatOpts(opts);
      const rest = inner ? `, ${inner.slice(2, -2)}` : "";
      return `import { toSVG, badge } from "@ai-rustic/isometric-kit";\n\nconst svg = toSVG(badge({ at: [0, 0, 0]${rest} }));`;
    },
  },
  {
    id: "dashed-arrow",
    pack: "general",
    subgroup: "annotations",
    subgroupLabel: "Zones & Annotations",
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
  ...[
    ["male-female", "green", "Golden pin on one end, socket on the other: board pin to breadboard"],
    ["male-male", "blue", "Golden pin on both ends: breadboard to breadboard or socket"],
    ["female-female", "red", "Socket on both ends: slips over the pins of two parts"],
  ].map(([ends, tone, desc]) => ({
    id: `jumper-wire-${ends}`,
    pack: "general",
    subgroup: "annotations",
    subgroupLabel: "Zones & Annotations",
    name: `Jumper Wire (${ends.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join("–")})`,
    desc,
    exportName: "wire",
    accent: `var(--iso-${tone}-top)`,
    keywords: ["wire", "jumper", "cable", "pin", "connection", "dupont", ends],
    defaults: { lift: 12, tone },
    controls: [
      { key: "lift", label: "Arch lift (z)", type: "range", min: -12, max: 32, step: 2 },
      { key: "tone", label: "Color", type: "select", options: GENERAL_MATERIAL_OPTIONS },
    ],
    renderItem: (opts) => wire({ from: [0, 0, 0], to: [64, 0, 0], ends, lift: opts.lift ?? 12, tone: opts.tone ?? tone }),
    snippet: (opts) =>
      `import { toSVG, wire } from "@ai-rustic/isometric-kit";\n\nconst svg = toSVG(\n  wire({ from: [0, 0, 0], to: [64, 0, 0], ends: "${ends}", lift: ${opts.lift ?? 12}, tone: ${JSON.stringify(opts.tone ?? tone)} })\n);`,
  })),
];

/**
 * Showcase items of a pack built with the shared kit, from its live catalog
 * and groups. `descOf(meta)` gives the English description, `domain` is a
 * search word that fits the whole pack. Hardware packs also give the real part
 * and the pins of each item.
 */
function serviceItems({ pack, catalog, groups, descOf, domain = "cloud" }) {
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
      part: m.part ?? null,
      pins: m.pins ?? null,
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
        domain,
        m.part ?? "",
        ...(m.keywords ?? []),
        ...(m.pins ?? []).map((p) => p.id),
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
const EMBEDDED_ITEMS = serviceItems({ pack: "embedded", catalog: EMBEDDED_CATALOG, groups: EMBEDDED_GROUPS, descOf: (m) => m.desc, domain: "electronics" });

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
  db: { label: "Database", desc: "Stacked cylinder database glyph" },
  cloud: { label: "Cloud", desc: "Cloud outline for remote services" },
  code: { label: "Code", desc: "Angle brackets glyph for source code" },
  globe: { label: "Globe", desc: "Network or global Internet glyph" },
  shield: { label: "Shield", desc: "Security shield glyph for protection" },
  queue: { label: "Queue", desc: "Buffered message queue glyph" },
  mobile: { label: "Mobile", desc: "Smartphone glyph for mobile clients" },
  laptop: { label: "Laptop", desc: "Laptop glyph for desktop clients" },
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

/** Pack descriptor of a pack built with the shared kit: tab, group filter and palette text. */
function servicePackEntry({ id, label, items, groups, servicesOf, accent, paletteNote, noun = "service" }) {
  const groupCatalog = groups.map((g) => ({ ...g, count: servicesOf(g.key).length }));
  const populated = groupCatalog.filter((g) => g.count > 0);
  return {
    id,
    label,
    shortLabel: label,
    description: `Procedural 30° ${label} ${noun} illustrations across ${populated.length} of ${groupCatalog.length} color-coded groups.`,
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
    id: "general",
    label: "General",
    shortLabel: "General",
    description: "Vendor-neutral system architecture blocks: servers, networking, databases, clients, characters, security props, zones, and annotations.",
    accent: "var(--iso-teal-top)",
    subgroups: [
      { key: "compute", label: "Compute & Infra", count: GENERAL_ITEMS.filter((i) => i.subgroup === "compute").length },
      { key: "networking", label: "Networking", count: GENERAL_ITEMS.filter((i) => i.subgroup === "networking").length },
      { key: "data", label: "Data & Ops", count: GENERAL_ITEMS.filter((i) => i.subgroup === "data").length },
      { key: "clients", label: "Clients", count: GENERAL_ITEMS.filter((i) => i.subgroup === "clients").length },
      { key: "characters", label: "Characters", count: GENERAL_ITEMS.filter((i) => i.subgroup === "characters").length },
      { key: "security", label: "Messages & Security", count: GENERAL_ITEMS.filter((i) => i.subgroup === "security").length },
      { key: "annotations", label: "Zones & Annotations", count: GENERAL_ITEMS.filter((i) => i.subgroup === "annotations").length },
    ],
    items: GENERAL_ITEMS,
  },
  servicePackEntry({ id: "aws", label: "AWS", items: AWS_ITEMS, groups: AWS_GROUPS, servicesOf: awsServicesOf, accent: "var(--iso-aws-compute-top)" }),
  servicePackEntry({ id: "azure", label: "Azure", items: AZURE_ITEMS, groups: AZURE_GROUPS, servicesOf: azureServicesOf, accent: "var(--iso-aws-storage-top)",
    paletteNote: " Groups with an AWS counterpart share its material." }),
  servicePackEntry({ id: "gcp", label: "Google Cloud", items: GCP_ITEMS, groups: GCP_GROUPS, servicesOf: gcpServicesOf, accent: "var(--iso-aws-migration-top)",
    paletteNote: " Each group shares the material of its AWS counterpart." }),
  servicePackEntry({ id: "embedded", label: "Embedded", items: EMBEDDED_ITEMS, groups: EMBEDDED_GROUPS, servicesOf: embeddedComponentsOf, accent: "var(--iso-aws-healthcare-top)", noun: "component" }),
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
        shortLabel: "1 · Compose",
        title: "User composes a request",
        text: "The user asks the bank for their account balance. In plaintext, anyone intercepting the message can read it.",
      },
      {
        shortLabel: "2 · Encrypt",
        title: "Encrypted in transit",
        text: "The envelope is locked before crossing the server. The eavesdropper captures a copy but sees only ciphertext noise.",
      },
      {
        shortLabel: "3 · Unlock",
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

/**
 * Flow steps for the Interactive Step Scenes section (Event-Driven Architecture).
 * Synced across both Light and Dark SVG layers via `data-active-step`.
 */
export const SCENE_FLOW_STEPS = [
  {
    id: "all",
    shortLabel: "Overview",
    caption: "Event-driven API pipeline — Web App → WAF & Gateway → Order API & Cache → Queue & Orders DB",
  },
  {
    id: "1",
    shortLabel: "1 · Edge",
    caption: "Web App opens an HTTPS request inspected by WAF and routed through API Gateway",
  },
  {
    id: "2",
    shortLabel: "2 · Service",
    caption: "API Gateway forwards the request to Order API, which reads hot state from In-Memory Cache",
  },
  {
    id: "3",
    shortLabel: "3 · Events",
    caption: "Order API publishes an async event to Message Queue and persists the record to Orders DB",
  },
  {
    id: "4",
    shortLabel: "4 · Response",
    caption: "Confirmed 200 OK response streams back through API Gateway to the Web App",
  },
];

/**
 * Interactive Step Scene Diorama — Event-Driven Order Architecture.
 * Composed entirely from General pack assets (`browser`, `firewall`, `gateway`,
 * `container`, `cache`, `queue`, `database`, `zone`, `arrow`, `pill`, `padlock`, `packet`).
 */
export function buildEventSceneSVG({ idPrefix = "scene-iso", theme = null } = {}) {
  const webApp = browser({
    x: -148,
    y: 142,
    material: "paperwhite",
    accent: "teal",
    id: "scene-webapp",
    attrs: 'data-flow-role="node" data-flow-steps="all 1 4"',
  });

  const edgeZone = zone({
    x: -78,
    y: 42,
    w: 76,
    d: 108,
    label: "EDGE TIER",
    tone: "purple",
    id: "scene-zone-edge",
    attrs: 'data-flow-role="tier" data-flow-steps="all 1 2 4"',
  });

  const serviceZone = zone({
    x: 52,
    y: -26,
    w: 78,
    d: 148,
    label: "SERVICES",
    tone: "teal",
    id: "scene-zone-services",
    attrs: 'data-flow-role="tier" data-flow-steps="all 2 3 4"',
  });

  const dataZone = zone({
    x: 148,
    y: -62,
    w: 78,
    d: 148,
    label: "DATA & QUEUE",
    tone: "orange",
    id: "scene-zone-data",
    attrs: 'data-flow-role="tier" data-flow-steps="all 3"',
  });

  const wafNode = firewall({
    x: -64,
    y: 112,
    material: "red",
    id: "scene-waf",
    attrs: 'data-flow-role="node" data-flow-steps="all 1"',
  });

  const apiGateway = gateway({
    x: -63,
    y: 52,
    material: "stone",
    accent: "purple",
    id: "scene-gateway",
    attrs: 'data-flow-role="node" data-flow-steps="all 1 2 4"',
  });

  const orderApi = container({
    x: 67,
    y: -8,
    material: "blue",
    id: "scene-order-api",
    attrs: 'data-flow-role="node" data-flow-steps="all 2 3 4"',
  });

  const cacheNode = cache({
    x: 69,
    y: 54,
    material: "orange",
    accent: "yellow-top",
    id: "scene-cache",
    attrs: 'data-flow-role="node" data-flow-steps="all 2"',
  });

  const queueNode = queue({
    x: 161,
    y: -44,
    count: 3,
    material: "stone",
    accent: "purple",
    id: "scene-queue",
    attrs: 'data-flow-role="node" data-flow-steps="all 3"',
  });

  const ordersDb = database({
    x: 166,
    y: 18,
    tiers: 3,
    material: "blue",
    light: "green-top",
    id: "scene-db",
    attrs: 'data-flow-role="node" data-flow-steps="all 3"',
  });

  // Forward request & event arrows
  const edgeWebToWaf = arrow({
    from: [-104, 142, 24],
    to: [-60, 122, 22],
    lift: 14,
    gap: 10,
    flow: true,
    layer: "overlay",
    id: "scene-edge-web-waf",
    attrs: 'data-flow-role="edge" data-flow-steps="all 1"',
  });

  const edgeWafToGw = arrow({
    from: [-40, 112, 26],
    to: [-40, 96, 26],
    lift: 10,
    gap: 4,
    flow: true,
    layer: "overlay",
    id: "scene-edge-waf-gw",
    attrs: 'data-flow-role="edge" data-flow-steps="all 1"',
  });

  const edgeGwToApi = arrow({
    from: [-17, 68, 26],
    to: [68, 8, 22],
    lift: 16,
    gap: 12,
    flow: true,
    layer: "overlay",
    id: "scene-edge-gw-api",
    attrs: 'data-flow-role="edge" data-flow-steps="all 2"',
  });

  const edgeApiToCache = arrow({
    from: [91, 20, 20],
    to: [91, 56, 20],
    lift: 10,
    gap: 8,
    flow: true,
    layer: "overlay",
    id: "scene-edge-api-cache",
    attrs: 'data-flow-role="edge" data-flow-steps="all 2"',
  });

  const edgeApiToQueue = arrow({
    from: [115, 2, 22],
    to: [164, -30, 18],
    lift: 15,
    gap: 10,
    flow: true,
    layer: "overlay",
    id: "scene-edge-api-queue",
    attrs: 'data-flow-role="edge" data-flow-steps="all 3"',
  });

  const edgeQueueToDb = arrow({
    from: [186, -18, 16],
    to: [186, 20, 34],
    lift: 12,
    gap: 8,
    flow: true,
    layer: "overlay",
    id: "scene-edge-queue-db",
    attrs: 'data-flow-role="edge" data-flow-steps="all 3"',
  });

  // Return response arrows (Step 4 only)
  const edgeReturnApiToGw = arrow({
    from: [68, 12, 24],
    to: [-17, 72, 28],
    lift: 22,
    gap: 12,
    flow: true,
    layer: "overlay",
    id: "scene-edge-return-api-gw",
    attrs: 'data-flow-role="edge-only" data-flow-kind="return" data-flow-steps="4"',
  });

  const edgeReturnGwToWeb = arrow({
    from: [-60, 82, 28],
    to: [-112, 140, 32],
    lift: 22,
    gap: 12,
    flow: true,
    layer: "overlay",
    id: "scene-edge-return-gw-web",
    attrs: 'data-flow-role="edge-only" data-flow-kind="return" data-flow-steps="4"',
  });

  // Floating step-only accents
  const edgeLock = {
    ...padlock({ x: -94, y: 128, z: 34, scale: 0.62, locked: true, id: "scene-tls-lock" }),
    layer: "overlay",
    bob: true,
    attrs: 'data-flow-role="accent-only" data-flow-steps="1"',
  };

  const svcPacket = {
    ...packet({ x: 22, y: 36, z: 36, s: 13, material: "teal", shadow: false, id: "scene-svc-pkt" }),
    layer: "overlay",
    bob: true,
    attrs: 'data-flow-role="accent-only" data-flow-steps="2"',
  };

  const evtPacket = {
    ...packet({ x: 132, y: -20, z: 34, s: 13, material: "yellow", shadow: false, id: "scene-evt-pkt" }),
    layer: "overlay",
    bob: true,
    attrs: 'data-flow-role="accent-only" data-flow-steps="3"',
  };

  const pills = [
    pill({
      at: [-126, 150, 0],
      offset: [0, 26],
      text: "Web App",
      icon: "laptop",
      id: "scene-pill-web",
      attrs: 'data-flow-role="pill" data-flow-steps="all 1 4"',
    }),
    pill({
      at: [-40, 128, 0],
      offset: [14, 28],
      text: "WAF",
      icon: "shield",
      id: "scene-pill-waf",
      attrs: 'data-flow-role="pill" data-flow-steps="all 1"',
    }),
    pill({
      at: [-40, 52, 28],
      offset: [-6, -24],
      text: "API Gateway",
      icon: "signal",
      id: "scene-pill-gw",
      attrs: 'data-flow-role="pill" data-flow-steps="all 1 2 4"',
    }),
    pill({
      at: [91, -8, 26],
      offset: [0, -24],
      text: "Order API",
      icon: "code",
      id: "scene-pill-api",
      attrs: 'data-flow-role="pill" data-flow-steps="all 2 3 4"',
    }),
    pill({
      at: [91, 82, 0],
      offset: [22, 28],
      text: "Cache",
      icon: "signal",
      id: "scene-pill-cache",
      attrs: 'data-flow-role="pill" data-flow-steps="all 2"',
    }),
    pill({
      at: [187, -44, 20],
      offset: [0, -24],
      text: "Event Queue",
      icon: "queue",
      id: "scene-pill-queue",
      attrs: 'data-flow-role="pill" data-flow-steps="all 3"',
    }),
    pill({
      at: [187, 60, 0],
      offset: [14, 32],
      text: "Orders DB",
      icon: "db",
      id: "scene-pill-db",
      attrs: 'data-flow-role="pill" data-flow-steps="all 3"',
    }),
    pill({
      at: [-126, 146, 36],
      offset: [0, -20],
      text: "HTTPS",
      icon: "lock",
      tone: "teal",
      id: "scene-pill-https",
      attrs: 'data-flow-role="accent-only" data-flow-steps="1"',
    }),
    pill({
      at: [-126, 146, 36],
      offset: [0, -20],
      text: "200 OK",
      icon: "check",
      tone: "green",
      id: "scene-pill-ok",
      attrs: 'data-flow-role="accent-only" data-flow-steps="4"',
    }),
  ];

  return toSVG(
    [
      edgeZone,
      serviceZone,
      dataZone,
      webApp,
      wafNode,
      apiGateway,
      orderApi,
      cacheNode,
      queueNode,
      ordersDb,
      edgeWebToWaf,
      edgeWafToGw,
      edgeGwToApi,
      edgeApiToCache,
      edgeApiToQueue,
      edgeQueueToDb,
      edgeReturnApiToGw,
      edgeReturnGwToWeb,
      edgeLock,
      svcPacket,
      evtPacket,
      ...pills,
    ],
    {
      padding: [30, 22, 26, 22],
      grid: true,
      gridStep: 26,
      background: true,
      idPrefix,
      theme,
      title: "Event-Driven API Architecture — Web App, WAF, API Gateway, Order API, Cache, Event Queue & Orders DB",
    },
  );
}

/** Registered interactive step scenes (append new scenes here as the kit grows). */
export const SCENES = [
  {
    id: "event-driven",
    name: "Event-Driven API Flow",
    subtitle: "Multi-tier flow with General pack assets, floor zones, and live Light/Dark tokens.",
    exportName: "toSVG",
    def: buildSecureMessageEn(),
    snippet: `import { toSVG } from "@ai-rustic/isometric-kit/core";\nimport { browser, gateway, container, database, zone }\n  from "@ai-rustic/isometric-kit/general";\n\nconst svg = toSVG([\n  zone({ x: 52, y: -26, w: 78, d: 148 }),\n  browser({ x: -148, y: 142 }),\n  gateway({ x: -63, y: 52, accent: "purple" }),\n  container({ x: 67, y: -8 }),\n  database({ x: 166, y: 18 }),\n], { grid: true, background: true });`,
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
  groupPalette("embedded", "Embedded Group Palette", EMBEDDED_GROUPS),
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

/** Dot colour per pin kind. */
export const PIN_TONES = { power: "red-top", ground: "ink", signal: "aws-migration-top", passive: "metal-right" };

/**
 * A dot on every key pin of a scene item, for the inspector preview only. A
 * hollow dot is a pin hidden below its own part.
 */
function pinDots(sceneItem) {
  return {
    layer: "overlay",
    bounds: (ctx) => { const [x, y] = ctx.P(...kit.pinAt(sceneItem, sceneItem.pins[0].id)); return [x, y, x, y]; },
    render: (ctx) => sceneItem.pins.map((p) => {
      const [x, y] = ctx.P(...kit.pinAt(sceneItem, p.id)), tone = PIN_TONES[p.kind];
      return `<circle class="pin-dot" cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="1.5" ${ctx.paint(p.under ? { stroke: tone, sw: 1.2 } : { fill: tone, stroke: "paper", sw: 0.8 })}><title>${kit.esc(p.id)}</title></circle>`;
    }).join(""),
  };
}

/** Render an asset item to SVG (either CSS-variable themed or static hex). `showPins` marks its pins. */
export function renderAssetSVG(item, opts = {}, { showPins = false, ...sceneOpts } = {}) {
  if (item.isIcon && !sceneOpts.asPill) {
    return iconStandaloneSVG(item.iconKey, { size: sceneOpts.iconSize ?? 44, theme: sceneOpts.theme ?? null });
  }
  const merged = { ...(item.defaults ?? {}), ...opts };
  const built = [item.renderItem(merged)].flat();
  const withPins = showPins && built.find((it) => it.pins?.length);
  return toSVG(withPins ? [...built, pinDots(withPins)] : built, {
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

/**
 * Hero Showcase Diorama — Vendor-neutral 3-Tier Website Architecture.
 * Built directly from General isometric-kit assets and live `--iso-*` tokens,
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

  const webTier = zone({
    x: -74,
    y: 58,
    w: 72,
    d: 92,
    label: "WEB TIER",
    tone: "teal",
    id: "hero-tier-web",
    attrs: 'data-flow-role="tier" data-flow-steps="all 1 2 4"',
  });

  const appTier = zone({
    x: 44,
    y: -16,
    w: 72,
    d: 140,
    label: "APP TIER",
    tone: "green",
    id: "hero-tier-app",
    attrs: 'data-flow-role="tier" data-flow-steps="all 2 3 4"',
  });

  const dataTier = zone({
    x: 136,
    y: -56,
    w: 72,
    d: 140,
    label: "DATA TIER",
    tone: "blue",
    id: "hero-tier-data",
    attrs: 'data-flow-role="tier" data-flow-steps="all 3 4"',
  });

  const gatewayNode = gateway({
    x: -60,
    y: 72,
    id: "hero-gateway",
    attrs: 'data-flow-role="node" data-flow-steps="all 1 2 4"',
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

  const primaryDb = database({
    x: 152,
    y: -42,
    id: "hero-db",
    attrs: 'data-flow-role="node" data-flow-steps="all 3 4"',
  });

  const storageNode = storage({
    x: 152,
    y: 20,
    id: "hero-storage",
    attrs: 'data-flow-role="node" data-flow-steps="all 3"',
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
    gatewayNode,
    app1,
    app2,
    primaryDb,
    storageNode,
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
