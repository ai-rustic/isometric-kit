# Missing asset to AI agent skills

> Active · Updated 2026-12-11 · COMP-968

## Purpose
This flow helps a visitor who cannot find an asset in the library. The showcase page leads them to the public isometric-skills repository, which teaches an AI agent to draw new assets in the same style. For example, a visitor searches for "vault", finds nothing, and asks their agent to draw one.

## Diagram
```mermaid
flowchart TD
  A["Visitor needs an asset"] --> B{"Does the search find it?"}
  B -- Yes --> C["Use the asset from the library"]
  B -- No --> D["The page offers: have an AI agent draw it"]
  N["Navigation item: AI skills"] --> E
  D --> E["Skills section: example request, install commands, sample drawings"]
  E --> F["Copy the commands and run them in Claude Code"]
  E --> G["Open the skill repository on GitHub"]
  G --> H["Install by hand for another agent"]
```

## Steps
1. **Search without a result** — When no asset matches, the page shows "Reset filters" as the main button. A link below it leads to the skills section.
2. **Navigation** — On screens wider than 820 px, the "AI skills" item leads to the same section at any time.
3. **Skills section** — The section shows one example request, the two install commands and three sample drawings. An AI agent drew these samples with the skills; they are not assets of this library.
4. **Copy the commands** — One button copies both commands. Each command also has its own button. A short message confirms each copy.
5. **Open the repository** — The main button and the footer link open the skill repository in a new tab. Its README explains the manual installation for other agents.

## Limitations
- The navigation bar has no links on screens up to 820 px wide. Phone visitors reach the section by scrolling or from the no-results link.
- The sample drawings are fixed light and dark pictures exported from the skill repository. They do not change when that repository changes.

## Change history
| Date | Issue | Change |
|---|---|---|
| 12/11 | COMP-968 | First version |
