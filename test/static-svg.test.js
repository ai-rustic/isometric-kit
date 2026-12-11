import { test } from "node:test";
import assert from "node:assert/strict";
import {
  CATALOG, assetSVG, AWS_CATALOG, awsAssetSVG, AZURE_CATALOG, azureAssetSVG, GCP_CATALOG, gcpAssetSVG, EMBEDDED_CATALOG, embeddedAssetSVG, secureMessage, stepSVG,
} from "../src/index.js";

/** The first XML well-formedness error in a markup string, or null. */
function xmlError(xml) {
  const open = [];
  let at = 0;
  for (const m of xml.matchAll(/<(\/?)([a-zA-Z][\w:-]*)((?:\s+[\w:-]+="[^"<]*")*)\s*(\/?)>/g)) {
    const text = xml.slice(at, m.index);
    if (text.includes("<")) return `bad tag near: ${text.slice(0, 120)}`;
    at = m.index + m[0].length;
    const [tag, close, name, attrs, selfClose] = m;
    if (/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[\da-fA-F]+);)/.test(text + attrs)) return `bare & near: ${tag}`;
    if (close) {
      if (open.pop() !== name) return `unexpected ${tag}`;
      continue;
    }
    const names = [...attrs.matchAll(/([\w:-]+)="[^"]*"/g)].map((a) => a[1]);
    const twice = names.find((n, i) => names.indexOf(n) !== i);
    if (twice) return `attribute ${twice} twice: ${tag}`;
    if (!selfClose) open.push(name);
  }
  if (xml.slice(at).trim()) return `text after the last tag: ${xml.slice(at, at + 120)}`;
  return open.length ? `unclosed <${open.at(-1)}>` : null;
}

test("xmlError finds the errors an XML reader rejects", () => {
  assert.equal(xmlError('<svg a="1"><g b="2"/>x &amp; y</svg>'), null);
  assert.match(xmlError('<svg><g a="1" a="2"/></svg>'), /attribute a twice/);
  assert.match(xmlError("<svg><g></svg>"), /unexpected/);
  assert.match(xmlError("<svg>a & b</svg>"), /bare &/);
  assert.match(xmlError("<svg><g a=1/></svg>"), /bad tag/);
});

const steps = Object.fromEntries(secureMessage.steps.map((_, i) => [`scene step ${i + 1}`, i + 1]));
for (const [label, names, draw] of [
  ["base asset", Object.keys(CATALOG), assetSVG],
  ["AWS service asset", Object.keys(AWS_CATALOG), awsAssetSVG],
  ["Azure service asset", Object.keys(AZURE_CATALOG), azureAssetSVG],
  ["Google Cloud service asset", Object.keys(GCP_CATALOG), gcpAssetSVG],
  ["Embedded component asset", Object.keys(EMBEDDED_CATALOG), embeddedAssetSVG],
  ["scene step", Object.keys(steps), (name, opts) => stepSVG(secureMessage, steps[name], opts)],
]) {
  test(`every ${label} exports as valid XML in both themes (COMP-959)`, () => {
    assert.ok(names.length > 0);
    const bad = [];
    for (const theme of ["light", "dark"]) for (const name of names) {
      const error = xmlError(draw(name, { theme, background: true }));
      if (error) bad.push(`${name} (${theme}): ${error}`);
    }
    assert.equal(bad.length, 0, `${bad.length} invalid files\n${bad.slice(0, 5).join("\n")}`);
  });
}
