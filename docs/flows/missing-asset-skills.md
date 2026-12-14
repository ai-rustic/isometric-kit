# Missing asset to AI agent skills

> Active · Updated 2026-12-14 · COMP-971

## Purpose
This flow helps a visitor who cannot find an asset in the library. The showcase page leads them to the public isometric-skill repository, which teaches an AI agent to draw new assets in the same style. For example, a visitor searches for "vault", finds nothing, and asks their agent to draw one.

## Diagram
```mermaid
flowchart TD
  A["Visitor needs an asset"] --> B{"Does the search find it?"}
  B -- Yes --> C["Use the asset from the library"]
  B -- No --> D["The page offers: have an AI agent draw it"]
  N["Navigation item: AI skills"] --> E
  D --> E["Skills section: example request, install commands, sample drawings"]
  E --> P["Choose an agent: Claude Code, Codex, Cursor, Copilot, Antigravity, OpenCode or Other"]
  P --> F["Copy the install command for that agent and run it"]
  E --> G["Open the skill repository on GitHub"]
  G --> H["Copy the skill files by hand"]
```

## Steps
1. **Search without a result** — When no asset matches, the page shows "Reset filters" as the main button. A link below it leads to the skills section.
2. **Navigation** — On screens wider than 820 px, the "AI skills" item leads to the same section at any time.
3. **Skills section** — The section shows one example request, the install commands and three sample drawings. An AI agent drew these samples with the skills; they are not assets of this library.
4. **Choose an agent** — Claude Code is chosen at first and has two plugin commands. Every other agent has one command, which runs the open source skills installer. "Other" lets the visitor pick from the full list of agents in the installer.
5. **Copy the commands** — Each command has its own button. When there are two commands, one more button copies both. A short message confirms each copy.
6. **Open the repository** — The main button and the footer link open the skill repository in a new tab. Its README explains how to copy the files by hand.

## Limitations
- The navigation bar has no links on screens up to 820 px wide. Phone visitors reach the section by scrolling or from the no-results link.
- The sample drawings are fixed light and dark pictures exported from the skill repository. They do not change when that repository changes.

- The installer for agents other than Claude Code is a third-party tool. It needs Node 22.20 or later and collects anonymous usage data by default.

## Change history
| Date | Issue | Change |
|---|---|---|
| 12/11 | COMP-968 | First version, with install commands for several agents |
| 12/14 | COMP-971 | Repository renamed to isometric-skill; links and install commands updated |
