import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import * as kit from "../src/index.js";

const { AWS_GROUPS, AWS_ICON_SERVICES, AWS_ICON_CATALOG, AWS_CATALOG, awsIconAssetSVG, awsIconServicesOf, awsIconAssetName, toSVG } = kit;

// Services with their own icon (COMP-939 mapping table), in catalog order,
// with the reference icon stem from the AWS Architecture Icons package (07/2026).
const LISTS = {
  "compute": [
    ["Amazon EC2", "Amazon-EC2"],
    ["Amazon EC2 Auto Scaling", "Amazon-EC2-Auto-Scaling"],
    ["Amazon EC2 Image Builder", "Amazon-EC2-Image-Builder"],
    ["Amazon Lightsail", "Amazon-Lightsail"],
    ["AWS Lambda", "AWS-Lambda"],
    ["AWS Batch", "AWS-Batch"],
    ["AWS Elastic Beanstalk", "AWS-Elastic-Beanstalk"],
    ["AWS App Runner", "AWS-App-Runner"],
    ["AWS Fargate", "AWS-Fargate"],
    ["AWS Auto Scaling", "AWS-Auto-Scaling"],
    ["AWS Application Auto Scaling", "AWS-Application-Auto-Scaling"],
    ["AWS Parallel Computing Service (PCS)", "AWS-Parallel-Computing-Service"],
    ["AWS ParallelCluster", "AWS-Parallel-Cluster"],
    ["AWS Serverless Application Repository", "AWS-Serverless-Application-Repository"],
    ["AWS Nitro Enclaves", "AWS-Nitro-Enclaves"],
  ],
  "containers": [
    ["Amazon ECS", "Amazon-Elastic-Container-Service"],
    ["Amazon ECS Anywhere", "Amazon-ECS-Anywhere"],
    ["Amazon EKS", "Amazon-Elastic-Kubernetes-Service"],
    ["Amazon EKS Anywhere", "Amazon-EKS-Anywhere"],
    ["Amazon EKS Distro", "Amazon-EKS-Distro"],
    ["Amazon ECR", "Amazon-Elastic-Container-Registry"],
    ["Red Hat OpenShift Service on AWS (ROSA)", "Red-Hat-OpenShift-Service-on-AWS"],
  ],
  "storage": [
    ["Amazon S3", "Amazon-Simple-Storage-Service"],
    ["Amazon S3 Glacier", "Amazon-Simple-Storage-Service-Glacier"],
    ["Amazon EBS", "Amazon-Elastic-Block-Store"],
    ["Amazon EFS", "Amazon-EFS"],
    ["Amazon FSx for Windows File Server", "Amazon-FSx-for-WFS"],
    ["Amazon FSx for Lustre", "Amazon-FSx-for-Lustre"],
    ["Amazon FSx for NetApp ONTAP", "Amazon-FSx-for-NetApp-ONTAP"],
    ["Amazon FSx for OpenZFS", "Amazon-FSx-for-OpenZFS"],
    ["Amazon File Cache", "Amazon-File-Cache"],
    ["AWS Storage Gateway", "AWS-Storage-Gateway"],
    ["AWS Backup", "AWS-Backup"],
    ["AWS Snowball Edge", "AWS-Snowball-Edge"],
    ["AWS Data Transfer Terminal", "AWS-Data-Transfer-Terminal"],
  ],
  "databases": [
    ["Amazon RDS", "Amazon-RDS"],
    ["Amazon Aurora", "Amazon-Aurora"],
    ["Amazon DynamoDB", "Amazon-DynamoDB"],
    ["Amazon DocumentDB", "Amazon-DocumentDB"],
    ["Amazon ElastiCache", "Amazon-ElastiCache"],
    ["Amazon MemoryDB", "Amazon-MemoryDB"],
    ["Amazon Neptune", "Amazon-Neptune"],
    ["Amazon Keyspaces", "Amazon-Keyspaces"],
    ["Amazon Timestream for LiveAnalytics", "Amazon-Timestream"],
    ["Oracle Database@AWS", "Oracle-Database-at-AWS"],
  ],
  "networking": [
    ["Amazon VPC", "Amazon-Virtual-Private-Cloud"],
    ["Amazon CloudFront", "Amazon-CloudFront"],
    ["Amazon Route 53", "Amazon-Route-53"],
    ["Amazon API Gateway", "Amazon-API-Gateway"],
    ["Elastic Load Balancing (ELB)", "Elastic-Load-Balancing"],
    ["AWS Direct Connect", "AWS-Direct-Connect"],
    ["AWS Site-to-Site VPN", "AWS-Site-to-Site-VPN"],
    ["AWS Client VPN", "AWS-Client-VPN"],
    ["AWS Transit Gateway", "AWS-Transit-Gateway"],
    ["AWS PrivateLink", "AWS-PrivateLink"],
    ["AWS Global Accelerator", "AWS-Global-Accelerator"],
    ["AWS Cloud WAN", "AWS-Cloud-WAN"],
    ["AWS Cloud Map", "AWS-Cloud-Map"],
    ["Amazon VPC Lattice", "Amazon-VPC-Lattice"],
    ["Amazon Application Recovery Controller", "Amazon-Application-Recovery-Controller"],
    ["AWS Verified Access", "AWS-Verified-Access"],
    ["AWS Interconnect", "AWS-Interconnect"],
    ["AWS RTB Fabric", "AWS-RTB-Fabric"],
  ],
  "generative-ai": [
    ["Amazon Bedrock", "Amazon-Bedrock"],
    ["Amazon Bedrock AgentCore", "Amazon-Bedrock-AgentCore"],
    ["Amazon SageMaker", "Amazon-SageMaker"],
    ["Amazon SageMaker AI", "Amazon-SageMaker-AI"],
    ["Amazon Nova", "Amazon-Nova"],
    ["AWS Quick", "Amazon-Quick"],
  ],
  "machine-learning": [
    ["Amazon Comprehend", "Amazon-Comprehend"],
    ["Amazon Comprehend Medical", "Amazon-Comprehend-Medical"],
    ["Amazon Rekognition", "Amazon-Rekognition"],
    ["Amazon Textract", "Amazon-Textract"],
    ["Amazon Transcribe", "Amazon-Transcribe"],
    ["Amazon Polly", "Amazon-Polly"],
    ["Amazon Translate", "Amazon-Translate"],
    ["Amazon Lex", "Amazon-Lex"],
    ["Amazon Personalize", "Amazon-Personalize"],
    ["Amazon Kendra", "Amazon-Kendra"],
    ["Amazon Forecast", "Amazon-Forecast"],
    ["Amazon Fraud Detector", "Amazon-Fraud-Detector"],
    ["Amazon Augmented AI (A2I)", "Amazon-Augmented-AI-A2I"],
    ["Amazon Monitron", "Amazon-Monitron"],
    ["AWS Deep Learning AMIs", "AWS-Deep-Learning-AMIs"],
    ["AWS Deep Learning Containers", "AWS-Deep-Learning-Containers"],
  ],
  "analytics": [
    ["Amazon Athena", "Amazon-Athena"],
    ["Amazon EMR", "Amazon-EMR"],
    ["Amazon Redshift", "Amazon-Redshift"],
    ["Amazon OpenSearch Service", "Amazon-OpenSearch-Service"],
    ["Amazon CloudSearch", "Amazon-CloudSearch"],
    ["Amazon Kinesis Data Streams", "Amazon-Kinesis-Data-Streams"],
    ["Amazon Kinesis Video Streams", "Amazon-Kinesis-Video-Streams"],
    ["Amazon Data Firehose", "Amazon-Data-Firehose"],
    ["Amazon Managed Service for Apache Flink", "Amazon-Managed-Service-for-Apache-Flink"],
    ["Amazon MSK", "Amazon-Managed-Streaming-for-Apache-Kafka"],
    ["AWS Glue", "AWS-Glue"],
    ["AWS Glue DataBrew", "AWS-Glue-DataBrew"],
    ["AWS Lake Formation", "AWS-Lake-Formation"],
    ["AWS Data Exchange", "AWS-Data-Exchange"],
    ["Amazon DataZone", "Amazon-DataZone"],
    ["AWS Clean Rooms", "AWS-Clean-Rooms"],
    ["AWS Entity Resolution", "AWS-Entity-Resolution"],
  ],
  "integration": [
    ["Amazon SQS", "Amazon-Simple-Queue-Service"],
    ["Amazon SNS", "Amazon-Simple-Notification-Service"],
    ["Amazon EventBridge", "Amazon-EventBridge"],
    ["AWS Step Functions", "AWS-Step-Functions"],
    ["Amazon MQ", "Amazon-MQ"],
    ["Amazon AppFlow", "Amazon-AppFlow"],
    ["Amazon MWAA", "Amazon-Managed-Workflows-for-Apache-Airflow"],
    ["AWS B2B Data Interchange", "AWS-B2B-Data-Interchange"],
    ["AWS AppSync", "AWS-AppSync"],
  ],
  "security": [
    ["AWS IAM", "AWS-Identity-and-Access-Management"],
    ["AWS IAM Identity Center", "AWS-IAM-Identity-Center"],
    ["Amazon Cognito", "Amazon-Cognito"],
    ["AWS Directory Service", "AWS-Directory-Service"],
    ["Amazon Cloud Directory", "Amazon-Cloud-Directory"],
    ["AWS Resource Access Manager", "AWS-Resource-Access-Manager"],
    ["Amazon Verified Permissions", "Amazon-Verified-Permissions"],
    ["AWS Secrets Manager", "AWS-Secrets-Manager"],
    ["Amazon GuardDuty", "Amazon-GuardDuty"],
    ["Amazon Inspector", "Amazon-Inspector"],
    ["Amazon Detective", "Amazon-Detective"],
    ["Amazon Macie", "Amazon-Macie"],
    ["AWS Security Hub", "AWS-Security-Hub"],
    ["Amazon Security Lake", "Amazon-Security-Lake"],
    ["AWS Security Incident Response", "AWS-Security-Incident-Response"],
    ["AWS Firewall Manager", "AWS-Firewall-Manager"],
    ["AWS Network Firewall", "AWS-Network-Firewall"],
    ["AWS WAF", "AWS-WAF"],
    ["AWS Shield", "AWS-Shield"],
    ["AWS Signer", "AWS-Signer"],
    ["AWS Security Agent", "AWS-Security-Agent"],
  ],
  "cryptography": [
    ["AWS Key Management Service (KMS)", "AWS-Key-Management-Service"],
    ["AWS CloudHSM", "AWS-CloudHSM"],
    ["AWS Certificate Manager (ACM)", "AWS-Certificate-Manager"],
    ["AWS Private Certificate Authority", "AWS-Private-Certificate-Authority"],
    ["AWS Payment Cryptography", "AWS-Payment-Cryptography"],
    ["AWS Artifact", "AWS-Artifact"],
    ["AWS Audit Manager", "AWS-Audit-Manager"],
  ],
  "management": [
    ["AWS Organizations", "AWS-Organizations"],
    ["AWS Control Tower", "AWS-Control-Tower"],
    ["AWS Management Console", "AWS-Management-Console"],
    ["AWS Console Mobile Application", "AWS-Console-Mobile-Application"],
    ["AWS CloudFormation", "AWS-CloudFormation"],
    ["AWS Config", "AWS-Config"],
    ["AWS CloudTrail", "AWS-CloudTrail"],
    ["AWS Systems Manager", "AWS-Systems-Manager"],
    ["AWS AppConfig", "AWS-AppConfig"],
    ["AWS Service Catalog", "AWS-Service-Catalog"],
    ["AWS Resource Explorer", "AWS-Resource-Explorer"],
    ["AWS Launch Wizard", "AWS-Launch-Wizard"],
    ["AWS License Manager", "AWS-License-Manager"],
    ["AWS Trusted Advisor", "AWS-Trusted-Advisor"],
    ["AWS Well-Architected Tool", "AWS-Well-Architected-Tool"],
    ["AWS Health Dashboard", "AWS-Health-Dashboard"],
    ["AWS Resilience Hub", "AWS-Resilience-Hub"],
    ["AWS User Notifications", "AWS-User-Notifications"],
    ["AWS Service Management Connector", "AWS-Service-Management-Connector"],
  ],
  "monitoring": [
    ["Amazon CloudWatch", "Amazon-CloudWatch"],
    ["AWS X-Ray", "AWS-X-Ray"],
    ["Amazon Managed Grafana", "Amazon-Managed-Grafana"],
    ["Amazon Managed Service for Prometheus", "Amazon-Managed-Service-for-Prometheus"],
    ["Amazon DevOps Guru", "Amazon-DevOps-Guru"],
    ["AWS Fault Injection Service", "AWS-Fault-Injection-Service"],
  ],
  "developer-tools": [
    ["AWS CodeCommit", "AWS-CodeCommit"],
    ["AWS CodeBuild", "AWS-CodeBuild"],
    ["AWS CodeDeploy", "AWS-CodeDeploy"],
    ["AWS CodePipeline", "AWS-CodePipeline"],
    ["AWS CodeArtifact", "AWS-CodeArtifact"],
    ["Amazon CodeCatalyst", "Amazon-CodeCatalyst"],
    ["AWS Cloud9", "AWS-Cloud9"],
    ["AWS CloudShell", "AWS-CloudShell"],
    ["AWS Cloud Control API", "AWS-Cloud-Control-API"],
    ["AWS Cloud Development Kit (CDK)", "AWS-Cloud-Development-Kit"],
    ["AWS Infrastructure Composer", "AWS-Infrastructure-Composer"],
    ["AWS CLI", "AWS-Command-Line-Interface"],
    ["AWS SDKs", "AWS-Tools-and-SDKs"],
    ["Amazon Corretto", "Amazon-Corretto"],
  ],
  "cloud-financial": [
    ["AWS Cost Explorer", "AWS-Cost-Explorer"],
    ["AWS Budgets", "AWS-Budgets"],
    ["AWS Cost and Usage Report", "AWS-Cost-and-Usage-Report"],
    ["AWS Billing Conductor", "AWS-Billing-Conductor"],
    ["AWS Compute Optimizer", "AWS-Compute-Optimizer"],
    ["AWS Savings Plans", "Savings-Plans"],
    ["AWS Sustainability", "AWS-Sustainability"],
  ],
  "migration": [
    ["AWS Application Migration Service (MGN)", "AWS-Application-Migration-Service"],
    ["AWS Application Discovery Service", "AWS-Application-Discovery-Service"],
    ["AWS Database Migration Service (DMS)", "AWS-Database-Migration-Service"],
    ["AWS DataSync", "AWS-DataSync"],
    ["AWS Transfer Family", "AWS-Transfer-Family"],
    ["AWS Mainframe Modernization", "AWS-Mainframe-Modernization"],
    ["AWS Transform", "AWS-Transform"],
    ["AWS Elastic Disaster Recovery", "AWS-Elastic-Disaster-Recovery"],
    ["Amazon Elastic VMware Service (EVS)", "Amazon-Elastic-VMware-Service"],
  ],
  "frontend-mobile": [
    ["AWS Amplify", "AWS-Amplify"],
    ["AWS Device Farm", "AWS-Device-Farm"],
    ["Amazon Location Service", "Amazon-Location-Service"],
    ["AWS App Studio", "AWS-App-Studio"],
  ],
  "iot": [
    ["AWS IoT Core", "AWS-IoT-Core"],
    ["AWS IoT Device Management", "AWS-IoT-Device-Management"],
    ["AWS IoT Device Defender", "AWS-IoT-Device-Defender"],
    ["AWS IoT Greengrass V2", "AWS-IoT-Greengrass"],
    ["AWS IoT SiteWise", "AWS-IoT-SiteWise"],
    ["AWS IoT TwinMaker", "AWS-IoT-TwinMaker"],
    ["AWS IoT FleetWise", "AWS-IoT-FleetWise"],
    ["AWS IoT ExpressLink", "AWS-IoT-ExpressLink"],
    ["FreeRTOS", "FreeRTOS"],
  ],
  "media": [
    ["AWS Elemental MediaConnect", "AWS-Elemental-MediaConnect"],
    ["AWS Elemental MediaConvert", "AWS-Elemental-MediaConvert"],
    ["AWS Elemental MediaLive", "AWS-Elemental-MediaLive"],
    ["AWS Elemental MediaPackage", "AWS-Elemental-MediaPackage"],
    ["AWS Elemental MediaTailor", "AWS-Elemental-MediaTailor"],
    ["AWS Elemental Inference", "AWS-Elemental-Inference"],
    ["AWS Elemental On-Premises", "AWS-Elemental-Appliances-&-Software"],
    ["Amazon Interactive Video Service (IVS)", "Amazon-Interactive-Video-Service"],
    ["AWS Deadline Cloud", "AWS-Deadline-Cloud"],
    ["AWS Thinkbox Deadline 10", "AWS-Thinkbox-Deadline"],
  ],
  "business-apps": [
    ["AWS AppFabric", "AWS-AppFabric"],
    ["Amazon Chime SDK", "Amazon-Chime-SDK"],
    ["AWS Wickr", "AWS-Wickr"],
    ["Amazon WorkMail", "Amazon-WorkMail"],
    ["AWS Supply Chain", "AWS-Supply-Chain"],
    ["AWS Marketplace", "AWS-Marketplace_Light"],
  ],
  "customer-experience": [
    ["Amazon Connect Customer", "Amazon-Connect"],
    ["Amazon Simple Email Service (SES)", "Amazon-Simple-Email-Service"],
    ["AWS End User Messaging", "AWS-End-User-Messaging"],
  ],
  "end-user-computing": [
    ["Amazon WorkSpaces", "Amazon-WorkSpaces"],
    ["Amazon DCV", "Amazon-DCV"],
  ],
  "hybrid-edge": [
    ["AWS Outposts", "AWS-Outposts-family"],
    ["AWS Local Zones", "AWS-Local-Zones"],
    ["AWS Wavelength", "AWS-Wavelength"],
    ["AWS Telco Network Builder", "AWS-Telco-Network-Builder"],
  ],
  "healthcare": [
    ["AWS HealthLake", "AWS-HealthLake"],
    ["AWS HealthImaging", "AWS-HealthImaging"],
    ["AWS HealthOmics", "AWS-HealthOmics"],
    ["AWS HealthScribe", "AWS-HealthScribe"],
  ],
  "game-dev": [
    ["Amazon GameLift Servers", "Amazon-GameLift-Servers"],
    ["Amazon GameLift Streams", "Amazon-GameLift-Streams"],
  ],
  "blockchain": [
    ["Amazon Managed Blockchain", "Amazon-Managed-Blockchain"],
  ],
  "quantum": [
    ["Amazon Braket", "Amazon-Braket"],
  ],
  "space": [
    ["AWS Ground Station", "AWS-Ground-Station"],
  ],
  "customer-enablement": [
    ["AWS Support", "AWS-Support"],
    ["AWS Managed Services (AMS)", "AWS-Managed-Services"],
    ["AWS Professional Services", "AWS-Professional-Services"],
    ["AWS Training and Certification", "AWS-Training-Certification"],
    ["AWS re:Post", "AWS-rePost"],
    ["AWS re:Post Private", "AWS-rePost-Private"],
    ["AWS Partner Central", "AWS-Partner-Central"],
  ],
};

