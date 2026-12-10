import { test } from "node:test";
import assert from "node:assert/strict";
import {
  AWS_GROUPS, AWS_SERVICES, AWS_CATALOG, GROUP_MATERIALS, awsAssetSVG, awsServicesOf, awsGroup,
  awsDefineService, awsDefineReference, awsEc2, awsGraviton, palette, toSVG, themeCSS,
} from "../src/index.js";

// ---- colour distance (CIE76) ----
function lab(hex) {
  const lin = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  const [r, g, b] = lin;
  const X = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047, Y = r * 0.2126 + g * 0.7152 + b * 0.0722, Z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883;
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))];
}
const dE = (a, b) => { const A = lab(a), B = lab(b); return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]); };

// The Compute list from the catalog (COMP-908), in order. Marks are information only.
const COMPUTE = [
  ["Amazon EC2"], ["Amazon EC2 Auto Scaling"], ["Amazon EC2 Image Builder"], ["Amazon EC2 Instance Connect"],
  ["Amazon EC2 Spot Instances", "⚪"], ["Amazon Lightsail"], ["AWS Lambda"], ["AWS Batch"], ["AWS Elastic Beanstalk"],
  ["AWS App Runner", "🟡"], ["AWS Fargate"], ["AWS Auto Scaling"], ["AWS Application Auto Scaling"],
  ["AWS Parallel Computing Service (PCS)"], ["AWS ParallelCluster", "⚪"], ["AWS Serverless Application Repository"],
  ["Amazon Linux", "⚪"], ["AWS Nitro System", "⚪"], ["AWS Nitro Enclaves", "⚪"], ["AWS Nitro Sandboxes", "⚪"],
  ["AWS Graviton", "⚪"], ["AWS Inferentia", "⚪"], ["AWS Trainium", "⚪"],
];

// The Containers list from the catalog (COMP-909), in order.
const CONTAINERS = [
  ["Amazon ECS"], ["Amazon ECS Anywhere"], ["Amazon EKS"], ["Amazon EKS Anywhere"], ["Amazon EKS Distro", "⚪"],
  ["Amazon EKS Auto Mode", "⚪"], ["Amazon ECR"], ["Amazon ECR Public"], ["Red Hat OpenShift Service on AWS (ROSA)"],
  ["AWS App2Container", "⚪"],
];

// The Storage list from the catalog (COMP-910), in order.
const STORAGE = [
  ["Amazon S3"], ["Amazon S3 Glacier", "⚪"], ["Amazon S3 Express One Zone", "⚪"], ["Amazon S3 Tables", "⚪"],
  ["Amazon S3 Vectors", "⚪"], ["Amazon EBS"], ["Amazon EFS"], ["Amazon FSx for Windows File Server"],
  ["Amazon FSx for Lustre"], ["Amazon FSx for NetApp ONTAP"], ["Amazon FSx for OpenZFS"], ["Amazon File Cache"],
  ["AWS Storage Gateway"], ["AWS Backup"], ["Amazon Data Lifecycle Manager"], ["Amazon EBS Recycle Bin"],
  ["AWS Snowball Edge", "🟡"], ["AWS Data Transfer Terminal"],
];

// The Databases list from the catalog (COMP-911), in order.
const DATABASES = [
  ["Amazon RDS"], ["Amazon RDS Proxy"], ["Amazon RDS Custom"], ["Amazon Aurora"], ["Amazon Aurora Serverless", "⚪"],
  ["Amazon Aurora DSQL"], ["Amazon DynamoDB"], ["Amazon DynamoDB Accelerator (DAX)"], ["Amazon DocumentDB"],
  ["Amazon ElastiCache"], ["Amazon MemoryDB"], ["Amazon Neptune"], ["Amazon Neptune Analytics"], ["Amazon Keyspaces"],
  ["Amazon Timestream for LiveAnalytics", "🟡"], ["Amazon Timestream for InfluxDB"], ["Amazon SimpleDB"], ["Oracle Database@AWS"],
];

