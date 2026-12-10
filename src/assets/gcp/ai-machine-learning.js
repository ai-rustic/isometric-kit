/**
 * Google Cloud group 1 · AI and Machine Learning – AI và học máy.
 *
 * `reuse()` shows the drawing of an AWS or Azure service with the same role as
 * it is.
 * `draw()` is a drawing of this pack; its last argument names the drawing it was
 * adapted from, if any. Props draw around c = the centre of the footprint on
 * the ground and stay inside ±28.
 */

import { onFace, roundedBox, cylinder, sphere } from "../../core/shapes.js";
import { slab } from "../shared/props.js";
import { ring, groundLine, magnifier, star, bubble, robot, cube, codeLines, tube, box2, dot, line2, fill2, monitor, person, lines, browser } from "../shared/parts.js";
import { declare } from "./kit.js";
import { awsOpenSearch } from "../aws/analytics.js";
import { awsGraviton } from "../aws/compute.js";
import { amazonConnectCustomer } from "../aws/customer-experience.js";
import { awsNeptune } from "../aws/databases.js";
import { awsInfrastructureComposer } from "../aws/devtools.js";
import { awsAssistant, awsQBusiness } from "../aws/generative-ai.js";
import { awsComprehend, awsDeepLearningAmis, awsDeepLearningContainers, awsKendra, awsLex, awsPolly, awsRekognition, awsTextract, awsTranscribe, awsTranslate } from "../aws/machine-learning.js";
import { azureFoundry } from "../azure/ai-machine-learning.js";

const { draw, reuse } = declare("ai-machine-learning");
const AI = "aws-generative-ai";

/** A headset over a head whose centre is (x, y, z), radius r: a band, two pads and a microphone. */
function headset(ctx, { x, y, z, r }) {
  const band = ring(x, z, r + 1, 0, 180, 14).map(([u, w]) => [u, y, w]);
  return tube(ctx, band, "charcoal-top", 1.6) +
    roundedBox(ctx, { x: x + r - 0.5, y: y - 2, z: z - 2.6, w: 2.6, d: 4.4, h: 5.2, r: 1, material: "charcoal" }) +
    tube(ctx, [[x + r + 0.8, y + 2.4, z - 2], [x + r * 0.5, y + r + 1.4, z - r * 0.55]], "charcoal-top", 0.9);
}

/** The service counter both contact centre drawings share. */
function counter(ctx, c, w = 44) {
  const x = c.x - 26, y = c.y + 5, d = 15, h = 14;
  return roundedBox(ctx, { x, y, z: c.z, w, d, h, r: 2, material: "paperwhite" }) +
    onFace(ctx, "left", x, y + d, c.z + h, line2(ctx, `M1.5 4h${w - 3}`, `${AI}-left`, 2.6));
}

function geminiCxProp(ctx, c) {
  // A robot with a headset behind a service counter, a smile in its speech bubble: AI that serves customers.
  const z = c.z, rx = c.x - 17, ry = c.y - 12, s = 1.45;
  const b = bubble(ctx, { x: c.x + 2, y: c.y - 20, z: z + 16, w: 25, h: 23, t: 3, material: AI });
  let out = b.out + onFace(ctx, "left", ...b.face, dot(ctx, 8.5, 6, 1.4, "ink", 0) + dot(ctx, 16.5, 6, 1.4, "ink", 0) + line2(ctx, "M7 10q5.5 5 11 0", "ink", 1.6));
  out += robot(ctx, { x: rx, y: ry, z, s });
  return out + counter(ctx, c);
}

function cxAgentStudioProp(ctx, c) {
  // A talk drawn as a flow chart on a screen, the finished agent in front: design it, then let it speak.
  const z = c.z, x = c.x - 19, y = c.y - 14;
  let out = browser(ctx, { x, y, z, w: 46, h: 37, fill: `${AI}-top`, draw: () => {
    const say = (u, v, m) => fill2(ctx, `M${u} ${v}h11v7h-7l-3 3v-3h-1Z`, m, 0.8);
    return line2(ctx, "M17 14H25M21 14V26H25M36 14.5V24", "ink", 1.1) + say(6, 10, "yellow-top") + say(25, 10, "blue-top") + say(25, 22.5, "green-top") + say(6, 22.5, "paperwhite-top") +
      line2(ctx, "M11 20V22.5", "ink", 1.1);
  } });
  return out + robot(ctx, { x: c.x - 24, y: c.y + 9, z, s: 1.05 });
}

