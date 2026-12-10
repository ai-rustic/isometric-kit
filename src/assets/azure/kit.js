/**
 * How this pack declares its services: `service()` for a drawing of its own
 * (`from` names the service it was adapted from) and `reuse()` for a drawing
 * taken as it is from another pack. See `../shared/service-kit.js`.
 */

import { serviceKit, SPAN } from "../shared/service-kit.js";
import { azureGroup } from "./groups.js";

/** Every prop stands inside a SPAN × SPAN square, centred on the item. */
export const AZURE_SPAN = SPAN;

export const azureKit = serviceKit({ provider: "azure", label: "Azure", groupOf: azureGroup, sources: true });

/** Builds the scene item of one Azure service. */
export const azureItem = azureKit.item;

/** Both helpers bound to one group: `(id, name, descEn, desc, ...)`. */
export const declare = (group) => ({
  /** Own drawing. `from` = the AWS factory it was adapted from, if any. */
  draw: (id, name, descEn, desc, prop, propH, from) => azureKit.service({ id, group, name, descEn, desc, prop, propH, from }),
  /** The drawing of `target`, under the Azure name. */
  reuse: (target, id, name, descEn, desc) => azureKit.reuse(target, { id, group, name, descEn, desc }),
});