// The Networking & Content Delivery list from the catalog (COMP-912), in order.
const NETWORKING = [
  ["Amazon VPC"], ["Amazon CloudFront"], ["Amazon Route 53"], ["Amazon Route 53 Resolver"], ["Amazon API Gateway"],
  ["Elastic Load Balancing (ELB)"], ["Application Load Balancer", "⚪"], ["Network Load Balancer", "⚪"],
  ["Gateway Load Balancer", "⚪"], ["Classic Load Balancer", "⚪"], ["AWS Direct Connect"], ["AWS Site-to-Site VPN"],
  ["AWS Client VPN"], ["AWS Transit Gateway"], ["AWS PrivateLink"], ["AWS Global Accelerator"], ["AWS Cloud WAN"],
  ["AWS Cloud Map"], ["Amazon VPC Lattice"], ["Amazon VPC IP Address Manager"], ["Amazon VPC NAT Gateway"],
  ["Amazon VPC Traffic Mirroring"], ["AWS Network Manager"], ["Amazon Application Recovery Controller"],
  ["AWS Verified Access"], ["AWS Interconnect"], ["AWS RTB Fabric"], ["AWS Multipath Resilience"],
];

// The Artificial Intelligence & Generative AI list from the catalog (COMP-913), in order.
const GENERATIVE_AI = [
  ["Amazon Bedrock"], ["Amazon Bedrock AgentCore"], ["Amazon Bedrock Agents Classic", "🟡"],
  ["Amazon Bedrock Knowledge Bases", "⚪"], ["Amazon Bedrock Guardrails", "⚪"], ["Amazon Bedrock Gateway", "⚪"],
  ["Amazon SageMaker"], ["Amazon SageMaker AI"], ["Amazon Nova", "⚪"], ["Amazon Ergo", "⚪"], ["Amazon Nova Act"],
  ["AWS Quick"], ["Amazon Q Business", "🟡"], ["Amazon Q Developer"], ["Kiro"], ["AWS Greenlight", "🔵"],
  ["AWS Agent Registry"], ["AWS Context"], ["AWS MCP Server"], ["Agent Toolkit for AWS", "⚪"],
  ["Strands Agents SDK", "⚪"], ["Claude Platform on AWS"], ["AWS Assistant"],
];

// The Machine Learning & Cognitive Services list from the catalog (COMP-914), in order.
const MACHINE_LEARNING = [
  ["Amazon Comprehend"], ["Amazon Comprehend Medical"], ["Amazon Rekognition"], ["Amazon Textract"],
  ["Amazon Transcribe"], ["Amazon Transcribe Medical"], ["Amazon Polly"], ["Amazon Translate"], ["Amazon Lex"],
  ["Amazon Personalize"], ["Amazon Kendra", "🟡"], ["Amazon Forecast", "🟡"], ["Amazon Fraud Detector", "🟡"],
  ["Amazon Augmented AI (A2I)", "🟡"], ["Amazon Monitron", "🟡"], ["Amazon Machine Learning"],
  ["AWS Deep Learning AMIs", "⚪"], ["AWS Deep Learning Containers", "⚪"],
];

// The Analytics & Big Data list from the catalog (COMP-915), in order.
const ANALYTICS = [
  ["Amazon Athena"], ["Amazon EMR"], ["Amazon EMR Serverless", "⚪"], ["Amazon Redshift"], ["Amazon Redshift Serverless", "⚪"],
  ["AWS Quick Sight (QuickSight)"], ["Amazon OpenSearch Service"], ["Amazon OpenSearch Serverless", "⚪"],
  ["Amazon CloudSearch", "🟡"], ["Amazon Kinesis Data Streams"], ["Amazon Kinesis Video Streams"], ["Amazon Data Firehose"],
  ["Amazon Managed Service for Apache Flink"], ["Amazon MSK"], ["Amazon MSK Serverless", "⚪"], ["Amazon MSK Connect"],
  ["AWS Glue"], ["AWS Glue DataBrew"], ["AWS Glue Data Catalog", "⚪"], ["AWS Lake Formation"], ["AWS Data Exchange"],
  ["Amazon DataZone"], ["AWS Data Pipeline", "🟡"], ["AWS Clean Rooms"], ["AWS Clean Rooms ML"], ["AWS Entity Resolution"],
];

