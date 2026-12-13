import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));

test("package.json has required public npm metadata", () => {
  assert.notEqual(pkg.private, true);
  assert.equal(pkg.license, "MIT");
  assert.equal(pkg.publishConfig?.access, "public");
  assert.ok(pkg.repository?.url, "repository.url");
  assert.ok(pkg.homepage, "homepage");
  assert.ok(pkg.bugs?.url, "bugs.url");
  assert.ok(Array.isArray(pkg.keywords) && pkg.keywords.length > 0, "keywords");
  for (const required of ["src", "dist/types", "LICENSE", "THIRD_PARTY_NOTICES.md"]) {
    assert.ok(pkg.files.includes(required), `files includes ${required}`);
  }
  assert.equal(pkg.types, "./dist/types/index.d.ts");
  assert.equal(typeof pkg.scripts?.["build:types"], "string");
});

test("every subpath export declares TypeScript types before default", () => {
  const rootUrl = new URL("../", import.meta.url);
  const hasBuiltTypes = existsSync(new URL("dist/types/index.d.ts", rootUrl));
  const hasBuiltCatalog = existsSync(new URL("dist/catalog.json", rootUrl));
  for (const [subpath, target] of Object.entries(pkg.exports)) {
    if (subpath.endsWith(".json")) {
      assert.equal(typeof target, "string", `${subpath} maps to a JSON file path`);
      assert.match(target, /^\.\/.+\.json$/, `${subpath} JSON target path`);
      if (subpath !== "./catalog.json" || hasBuiltCatalog) {
        assert.ok(existsSync(new URL(target, rootUrl)), `${subpath} JSON file exists: ${target}`);
      }
      continue;
    }
    assert.equal(typeof target, "object", `${subpath} uses conditional export object`);
    assert.deepEqual(Object.keys(target), ["types", "default"], `${subpath} lists types before default`);
    assert.match(target.types, /^\.\/dist\/types\/.+\.d\.ts$/, `${subpath} types path`);
    assert.match(target.default, /^\.\/src\/.+\.js$/, `${subpath} default path`);
    if (hasBuiltTypes) {
      assert.ok(existsSync(new URL(target.types, rootUrl)), `${subpath} declaration file exists: ${target.types}`);
    }
  }
});

test("CLI bin entries use LF line endings and a valid node shebang", () => {
  const rootUrl = new URL("../", import.meta.url);
  for (const [name, relPath] of Object.entries(pkg.bin ?? {})) {
    const buf = readFileSync(new URL(relPath, rootUrl));
    assert.equal(buf.includes(0x0d), false, `bin.${name} (${relPath}) must use LF line endings, not CRLF`);
    const text = buf.toString("utf8");
    assert.ok(text.startsWith("#!/usr/bin/env node\n"), `bin.${name} (${relPath}) starts with #!/usr/bin/env node\\n`);
  }
});

test("core, general, assets/base, assets, aws, aws/groups and scenes subpaths resolve", async () => {
  const [root, core, assets, general, base, aws, groups, scenes] = await Promise.all([
    import("@ai-rustic/isometric-kit"),
    import("@ai-rustic/isometric-kit/core"),
    import("@ai-rustic/isometric-kit/assets"),
    import("@ai-rustic/isometric-kit/general"),
    import("@ai-rustic/isometric-kit/assets/base"),
    import("@ai-rustic/isometric-kit/aws"),
    import("@ai-rustic/isometric-kit/aws/groups"),
    import("@ai-rustic/isometric-kit/scenes"),
  ]);

  assert.equal(typeof root.toSVG, "function");
  assert.equal(typeof core.toSVG, "function");
  assert.equal(typeof assets.serverRack, "function");
  assert.equal(typeof assets.awsEc2, "function");
  assert.equal(typeof general.serverRack, "function");
  assert.equal(typeof general.database, "function");
  assert.equal(typeof general.zone, "function");
  assert.equal(typeof general.gateway, "function");
  assert.equal(typeof base.serverRack, "function");
  assert.equal(typeof base.assetSVG, "function");
  assert.equal("AWS_CATALOG" in general, false, "general stays free of AWS exports");
  assert.equal("AWS_CATALOG" in base, false, "assets/base stays free of AWS exports");
  assert.equal("AZURE_CATALOG" in base, false, "assets/base stays free of Azure exports");
  assert.equal("AZURE_CATALOG" in aws, false, "the AWS pack stays free of Azure exports");
  for (const [name, mod] of [["assets/base", base], ["aws", aws], ["azure", await import("@ai-rustic/isometric-kit/azure")]]) {
    assert.equal("GCP_CATALOG" in mod, false, `${name} stays free of Google Cloud exports`);
  }
  for (const name of ["general", "aws", "azure", "gcp"]) {
    assert.equal("EMBEDDED_CATALOG" in await import(`@ai-rustic/isometric-kit/${name}`), false, `${name} stays free of Embedded exports`);
  }
  assert.equal(typeof aws.awsEc2, "function");
  assert.equal(groups.AWS_GROUPS.length, 30);
  assert.equal(typeof scenes.mountStepScene, "function");
});

