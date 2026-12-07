import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {sleep} from "Leaf.lspkg/Utils/common/Utils"
import {enabled, statusOf, panelText, PART_IDS, SiteSightLeafInteractor} from "./SiteSightLeafInteractor"

// Criterion 2: a marker opens that part's card; another marker replaces it.
@component
export class SiteSightSelectScenario extends Scenario {
  async run(): Promise<void> {
    const it = new SiteSightLeafInteractor()
    await sleep(1500)
    await it.scan()
    await it.tap("Marker_engine")
    expect(enabled("ComponentCard")).toBe(true)
    expect(panelText("ComponentCard", "title")).toBe("Engine Compartment")
    expect(panelText("ComponentCard", "level")).toBe("CRITICAL HAZARD")
    expect(panelText("ComponentCard", "steps").includes("1.")).toBe(true)
    await it.tap("Marker_control")
    expect(panelText("ComponentCard", "title")).toBe("Control Panel")
    expect(panelText("ComponentCard", "level")).toBe("CAUTION")
  }
}