// The Application Integration list from the catalog (COMP-916), in order.
const INTEGRATION = [
  ["Amazon SQS"], ["Amazon SNS"], ["Amazon EventBridge"], ["Amazon EventBridge Pipes"], ["Amazon EventBridge Scheduler"],
  ["Amazon EventBridge Schema Registry"], ["AWS Step Functions"], ["Amazon MQ"], ["Amazon SWF"], ["Amazon AppFlow"],
  ["Amazon MWAA"], ["AWS B2B Data Interchange"], ["AWS AppSync"],
];

// The Security, Identity & Access Management list from the catalog (COMP-917), in order.
const SECURITY = [
  ["AWS IAM"], ["AWS IAM Identity Center"], ["AWS IAM Access Analyzer"], ["AWS IAM Roles Anywhere"],
  ["AWS Security Token Service (STS)"], ["Amazon Cognito"], ["AWS Directory Service"], ["Amazon Cloud Directory", "🟡"],
  ["AWS Resource Access Manager"], ["Amazon Verified Permissions"], ["AWS Secrets Manager"], ["Amazon GuardDuty"],
  ["Amazon Inspector"], ["Amazon Detective"], ["Amazon Macie"], ["AWS Security Hub"], ["AWS Security Hub CSPM"],
  ["Amazon Security Lake"], ["AWS Security Incident Response"], ["AWS Firewall Manager"], ["AWS Network Firewall"],
  ["AWS Network Security Manager"], ["AWS WAF"], ["AWS Shield"], ["AWS Shield Advanced"], ["AWS Signer"],
  ["AWS Security Agent"], ["AWS Continuum"], ["AWS Abuse Signal API"],
];

// The Cryptography & Compliance list from the catalog (COMP-918), in order.
const CRYPTOGRAPHY = [
  ["AWS Key Management Service (KMS)"], ["AWS CloudHSM"], ["AWS Certificate Manager (ACM)"], ["AWS Private Certificate Authority"],
  ["AWS Payment Cryptography"], ["AWS Crypto Tools", "⚪"], ["AWS Encryption SDK", "⚪"], ["AWS Artifact"],
  ["AWS Audit Manager", "🟡"], ["AWS Assurance"], ["AWS GovCloud (US)", "⚪"],
];

// The Management & Governance list from the catalog (COMP-919), in order.
const MANAGEMENT = [
  ["AWS Organizations"], ["AWS Control Tower"], ["AWS Control Catalog"], ["AWS Account Management"],
  ["AWS Management Console"], ["AWS Console Mobile Application", "⚪"], ["AWS CloudFormation"], ["AWS Config"],
  ["AWS CloudTrail"], ["AWS CloudTrail Lake", "🟡"], ["AWS Systems Manager"], ["AWS Systems Manager for SAP"],
  ["AWS AppConfig"], ["AWS Service Catalog"], ["AWS Service Quotas"], ["AWS Resource Groups"], ["AWS Resource Explorer"],
  ["AWS Tag Editor", "⚪"], ["AWS Launch Wizard"], ["AWS License Manager"], ["AWS Trusted Advisor"],
  ["AWS Well-Architected Tool"], ["AWS Well-Architected Optimization"], ["AWS Health Dashboard"], ["AWS Resilience Hub"],
  ["AWS User Notifications"], ["AWS User Experience Customization"], ["AWS Service Management Connector", "🟠"],
  ["AWS Quick Setup"], ["AWS Sign-In"],
];

// The Monitoring & Observability list from the catalog (COMP-920), in order.
const MONITORING = [
  ["Amazon CloudWatch"], ["Amazon CloudWatch Logs"], ["Amazon CloudWatch Metrics", "⚪"], ["Amazon CloudWatch Alarms", "⚪"],
  ["Amazon CloudWatch Application Insights"], ["Amazon CloudWatch Application Signals"], ["Amazon CloudWatch Internet Monitor"],
  ["Amazon CloudWatch Network Synthetic Monitor"], ["Amazon CloudWatch Synthetics"], ["Amazon CloudWatch RUM"],
  ["Amazon CloudWatch OAM"], ["Amazon CloudWatch Observability Admin"], ["Amazon CloudWatch Omni"], ["AWS X-Ray"],
  ["Amazon Managed Grafana"], ["Amazon Managed Service for Prometheus"], ["Amazon AI Operations"], ["Amazon DevOps Guru", "🟠"],
  ["AWS Ops Agent"], ["AWS Fault Injection Service"],
];