function modelGardenProp(ctx, c) {
  // A planter where a star, a ball and a cube grow on stems: pick the model you need.
  const z = c.z, x = c.x - 27, y = c.y - 15, w = 54, d = 30, h = 12, top = z + h;
  let out = roundedBox(ctx, { x, y, z, w, d, h, r: 2, material: "orange" });
  out += onFace(ctx, "left", x, y + d, z + h, line2(ctx, `M2 6h${w - 4}M14 0.5V6M40 0.5V6M27 6V${h}`, "ink", 0.7, 0.5));
  out += onFace(ctx, "top", x, y, top, box2(ctx, 2.6, 2.6, w - 5.2, d - 5.2, "hair-top", { rx: 1.6, sw: 0.8 }));
  const stem = (u, v, H, side) => tube(ctx, [[u, v, top], [u, v, top + H]], "green-left", 1.8) +
    slab(ctx, { y: v, t: 1, smooth: true, material: "green", pts: [[u, top + 3], [u + side * 4, top + 4.5], [u + side * 8, top + 9], [u + side * 3, top + 8.5]] });
  out += stem(c.x + 17, c.y - 4, 13, 1) + sphere(ctx, { cx: c.x + 17, cy: c.y - 4, cz: top + 18, r: 6, fill: "purple-top" });
  out += stem(c.x, c.y, 18, 1) + star(ctx, { ox: c.x, y: c.y - 1, oz: top + 25, r: 9.5, t: 3 });
  return out + stem(c.x - 17, c.y + 4, 11, -1) + cube(ctx, c.x - 22, c.y - 1, top + 11, 10, "teal");
}

function conversationalAgentsProp(ctx, c) {
  // One question that branches into two answers: a conversation with a planned flow.
  const z = c.z;
  const say = (x, y, w, h, material, draw) => { const b = bubble(ctx, { x, y, z: z + 2, w, h, t: 3, material }); return b.out + onFace(ctx, "left", ...b.face, draw); };
  const d = "M-12 -14V0H-15V16M-12 0H12V8";
  let out = groundLine(ctx, c.x, c.y, z, d, { sw: 3.8 }) + groundLine(ctx, c.x, c.y, z, d, { color: `${AI}-top`, sw: 2 });
  const puck = (u, v, m) => cylinder(ctx, { cx: c.x + u, cy: c.y + v, z, r: 4.6, h: 2, material: m });
  out += puck(-12, -15, "charcoal") + say(c.x - 15, c.y - 16, 28, 26, "blue", line2(ctx, "M10.5 8a3.6 3.6 0 1 1 5 3.4q-1.4 0.8 -1.4 2.6", "ink", 1.8) + dot(ctx, 14.1, 17, 1.1, "ink", 0));
  out += puck(12, 9, "charcoal") + say(c.x + 9, c.y + 8, 18, 19, "orange", line2(ctx, "M4 5.5h10M4 9h6.5", "ink", 1.3));
  return out + puck(-15, 17, "charcoal") + say(c.x - 18, c.y + 16, 20, 20, "green", line2(ctx, "M4 5.5h12M4 9.5h8", "ink", 1.3));
}

function agentAssistProp(ctx, c) {
  // A support agent at the counter; a screen beside them lights up with a hint at the right moment.
  const z = c.z, px = c.x - 14, py = c.y - 6, s = 1.35, hz = z + 17.5 * s;
  let out = monitor(ctx, { x: c.x + 1, y: c.y - 20, z, w: 26, h: 22, lift: 9, draw: (W, H) => box2(ctx, 0, 0, W, H, "paperwhite-top", { rx: 0.8 }) +
    fill2(ctx, `M${W / 2} 2.5l1.9 4.2 4.4 1.8 -4.4 1.8 -1.9 4.2 -1.9 -4.2 -4.4 -1.8 4.4 -1.8Z`, "yellow-top", 0.9) + line2(ctx, `M5 ${H - 2.8}h${W - 10}`, "ink", 1.3, 0.6) });
  out += person(ctx, { cx: px, cy: py, z, s, shirt: "teal" }) + headset(ctx, { x: px, y: py, z: hz, r: 4.5 * s });
  return out + counter(ctx, c);
}

function cxInsightsProp(ctx, c) {
  // A magnifying glass over a speech bubble shows bars: what customers talk about, in numbers.
  const z = c.z;
  const b = bubble(ctx, { x: c.x - 18, y: c.y - 12, z, w: 42, h: 40, t: 3.5, material: "paperwhite" });
  let out = b.out + onFace(ctx, "left", ...b.face, box2(ctx, 4, 5, 34, 4, `${AI}-top`, { rx: 1, sw: 0.7 }) + lines(ctx, 5, 14, 32, 5, { gap: 4 }));
  return out + magnifier(ctx, { ox: c.x - 5, y: c.y + 5, oz: z + 21, r: 13, L: 11, rim: "teal", draw: (r) =>
    [6, 11, 8].map((h, k) => box2(ctx, r - 8 + k * 5.6, r + 6 - h, 4.4, h, ["orange-top", "green-top", "purple-top"][k], { sw: 0.8 })).join("") });
}

