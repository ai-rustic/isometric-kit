/**
 * Azure group 9 · Identity – Danh tính.
 *
 * `reuse()` shows the drawing of an AWS service with the same role as it is;
 * `draw()` is a drawing of this pack, and its last argument names the AWS
 * drawing it was adapted from.
 * Props draw around c = the centre of the footprint on the ground and stay
 * inside ±28.
 */

import { idCard, rosette } from "../shared/parts.js";
import { declare } from "./kit.js";
import { awsCognito, awsDirectoryService, awsIam, awsIamIdentityCenter } from "../aws/security.js";

const { draw, reuse } = declare("identity");


function entraVerifiedIdProp(ctx, c) {
  // An ID card with a seal of proof on it: a credential that anyone can check.
  const z = c.z;
  const out = idCard(ctx, { x: c.x - 25, y: c.y - 4, z, w: 46, h: 33, stripe: "group-identity-top", shirt: "teal-left" });
  return out + rosette(ctx, { ox: c.x + 15, y: c.y - 0.5, oz: z + 14, r: 9, material: "yellow" });
}

/* ---------- services ---------- */

export const azureEntraId = reuse(awsIamIdentityCenter, "entra-id", "Microsoft Entra ID", "Cloud identity and single sign-on", "Danh tính và đăng nhập một lần");
export const azureEntraDomainServices = reuse(awsDirectoryService, "entra-domain-services", "Microsoft Entra Domain Services", "Managed domain controllers", "Dịch vụ thư mục domain có quản lý");
export const azureEntraVerifiedId = draw("entra-verified-id", "Microsoft Entra Verified ID", "Verifiable digital credentials", "Giấy tờ số có xác thực", entraVerifiedIdProp, 37, awsIam);
export const azureEntraExternalId = reuse(awsCognito, "entra-external-id", "Microsoft Entra External ID", "Sign-in for customers and partners", "Đăng nhập cho khách hàng và đối tác");

/** The Identity services, in catalog order. */
export const AZURE_IDENTITY_SERVICES = Object.freeze([
  azureEntraId, azureEntraDomainServices, azureEntraVerifiedId, azureEntraExternalId,
]);
