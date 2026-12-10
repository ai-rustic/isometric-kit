/**
 * Azure group 1 · AI + Machine Learning – AI và học máy.
 *
 * `reuse()` shows the drawing of an AWS service with the same role as it is;
 * `draw()` is a drawing of this pack, and its last argument names the AWS
 * drawing it was adapted from.
 * Props draw around c = the centre of the footprint on the ground and stay
 * inside ±28.
 */

import { roundedBox, onFace } from "../../core/shapes.js";
import { chip } from "../shared/props.js";
import { panel, foot, magnifier, loopArrows, strata, star, bubble, robot, drum, cube, codeSign, factory, play, filmStrip, box2, dot, line2, microphone, waveBars, browser, marketStall } from "../shared/parts.js";
import { declare } from "./kit.js";
import { awsKinesisVideoStreams } from "../aws/analytics.js";
import { awsGraviton } from "../aws/compute.js";
import { awsEcrPublic } from "../aws/containers.js";
import { awsAgentToolkit, awsBedrock, awsBedrockAgentCore, awsBedrockGuardrails, awsBedrockKnowledgeBases, awsSageMakerAi } from "../aws/generative-ai.js";
import { awsConnectHealth } from "../aws/healthcare.js";
import { awsIotSiteWise } from "../aws/iot.js";
import { awsComprehend, awsDeepLearningAmis, awsKendra, awsLex, awsRekognition, awsTextract, awsTranscribe, awsTranslate } from "../aws/machine-learning.js";

const { draw, reuse } = declare("ai-machine-learning");
const AI = "aws-generative-ai";

function foundryProp(ctx, c) {
  // A factory whose belt carries finished parts and, last, a star: the place where AI apps are made.
  const z = c.z, bx = c.x - 27, by = c.y + 9;
  let out = factory(ctx, { x: c.x - 23, y: c.y - 24, z, w: 48, d: 25, h: 18, roof: AI });
  out += roundedBox(ctx, { x: bx, y: by, z, w: 54, d: 13, h: 4, r: 2, material: "charcoal" });
  out += cube(ctx, bx + 4, by + 2.5, z + 4, 8, "blue") + cube(ctx, bx + 19, by + 2.5, z + 4, 8, "orange");
  return out + star(ctx, { ox: bx + 43, y: by + 5, oz: z + 13, r: 9 });
}

function openAiProp(ctx, c) {
  // A speech bubble with words and code on a podium, a star beside it: models for language and code.
  const S = strata(ctx, { cx: c.x, cy: c.y, z: c.z, w: 54, d: 46, layers: ["stone", AI], h: 5, step: 4 });
  const b = bubble(ctx, { x: c.x - 18, y: c.y - 8, z: S.top, w: 36, h: 32, t: 3, material: "teal" });
  let out = S.out + b.out + onFace(ctx, "left", ...b.face,
    `<path d="M6 7h24M6 12h15" ${ctx.paint({ stroke: "paperwhite-top", sw: 1.8 })}/>` + codeSign(ctx, 18, 20, 4, "paperwhite-top", 1.8));
  return out + star(ctx, { ox: c.x + 15, y: c.y + 12, oz: S.top + 8, r: 8 });
}

function phiProp(ctx, c) {
  // A star that fits on one chip: a model small enough for a device.
  let out = chip(ctx, { x: c.x - 22, y: c.y - 22, z: c.z, s: 44, board: AI });
  return out + star(ctx, { ox: c.x, y: c.y - 1, oz: c.z + 18.5, r: 10, t: 3 });
}

function foundryContinuousImprovementProp(ctx, c) {
  // An agent inside a loop of arrows, its score board behind it: run, measure, improve, run again.
  const z = c.z;
  let out = loopArrows(ctx, c.x, c.y, z, 25, `${AI}-left`);
  out += browser(ctx, { x: c.x - 8, y: c.y - 17, z, w: 30, h: 24, fill: `${AI}-top`, draw: (W, H) =>
    [5, 8, 12].map((h, k) => box2(ctx, 5 + k * 7, H - 3 - h, 5, h, ["orange-top", "yellow-top", "green-top"][k])).join("") });
  return out + robot(ctx, { x: c.x - 14, y: c.y + 1, z, s: 1.05 });
}

