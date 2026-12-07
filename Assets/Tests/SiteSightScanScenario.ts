import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {sleep} from "Leaf.lspkg/Utils/common/Utils"
import {enabled, statusOf, panelText, PART_IDS, SiteSightLeafInteractor} from "./SiteSightLeafInteractor"

// Criterion 1: Scan shows the generator, its info panel and five markers.
@component
export class SiteSightScanScenario extends Scenario {
  async run(): Promise<void> {
    const it = new SiteSightLeafInteractor()
    await sleep(1500)
    expect(enabled("Generator")).toBe(false)
    expect(enabled("InfoPanel")).toBe(false)
    await it.scan()
    expect(enabled("Generator")).toBe(true)
    expect(enabled("InfoPanel")).toBe(true)
    expect(enabled("ScanPanel")).toBe(false)
    PART_IDS.forEach((id) => expect(enabled(`Marker_${id}`)).toBe(true))
  }
}
