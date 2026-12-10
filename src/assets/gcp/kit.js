/**
 * How this pack declares its services: `service()` for a drawing of its own
 * (`from` names the service it was adapted from) and `reuse()` for a drawing
 * taken as it is from another pack. See `../shared/service-kit.js`.
 */

import { serviceKit, SPAN } from "../shared/service-kit.js";
import { gcpGroup } from "./groups.js";

/** Every prop stands inside a SPAN × SPAN square, centred on the item. */
export const GCP_SPAN = SPAN;

export const gcpKit = serviceKit({ provider: "gcp", label: "Google Cloud", groupOf: gcpGroup, sources: true });

/** Builds the scene item of one Google Cloud service. */
export const gcpItem = gcpKit.item;

/** Both helpers bound to one group: `(id, name, descEn, desc, ...)`. */
export const declare = (group) => ({
  /** Own drawing. `from` = the AWS or Azure factory it was adapted from, if any. */
  draw: (id, name, descEn, desc, prop, propH, from) => gcpKit.service({ id, group, name, descEn, desc, prop, propH, from }),
  /** The drawing of `target`, under the Google Cloud name. */
  reuse: (target, id, name, descEn, desc) => gcpKit.reuse(target, { id, group, name, descEn, desc }),
});
