/**
 * English edition of the sample 3-step scene: a user sends an encrypted
 * message through a server to the bank while an eavesdropper sees only noise.
 */

import { character } from "../assets/character.js";
import { serverRack } from "../assets/server-rack.js";
import { bank } from "../assets/bank.js";
import { envelope, padlock } from "../assets/message.js";
import { pill, arrow } from "../assets/annotations.js";

const USER = [0, 172];
const LISTENER = [-70, -10];
const RACK = { x: 120, y: 62, w: 38, d: 34, h: 84 };
const BANK = { x: 226, y: -22, w: 104, d: 78 };

const STATIONS = {
  1: [12, 164, 44],
  2: [126, 76, 100],
  3: [262, 86, 8],
};

function letter() {
  const [x, y, z] = STATIONS[1];
  const env = envelope({ x, y, z, seal: false, text: "balance?", shadow: false });
  const sealed = envelope({ x, y, z, seal: true, shadow: false });
  const lockOn = padlock({ x: x + 15, y: y + 4, z: z - 7, scale: 0.72, locked: true });
  const lockOff = padlock({ x: x + 15, y: y + 4, z: z - 7, scale: 0.72, locked: false });
  const part = (steps, ...items) => (ctx) => {
    if (ctx.step != null && !steps.includes(ctx.step)) return "";
    const body = items.map((it) => it.render(ctx)).join("");
    return ctx.step != null ? body : `<g data-steps="${steps.join(" ")}">${body}</g>`;
  };
  const parts = [part([1], env), part([2], sealed, lockOn), part([3], sealed, lockOff)];
  const delta = (s) => STATIONS[s].map((v, i) => v - STATIONS[1][i]);
  return {
    layer: "overlay",
    kind: "letter",
    id: "letter",
    bob: true,
    box: { x, y, z: z - 7, w: 28, d: 12, h: 32 },
    track: { 1: [0, 0, 0], 2: delta(2), 3: delta(3) },
    render: (ctx) => parts.map((p) => p(ctx)).join(""),
  };
}

export const secureMessageEn = {
  title: "Sending a secure message through a server to the bank",
  sceneOptions: { padding: [36, 28, 28, 28], grid: true, background: true },
  steps: [
    {
      title: "User writes the message",
      text: "The user asks the bank for an account balance. Before encryption, anyone holding the envelope could read it in plaintext.",
    },
    {
      title: "Locked in transit",
      text: "The envelope is locked before crossing the server. An eavesdropper can intercept the wire, but only sees scrambled noise.",
    },
    {
      title: "Bank unlocks the message",
      text: "Only the bank holds the key to open the lock and read the request. The eavesdropper is still left with noise.",
    },
  ],
  items() {
    const user = character({ preset: "user", x: USER[0], y: USER[1], id: "user" });
    const listener = character({ preset: "listener", x: LISTENER[0], y: LISTENER[1], id: "listener" });
    const rack = serverRack({ ...RACK, id: "server" });
    const hq = bank({ ...BANK, id: "bank" });
    const rackTop = [RACK.x + RACK.w / 2, RACK.y + RACK.d / 2, RACK.h];
    const wireA = [USER[0], USER[1], 30];
    const wireB = [RACK.x + RACK.w / 2, RACK.y + RACK.d, 50];
    const wireC = [BANK.x + 20, BANK.y + BANK.d, 30];
    return [
      user, listener, rack, hq,
      arrow({ from: wireA, to: wireB, lift: 10, gap: 18, flow: true, steps: [2, 3], id: "wire-1" }),
      arrow({ from: wireB, to: wireC, lift: 10, gap: 18, flow: true, steps: [3], id: "wire-2" }),
      { ...envelope({ x: LISTENER[0] - 44, y: LISTENER[1] + 22, z: 40, scrambled: true, shadow: false }), layer: "overlay", steps: [2, 3], id: "noise-copy" },
      letter(),
      pill({ at: [USER[0], USER[1], 0], offset: [0, 26], text: "user", icon: "user" }),
      pill({ at: [LISTENER[0], LISTENER[1], 0], offset: [0, 26], text: "eavesdropper", icon: "eye" }),
      pill({ at: [RACK.x + RACK.w, RACK.y + RACK.d, 0], offset: [0, 22], text: "server", icon: "server" }),
      pill({ at: [BANK.x + BANK.w, BANK.y + BANK.d, 0], offset: [0, 24], text: "bank", icon: "bank" }),
      pill({ at: user.head, offset: [0, -16], text: "balance?", icon: "mail", tone: "yellow", steps: [1] }),
      pill({ at: listener.head, offset: [0, -16], text: "x9#Qa%…", icon: "noise", tone: "purple", steps: [2, 3] }),
      pill({ at: rackTop, offset: [70, -30], text: "locked", icon: "lock", tone: "yellow", steps: [2] }),
      pill({ at: [BANK.x + BANK.w / 2, BANK.y + BANK.d / 2, 76], offset: [0, -18], text: "received", icon: "check", tone: "green", steps: [3] }),
    ];
  },
};
