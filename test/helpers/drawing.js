import { toSVG } from "../../src/index.js";

/** The drawing alone: no item id, no pack attributes, no item class. */
export const drawing = (make) => toSVG(make({ id: "x" }), { idPrefix: "t", theme: "light" }).replace(/<g class="iso-item[^>]*>/, "<g>");
