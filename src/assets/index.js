/**
 * Full asset catalog (base assets + AWS, Azure and Google Cloud service packs + Embedded components).
 * Import from `@ai-rustic/isometric-kit/assets/base` or `@ai-rustic/isometric-kit/aws`
 * (or `/azure`, `/gcp`, `/embedded`) when you only need one set.
 */

export * from "./base.js";
export * from "./aws/index.js";
export * from "./azure/index.js";
export * from "./gcp/index.js";
export * from "./embedded/index.js";
