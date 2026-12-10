import { test } from "node:test";
import assert from "node:assert/strict";
import {
  AZURE_GROUPS, AZURE_SERVICES, AZURE_CATALOG, AWS_CATALOG, AWS_GROUPS, GROUP_MATERIALS, EXTRA_GROUP_MATERIALS,
  azureAssetSVG, azureServicesOf, azureGroup, azureVirtualMachines, awsEc2, palette, toSVG, themeCSS,
} from "../src/index.js";
import { colourDistance } from "./helpers/colour.js";

// The Azure catalog of COMP-963, by group, in order. Sources, read 10/12/2026:
// azure.microsoft.com/en-us/products/ and "Browse Azure products" on learn.microsoft.com/en-us/azure/,
// without the services whose retirement is announced on azure.microsoft.com/updates.
const CATALOG = {
  "ai-machine-learning": [
    "Microsoft Foundry", "Foundry Models", "Azure OpenAI in Foundry Models", "Phi open models", "Foundry Agent Service",
    "Foundry IQ", "Foundry Tools", "Foundry Safety", "Continuous improvement in Microsoft Foundry", "Azure AI Search",
    "Azure Speech in Foundry Tools", "Azure Language in Foundry Tools", "Azure Translator in Foundry Tools",
    "Azure Document Intelligence and Content Understanding in Microsoft Foundry", "Azure AI Face", "Azure AI Video Indexer",
    "Azure AI Immersive Reader", "Azure AI Bot Service", "Healthcare agent service", "Azure Machine Learning",
    "Data Science Virtual Machines", "Azure Open Datasets",
  ],
  analytics: [
    "Microsoft Fabric", "Azure Synapse Analytics", "Azure Databricks", "Azure HDInsight", "Azure Stream Analytics",
    "Azure Data Explorer", "Azure Data Factory", "Azure Event Hubs", "Azure Analysis Services", "Power BI Embedded", "Power BI",
    "Microsoft Purview", "Microsoft Graph Data Connect", "Microsoft Planetary Computer Pro",
  ],
  compute: [
    "Azure Virtual Machines", "Linux virtual machines in Azure", "Windows Server on Azure", "Azure Virtual Machine Scale Sets",
    "Azure Spot Virtual Machines", "Azure Dedicated Host", "Azure Compute Fleet", "Azure VM Image Builder", "Azure Functions",
    "Azure Batch", "Azure CycleCloud", "Azure Service Fabric", "Azure VMware Solution", "Nutanix Cloud Clusters (NC2) on Azure",
    "Azure Linux", "Azure Quantum",
  ],
  containers: [
    "Azure Kubernetes Service (AKS)", "Azure Kubernetes Fleet Manager", "Azure Container Apps", "Azure Container Instances",
    "Azure Container Registry", "Azure Container Storage", "Azure Red Hat OpenShift",
  ],
  databases: [
    "Azure Cosmos DB", "Azure DocumentDB", "Azure SQL", "Azure SQL Database", "Azure SQL Managed Instance",
    "SQL Server on Azure Virtual Machines", "Azure Database for PostgreSQL", "Azure HorizonDB", "Azure Database for MySQL",
    "Azure Managed Redis", "Azure Managed Instance for Apache Cassandra", "Azure Table Storage",
  ],
  "developer-tools": [
    "Azure App Configuration", "Azure SDKs", "Visual Studio", "Visual Studio Code", "Azure App Testing", "Artifact Signing",
    "Azure DevTest Labs",
  ],
  devops: [
    "Azure DevOps", "Azure Boards", "Azure Repos", "Azure Pipelines", "Azure Test Plans", "Azure Artifacts",
    "GitHub Advanced Security for Azure DevOps", "GitHub Enterprise", "GitHub Advanced Security", "GitHub Copilot",
  ],
  "hybrid-multicloud": [
    "Azure Arc", "Azure Local", "Azure Stack Hub", "Azure Stack Edge", "Azure Operator Nexus", "Azure Operator Service Manager",
    "Azure Kubernetes Service Edge Essentials",
  ],
  identity: [
    "Microsoft Entra ID", "Microsoft Entra Domain Services", "Microsoft Entra Verified ID", "Microsoft Entra External ID",
  ],
  integration: [
    "Azure API Management", "Azure Event Grid", "Azure Logic Apps", "Azure Service Bus", "Azure Health Data Services",
    "Azure Data Manager for Energy",
  ],
  iot: [
    "Azure IoT Hub", "Azure IoT Edge", "Azure IoT Operations", "Azure Digital Twins", "Windows for IoT",
  ],
  management: [
    "Microsoft Azure portal", "Azure Copilot", "Azure Monitor", "Azure Managed Grafana", "Azure Service Health", "Azure Advisor",
    "Microsoft Cost Management", "Azure Policy", "Azure Resource Manager", "Azure Resource Manager templates", "Azure Automation",
    "Azure Update Manager", "Azure Cloud Shell", "Azure Lighthouse", "Azure Managed Applications", "Azure Chaos Studio",
    "Azure Infrastructure Resiliency Manager", "Azure Backup", "Azure Resource Mover", "Azure SRE Agent",
  ],
  migration: [
    "Azure Catalyst", "Azure Database Migration Service", "Azure Storage Mover", "Azure Data Box", "Azure Site Recovery",
  ],
  mobile: [
    "Azure Notification Hubs", "Azure Maps", "Azure Communication Services",
  ],
  networking: [
    "Azure Virtual Network", "Azure Virtual Network Manager", "Azure Load Balancer", "Azure Application Gateway",
    "Azure Front Door", "Azure Traffic Manager", "Azure DNS", "Azure ExpressRoute", "Azure VPN Gateway", "Azure Virtual WAN",
    "Azure Route Server", "Azure NAT Gateway", "Azure Private Link", "Azure Bastion", "Azure Network Watcher",
    "Azure Network Function Manager", "Azure Multicloud Interconnect", "Azure Enclave",
  ],
  security: [
    "Microsoft Defender for Cloud", "Microsoft Defender External Attack Surface Management", "Microsoft Sentinel",
    "Microsoft Security Copilot", "Azure Key Vault", "Azure Cloud HSM", "Microsoft Azure Attestation",
    "Azure confidential ledger", "Microsoft Purview Information Protection", "Azure Firewall", "Azure Firewall Manager",
    "Azure Web Application Firewall", "Azure DDoS Protection", "Azure Adaptive Virtual Patching",
  ],
  storage: [
    "Azure Storage Accounts", "Azure Blob Storage", "Azure Files", "Azure Disk Storage", "Azure Queue Storage",
    "Azure Data Lake Storage", "Azure Archive Storage", "Azure Managed Lustre", "Azure NetApp Files", "Azure Elastic SAN",
    "Azure Storage Actions", "Azure Storage Discovery", "Azure Storage Explorer",
  ],
  "virtual-desktop": [
    "Azure Virtual Desktop",
  ],
  web: [
    "Azure App Service", "Static Web Apps", "Azure SignalR Service", "Azure Web PubSub",
  ],
};

