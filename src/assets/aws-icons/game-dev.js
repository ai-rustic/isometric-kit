/**
 * Icon set · Group 25 · Game Development – Phát triển game (2 items with
 * their own icon, COMP-939).
 *
 * Both GameLift icons put a game controller in front of a second symbol: a
 * globe for Servers, a cloud with a play button for Streams.
 * Props draw around c = the centre of the footprint; keep them inside ±28.
 */

import { sphere, onFace, slab, arcPts, cloudPts } from "./parts.js";
import { iconService } from "./define.js";

const group = "game-dev";
const M = "aws-game-dev";

/* ---------- shared pieces ---------- */

/**
 * A game controller standing upright in the x–z plane: a flat top, two
 * round grips, a plus pad on the left and two buttons on the right.
 * `cu` is its centre, `v0` its lowest point, `s` its scale (1 = 36 wide).
 */
function controller(ctx, { cu, y, v0 = 0, s = 1, t = 6, material = M }) {
  const P = (pts) => pts.map(([u, v]) => [cu + u * s, v0 + (v + 7) * s]);
  const pts = P([
    ...arcPts(-13, 13, 5, 180, 90, 6),
    ...arcPts(13, 13, 5, 90, 0, 6),
    ...arcPts(11, 1, 7, 0, -150, 10),
    [2.5, 3.5], [-2.5, 3.5],
    ...arcPts(-11, 1, 7, -30, -180, 10),
  ]);
  let out = slab(ctx, { y, t, material, pts });
  const k = s;
  out += onFace(ctx, "left", cu, y + t, v0 + 18 * k,
    `<path d="M${-10 * k} ${4 * k}H${-4 * k}M${-7 * k} ${1 * k}V${7 * k}" ${ctx.paint({ stroke: "paperwhite-top", sw: 2.6 })}/>` +
    `<circle cx="${6 * k}" cy="${5.5 * k}" r="${1.9 * k}" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.8 })}/>` +
    `<circle cx="${10 * k}" cy="${2.5 * k}" r="${1.9 * k}" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 0.8 })}/>`);
  return out;
}

/** A globe: a ball with meridians and parallels. */
function globe(ctx, cx, cy, cz, r) {
  let out = sphere(ctx, { cx, cy, cz, r, fill: "paperwhite-top", shine: false });
  const [sx, sy] = ctx.P(cx, cy, cz), R = r * Math.sqrt(1.5);
  const line = ctx.paint({ stroke: M + "-right", sw: 1.6 });
  out += `<ellipse cx="${sx}" cy="${sy}" rx="${R * 0.45}" ry="${R}" ${line}/>`;
  out += `<path d="M${sx} ${sy - R}V${sy + R}M${sx - R} ${sy}H${sx + R}" ${line}/>`;
  for (const k of [-0.55, 0.55]) {
    const yy = sy + k * R, half = R * Math.sqrt(1 - k * k);
    out += `<path d="M${sx - half} ${yy}H${sx + half}" ${line}/>`;
  }
  return out;
}

/* ---------- props ---------- */

/** GameLift Servers: a globe with a game controller in front of it. */
function serversProp(ctx, c) {
  let out = globe(ctx, c.x - 7, c.y - 9, 28, 17);
  out += controller(ctx, { cu: c.x + 6, y: c.y + 6, s: 0.95 });
  return out;
}

/** GameLift Streams: a cloud with a play button, a game controller in front. */
function streamsProp(ctx, c) {
  const y = c.y - 10, t = 6;
  let out = slab(ctx, { y, t, material: M, smooth: true, pts: cloudPts(c.x - 3, 11, 0.95) });
  // The play button: a ring and a triangle on the cloud's face.
  out += onFace(ctx, "left", c.x - 4, y + t, 28,
    `<circle r="8" ${ctx.paint({ fill: "paperwhite-top", stroke: "ink", sw: 1 })}/>` +
    `<path d="M-2.6 -4.5L4.6 0L-2.6 4.5Z" ${ctx.paint({ fill: M + "-right", stroke: "ink", sw: 0.9 })}/>`);
  out += controller(ctx, { cu: c.x + 7, y: c.y + 6, s: 0.9 });
  return out;
}

/* ---------- services ---------- */

const svc = (id, name, desc, icon, prop, propH) => iconService({ id, group, name, desc, icon, prop, propH });

export const awsIconGameLiftServers = svc("gamelift-servers", "Amazon GameLift Servers", "Hosting game server", "Amazon-GameLift-Servers", serversProp, 47);
export const awsIconGameLiftStreams = svc("gamelift-streams", "Amazon GameLift Streams", "Streaming trò chơi", "Amazon-GameLift-Streams", streamsProp, 44);

/** Group 25 in the icon set, catalog order. */
export const ICON_GAME_DEV_SERVICES = Object.freeze([awsIconGameLiftServers, awsIconGameLiftStreams]);
