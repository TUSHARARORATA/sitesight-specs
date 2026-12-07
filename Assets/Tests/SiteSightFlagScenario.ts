import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {sleep} from "Leaf.lspkg/Utils/common/Utils"
import {enabled, statusOf, panelText, PART_IDS, SiteSightLeafInteractor} from "./SiteSightLeafInteractor"

// Criterion 4: Flag Issue records the picked problem and turns the part red.
@component
export class SiteSightFlagScenario extends Scenario {
  async run(): Promise<void> {
    const it = new SiteSightLeafInteractor()
    await sleep(1500)
    await it.scan()
    await it.tap("Marker_exhaust")
    await it.tap("Btn_FlagIssue")
    expect(panelText("ComponentCard", "steps").includes("What did you find?")).toBe(true)
    await it.tap("Btn_MarkasInspected")
    expect(statusOf(3)).toBe("flagged")
    expect(panelText("ChecklistPanel", "row3").startsWith("[!]")).toBe(true)
    expect(panelText("ChecklistPanel", "row3").includes("pending")).toBe(false)
  }
}