// The Developer Tools & DevOps list from the catalog (COMP-921), in order.
const DEVTOOLS = [
  ["AWS CodeCommit"], ["AWS CodeBuild"], ["AWS CodeDeploy"], ["AWS CodePipeline"], ["AWS CodeArtifact"], ["AWS CodeConnections"],
  ["AWS CodeStar Notifications"], ["Amazon CodeCatalyst", "🟡"], ["Amazon CodeGuru Profiler"], ["Amazon CodeGuru Reviewer", "🟡"],
  ["Amazon CodeGuru Security"], ["AWS Cloud9", "🟡"], ["AWS CloudShell"], ["AWS Cloud Control API"],
  ["AWS Cloud Development Kit (CDK)", "⚪"], ["AWS Serverless Application Model (SAM)", "⚪"], ["AWS Infrastructure Composer", "⚪"],
  ["AWS CLI", "⚪"], ["AWS SDKs", "⚪"], ["AWS Emulator", "⚪"], ["Amazon Corretto", "⚪"], ["AWS Toolkit for Visual Studio"],
  ["AWS Toolkit for VS Code"], ["AWS Toolkit for JetBrains"], ["AWS Toolkit for Azure DevOps"], ["AWS Tools for PowerShell"],
  ["AWS Coding Plugin for SAP ABAP"],
];

// The Cloud Financial Management list from the catalog (COMP-922), in order.
const COST_MANAGEMENT = [
  ["AWS Billing and Cost Management"], ["AWS Cost Explorer"], ["AWS Budgets"], ["AWS Cost Anomaly Detection"],
  ["AWS Cost and Usage Report"], ["AWS Data Exports"], ["AWS Billing Conductor"], ["AWS Pricing Calculator"],
  ["AWS Compute Optimizer"], ["AWS Cost Optimization Hub"], ["AWS Savings Plans", "⚪"], ["AWS Payments Manager"],
  ["AWS Flat-Rate Plans", "⚪"], ["AWS Sustainability"],
];

// The Migration & Modernization list from the catalog (COMP-923), in order.
const MIGRATION = [
  ["AWS Application Migration Service (MGN)"], ["AWS Transform MGN"], ["AWS Application Discovery Service"],
  ["AWS Database Migration Service (DMS)"], ["AWS Schema Conversion Tool"], ["AWS DataSync"], ["AWS Transfer Family"],
  ["AWS Migration Hub", "🟡"], ["AWS Migration Hub Orchestrator"], ["AWS Migration Hub Strategy Recommendations"],
  ["AWS Migration Hub Refactor Spaces"], ["AWS Mainframe Modernization", "🟡"], ["AWS Transform"],
  ["AWS Elastic Disaster Recovery"], ["Amazon Elastic VMware Service (EVS)"], ["AWS Microservice Extractor for .NET", "⚪"],
  ["AWS Porting Assistant for .NET", "⚪"], ["AWS Toolkit for .NET Refactoring", "⚪"],
];

// The Frontend Web & Mobile list from the catalog (COMP-924), in order.
const FRONTEND_MOBILE = [
  ["AWS Amplify"], ["AWS Amplify Hosting", "⚪"], ["AWS Amplify Studio", "⚪"], ["AWS Amplify Libraries", "⚪"],
  ["AWS Device Farm"], ["Amazon Location Service"], ["AWS App Studio"], ["AWS Mobile SDK", "⚪"],
];

// The Internet of Things list from the catalog (COMP-925), in order.
const IOT = [
  ["AWS IoT Core"], ["AWS IoT Device Management"], ["AWS IoT Device Defender"], ["AWS IoT Greengrass V2"],
  ["AWS IoT SiteWise"], ["AWS IoT TwinMaker"], ["AWS IoT FleetWise", "🟡"], ["AWS IoT ExpressLink"],
  ["AWS IoT Wireless"], ["FreeRTOS", "⚪"], ["Amazon Sidewalk", "⚪"],
];

