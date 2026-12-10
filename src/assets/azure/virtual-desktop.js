/**
 * Azure group 18 · Virtual Desktop Infrastructure – Máy tính ảo từ xa.
 *
 * `reuse()` shows the drawing of an AWS service with the same role.
 */

import { declare } from "./kit.js";
import { amazonWorkSpaces } from "../aws/end-user-computing.js";

const { reuse } = declare("virtual-desktop");

export const azureVirtualDesktop = reuse(amazonWorkSpaces, "virtual-desktop", "Azure Virtual Desktop", "Cloud desktops", "Desktop ảo");

/** The Virtual Desktop Infrastructure services, in catalog order. */
export const AZURE_VIRTUAL_DESKTOP_SERVICES = Object.freeze([
  azureVirtualDesktop,
]);