function cloudTpuProp(ctx, c) {
  // A board with four chips under metal heat sinks, cooling pipes run from one to the next.
  const z = c.z, x = c.x - 27, y = c.y - 23, w = 54, d = 46, s = 16, h = 8;
  let out = roundedBox(ctx, { x, y, z, w, d, h: 4, r: 2, material: AI });
  let pins = "";
  for (let k = 0; k < 9; k++) pins += box2(ctx, 4 + k * 5.2, 0.7, 2.6, 2.6, "yellow-top", { rx: 0.3 });
  out += onFace(ctx, "left", x, y + d, z + 4, pins);
  const at = [[4, 4], [34, 4], [4, 26], [34, 26]];
  const sink = ([u, v]) => roundedBox(ctx, { x: x + u, y: y + v, z: z + 4, w: s, d: s, h, r: 1.2, material: "metal" }) +
    onFace(ctx, "top", x + u, y + v, z + 4 + h, [2.6, 5.2, 7.8, 10.4, 13].map((k) => line2(ctx, `M${k} 1.6V${s - 1.6}`, "ink", 0.8, 0.55)).join(""));
  const pipe = (v, m) => tube(ctx, [[x + 4 + s, y + v, z + 9], [x + 34, y + v, z + 9]], m, 2.6);
  out += sink(at[0]) + pipe(9, "blue-top") + pipe(15, "orange-top") + sink(at[1]);
  out += tube(ctx, [[x + 12, y + 20, z + 9], [x + 12, y + 26, z + 9]], "orange-top", 2.6) + tube(ctx, [[x + 42, y + 20, z + 9], [x + 42, y + 26, z + 9]], "blue-top", 2.6);
  return out + sink(at[2]) + pipe(31, "blue-top") + pipe(37, "orange-top") + sink(at[3]);
}

function colabProp(ctx, c) {
  // A ring-bound notebook lies open: code cells with a run button, and the chart they drew.
  const z = c.z, x = c.x - 22, y = c.y - 25, w = 46, d = 50;
  let out = roundedBox(ctx, { x: x - 1.5, y: y - 1, z, w: w + 3, d: d + 2, h: 2, r: 2, material: "orange" });
  out += roundedBox(ctx, { x, y, z: z + 2, w, d, h: 4, r: 1.5, material: "paperwhite" });
  const cell = (v, h, inner) => dot(ctx, 8.5, v + h / 2, 2.9, "green-top", 0.8) + fill2(ctx, `M7.6 ${v + h / 2 - 1.5}l2.6 1.5 -2.6 1.5Z`, "ink", 0) + box2(ctx, 13.5, v, w - 17, h, "stone-top", { rx: 1, sw: 0.8 }) + inner(v);
  out += onFace(ctx, "top", x, y, z + 6, cell(5, 12, (v) => codeLines(ctx, 16, v + 2.8, 23, 3, { gap: 3.2 })) + cell(34, 11, (v) => codeLines(ctx, 16, v + 2.8, 21, 3, { gap: 2.8 })) +
    [5, 8, 6, 10].map((h, k) => box2(ctx, 16 + k * 6, 31.4 - h, 4.6, h, ["blue-top", "teal-top", "purple-top", "orange-top"][k], { sw: 0.8 })).join(""));
  // Rings along the left edge of the page.
  for (let k = 0; k < 8; k++) { const v = y + 4 + k * 6; out += tube(ctx, [[x + 2.6, v, z + 6], [x + 1.2, v, z + 9.4], [x - 2.4, v, z + 9], [x - 3, v, z + 2]], "metal-top", 1.3); }
  // A pencil on the page's right margin.
  return out + tube(ctx, [[x + w + 4, y + 10, z + 2], [x + w + 4, y + 38, z + 2]], "yellow-top", 3) + tube(ctx, [[x + w + 4, y + 38, z + 2], [x + w + 4, y + 42, z + 2]], "charcoal-top", 1.2);
}

/* ---------- services ---------- */