// The Media Services list from the catalog (COMP-926), in order.
const MEDIA = [
  ["AWS Elemental MediaConnect"], ["AWS Elemental MediaConvert"], ["AWS Elemental MediaLive"], ["AWS Elemental MediaLive Anywhere"],
  ["AWS Elemental MediaPackage"], ["AWS Elemental MediaTailor"], ["AWS Elemental Inference"], ["AWS Elemental On-Premises", "⚪"],
  ["Amazon Interactive Video Service (IVS)"], ["AWS Deadline Cloud"], ["AWS Thinkbox Deadline 10", "🟡"], ["AWS Cloud Digital Interface SDK", "⚪"],
];

// The Business Applications list from the catalog (COMP-927), in order.
const BUSINESS_APPS = [
  ["AWS AppFabric"], ["AWS App Monetization"], ["Amazon Chime SDK"], ["AWS Wickr"], ["Amazon WorkMail", "🟠"],
  ["AWS Supply Chain"], ["Amazon Connect Decisions"], ["Amazon Connect Talent"], ["AWS Marketplace"],
];

// The Customer Experience list from the catalog (COMP-928), in order.
const CUSTOMER_EXPERIENCE = [
  ["Amazon Connect Customer"], ["Amazon Simple Email Service (SES)"], ["AWS End User Messaging"], ["AWS End User Messaging SMS"],
  ["AWS End User Messaging Push"], ["AWS End User Messaging Social"], ["AWS End User Messaging Voice"],
];

// Every group with assets so far, and its catalog list.
// The End User Computing list from the catalog (COMP-929), in order.
const END_USER_COMPUTING = [
  ["Amazon WorkSpaces"], ["Amazon WorkSpaces Core"], ["Amazon WorkSpaces Applications"], ["Amazon WorkSpaces Instances"],
  ["Amazon WorkSpaces Secure Browser", "🟡"], ["Amazon WorkSpaces Thin Client", "🟠"], ["Amazon DCV", "⚪"],
];

// The Hybrid Cloud, Multicloud & Edge Computing list from the catalog (COMP-930), in order.
const HYBRID_EDGE = [
  ["AWS Outposts"], ["AWS Local Zones", "⚪"], ["AWS Wavelength"], ["AWS Telco Network Builder"],
  ["AWS IoT Greengrass"], ["Amazon ECS Anywhere"], ["Amazon EKS Anywhere"], ["AWS Storage Gateway"],
];

// The Healthcare & Life Sciences list from the catalog (COMP-931), in order.
const HEALTHCARE = [
  ["AWS HealthLake"], ["AWS HealthImaging"], ["AWS HealthOmics"], ["Amazon Connect Health"],
  ["Amazon Comprehend Medical"], ["Amazon Transcribe Medical"], ["AWS HealthScribe"],
];

// The Game Development list from the catalog (COMP-932), in order.
const GAME_DEV = [
  ["Amazon GameLift Servers"], ["Amazon GameLift Streams"], ["Amazon GameLift FleetIQ", "⚪"], ["Amazon GameLift FlexMatch", "⚪"],
];

// The Blockchain list from the catalog (COMP-933), in order.
const BLOCKCHAIN = [
  ["Amazon Managed Blockchain", "🟠"], ["Amazon Managed Blockchain Access", "🟠"], ["Amazon Managed Blockchain Query", "🟠"],
  ["AWS Blockchain Templates", "⚪"],
];

// The Quantum Computing list from the catalog (COMP-934), in order.
const QUANTUM = [["Amazon Braket"], ["Amazon Braket Hybrid Jobs", "⚪"], ["Amazon Braket Simulators", "⚪"]];

// The Satellite & Space list from the catalog (COMP-935), in order.
const SPACE = [["AWS Ground Station"]];

// The Advertising & Marketing Technology list from the catalog (COMP-936), in order.
const ADTECH = [
  ["AWS Clean Rooms"], ["AWS Clean Rooms ML"], ["AWS Entity Resolution"], ["AWS RTB Fabric"], ["AWS Elemental MediaTailor"],
];