/** The drawing alone: no item id, no pack attributes, no item class. */
const drawing = (make) => toSVG(make({ id: "x" }), { idPrefix: "t", theme: "light" }).replace(/<g class="iso-item[^>]*>/, "<g>");

test("there are 19 groups, numbered 1..19, each with its own colour", () => {
  assert.deepEqual(AZURE_GROUPS.map((g) => g.no), AZURE_GROUPS.map((_, i) => i + 1));
  assert.equal(AZURE_GROUPS.length, 19);
  assert.equal(new Set(AZURE_GROUPS.map((g) => g.key)).size, 19);
  assert.equal(new Set(AZURE_GROUPS.map((g) => g.material)).size, 19);
  for (const g of AZURE_GROUPS) {
    assert.equal(g.color, { ...GROUP_MATERIALS, ...EXTRA_GROUP_MATERIALS }[g.material], g.key);
    assert.match(themeCSS(), new RegExp(`--iso-${g.material}-top:`));
  }
  assert.throws(() => azureGroup("nope"), /Unknown Azure group/);
});

test("the extra group colours stand apart from every other group colour, in both themes", () => {
  for (const theme of ["light", "dark"]) {
    const pal = palette(theme);
    const all = [...AWS_GROUPS.map((g) => g.material), ...Object.keys(EXTRA_GROUP_MATERIALS)];
    for (const a of Object.keys(EXTRA_GROUP_MATERIALS)) {
      for (const b of all) if (a !== b) assert.ok(colourDistance(pal[`${a}-top`], pal[`${b}-top`]) >= 12, `${theme}: ${a} vs ${b}`);
      assert.ok(colourDistance(pal[`${a}-top`], pal.paper) >= 10, `${theme}: ${a} vs paper`);
    }
  }
});

test("every service of the catalog has an asset, in catalog order", () => {
  assert.deepEqual(Object.keys(CATALOG), AZURE_GROUPS.map((g) => g.key));
  for (const [key, names] of Object.entries(CATALOG)) {
    const list = azureServicesOf(key);
    assert.deepEqual(list.map((m) => m.meta.name), names, key);
    for (const make of list) assert.equal(make.meta.group, key);
  }
  assert.equal(AZURE_SERVICES.length, Object.values(CATALOG).flat().length);
  assert.equal(Object.keys(AZURE_CATALOG).length, AZURE_SERVICES.length);
  assert.equal(new Set(AZURE_SERVICES.map((m) => m.meta.name)).size, AZURE_SERVICES.length, "one main group per service");
});

test("no two Azure services show the same drawing", () => {
  const seen = new Map();
  for (const make of AZURE_SERVICES) {
    const svg = drawing(make);
    assert.ok(!seen.has(svg), `${make.meta.name} draws the same as ${seen.get(svg)}`);
    seen.set(svg, make.meta.name);
  }
});

test("every service carries its own data and says where its drawing comes from", () => {
  const awsDrawings = new Set(Object.values(AWS_CATALOG).map(drawing));
  for (const make of AZURE_SERVICES) {
    const { id, name, desc, descEn, source, refersTo } = make.meta;
    assert.ok(id && desc && descEn, name);
    assert.equal(refersTo, null, name);
    assert.doesNotMatch(`${name} ${desc} ${descEn}`, /\b(AWS|Amazon)\b/, name);
    if (source.level === "new") {
      assert.deepEqual([source.from, source.name], [null, null], name);
    } else {
      const [provider, group, sid] = source.from.split("/");
      assert.equal(provider, "aws", name);
      const target = AWS_CATALOG[`aws-${group}-${sid}`];
      assert.equal(target?.meta.name, source.name, name);
      // Reused: the very drawing of the source. Adapted: not that drawing.
      assert.equal(drawing(make) === drawing(target), source.level === "reuse", name);
    }
    assert.equal(awsDrawings.has(drawing(make)), source.level === "reuse", `${name}: level ${source.level}`);
  }
});

test("the SVG of an Azure asset names the Azure service, never an AWS one", () => {
  for (const [name, make] of Object.entries(AZURE_CATALOG)) {
    const svg = azureAssetSVG(name, { theme: "light" });
    assert.ok(svg.includes(`data-azure-group="${make.meta.group}" data-azure-service="${make.meta.id}"`), name);
    assert.doesNotMatch(svg, /data-aws-|aws-service|Amazon|AWS/, name);
    // The drawings hold no product name; a few carry a sign such as "%" or a prompt.
    for (const [, text] of svg.matchAll(/<text[^>]*>([^<]*)/g)) assert.doesNotMatch(text.replace(/&\w+;/g, ""), /[a-z]/i, name);
  }
});

test("every Azure asset renders in every theme", () => {
  for (const name of Object.keys(AZURE_CATALOG)) for (const theme of [null, "light", "dark"]) {
    const svg = azureAssetSVG(name, { theme });
    assert.doesNotMatch(svg, /NaN|undefined|Infinity/, name);
    if (theme) assert.doesNotMatch(svg, /var\(/, name);
  }
  assert.throws(() => azureAssetSVG("azure-nope"), /Unknown Azure asset/);
});

test("Azure and AWS assets share one scene", () => {
  const svg = toSVG([awsEc2({ id: "a" }), azureVirtualMachines({ x: 120, id: "b" })], { idPrefix: "t" });
  assert.match(svg, /data-iso-item="a" data-aws-group="compute" data-aws-service="ec2"/);
  assert.match(svg, /data-iso-item="b" data-azure-group="compute" data-azure-service="virtual-machines"/);
});
