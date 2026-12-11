import { test } from "node:test";
import assert from "node:assert/strict";
import { serviceKit } from "../src/assets/shared/service-kit.js";

const groupOf = (key) => { if (key !== "g") throw new Error(`Unknown group: ${key}`); return { key }; };
const def = { id: "x", group: "g", name: "X", desc: "A part", part: "P-1", keywords: ["p1"], pins: [], prop: () => "<g/>" };
const hardware = () => serviceKit({ provider: "hw", label: "HW", groupOf, noun: "component", hardware: true });

test("a hardware kit uses its noun and carries part, keywords and pins", () => {
  const pins = Object.freeze([Object.freeze({ id: "1", kind: "passive", at: Object.freeze([0, 0, 0]) })]);
  const make = hardware().service({ ...def, pins });
  assert.equal(make().kind, "hw-component");
  assert.equal(make().attrs, 'data-hw-group="g" data-hw-component="x"');
  assert.equal(make().pins, pins);
  assert.deepEqual(make.meta, { id: "x", group: "g", name: "X", desc: "A part", refersTo: null, part: "P-1", keywords: ["p1"], pins });
});

test("a hardware kit rejects a definition without part, keywords or pins", () => {
  const { service } = hardware();
  for (const key of ["part", "keywords", "pins"]) {
    assert.throws(() => service({ ...def, [key]: undefined }), new RegExp(`HW component x: missing ${key}`));
  }
  assert.throws(() => service({ ...def, keywords: [] }), /missing keywords/);
  assert.doesNotThrow(() => service({ ...def, pins: [] }));
});

test("a default kit adds no hardware keys", () => {
  const make = serviceKit({ provider: "c", label: "C", groupOf }).service(def);
  assert.deepEqual(Object.keys(make.meta), ["id", "group", "name", "desc", "refersTo"]);
  assert.equal("pins" in make(), false);
  assert.equal(make().kind, "c-service");
});