// The Customer Enablement, Support & Professional Services list from the catalog (COMP-937), in order.
const CUSTOMER_ENABLEMENT = [
  ["AWS Support"], ["AWS Support API"], ["AWS Managed Services (AMS)"], ["AWS Incident Detection and Response"],
  ["AWS Professional Services"], ["AWS Forward Deployed Engineering"], ["AWS Training and Certification"],
  ["AWS Skill Builder"], ["AWS re:Post"], ["AWS re:Post Private", "🟠"], ["AWS Builder Center"],
  ["AWS Partner Central"], ["AWS Diagnostic Tools"],
];

const LISTS = { compute: COMPUTE, containers: CONTAINERS, storage: STORAGE, databases: DATABASES, networking: NETWORKING, "generative-ai": GENERATIVE_AI, "machine-learning": MACHINE_LEARNING, analytics: ANALYTICS, integration: INTEGRATION, security: SECURITY, cryptography: CRYPTOGRAPHY, management: MANAGEMENT, monitoring: MONITORING, "developer-tools": DEVTOOLS, "cloud-financial": COST_MANAGEMENT, migration: MIGRATION, "frontend-mobile": FRONTEND_MOBILE, iot: IOT, media: MEDIA, "business-apps": BUSINESS_APPS, "customer-experience": CUSTOMER_EXPERIENCE, "end-user-computing": END_USER_COMPUTING, "hybrid-edge": HYBRID_EDGE, healthcare: HEALTHCARE, "game-dev": GAME_DEV, blockchain: BLOCKCHAIN, quantum: QUANTUM, space: SPACE, adtech: ADTECH, "customer-enablement": CUSTOMER_ENABLEMENT };