function speechProp(ctx, c) {
  // A microphone, a sound wave and a loudspeaker: speech goes in as words, words come out as speech.
  const z = c.z, sx = c.x + 4, sy = c.y - 24, w = 19, h = 34;
  let out = roundedBox(ctx, { x: sx, y: sy, z, w, d: 15, h, r: 2, material: "charcoal" });
  out += onFace(ctx, "left", sx, sy + 15, z + h, dot(ctx, w / 2, 8, 3.6, "metal-top", 0.8) + dot(ctx, w / 2, 8, 1.3, "charcoal-top") +
    dot(ctx, w / 2, 22, 7, "metal-top", 0.8) + dot(ctx, w / 2, 22, 4.6, "panel-left", 0.6) + dot(ctx, w / 2, 22, 1.8, "metal-top"));
  out += waveBars(ctx, { x: c.x - 11, y: c.y + 10, z, heights: [6, 12, 18, 10, 5], material: AI });
  return out + microphone(ctx, { cx: c.x - 17, cy: c.y + 19, z });
}

function aiFaceProp(ctx, c) {
  // A portrait inside a focus frame, points on the face: find a face and tell whose it is.
  const z = c.z, w = 40, h = 41, x = c.x - 20, y = c.y - 3;
  let out = foot(ctx, { x: x + 8, y: y + 1.2, w: w - 16, z });
  return out + panel(ctx, { x, y, z: z + 3, w, h, t: 2.4, draw: (W, H) => {
    let f = box2(ctx, 3, 3, W - 6, H - 6, "blue-top", { rx: 1.2, sw: 0.8 });
    f += `<path d="M9 ${H - 3}v-3a7 7 0 0 1 7 -7h${W - 32}a7 7 0 0 1 7 7v3Z" ${ctx.paint({ fill: `${AI}-left`, stroke: "ink", sw: 0.9 })}/>`;
    f += `<ellipse cx="${W / 2}" cy="17" rx="7.4" ry="9" ${ctx.paint({ fill: "skin-top", stroke: "ink", sw: 1 })}/>`;
    f += `<path d="M${W / 2 - 7.4} 15.5a7.4 9 0 0 1 14.8 0q-7 -1.5 -9 -5q-2 4 -5.8 5Z" ${ctx.paint({ fill: "hair-top", stroke: "ink", sw: 0.8 })}/>`;
    const u0 = 8, u1 = W - 8, v0 = 5.5, v1 = 29, k = 5;
    const d = `M${u0} ${v0 + k}V${v0}H${u0 + k}M${u1 - k} ${v0}H${u1}V${v0 + k}M${u1} ${v1 - k}V${v1}H${u1 - k}M${u0 + k} ${v1}H${u0}V${v1 - k}`;
    f += line2(ctx, d, "ink", 3.4) + line2(ctx, d, "yellow-top", 1.8);
    f += dot(ctx, W / 2 - 3.2, 17.4, 1.1, "ink", 0) + dot(ctx, W / 2 + 3.2, 17.4, 1.1, "ink", 0);
    return f + line2(ctx, `M${W / 2} 17.8v2.8M${W / 2 - 2.6} 22.4q2.6 2 5.2 0`, "ink", 1);
  } });
}

function aiVideoIndexerProp(ctx, c) {
  // A film strip under a magnifying glass: every scene, face and word in a video can be found.
  const z = c.z, x = c.x - 27, y = c.y - 8;
  let out = foot(ctx, { x: x + 8, y: y + 1, w: 38, z });
  out += filmStrip(ctx, { x, y, z: z + 3, w: 54, h: 27, d: 2.4, frames: 3, tint: (k) => ["blue-top", "yellow-top", "green-top"][k] });
  return out + magnifier(ctx, { ox: c.x - 2, y: c.y + 7, oz: z + 25, r: 12, L: 11, rim: AI,
    draw: (r) => play(ctx, r, r, 9, "orange-top") });
}

