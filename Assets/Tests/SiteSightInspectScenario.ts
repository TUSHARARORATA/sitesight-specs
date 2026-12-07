import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {sleep} from "Leaf.lspkg/Utils/common/Utils"
import {enabled, statusOf, panelText, PART_IDS, SiteSightLeafInteractor} from "./SiteSightLeafInteractor"

// Criterion 3: Mark as Inspected turns the part green and moves progress by one.
@component
export class SiteSightInspectScenario extends Scenario {
  async run(): Promise<void> {
    const it = new SiteSightLeafInteractor()
    await sleep(1500)
    await it.scan()
    await it.tap("Btn_StartInspection")
    await it.inspect("fuel")
    const before = panelText("ChecklistPanel", "progress")
    await it.inspect("control")
    expect(statusOf(0)).toBe("passed")
    expect(statusOf(1)).toBe("passed")
    expect(statusOf(2)).toBe("pending")
    expect(before).toBe("Progress: 1 / 5")
    expect(panelText("ChecklistPanel", "progress")).toBe("Progress: 2 / 5")
    expect(panelText("ChecklistPanel", "row1").startsWith("[x]")).toBe(true)
    expect(enabled("ComponentCard")).toBe(false)
  }
}
