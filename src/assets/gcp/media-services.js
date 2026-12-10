/**
 * Google Cloud group 12 · Media Services – Truyền thông và video.
 *
 * `reuse()` shows the drawing of an AWS or Azure service with the same role as
 * it is.
 */

import { declare } from "./kit.js";
import { awsElementalMediaConvert, awsElementalMediaLive, awsElementalMediaTailor } from "../aws/media.js";

const { reuse } = declare("media-services");

/* ---------- services ---------- */

export const gcpLiveStreamApi = reuse(awsElementalMediaLive, "live-stream-api", "Live Stream API", "Live video encoding", "Mã hóa video trực tiếp");
export const gcpTranscoderApi = reuse(awsElementalMediaConvert, "transcoder-api", "Transcoder API", "Convert video files for playback", "Chuyển đổi định dạng video");
export const gcpVideoStitcherApi = reuse(awsElementalMediaTailor, "video-stitcher-api", "Video Stitcher API", "Insert ads into video", "Chèn quảng cáo vào video");

/** The Media Services services, in catalog order. */
export const GCP_MEDIA_SERVICES_SERVICES = Object.freeze([
  gcpLiveStreamApi, gcpTranscoderApi, gcpVideoStitcherApi,
]);