function aiImmersiveReaderProp(ctx, c) {
  // An open book with one line lit up, read aloud by a bubble of sound.
  const z = c.z, x = c.x - 27, y = c.y - 14, w = 54, d = 38;
  const b = bubble(ctx, { x: c.x - 4, y: c.y - 24, z: z + 8, w: 27, h: 25, t: 3, material: AI });
  let out = roundedBox(ctx, { x, y, z, w, d, h: 2.4, r: 2, material: "blue" });
  out += roundedBox(ctx, { x: x + 2, y: y + 2, z: z + 2.4, w: w / 2 - 2.4, d: d - 4, h: 3.6, r: 1.2, material: "paperwhite" });
  out += roundedBox(ctx, { x: c.x + 0.4, y: y + 2, z: z + 2.4, w: w / 2 - 2.4, d: d - 4, h: 3.6, r: 1.2, material: "paperwhite" });
  const page = (lit) => box2(ctx, 3, lit, 18.6, 4.6, "yellow-top", { rx: 1, sw: 0.7 }) +
    [6, 12, 18, 24, 29].map((v, k) => line2(ctx, `M4.5 ${v}h${[15.5, 13, 15, 11, 14][k]}`, "ink", 1.4, 0.65)).join("");
  out += onFace(ctx, "top", x + 2, y + 2, z + 6, page(9.7));
  out += onFace(ctx, "top", c.x + 0.4, y + 2, z + 6, [6, 12, 18, 24, 29].map((v, k) => line2(ctx, `M4.5 ${v}h${[13, 15.5, 12, 15, 9][k]}`, "ink", 1.4, 0.65)).join(""));
  return out + b.out + onFace(ctx, "left", ...b.face, [5, 10, 15, 9, 4].map((h, k) => line2(ctx, `M${5.5 + k * 4} ${10 - h / 2}v${h}`, "ink", 2)).join(""));
}

function openDatasetsProp(ctx, c) {
  // A stall open to everyone, with data on its counter: a table, a small database and a chart.
  return marketStall(ctx, c, { awning: "blue", band: "blue-left", goods: (top) =>
    panel(ctx, { x: c.x - 20, y: c.y + 6, z: top, w: 13, h: 9, draw: (W, H) =>
      box2(ctx, 0, 0, W, 2.8, `${AI}-top`, { rx: 0, sw: 0.5 }) + line2(ctx, `M0 5.8H${W}M${W * 0.36} 2.8V${H}M${W * 0.68} 2.8V${H}`, "ink", 0.7, 0.7) }) +
    drum(ctx, { cx: c.x + 1, cy: c.y + 4, z: top, r: 4.5, tiers: 2, th: 3.6, material: "purple" }) +
    [4, 6, 9].map((h, k) => roundedBox(ctx, { x: c.x + 9 + k * 3.6, y: c.y + 5, z: top, w: 3, d: 3, h, r: 0.5, material: ["orange", "yellow", "green"][k] })).join("") });
}

/* ---------- services ---------- */

