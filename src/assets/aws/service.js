/**
 * Service definitions. A group file declares its services with two helpers;
 * each returns an asset factory `(o) => item` that carries its catalog data
 * on `.meta`.
 *
 *   service(def)            a service with its own prop drawing
 *   reference(target, def)  a service already drawn in an earlier group:
 *                           renders the target asset, records the link
 *
 * Catalog marks (⚪ 🟡 🟠 …) are information only: every service, ⚪ items
 * included, gets its own drawing.
 */

import { awsKit } from "./frame.js";

export const { service, reference } = awsKit;
