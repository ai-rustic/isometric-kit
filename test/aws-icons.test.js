import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import * as kit from "../src/index.js";

const { AWS_GROUPS, AWS_ICON_SERVICES, AWS_ICON_CATALOG, AWS_CATALOG, awsIconAssetSVG, awsIconServicesOf, awsIconAssetName, toSVG } = kit;

// Services with their own icon (COMP-939 mapping table, batch 1 = COMP-940), in catalog order,
// with the reference icon stem from the AWS Architecture Icons package (07/2026).
const LISTS = {
  compute: [
    ["Amazon EC2", "Amazon-EC2"], ["Amazon EC2 Auto Scaling", "Amazon-EC2-Auto-Scaling"],
    ["Amazon EC2 Image Builder", "Amazon-EC2-Image-Builder"], ["Amazon Lightsail", "Amazon-Lightsail"],
    ["AWS Lambda", "AWS-Lambda"], ["AWS Batch", "AWS-Batch"], ["AWS Elastic Beanstalk", "AWS-Elastic-Beanstalk"],
    ["AWS App Runner", "AWS-App-Runner"], ["AWS Fargate", "AWS-Fargate"], ["AWS Auto Scaling", "AWS-Auto-Scaling"],
    ["AWS Application Auto Scaling", "AWS-Application-Auto-Scaling"],
    ["AWS Parallel Computing Service (PCS)", "AWS-Parallel-Computing-Service"], ["AWS ParallelCluster", "AWS-Parallel-Cluster"],
    ["AWS Serverless Application Repository", "AWS-Serverless-Application-Repository"], ["AWS Nitro Enclaves", "AWS-Nitro-Enclaves"],
  ],
  containers: [
    ["Amazon ECS", "Amazon-Elastic-Container-Service"], ["Amazon ECS Anywhere", "Amazon-ECS-Anywhere"],
    ["Amazon EKS", "Amazon-Elastic-Kubernetes-Service"], ["Amazon EKS Anywhere", "Amazon-EKS-Anywhere"],
    ["Amazon EKS Distro", "Amazon-EKS-Distro"], ["Amazon ECR", "Amazon-Elastic-Container-Registry"],
    ["Red Hat OpenShift Service on AWS (ROSA)", "Red-Hat-OpenShift-Service-on-AWS"],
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

test("icon set: the registry lists 22 services, groups without icon assets are empty", () => {
  assert.equal(AWS_ICON_SERVICES.length, 22);
  assert.equal(Object.keys(AWS_ICON_CATALOG).length, 22);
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
  assert.equal(iconExports.length, 22);
  for (const k of iconExports) assert.equal(kit[k].meta.set, "icon");
  // The function-based factories are still the old ones.
  assert.equal(kit.awsEc2.meta.refersTo, null);
  assert.equal(kit.awsIconEc2.meta.name, kit.awsEc2.meta.name);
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
    assert.match(svg, new RegExp(`data-aws-icon="${AWS_ICON_CATALOG[name].meta.icon}"`), name);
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
