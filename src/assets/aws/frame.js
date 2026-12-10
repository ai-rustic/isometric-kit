/**
 * The AWS service item and the helpers that declare AWS services, built by
 * the provider-neutral kit in `../shared/service-kit.js`.
 */

import { serviceKit, SPAN } from "../shared/service-kit.js";
import { awsGroup } from "./groups.js";

/** Every prop stands inside a SPAN × SPAN square, centred on the item. */
export const AWS_SPAN = SPAN;

export const awsKit = serviceKit({ provider: "aws", label: "AWS", groupOf: awsGroup });

/** Builds the scene item of one AWS service. */
export const awsItem = awsKit.item;