export const azureFoundry = draw("foundry", "Microsoft Foundry", "Platform to build AI apps and agents", "Nền tảng xây dựng ứng dụng và agent AI", foundryProp, 38, awsIotSiteWise);
export const azureFoundryModels = reuse(awsBedrock, "foundry-models", "Foundry Models", "Catalog of foundation models", "Danh mục mô hình AI nền tảng");
export const azureOpenAi = draw("openai", "Azure OpenAI in Foundry Models", "OpenAI language and coding models", "Mô hình ngôn ngữ và viết mã của OpenAI", openAiProp, 44, awsBedrock);
export const azurePhi = draw("phi", "Phi open models", "Small open language models", "Mô hình ngôn ngữ nhỏ, mở", phiProp, 29, awsGraviton);
export const azureFoundryAgentService = reuse(awsBedrockAgentCore, "foundry-agent-service", "Foundry Agent Service", "Build and run AI agents", "Tạo và chạy AI agent");
export const azureFoundryIq = reuse(awsBedrockKnowledgeBases, "foundry-iq", "Foundry IQ", "Knowledge grounding for agents", "Nguồn tri thức cho agent");
export const azureFoundryTools = reuse(awsAgentToolkit, "foundry-tools", "Foundry Tools", "Ready-made AI tools and APIs", "Bộ công cụ và API AI có sẵn");
export const azureFoundrySafety = reuse(awsBedrockGuardrails, "foundry-safety", "Foundry Safety", "Safety controls for AI apps", "Kiểm soát an toàn cho ứng dụng AI");
export const azureFoundryContinuousImprovement = draw("foundry-continuous-improvement", "Continuous improvement in Microsoft Foundry", "Observe and improve agents over time", "Theo dõi và cải thiện agent liên tục", foundryContinuousImprovementProp, 38, awsBedrockAgentCore);
export const azureAiSearch = reuse(awsKendra, "ai-search", "Azure AI Search", "Enterprise search for apps and agents", "Tìm kiếm dữ liệu cho ứng dụng và agent");
export const azureSpeech = draw("speech", "Azure Speech in Foundry Tools", "Speech to text and text to speech", "Chuyển giọng nói thành chữ và ngược lại", speechProp, 34, awsTranscribe);
export const azureLanguage = reuse(awsComprehend, "language", "Azure Language in Foundry Tools", "Understand and analyze text", "Hiểu và phân tích văn bản");
export const azureTranslator = reuse(awsTranslate, "translator", "Azure Translator in Foundry Tools", "Machine translation", "Dịch máy");
export const azureDocumentIntelligence = reuse(awsTextract, "document-intelligence", "Azure Document Intelligence and Content Understanding in Microsoft Foundry", "Extract data from documents and media", "Trích xuất dữ liệu từ tài liệu và media");
export const azureAiFace = draw("ai-face", "Azure AI Face", "Detect and recognize faces", "Phát hiện và nhận diện khuôn mặt", aiFaceProp, 45, awsRekognition);
export const azureAiVideoIndexer = draw("ai-video-indexer", "Azure AI Video Indexer", "Insights from video and audio", "Trích thông tin từ video và âm thanh", aiVideoIndexerProp, 40, awsKinesisVideoStreams);
export const azureAiImmersiveReader = draw("ai-immersive-reader", "Azure AI Immersive Reader", "Reading aid for every learner", "Hỗ trợ đọc hiểu cho mọi người", aiImmersiveReaderProp, 34);
export const azureAiBotService = reuse(awsLex, "ai-bot-service", "Azure AI Bot Service", "Build bots for many channels", "Tạo bot trò chuyện đa kênh");
export const azureHealthcareAgentService = reuse(awsConnectHealth, "healthcare-agent-service", "Healthcare agent service", "AI assistants for healthcare", "Trợ lý AI cho y tế");
export const azureMachineLearning = reuse(awsSageMakerAi, "machine-learning", "Azure Machine Learning", "Train and deploy ML models", "Huấn luyện và triển khai mô hình ML");
export const azureDataScienceVirtualMachines = reuse(awsDeepLearningAmis, "data-science-virtual-machines", "Data Science Virtual Machines", "VMs preloaded with AI tools", "Máy ảo cài sẵn công cụ AI");
export const azureOpenDatasets = draw("open-datasets", "Azure Open Datasets", "Curated public datasets", "Bộ dữ liệu công khai đã chọn lọc", openDatasetsProp, 39, awsEcrPublic);

/** The AI + Machine Learning services, in catalog order. */
export const AZURE_AI_MACHINE_LEARNING_SERVICES = Object.freeze([
  azureFoundry, azureFoundryModels, azureOpenAi, azurePhi, azureFoundryAgentService, azureFoundryIq,
  azureFoundryTools, azureFoundrySafety, azureFoundryContinuousImprovement, azureAiSearch, azureSpeech,
  azureLanguage, azureTranslator, azureDocumentIntelligence, azureAiFace, azureAiVideoIndexer,
  azureAiImmersiveReader, azureAiBotService, azureHealthcareAgentService, azureMachineLearning,
  azureDataScienceVirtualMachines, azureOpenDatasets,
]);