for (const [key, items] of Object.entries(LISTS)) {
  test(`icon set: every ${key} service with its own icon has an asset, in catalog order`, () => {
    const list = awsIconServicesOf(key);
    assert.deepEqual(list.map((m) => m.meta.name), items.map((i) => i[0]));
    assert.deepEqual(list.map((m) => m.meta.icon), items.map((i) => i[1]));
    for (const make of list) assert.equal(make.meta.group, key);
    assert.equal(new Set(list.map((m) => m.meta.id)).size, list.length);
  });
}

test("icon set: the registry lists 248 services, groups without icon assets are empty", () => {
  assert.equal(AWS_ICON_SERVICES.length, 248);
  assert.equal(Object.keys(AWS_ICON_CATALOG).length, 248);
  for (const g of AWS_GROUPS) if (!LISTS[g.key]) assert.deepEqual(awsIconServicesOf(g.key), []);
  assert.throws(() => awsIconServicesOf("nope"));
  assert.throws(() => awsIconAssetSVG("aws-icon-compute-nope"));
});

test("icon set: names do not clash with the function-based AWS set", () => {
  for (const make of AWS_ICON_SERVICES) {
    const name = awsIconAssetName(make);
    assert.match(name, /^aws-icon-/);
    assert.ok(!(name in AWS_CATALOG), name);
  }
  const iconExports = Object.keys(kit).filter((k) => k.startsWith("awsIcon") && typeof kit[k] === "function" && kit[k].meta);
  assert.equal(iconExports.length, 248);
  for (const k of iconExports) assert.equal(kit[k].meta.set, "icon");
  // The function-based factories are still the old ones.
  assert.equal(kit.awsEc2.meta.refersTo, null);
  assert.equal(kit.awsIconEc2.meta.name, kit.awsEc2.meta.name);
});