test("every AWS group key has a matching ./aws/<group> subpath export", async () => {
  const { AWS_GROUPS } = await import("@ai-rustic/isometric-kit/aws/groups");
  const { awsServicesOf } = await import("@ai-rustic/isometric-kit/aws");
  const { toSVG } = await import("@ai-rustic/isometric-kit/core");

  for (const g of AWS_GROUPS) {
    const subpath = `./aws/${g.key}`;
    assert.ok(subpath in pkg.exports, `missing export ${subpath}`);
    const mod = await import(`@ai-rustic/isometric-kit/aws/${g.key}`);
    const expected = awsServicesOf(g.key);
    assert.ok(expected.length > 0, `group ${g.key} has services`);
    const exportedList = Object.values(mod).find((v) => Array.isArray(v));
    assert.deepEqual(exportedList, expected, `${subpath} exports its group list`);
    const exportedFns = new Set(Object.values(mod));
    for (const svc of expected) {
      if (!svc.meta.refersTo) assert.ok(exportedFns.has(svc), `${subpath} exports ${svc.meta.id}`);
    }
  }

  // Spot check composing core + single AWS group without importing the full pack.
  const { awsEc2, awsLambda } = await import("@ai-rustic/isometric-kit/aws/compute");
  const svg = toSVG([awsEc2({ x: 0, y: 0 }), awsLambda({ x: 100, y: 0 })], { theme: "light" });
  assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  assert.ok(svg.endsWith("</svg>"));
});

test("every Azure group key has a matching ./azure/<group> subpath export", async () => {
  const { AZURE_GROUPS } = await import("@ai-rustic/isometric-kit/azure/groups");
  const { azureServicesOf, azureFunctions } = await import("@ai-rustic/isometric-kit/azure");
  assert.equal(typeof azureFunctions, "function");
  for (const g of AZURE_GROUPS) {
    const subpath = `./azure/${g.key}`;
    assert.ok(subpath in pkg.exports, `missing export ${subpath}`);
    const mod = await import(`@ai-rustic/isometric-kit/azure/${g.key}`);
    const expected = azureServicesOf(g.key);
    assert.ok(expected.length > 0, `group ${g.key} has services`);
    assert.deepEqual(Object.values(mod).find((v) => Array.isArray(v)), expected, `${subpath} exports its group list`);
    const named = new Map(Object.entries(mod).map(([name, v]) => [v, name]));
    for (const svc of expected) assert.match(named.get(svc) ?? "", /^azure[A-Z]/, `${subpath} exports ${svc.meta.id}`);
  }
});

test("every Google Cloud group key has a matching ./gcp/<group> subpath export", async () => {
  const { GCP_GROUPS } = await import("@ai-rustic/isometric-kit/gcp/groups");
  const { gcpServicesOf, gcpCloudRunFunctions } = await import("@ai-rustic/isometric-kit/gcp");
  assert.equal(typeof gcpCloudRunFunctions, "function");
  for (const g of GCP_GROUPS) {
    const subpath = `./gcp/${g.key}`;
    assert.ok(subpath in pkg.exports, `missing export ${subpath}`);
    const mod = await import(`@ai-rustic/isometric-kit/gcp/${g.key}`);
    const expected = gcpServicesOf(g.key);
    assert.ok(expected.length > 0, `group ${g.key} has services`);
    assert.deepEqual(Object.values(mod).find((v) => Array.isArray(v)), expected, `${subpath} exports its group list`);
    const named = new Map(Object.entries(mod).map(([name, v]) => [v, name]));
    for (const svc of expected) assert.match(named.get(svc) ?? "", /^gcp[A-Z]/, `${subpath} exports ${svc.meta.id}`);
  }
});

test("every Embedded group with components has a matching ./embedded/<group> subpath export", async () => {
  const { EMBEDDED_GROUPS } = await import("@ai-rustic/isometric-kit/embedded/groups");
  const { embeddedComponentsOf, pinAt } = await import("@ai-rustic/isometric-kit/embedded");
  assert.equal(typeof pinAt, "function");
  for (const g of EMBEDDED_GROUPS) {
    const expected = embeddedComponentsOf(g.key);
    if (!expected.length) continue;
    const subpath = `./embedded/${g.key}`;
    assert.ok(subpath in pkg.exports, `missing export ${subpath}`);
    const mod = await import(`@ai-rustic/isometric-kit/embedded/${g.key}`);
    assert.deepEqual(mod[`EMBEDDED_${g.key.toUpperCase().replaceAll("-", "_")}_COMPONENTS`], expected, `${subpath} exports its group list`);
    const named = new Map(Object.entries(mod).map(([name, v]) => [v, name]));
    for (const make of expected) assert.match(named.get(make) ?? "", /^embedded[A-Z]/, `${subpath} exports ${make.meta.id}`);
  }
});
