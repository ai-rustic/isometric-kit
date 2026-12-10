import { test } from "node:test";
import assert from "node:assert/strict";
import {
  GCP_GROUPS, GCP_SERVICES, GCP_CATALOG, AWS_CATALOG, AZURE_CATALOG, GROUP_MATERIALS,
  gcpAssetSVG, gcpServicesOf, gcpGroup, gcpComputeEngine, awsEc2, azureVirtualMachines, toSVG, themeCSS,
} from "../src/index.js";

// The Google Cloud catalog of COMP-964, by group, in order. Sources, read 10/12/2026:
// cloud.google.com/products and docs.cloud.google.com/docs/product-list, without the services whose
// shutdown is announced in their documentation or release notes.
const CATALOG = {
  "ai-machine-learning": [
    "Gemini platform", "Gemini for business", "Gemini for customer experience", "Customer Experience Agent Studio",
    "Model Garden", "Agent Search", "Gemini Cloud Assist", "Conversational Agents (Dialogflow CX)", "Dialogflow ES",
    "Agent Assist", "Customer Experience Insights", "Contact Center as a Service", "Speech-to-Text", "Text-to-Speech",
    "Cloud Translation", "Cloud Vision API", "Cloud Natural Language", "Document AI", "Enterprise Knowledge Graph",
    "Cloud TPU", "Colab Enterprise", "Deep Learning Containers", "Deep Learning VM Images",
  ],
  compute: [
    "Compute Engine", "Cloud GPUs", "Spot VMs", "Sole-tenant nodes", "Bare Metal Solution", "Batch",
    "Google Cloud VMware Engine", "AI Hypercomputer", "Cluster Director", "Cluster Toolkit", "Capacity Planner",
    "VM Manager", "Shielded VM", "Container-Optimized OS", "Oracle on Google Cloud Compute", "Workload Manager",
  ],
  containers: [
    "Google Kubernetes Engine (GKE)", "Backup for GKE", "Cluster Services for OpenShift", "Knative serving",
    "Buildpacks",
  ],
  "data-analytics": [
    "BigQuery", "Looker", "Data Studio", "Dataflow", "Pub/Sub", "Managed Service for Apache Spark",
    "Managed Service for Apache Airflow", "Managed Service for Apache Kafka", "Lakehouse", "Knowledge Catalog",
    "Cloud Data Fusion", "Dataform", "Datastream", "Cortex Framework", "Data Agent Kit", "Orchestration Pipelines",
    "Blockchain Analytics", "Manufacturing Data Engine",
  ],
  databases: [
    "AlloyDB for PostgreSQL", "AlloyDB Omni", "Cloud SQL", "Spanner", "Spanner Omni", "Firestore", "Bigtable",
    "Memorystore", "Database Center",
  ],
  "developer-tools": [
    "Artifact Registry", "Artifact Analysis", "Cloud Build", "Cloud Deploy", "Cloud Code", "Google Cloud SDK",
    "Google Cloud CLI", "Cloud Workstations", "Infrastructure Manager", "Secure Source Manager", "Developer Connect",
    "Developer Device Platform", "Application Design Center", "App Hub", "Service Infrastructure",
    "Software supply chain security",
  ],
  "hybrid-multicloud": [
    "Google Distributed Cloud connected", "Google Distributed Cloud air-gapped",
    "Google Distributed Cloud software only", "GKE Multi-Cloud", "Cloud Service Mesh", "Service Directory",
    "Cloud Location Finder", "Config Controller", "Config Sync",
  ],
  "industry-specific": [
    "Anti Money Laundering AI", "Cloud Healthcare API", "Device Connect for Fitbit", "AI Commerce Search",
    "Vision API Product Search", "Cloud Talent Solution", "Telecom Network Automation", "Telecom Data Fabric",
  ],
  integration: [
    "Application Integration", "Integration Connectors", "Workflows", "Apigee API Management", "Cloud Tasks",
    "Cloud Scheduler", "Eventarc",
  ],
  management: [
    "Google Cloud console", "Cloud Shell", "Cloud Endpoints", "Cloud APIs", "Service Catalog", "Cloud Billing",
    "Carbon Footprint", "Config Connector", "Recommender", "Cloud Hub", "Google Cloud Marketplace", "Service Usage",
    "App Optimize API",
  ],
  "maps-geospatial": [
    "Earth Engine", "Google Maps Platform",
  ],
  "media-services": [
    "Live Stream API", "Transcoder API", "Video Stitcher API",
  ],
  migration: [
    "Migration Center", "Migrate to Virtual Machines", "Migrate to Containers", "Database Migration Service",
    "Storage Transfer Service", "Transfer Appliance", "Google Cloud Modernization Hub", "Mainframe Connector",
    "Mainframe Assessment Tool", "Dual Run",
  ],
  networking: [
    "Virtual Private Cloud (VPC)", "Cloud Load Balancing", "Google Cloud Armor", "Cloud CDN", "Media CDN", "Cloud DNS",
    "Cloud Domains", "Cloud NAT", "Cloud Interconnect", "Cloud VPN", "Cloud Router", "Network Connectivity Center",
    "Network Intelligence Center", "Network Service Tiers", "Private Service Connect", "Cloud Number Registry",
    "Data Transfer Essentials", "Service Extensions", "Cloud NGFW", "Cloud IDS", "Network Security Integration",
    "Secure Access Connect", "Secure Web Proxy", "VPC Service Controls",
  ],
  operations: [
    "Google Cloud Observability", "Cloud Logging", "Cloud Monitoring", "Error Reporting",
    "Managed Service for Prometheus", "Cloud Trace", "Cloud Profiler", "Cloud Quotas",
  ],
  productivity: [
    "AppSheet", "Google Workspace", "Cloud Identity", "Chrome Enterprise",
  ],
  "security-identity": [
    "Identity and Access Management (IAM)", "Identity Platform", "Identity-Aware Proxy",
    "Managed Service for Microsoft Active Directory", "Access Context Manager", "Access Approval",
    "Access Transparency", "Policy Intelligence", "Organization Policy Service", "Resource Manager",
    "Cloud Asset Inventory", "Security Command Center", "Google Security Operations", "Google Threat Intelligence",
    "Mandiant Managed Defense", "Mandiant Incident Response", "Mandiant Consulting", "Cloud Key Management Service",
    "Secret Manager", "Certificate Authority Service", "Certificate Manager", "Confidential Computing",
    "Sensitive Data Protection", "Model Armor", "Binary Authorization", "Assured Open Source Software",
    "Google Cloud Fraud Defense", "Web Risk", "Chrome Enterprise Premium", "Assured Workloads",
    "Data Boundary by Partners", "Audit Manager", "Cyber Insurance Hub", "Advisory Notifications",
    "Personalized Service Health", "Unified Maintenance",
  ],
  serverless: [
    "Cloud Run", "Cloud Run functions", "App Engine", "API Gateway",
  ],
  storage: [
    "Cloud Storage", "Persistent Disk", "Google Cloud Hyperdisk", "Local SSD", "Filestore",
    "Google Cloud Managed Lustre", "Google Cloud NetApp Volumes", "Cloud Storage for Firebase", "Backup and DR Service",
    "Cloud FTP",
  ],
};