export const gcpGeminiPlatform = reuse(azureFoundry, "gemini-platform", "Gemini platform", "Build models, AI apps and agents", "Nền tảng xây dựng mô hình, ứng dụng và agent AI");
export const gcpGeminiBusiness = reuse(awsQBusiness, "gemini-business", "Gemini for business", "AI agents and assistant for every team", "Trợ lý và agent AI cho doanh nghiệp");
export const gcpGeminiCustomerExperience = draw("gemini-customer-experience", "Gemini for customer experience", "AI agents that serve customers", "Agent AI phục vụ khách hàng", geminiCxProp, 40, amazonConnectCustomer);
export const gcpCxAgentStudio = draw("cx-agent-studio", "Customer Experience Agent Studio", "Design conversational agents visually", "Thiết kế agent trò chuyện trực quan", cxAgentStudioProp, 42, awsInfrastructureComposer);
export const gcpModelGarden = draw("model-garden", "Model Garden", "Discover Google, partner and open models", "Danh mục mô hình của Google và đối tác", modelGardenProp, 42);
export const gcpAgentSearch = reuse(awsKendra, "agent-search", "Agent Search", "Enterprise search for apps and agents", "Tìm kiếm dữ liệu cho ứng dụng và agent");
export const gcpGeminiCloudAssist = reuse(awsAssistant, "gemini-cloud-assist", "Gemini Cloud Assist", "AI assistance for cloud operations", "Trợ lý AI vận hành cloud");
export const gcpConversationalAgents = draw("conversational-agents", "Conversational Agents (Dialogflow CX)", "Complex virtual agents with flows", "Agent trò chuyện có luồng hội thoại phức tạp", conversationalAgentsProp, 34, awsLex);
export const gcpDialogflowEs = reuse(awsLex, "dialogflow-es", "Dialogflow ES", "Standard chatbot builder", "Tạo chatbot cơ bản");
export const gcpAgentAssist = draw("agent-assist", "Agent Assist", "Live hints for support staff", "Gợi ý trực tiếp cho nhân viên hỗ trợ", agentAssistProp, 40, amazonConnectCustomer);
export const gcpCxInsights = draw("customer-experience-insights", "Customer Experience Insights", "Analyze customer conversations", "Phân tích hội thoại với khách hàng", cxInsightsProp, 42, awsOpenSearch);
export const gcpContactCenter = reuse(amazonConnectCustomer, "contact-center-as-a-service", "Contact Center as a Service", "Cloud contact center", "Tổng đài chăm sóc khách hàng trên cloud");
export const gcpSpeechToText = reuse(awsTranscribe, "speech-to-text", "Speech-to-Text", "Convert audio to text", "Chuyển giọng nói thành văn bản");
export const gcpTextToSpeech = reuse(awsPolly, "text-to-speech", "Text-to-Speech", "Convert text to audio", "Chuyển văn bản thành giọng nói");
export const gcpTranslation = reuse(awsTranslate, "cloud-translation", "Cloud Translation", "Language detection and translation", "Nhận diện và dịch ngôn ngữ");
export const gcpVision = reuse(awsRekognition, "cloud-vision", "Cloud Vision API", "Image recognition and classification", "Nhận diện và phân loại hình ảnh");
export const gcpNaturalLanguage = reuse(awsComprehend, "natural-language", "Cloud Natural Language", "Understand and analyze text", "Hiểu và phân tích văn bản");
export const gcpDocumentAi = reuse(awsTextract, "document-ai", "Document AI", "Extract data from documents", "Trích xuất dữ liệu từ tài liệu");
export const gcpEnterpriseKnowledgeGraph = reuse(awsNeptune, "enterprise-knowledge-graph", "Enterprise Knowledge Graph", "Organize and link company knowledge", "Liên kết tri thức của doanh nghiệp");
export const gcpCloudTpu = draw("cloud-tpu", "Cloud TPU", "Accelerators for machine learning", "Chip tăng tốc học máy", cloudTpuProp, 22, awsGraviton);
export const gcpColabEnterprise = draw("colab-enterprise", "Colab Enterprise", "Managed notebooks for data science", "Notebook có quản lý cho khoa học dữ liệu", colabProp, 18);
export const gcpDeepLearningContainers = reuse(awsDeepLearningContainers, "deep-learning-containers", "Deep Learning Containers", "Containers preloaded with AI tools", "Container cài sẵn công cụ AI");
export const gcpDeepLearningVm = reuse(awsDeepLearningAmis, "deep-learning-vm-images", "Deep Learning VM Images", "VM images preloaded with AI tools", "Image máy ảo cài sẵn công cụ AI");

/** The AI and Machine Learning services, in catalog order. */
export const GCP_AI_MACHINE_LEARNING_SERVICES = Object.freeze([
  gcpGeminiPlatform, gcpGeminiBusiness, gcpGeminiCustomerExperience, gcpCxAgentStudio, gcpModelGarden,
  gcpAgentSearch, gcpGeminiCloudAssist, gcpConversationalAgents, gcpDialogflowEs, gcpAgentAssist,
  gcpCxInsights, gcpContactCenter, gcpSpeechToText, gcpTextToSpeech, gcpTranslation, gcpVision,
  gcpNaturalLanguage, gcpDocumentAi, gcpEnterpriseKnowledgeGraph, gcpCloudTpu, gcpColabEnterprise,
  gcpDeepLearningContainers, gcpDeepLearningVm,
]);
