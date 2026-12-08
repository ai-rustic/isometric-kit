import { test } from "node:test";
import assert from "node:assert/strict";
import {
  AWS_GROUPS, AWS_SERVICES, AWS_CATALOG, AWS_STATUS, GROUP_MATERIALS, awsAssetSVG, awsServicesOf, awsGroup,
  awsDefineService, awsDefineVariant, awsDefineReference, awsEc2, awsAppRunner, awsGraviton, palette, toSVG, themeCSS,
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

// The Compute list from the catalog (COMP-908), in order. ⚪ = component.
const COMPUTE = [
  ["Amazon EC2"], ["Amazon EC2 Auto Scaling"], ["Amazon EC2 Image Builder"], ["Amazon EC2 Instance Connect"],
  ["Amazon EC2 Spot Instances", "⚪"], ["Amazon Lightsail"], ["AWS Lambda"], ["AWS Batch"], ["AWS Elastic Beanstalk"],
  ["AWS App Runner", "🟡"], ["AWS Fargate"], ["AWS Auto Scaling"], ["AWS Application Auto Scaling"],
  ["AWS Parallel Computing Service (PCS)"], ["AWS ParallelCluster", "⚪"], ["AWS Serverless Application Repository"],
  ["Amazon Linux", "⚪"], ["AWS Nitro System", "⚪"], ["AWS Nitro Enclaves", "⚪"], ["AWS Nitro Sandboxes", "⚪"],
  ["AWS Graviton", "⚪"], ["AWS Inferentia", "⚪"], ["AWS Trainium", "⚪"],
];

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

test("every Compute item of the catalog has an asset, in catalog order", () => {
  const list = awsServicesOf("compute");
  assert.deepEqual(list.map((m) => m.meta.name), COMPUTE.map((c) => c[0]));
  list.forEach((make, i) => {
    const mark = COMPUTE[i][1];
    assert.equal(make.meta.component, mark === "⚪", make.meta.name);
    if (mark === "⚪") assert.ok(make.meta.variantOf, `${make.meta.name} is a variant`);
    if (mark === "🟡") assert.equal(make.meta.status, "maintenance");
    if (!mark) assert.equal(make.meta.status, null);
    assert.equal(make.meta.group, "compute");
  });
  assert.equal(new Set(list.map((m) => m.meta.id)).size, list.length);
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

test("the base is off by default and on with base: true", () => {
  const plain = awsAssetSVG("aws-compute-ec2");
  assert.doesNotMatch(plain, />01 COMPUTE</);
  assert.doesNotMatch(plain, /data-aws-base/);
  assert.doesNotMatch(plain, /--iso-aws-compute-left/);
  // The group still shows: a dot in the group colour inside the name pill.
  assert.match(plain, /iso-pill-dot[^>]*--iso-aws-compute-top/);
  const based = awsAssetSVG("aws-compute-ec2", { base: true });
  assert.match(based, />01 COMPUTE</);
  assert.match(based, /data-aws-base="true"/);
  // Without the base the asset is smaller.
  const size = (svg) => svg.match(/viewBox="0 0 (\d+) (\d+)"/).slice(1).map(Number);
  assert.ok(size(plain)[0] < size(based)[0]);
  // Every asset renders cleanly with the base too.
  for (const name of Object.keys(AWS_CATALOG)) assert.doesNotMatch(awsAssetSVG(name, { base: true, theme: "dark" }), /NaN|undefined/, name);
});

test("the frame carries the name, the ⚪ badge and the status tag", () => {
  const ec2 = awsAssetSVG("aws-compute-ec2");
  assert.match(ec2, /data-aws-group="compute"/);
  assert.match(ec2, /data-aws-service="ec2"/);
  assert.match(ec2, />EC2</);
  assert.doesNotMatch(ec2, /iso-aws-badge|iso-aws-status/);
  const spot = awsAssetSVG("aws-compute-ec2-spot-instances");
  assert.match(spot, /iso-aws-badge/);
  assert.match(spot, />SPOT</);
  const runner = toSVG(awsAppRunner({ id: "ar" }), { idPrefix: "t" });
  assert.match(runner, /iso-aws-status/);
  assert.match(runner, /data-aws-status="maintenance"/);
  assert.match(runner, new RegExp(AWS_STATUS.maintenance.text));
  assert.match(runner, /data-iso-item="ar-name"/);
});

test("factories take a position and compose with other items", () => {
  const items = [awsEc2({ x: 0, y: 0, id: "a" }), awsGraviton({ x: 120, y: 0, id: "b" })].flat();
  const svg = toSVG(items, { idPrefix: "t" });
  assert.match(svg, /data-iso-item="a"/);
  assert.match(svg, /data-iso-item="b"/);
  const box = items.find((it) => it.id === "b").box;
  assert.equal(box.x + box.w / 2, 120 + 38);
});

test("variants and references keep their links", () => {
  const svc = awsDefineService({ id: "demo", group: "compute", name: "Demo", label: "Demo", desc: "d", prop: () => "", propH: 10 });
  const v = awsDefineVariant(svc, { id: "demo-chip", name: "Demo Chip", label: "Chip", desc: "c", badge: "chip" });
  assert.equal(v.meta.variantOf, "compute/demo");
  assert.ok(v.meta.component);
  assert.throws(() => awsDefineVariant(svc, { id: "x", name: "X", label: "X", desc: "x" }), /badge/);
  // A later group lists EC2 again: it reuses the drawing, records the link.
  const ref = awsDefineReference(awsEc2, { group: "hybrid-edge", desc: "EC2 tại edge" });
  assert.equal(ref.meta.refersTo, "compute/ec2");
  assert.equal(ref.meta.group, "hybrid-edge");
  assert.equal(toSVG(ref({ id: "r" }), { idPrefix: "t" }), toSVG(awsEc2({ id: "r" }), { idPrefix: "t" }));
  assert.throws(() => awsDefineService({ id: "bad", group: "nope", name: "n", label: "l", desc: "d" }));
  assert.throws(() => awsDefineService({ id: "bad", group: "compute", name: "n", label: "l", desc: "d", status: "gone" }));
});

test("the AWS registry lists every group's services once", () => {
  assert.equal(AWS_SERVICES.length, Object.keys(AWS_CATALOG).length);
  assert.equal(AWS_SERVICES.length, 23);
  assert.deepEqual(awsServicesOf("storage"), []);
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