test("icon set: every asset keeps the shared height budget", () => {
  for (const make of AWS_ICON_SERVICES) assert.ok(make({}).box.h <= kit.AWS_ICON_MAX_PROP_H, make.meta.name);
});

test("icon set: every service has its own drawing", () => {
  const seen = new Map();
  for (const make of AWS_ICON_SERVICES) {
    const svg = toSVG(make({ id: "x" }), { idPrefix: "t", theme: "light" }).replace(/data-aws-(service|icon)="[^"]+"/g, "");
    assert.ok(!seen.has(svg), `${make.meta.name} draws the same as ${seen.get(svg)}`);
    seen.set(svg, make.meta.name);
  }
});

test("icon set: every asset renders to a well-formed SVG in every theme", () => {
  for (const name of Object.keys(AWS_ICON_CATALOG)) {
    for (const theme of [null, "light", "dark"]) {
      const svg = awsIconAssetSVG(name, { theme });
      assert.match(svg, /^<svg xmlns="http:\/\/www.w3.org\/2000\/svg"/, name);
      assert.ok(svg.endsWith("</svg>"), name);
      assert.doesNotMatch(svg, /NaN|undefined|Infinity/, name);
      const opens = (svg.match(/<g[\s>]/g) ?? []).length, closes = (svg.match(/<\/g>/g) ?? []).length;
      assert.equal(opens, closes, `${name}: balanced <g>`);
      if (theme) assert.doesNotMatch(svg, /var\(/, name);
    }
  }
});

test("icon set: drawings hold no text, logo, embedded image or label", () => {
  for (const name of Object.keys(AWS_ICON_CATALOG)) {
    const svg = awsIconAssetSVG(name);
    // The title and aria-label carry the service name for accessibility; nothing is drawn as text.
    const body = svg.replace(/<title>[^<]*<\/title>/, "").replace(/aria-label="[^"]*"/, "");
    assert.doesNotMatch(body, /<text|<image|<use|href=|iso-pill|iso-aws-badge/, name);
    assert.doesNotMatch(body.replace(/data-aws-icon="[^"]+"/, ""), /AWS|Amazon/, name);
    assert.match(svg, new RegExp(`data-aws-icon="${kit.esc(AWS_ICON_CATALOG[name].meta.icon)}"`), name);
  }
});

test("icon set: no official icon file is part of the repo", () => {
  const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.name === "node_modules" || e.name.startsWith(".") ? [] : e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]);
  const files = walk(fileURLToPath(new URL("..", import.meta.url)).replace(/\/$/, ""));
  assert.deepEqual(files.filter((f) => /Arch_[^/]*\.(svg|png)$/.test(f)), []);
  for (const f of files.filter((f) => f.includes("/src/assets/aws-icons/"))) {
    assert.doesNotMatch(readFileSync(f, "utf8"), /<svg|base64/, f);
  }
});

test("icon set: factories take a position and compose with the other set", () => {
  const items = [kit.awsIconLambda({ x: 0, y: 0, id: "a" }), kit.awsLambda({ x: 120, y: 0, id: "b" })];
  const svg = toSVG(items, { idPrefix: "t" });
  assert.match(svg, /data-iso-item="a"/);
  assert.match(svg, /data-iso-item="b"/);
  assert.equal(items[0].box.w, 56);
  assert.throws(() => kit.awsDefineIconService({ id: "x", group: "compute", name: "n", desc: "d", prop: () => "" }), /icon/);
});
