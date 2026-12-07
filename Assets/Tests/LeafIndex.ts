import {scenariosIndex} from "Leaf.lspkg/Scenarios/decorator/ScenarioIndexDecorator"
import {ScenarioMetadata} from "Leaf.lspkg/Scenarios/scenario/ScenarioMetadata"
import {SiteSightScanScenario} from "./SiteSightScanScenario"
import {SiteSightSelectScenario} from "./SiteSightSelectScenario"
import {SiteSightInspectScenario} from "./SiteSightInspectScenario"
import {SiteSightFlagScenario} from "./SiteSightFlagScenario"
import {SiteSightCompleteScenario} from "./SiteSightCompleteScenario"

@component
export class LeafIndex extends BaseScriptComponent {
  @scenariosIndex
  static scenariosIndex: ScenarioMetadata[] = [
    {id: "c1-scan-shows-generator", typename: SiteSightScanScenario.getTypeName()},
    {id: "c2-marker-opens-card", typename: SiteSightSelectScenario.getTypeName()},
    {id: "c3-mark-inspected", typename: SiteSightInspectScenario.getTypeName()},
    {id: "c4-flag-issue", typename: SiteSightFlagScenario.getTypeName()},
    {id: "c5-summary-and-restart", typename: SiteSightCompleteScenario.getTypeName()},
  ]
}
