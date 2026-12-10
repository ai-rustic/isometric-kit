/**
 * Group colours: one base colour per AWS service group (30 groups).
 * Each becomes a material `aws-<group>` with top/left/right shades, so the
 * tokens are `--iso-aws-<group>-top` and so on.
 *
 * The colours were picked by farthest-point sampling over pastel HSL
 * candidates. Any two groups differ by at least ΔE76 = 12 in the light theme
 * and in the dark theme (see test/aws.test.js). Neighbouring group numbers
 * get far-apart hues.
 */
export const GROUP_MATERIALS = Object.freeze({
  "aws-compute": "#dc8c56",
  "aws-containers": "#90c46e",
  "aws-storage": "#56b4dc",
  "aws-databases": "#ca88e7",
  "aws-networking": "#d8b9b6",
  "aws-generative-ai": "#b1b87a",
  "aws-machine-learning": "#c5e7dd",
  "aws-analytics": "#5656dc",
  "aws-integration": "#e26f86",
  "aws-security": "#dcdc56",
  "aws-cryptography": "#6fe291",
  "aws-management": "#8e99c2",
  "aws-monitoring": "#b87aab",
  "aws-developer-tools": "#e7b888",
  "aws-cloud-financial": "#56dc56",
  "aws-migration": "#5699dc",
  "aws-frontend-mobile": "#cf56dc",
  "aws-iot": "#dc6356",
  "aws-media": "#a6dc56",
  "aws-business-apps": "#61d1d1",
  "aws-customer-experience": "#b8a2ec",
  "aws-end-user-computing": "#b87a81",
  "aws-hybrid-edge": "#ececa2",
  "aws-healthcare": "#56dcb4",
  "aws-game-dev": "#6e77c4",
  "aws-blockchain": "#dc5699",
  "aws-quantum": "#dcb456",
  "aws-space": "#8ec299",
  "aws-adtech": "#c5cfe7",
  "aws-customer-enablement": "#edc0ed",
});

/**
 * Extra group colours for packs whose groups have no AWS counterpart (the
 * AWS group with the same role is already taken, or there is none). Provider
 * neutral, so any pack can use them: material `group-<role>`. They keep
 * ΔE76 ≥ 12 to every AWS group colour and to each other, in both themes
 * (see test/azure.test.js).
 */
export const EXTRA_GROUP_MATERIALS = Object.freeze({
  "group-devops": "#af7c5a",
  "group-identity": "#8c48d8",
});
