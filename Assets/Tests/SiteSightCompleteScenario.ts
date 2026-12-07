import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {sleep} from "Leaf.lspkg/Utils/common/Utils"
import {enabled, statusOf, panelText, PART_IDS, SiteSightLeafInteractor} from "./SiteSightLeafInteractor"

// Criterion 5: finishing shows the summary; Restart clears every status.
@component
export class SiteSightCompleteScenario extends Scenario {
  async run(): Promise<void> {
    const it = new SiteSightLeafInteractor()
    await sleep(1500)
    await it.scan()
    await it.flag("fuel", 0)
    for (const id of ["control", "engine", "exhaust", "estop"]) await it.inspect(id)
    await sleep(500)
    expect(enabled("SummaryPanel")).toBe(true)
    expect(panelText("SummaryPanel", "headline")).toBe("Complete: issues open")
    expect(panelText("SummaryPanel", "progress")).toBe("5 / 5 components checked")
    expect(panelText("SummaryPanel", "flagged")).toBe("Flagged: Fuel Tank")
    expect(panelText("SummaryPanel", "pending")).toBe("Not inspected: none")
    expect(panelText("SummaryPanel", "issues").includes("Fuel Tank")).toBe(true)
    expect(enabled("Marker_fuel")).toBe(true)
    expect(enabled("Marker_control")).toBe(false)
    await it.tap("Btn_Restart")
    PART_IDS.forEach((_, i) => expect(statusOf(i)).toBe("pending"))
    expect(enabled("SummaryPanel")).toBe(false)
    expect(panelText("ChecklistPanel", "progress")).toBe("Progress: 0 / 5")
  }
}
