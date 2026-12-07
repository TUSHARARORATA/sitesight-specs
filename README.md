<div align="center">

# SiteSight

**An augmented reality inspection guide for Snap Spectacles. It walks a site worker through checking a portable diesel generator, one part at a time.**

Learn AR with Specs, Round 2 · Lens Studio 5.25 · Spectacles Interaction Kit · UI Kit · TypeScript · LEAF tests

[Demo video](https://github.com/TUSHARARORATA/sitesight-specs/releases/tag/v1.0) · [Pitch deck](docs/SiteSight-deck.pptx) · [Design brief](devpost/design-brief.md) · [LEAF results](devpost/leaf-results.md) · [Release v1.0](https://github.com/TUSHARARORATA/sitesight-specs/releases/tag/v1.0)

<a href="https://github.com/TUSHARARORATA/sitesight-specs/releases/tag/v1.0"><img src="docs/media/poster.png" alt="Play the SiteSight demo video (2 minutes 13 seconds)" width="760" /></a>

</div>

## Contents

- [The problem](#the-problem)
- [What it does](#what-it-does)
- [Screenshots](#screenshots)
- [Try it in 60 seconds](#try-it-in-60-seconds)
- [How it works](#how-it-works)
- [Results in the preview](#results-in-the-preview)
- [Project layout](#project-layout)
- [Honest limits and next steps](#honest-limits-and-next-steps)

## The problem

Portable generators power almost every construction site, and a rushed check can be deadly. The U.S. Consumer Product Safety Commission counted **749 carbon monoxide deaths linked to generators alone from 2012 to 2022** ([CPSC fatalities report, July 2023](https://www.cpsc.gov/content/Fatal-Incidents-Associated-with-Non-Fire-Carbon-Monoxide-Poisoning-from-Engine-Driven-Generators-and-Other-Engine-Driven-Tools-2012%E2%80%932022)). That count covers consumer products in the US, and CPSC calls it a minimum.

A paper checklist does not show you where to look on the machine, or which danger matters for that part. SiteSight puts the checklist on the machine itself.

## What it does

| Step | What the user sees |
| --- | --- |
| Scan | Tap **Scan Equipment**. A 3D generator appears with a scan line and five glowing markers. |
| Learn | The info panel shows type, running status and specs. Tap **Start Inspection** to open the checklist. |
| Focus on one part | Tap a marker. That part lights up, and a card shows its purpose, hazard level (red for critical, amber for caution), the warning and three steps. A new marker replaces the card. |
| Mark or flag | **Mark as Inspected** turns the marker green. **Flag Issue** asks what you found (two options per part) and turns it red. |
| Track progress | The checklist shows `[x]` passed, `[!]` flagged and `[  ]` pending, with a progress bar. |
| Summary | After the last part (or **Finish Inspection**): passed, flagged, not inspected, unresolved issues and an outcome. Flagged markers stay on the machine. **Review Results** or **Restart**. |

Progressive disclosure throughout: only one card at a time, and the summary appears only at the end.

## Screenshots

All taken from the Lens Studio Specs preview.

| | |
| --- | --- |
| ![Generator after scanning, with five cyan part markers](docs/media/01-scanned.png) | ![Fuel tank card with purpose, caution level, warning and steps](docs/media/02-part-card.png) |
| ![Flag Issue options: Fuel leak or Cap not sealed](docs/media/03-flag-issue.png) | ![Final summary: issues open, 5 of 5 checked, fuel leak unresolved](docs/media/05-summary.png) |

![Walkthrough: scan, info, checklist, card, flag, inspect, summary, restart](docs/media/walkthrough.gif)

## Try it in 60 seconds

No install: watch the [demo video](https://github.com/TUSHARARORATA/sitesight-specs/releases/tag/v1.0).

In Lens Studio:

1. Install [Lens Studio 5.25 or later](https://ar.snap.com/download).
2. `git clone https://github.com/TUSHARARORATA/sitesight-specs.git`
3. Open `SiteSight.esproj`.
4. In the Preview panel, pick the **Spectacles** device and **Interactive Preview**. Click acts as a pinch.
5. Click **Scan Equipment**, then click a marker.

To run the tests: open the LEAF panel (LEAF plugin from the Asset Library) and run the five `c1` to `c5` scenarios one at a time.

## How it works

```mermaid
flowchart LR
  Brief["Design brief<br/>(plan-lens skill pack)"] --> Agent["Agent tools<br/>(Lens Studio skills)"]
  Agent -->|MCP| LS["Lens Studio editor"]
  LS --> Scene["SiteSight component<br/>builds scene at start"]
  Scene --> Model["InspectionModel.ts<br/>pure rules"]
  Scene --> UI["UI Kit panels, markers,<br/>generator mesh"]
  LS --> Leaf["LEAF scenarios<br/>run in preview"]
  Leaf -->|taps markers and buttons| Scene
```

- **Planning.** The `plan-lens` skill pack interview, answered by me, produced [`devpost/design-brief.md`](devpost/design-brief.md) with five done criteria.
- **Building.** Agent tools drove Lens Studio through its MCP server: they compiled scripts, wired the scene, ran the preview, tapped through it and took screenshots.
- **One component.** `Assets/Scripts/SiteSight.ts` builds everything at start: a generator made from boxes with MeshBuilder (each part its own mesh, so it can light up), gem markers with colliders and Interactables, and UI Kit panels laid out with flex rows.
- **Pure rules.** `Assets/Scripts/InspectionModel.ts` holds the parts, statuses, flags, progress and summary outcome. It has no scene code.
- **Comfort.** The scene sits 1.7 m away. Panels sit beside the generator, turned toward the user, and fit the narrow Specs view.

## Results in the preview

| Done criterion | LEAF scenario | Result |
| --- | --- | --- |
| 1. Scan shows generator, info panel, five markers | `c1-scan-shows-generator` | PASSED |
| 2. A marker opens that part's card; a new one replaces it | `c2-marker-opens-card` | PASSED |
| 3. Mark as Inspected: green, checklist, progress +1 | `c3-mark-inspected` | PASSED |
| 4. Flag Issue: picked problem, red, unresolved list | `c4-flag-issue` | PASSED |
| 5. Summary shows all statuses; Restart resets | `c5-summary-and-restart` | PASSED |

Details and log lines: [`devpost/leaf-results.md`](devpost/leaf-results.md).

## Project layout

| Path | What it is |
| --- | --- |
| `Assets/Scripts/SiteSight.ts` | The Lens: scene, markers, panels, interactions |
| `Assets/Scripts/InspectionModel.ts` | Inspection rules and sample generator data |
| `Assets/Tests/` | LEAF scenarios (one per done criterion) and `LeafIndex.ts` |
| `Assets/Materials/PropMat.mat` | Vertex-colour material for the generator and markers |
| `devpost/` | Design brief and LEAF results for judging |
| `.agents/skills/plan-lens/`, `agent/skills/plan-lens/` | The planning skill pack used for the brief |
| `Packages/` | Interaction Kit, UI Kit, LEAF and other Lens Studio packages |
| `docs/media/` | Screenshots, GIF, poster and thumbnail from the preview |
| `docs/SiteSight-deck.pptx`, `scripts/make-deck.py` | Pitch deck and the script that builds it |

## Honest limits and next steps

- **The scan is a stand-in.** Tapping Scan places a modelled generator; it does not recognise a real machine yet. Next: object tracking or a marker on the real unit.
- **Sample data.** Specs, warnings and steps are made up for the demo, not taken from a real manual.
- **Preview only.** Tested in the Lens Studio Specs preview, not yet on Spectacles. Comfort, hand tracking on small markers and outdoor readability are unproven.
- **Not built yet:** a chime and arrow when a warning is out of view, saving reports, and photos for flagged issues.

## License

[MIT](LICENSE)