/** The drawing alone: no item id, no pack attributes, no item class. */
const drawing = (make) => toSVG(make({ id: "x" }), { idPrefix: "t", theme: "light" }).replace(/<g class="iso-item[^>]*>/, "<g>");

test("there are 19 groups, numbered 1..19, each with its own colour", () => {
  assert.deepEqual(GCP_GROUPS.map((g) => g.no), GCP_GROUPS.map((_, i) => i + 1));
  assert.equal(GCP_GROUPS.length, 19);
  assert.equal(new Set(GCP_GROUPS.map((g) => g.key)).size, 19);
  assert.equal(new Set(GCP_GROUPS.map((g) => g.material)).size, 19);
  for (const g of GCP_GROUPS) {
    assert.equal(g.color, GROUP_MATERIALS[g.material], g.key);
    assert.match(themeCSS(), new RegExp(`--iso-${g.material}-top:`));
  }
  assert.throws(() => gcpGroup("nope"), /Unknown Google Cloud group/);
});

test("every service of the catalog has an asset, in catalog order", () => {
  assert.deepEqual(Object.keys(CATALOG), GCP_GROUPS.map((g) => g.key));
  for (const [key, names] of Object.entries(CATALOG)) {
    const list = gcpServicesOf(key);
    assert.deepEqual(list.map((m) => m.meta.name), names, key);
    for (const make of list) assert.equal(make.meta.group, key);
  }
  assert.equal(GCP_SERVICES.length, Object.values(CATALOG).flat().length);
  assert.equal(Object.keys(GCP_CATALOG).length, GCP_SERVICES.length);
  assert.equal(new Set(GCP_SERVICES.map((m) => m.meta.name)).size, GCP_SERVICES.length, "one main group per service");
});

test("no two Google Cloud services show the same drawing", () => {
  const seen = new Map();
  for (const make of GCP_SERVICES) {
    const svg = drawing(make);
    assert.ok(!seen.has(svg), `${make.meta.name} draws the same as ${seen.get(svg)}`);
    seen.set(svg, make.meta.name);
  }
});

test("every service carries its own data and says where its drawing comes from", () => {
  const packs = { aws: AWS_CATALOG, azure: AZURE_CATALOG };
  const others = new Set(Object.values(packs).flatMap((catalog) => Object.values(catalog).map(drawing)));
  for (const make of GCP_SERVICES) {
    const { id, name, desc, descEn, source, refersTo } = make.meta;
    assert.ok(id && desc && descEn, name);
    assert.equal(refersTo, null, name);
    assert.doesNotMatch(`${name} ${desc} ${descEn}`, /\b(AWS|Amazon|Azure)\b/, name);
    if (source.level === "new") {
      assert.deepEqual([source.from, source.name], [null, null], name);
    } else {
      const [provider, group, sid] = source.from.split("/");
      const target = packs[provider]?.[`${provider}-${group}-${sid}`];
      assert.equal(target?.meta.name, source.name, name);
      // The source is the pack that drew it, not a pack that reused it in turn.
      assert.notEqual(target.meta.source?.level, "reuse", name);
      // Reused: the very drawing of the source. Adapted: not that drawing.
      assert.equal(drawing(make) === drawing(target), source.level === "reuse", name);
    }
    assert.equal(others.has(drawing(make)), source.level === "reuse", `${name}: level ${source.level}`);
  }
});

test("the SVG of a Google Cloud asset names the Google Cloud service, never one of another provider", () => {
  for (const [name, make] of Object.entries(GCP_CATALOG)) {
    const svg = gcpAssetSVG(name, { theme: "light" });
    assert.ok(svg.includes(`data-gcp-group="${make.meta.group}" data-gcp-service="${make.meta.id}"`), name);
    assert.doesNotMatch(svg, /data-aws-|data-azure-|aws-service|azure-service|Amazon|AWS|Azure/, name);
    // The drawings hold no product name; a few carry a sign such as "%" or a prompt.
    for (const [, text] of svg.matchAll(/<text[^>]*>([^<]*)/g)) assert.doesNotMatch(text.replace(/&\w+;/g, ""), /[a-z]/i, name);
  }
});

test("every Google Cloud asset renders in every theme", () => {
  for (const name of Object.keys(GCP_CATALOG)) for (const theme of [null, "light", "dark"]) {
    const svg = gcpAssetSVG(name, { theme });
    assert.doesNotMatch(svg, /NaN|undefined|Infinity/, name);
    assert.doesNotMatch(svg, / (?:width|height|r|rx|ry)="-/, `${name}: negative size`);
    if (theme) assert.doesNotMatch(svg, /var\(/, name);
  }
  assert.throws(() => gcpAssetSVG("gcp-nope"), /Unknown Google Cloud asset/);
});

test("Google Cloud, Azure and AWS assets share one scene", () => {
  const svg = toSVG([awsEc2({ id: "a" }), azureVirtualMachines({ x: 120, id: "b" }), gcpComputeEngine({ x: 240, id: "c" })], { idPrefix: "t" });
  assert.match(svg, /data-iso-item="a" data-aws-group="compute" data-aws-service="ec2"/);
  assert.match(svg, /data-iso-item="b" data-azure-group="compute" data-azure-service="virtual-machines"/);
  assert.match(svg, /data-iso-item="c" data-gcp-group="compute" data-gcp-service="compute-engine"/);
});