test("there are 30 groups, numbered 1..30, each with its own material", () => {
  assert.equal(AWS_GROUPS.length, 30);
  AWS_GROUPS.forEach((g, i) => {
    assert.equal(g.no, i + 1);
    assert.match(g.color, /^#[0-9a-f]{6}$/);
    assert.equal(GROUP_MATERIALS[g.material], g.color);
  });
  assert.equal(new Set(AWS_GROUPS.map((g) => g.key)).size, 30);
  assert.equal(Object.keys(GROUP_MATERIALS).length, 30);
  assert.throws(() => awsGroup("nope"));
});

test("group colours stay distinguishable in the light and the dark theme", () => {
  for (const theme of ["light", "dark"]) {
    const pal = palette(theme);
    const tops = AWS_GROUPS.map((g) => pal[`${g.material}-top`]);
    let min = Infinity;
    for (let i = 0; i < tops.length; i++) for (let j = i + 1; j < tops.length; j++) min = Math.min(min, dE(tops[i], tops[j]));
    assert.ok(min >= 12, `${theme}: closest pair ΔE ${min.toFixed(1)}`);
    // And each one stands out from the paper.
    for (const t of tops) assert.ok(dE(t, pal.paper) >= 10, `${theme}: ${t} vs paper`);
  }
  assert.match(themeCSS(), /--iso-aws-compute-top:/);
});

for (const [key, items] of Object.entries(LISTS)) {
  test(`every ${key} item of the catalog has an asset, in catalog order`, () => {
    const list = awsServicesOf(key);
    assert.deepEqual(list.map((m) => m.meta.name), items.map((c) => c[0]));
    for (const make of list) assert.equal(make.meta.group, key);
    assert.equal(new Set(list.map((m) => m.meta.id)).size, list.length);
  });
}

test("Containers, Storage, Databases, Networking, Generative AI, Machine Learning, Analytics, Application Integration, Security, Cryptography, Management, Monitoring, Developer Tools, Cloud Financial Management, Migration, Frontend Web & Mobile, Internet of Things, Media Services, Business Applications, Customer Experience and End User Computing draw every item themselves: none was drawn in an earlier group", () => {
  // A group can only refer to a lower-numbered group; none of these items is listed there.
  for (const key of ["containers", "storage", "databases", "networking", "generative-ai", "machine-learning", "analytics", "integration", "security", "cryptography", "management", "monitoring", "developer-tools", "cloud-financial", "migration", "frontend-mobile", "iot", "media", "business-apps", "customer-experience", "end-user-computing"]) {
    for (const make of awsServicesOf(key)) assert.equal(make.meta.refersTo, null, make.meta.name);
  }
});

test("Hybrid & Edge refers to the four services drawn in earlier groups and draws the other four (COMP-930)", () => {
  assert.deepEqual(awsServicesOf("hybrid-edge").map((m) => m.meta.refersTo),
    [null, null, null, null, "iot/greengrass", "containers/ecs-anywhere", "containers/eks-anywhere", "storage/storage-gateway"]);
  // Each link points at a service drawn in a lower-numbered group, and shows that drawing.
  for (const make of AWS_SERVICES.filter((m) => m.meta.refersTo)) {
    const [key, id] = make.meta.refersTo.split("/");
    const target = awsServicesOf(key).find((m) => m.meta.id === id);
    assert.equal(target?.meta.refersTo, null, make.meta.refersTo);
    assert.ok(awsGroup(key).no < awsGroup(make.meta.group).no, make.meta.name);
    assert.equal(toSVG(make({ id: "r" }), { idPrefix: "t" }), toSVG(target({ id: "r" }), { idPrefix: "t" }));
  }
});

test("Healthcare refers to the two medical services drawn in Machine Learning and draws the other five (COMP-931)", () => {
  assert.deepEqual(awsServicesOf("healthcare").map((m) => m.meta.refersTo),
    [null, null, null, null, "machine-learning/comprehend-medical", "machine-learning/transcribe-medical", null]);
});

test("Advertising & Marketing refers to five services drawn in earlier groups and draws none (COMP-936)", () => {
  assert.deepEqual(awsServicesOf("adtech").map((m) => m.meta.refersTo),
    ["analytics/clean-rooms", "analytics/clean-rooms-ml", "analytics/entity-resolution", "networking/rtb-fabric", "media/mediatailor"]);
});

test("Customer Enablement draws all 13 items itself, and its static SVGs are valid XML (COMP-937)", () => {
  const list = awsServicesOf("customer-enablement");
  assert.equal(list.length, 13);
  for (const make of list) {
    assert.equal(make.meta.refersTo, null, make.meta.name);
    // XML forbids the same attribute twice on one element.
    for (const tag of awsAssetSVG(`aws-customer-enablement-${make.meta.id}`, { theme: "light" }).match(/<[a-z][^>]*>/g)) {
      const names = [...tag.matchAll(/\s([\w:-]+)="/g)].map((m) => m[1]);
      assert.equal(new Set(names).size, names.length, `${make.meta.name}: ${tag}`);
    }
  }
});

test("every service has its own drawing, ⚪ items included", () => {
  const draw = (make) => toSVG(make({ id: "x" }), { idPrefix: "t", theme: "light" }).replace(/data-aws-service="[^"]+"/, "");
  const seen = new Map();
  for (const make of AWS_SERVICES.filter((m) => !m.meta.refersTo)) {
    const svg = draw(make);
    assert.ok(!seen.has(svg), `${make.meta.name} draws the same as ${seen.get(svg)}`);
    seen.set(svg, make.meta.name);
  }
});

test("every AWS asset renders to a well-formed SVG in every theme", () => {
  for (const name of Object.keys(AWS_CATALOG)) {
    for (const theme of [null, "light", "dark"]) {
      const svg = awsAssetSVG(name, { theme });
      assert.match(svg, /^<svg xmlns="http:\/\/www.w3.org\/2000\/svg"/, name);
      assert.ok(svg.endsWith("</svg>"), name);
      assert.doesNotMatch(svg, /NaN|undefined|Infinity/, name);
      const opens = (svg.match(/<g[\s>]/g) ?? []).length, closes = (svg.match(/<\/g>/g) ?? []).length;
      assert.equal(opens, closes, `${name}: balanced <g>`);
      if (theme) assert.doesNotMatch(svg, /var\(/, name);
    }
  }
});

test("drawings carry no label, badge, status tag or base", () => {
  for (const name of Object.keys(AWS_CATALOG)) {
    const svg = awsAssetSVG(name);
    assert.doesNotMatch(svg, /iso-pill|iso-aws-badge|iso-aws-status|data-aws-status|data-aws-base/, name);
    assert.doesNotMatch(svg, /<text[^>]*>[^<]*(COMPUTE|CONTAINERS|STORAGE|EC2|ECS|EKS|ECR|ROSA|S3|EBS|EFS|FSx|RDS|DATABASES|SQL|DAX|VPC|DNS|API|ELB|ALB|NLB|VPN|NAT|WAN|IP)/, name);
    // A reference shows the drawing of its first group.
    const { group, refersTo } = AWS_CATALOG[name].meta;
    assert.match(svg, new RegExp(`data-aws-group="${refersTo ? refersTo.split("/")[0] : group}"`), name);
  }
  // The catalog marks are not part of the data either.
  assert.deepEqual(Object.keys(awsEc2.meta).sort(), ["desc", "group", "id", "name", "refersTo"]);
});

test("factories take a position and compose with other items", () => {
  const items = [awsEc2({ x: 0, y: 0, id: "a" }), awsGraviton({ x: 120, y: 0, id: "b" })];
  const svg = toSVG(items, { idPrefix: "t" });
  assert.match(svg, /data-iso-item="a"/);
  assert.match(svg, /data-iso-item="b"/);
  const box = items.find((it) => it.id === "b").box;
  assert.equal(box.x, 120);
});

test("references keep their links", () => {
  // A later group lists EC2 again: it reuses the drawing, records the link.
  const ref = awsDefineReference(awsEc2, { group: "hybrid-edge", desc: "EC2 tại edge" });
  assert.equal(ref.meta.refersTo, "compute/ec2");
  assert.equal(ref.meta.group, "hybrid-edge");
  assert.equal(toSVG(ref({ id: "r" }), { idPrefix: "t" }), toSVG(awsEc2({ id: "r" }), { idPrefix: "t" }));
  assert.throws(() => awsDefineService({ id: "bad", group: "nope", name: "n", desc: "d", prop: () => "" }));
  assert.throws(() => awsDefineService({ id: "bad", group: "compute", name: "n", desc: "d" }), /prop/);
});

test("the AWS registry lists every group's services once", () => {
  assert.equal(AWS_SERVICES.length, Object.keys(AWS_CATALOG).length);
  assert.equal(AWS_SERVICES.length, Object.values(LISTS).reduce((n, l) => n + l.length, 0));
  assert.equal(AWS_SERVICES.length, 425);
  // All 30 groups of the catalog have assets.
  for (const g of AWS_GROUPS) assert.ok(awsServicesOf(g.key).length > 0, g.key);
});

test("Fargate: the container floats straight above its ring (COMP-908 fix)", async () => {
  const { FARGATE_LAYOUT: L } = await import("../src/assets/aws/compute.js");
  assert.ok(L, "layout is exported");
  // The container is centred on the base.
  assert.equal(L.box.x + L.box.w / 2, 0);
  assert.equal(L.box.y + L.box.d / 2, 0);
  // Every footprint corner lies inside the ring, with a margin.
  for (const X of [L.box.x, L.box.x + L.box.w]) for (const Y of [L.box.y, L.box.y + L.box.d]) {
    assert.ok((X / L.ring.rx) ** 2 + (Y / L.ring.ry) ** 2 <= 0.9, `corner ${X},${Y} inside the ring`);
  }
  // Low hover, so the container does not drift up away from its ring.
  assert.ok(L.hover <= 6, `hover ${L.hover}`);
});

test("PrivateLink: the duct runs from one server straight into the other (COMP-912 fix)", async () => {
  const { PRIVATELINK_LAYOUT: L } = await import("../src/assets/aws/networking.js");
  assert.ok(L, "layout is exported");
  const [a, b] = L.servers, p = L.pipe;
  // The duct starts at the face of the first server and ends at the face of the second.
  assert.equal(p.x, a.x + a.w);
  assert.equal(p.x + p.w, b.x);
  // It meets each server inside its side face, above the yard walls.
  for (const s of [a, b]) {
    assert.ok(p.y >= s.y && p.y + p.d <= s.y + s.d, "duct inside the server face (y)");
    assert.ok(p.z >= s.z && p.z + p.h <= s.z + s.h, "duct inside the server face (z)");
  }
  assert.ok(p.z >= 2 + 3, "duct clears the yard walls");
  // Both networks sit side by side along one axis, so nothing stacks on screen.
  assert.equal(L.yards[0].y, L.yards[1].y);
  for (const u of L.posts) assert.ok(u > p.x && u < p.x + p.w, "posts under the duct");
});
