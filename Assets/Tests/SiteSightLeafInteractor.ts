import {DefaultLeafInteractor} from "Leaf.lspkg/Interactors/interactor/DefaultLeafInteractor"
import {findInteractablesByName} from "Leaf.lspkg/Interactors/InteractableUtils"
import {findSceneObjectByName, sleep} from "Leaf.lspkg/Utils/common/Utils"


export const PART_IDS = ["fuel", "control", "engine", "exhaust", "estop"]

export class SiteSightLeafInteractor extends DefaultLeafInteractor {
  async tap(name: string, settleMs: number = 400): Promise<void> {
    const target = findInteractablesByName(name, undefined, true)[0]
    if (!target) throw new Error(`Interactable "${name}" not found or not enabled`)
    await this.trigger(target)
    await sleep(settleMs)
  }

  async scan(): Promise<void> {
    await this.tap("Btn_ScanEquipment", 2600)
  }

  async inspect(partId: string): Promise<void> {
    await this.tap(`Marker_${partId}`)
    await this.tap("Btn_MarkasInspected")
  }

  async flag(partId: string, option: number = 0): Promise<void> {
    await this.tap(`Marker_${partId}`)
    await this.tap("Btn_FlagIssue")
    await this.tap(option === 0 ? "Btn_MarkasInspected" : "Btn_FlagIssue")
  }
}

export function statusOf(i: number): string {
  const row = panelText("ChecklistPanel", `row${i}`)
  if (row.startsWith("[x]")) return "passed"
  if (row.startsWith("[!]")) return "flagged"
  return "pending"
}

export function enabled(name: string): boolean {
  const o = findSceneObjectByName(name)
  return o !== null && o !== undefined && o.isEnabledInHierarchy
}

function find(root: SceneObject, name: string): SceneObject | null {
  if (root.name === name) return root
  for (let i = 0; i < root.getChildrenCount(); i++) {
    const hit = find(root.getChild(i), name)
    if (hit) return hit
  }
  return null
}

export function panelText(panel: string, key: string): string {
  const host = find(findSceneObjectByName(panel), `Text_${key}`)
  if (!host) throw new Error(`Text_${key} not found in ${panel}`)
  const t = host.getComponent("Component.Text") as Text
  if (!t) throw new Error(`No Text component on Text_${key} in ${panel}`)
  return t.text
}
