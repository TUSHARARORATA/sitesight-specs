// SiteSight AI: one tap turns an unfamiliar generator into something you can
// inspect. A "Scan Equipment" button stands in for camera recognition (the
// preview cannot recognise real objects); everything after the scan is real:
// markers on each part, a card beside the selected part, a checklist and a
// final summary. Everything is parented to one root, so moving that root moves
// the whole experience with the generator.

import {Interactable} from "InteractionKit.lspkg/Components/Interaction/Interactable/Interactable"
import {Button} from "UIKit.lspkg/Scripts/Components/Button/Button"
import {System3} from "UIKit.lspkg/Scripts/Themes/System-3.0/System3"
import {ThemeService} from "UIKit.lspkg/Scripts/Themes/ThemeService"
import {FlexItem} from "UIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexItem"
import {FlexLayout} from "UIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexLayout"
import {FlexAlign, FlexDirection, FlexJustify} from "UIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexTypes"
import {RoundedRectangle} from "UIKit.lspkg/Scripts/Visuals/RoundedRectangle/RoundedRectangle"
import {GENERATOR, InspectionModel, PARTS, PartStatus} from "./InspectionModel"

const PROP_MAT = requireAsset("../Materials/PropMat.mat") as Material

// World placement. The camera starts at the origin looking down -Z, so the
// generator's base sits 170 cm ahead and 52 cm below the eyes. The SPECS view
// is only about 32 degrees wide: the machine fills it, and the side panels are
// a short head turn away, as they would be next to a real machine.
const ROOT_POS = new vec3(0, -52, -170)

// Additive display: black is transparent, so every colour is saturated and
// light enough to read. Text stays white or tinted, never dark.
const WHITE = new vec4(1, 1, 1, 1)
const DIM = new vec4(1, 1, 1, 0.65)
const CYAN = new vec4(0.2, 0.85, 1, 1)
const GREEN = new vec4(0.3, 1, 0.5, 1)
const RED = new vec4(1, 0.3, 0.32, 1)
const AMBER = new vec4(1, 0.72, 0.2, 1)
const PLATE = new vec4(0.12, 0.13, 0.16, 1)

type Role = {size: number; weight: number}
const STRONG: Role = {size: 48, weight: 700}
const BODY: Role = {size: 39, weight: 500}
const CAPTION: Role = {size: 38, weight: 500}
const GLYPH_CM_PER_SIZE = 3.0 / 48

const LIFT_LAYOUT = 0.02
const LIFT_CONTENT = 0.6
const LIFT_OVERLAY = 0.5

const TAP_H = 4.4
const TEXT_H = 2.6
const WRAP_H = 5.4
const GAP = 0.7
const PAD = 3

// Generator layout in cm, relative to ROOT_POS (x right, y up, +z toward the user).
type Box = [number, number, number, number, number, number, vec4]
const col = (r: number, g: number, b: number) => new vec4(r, g, b, 1)
const BODY_BOXES: Box[] = [
  [-40, 0, -22, 40, 3, -16, col(0.45, 0.45, 0.5)],
  [-40, 0, 16, 40, 3, 22, col(0.45, 0.45, 0.5)],
  [-38, 12, -25, 38, 52, 25, col(1.0, 0.72, 0.12)],
  [-36, 52, -4, 36, 55, 4, col(0.55, 0.55, 0.6)],
  [-3, 55, -3, 3, 60, 3, col(0.55, 0.55, 0.6)],
]
const PART_BOXES: Box[][] = [
  // Fuel tank: the base, with its filler cap.
  [[-38, 3, -25, 38, 12, 25, col(0.6, 0.63, 0.68)], [24, 12, 14, 32, 14.5, 22, col(0.9, 0.9, 0.9)]],
  // Control panel: housing, display and two indicator lights.
  [[-32, 22, 25, -8, 44, 27, col(0.32, 0.35, 0.4)], [-29, 26, 27, -14, 32, 27.8, col(0.2, 0.8, 1)],
    [-29, 36, 27, -25, 40, 28.5, col(0.25, 1, 0.45)], [-22, 36, 27, -18, 40, 28.5, col(1, 0.8, 0.2)]],
  // Engine compartment: louvred door.
  [[6, 18, 25, 34, 46, 26, col(0.9, 0.62, 0.1)],
    ...[0, 1, 2, 3, 4, 5, 6].map((k): Box => [8, 21 + k * 3.6, 26, 32, 22.6 + k * 3.6, 27.2, col(0.5, 0.5, 0.55)])],
  // Exhaust outlet: pipe and rain cap on the roof.
  [[20, 55, -14, 28, 68, -6, col(0.62, 0.55, 0.5)], [19, 68, -15, 29, 70, -5, col(0.45, 0.45, 0.45)]],
  // Emergency stop: yellow collar and red mushroom button.
  [[-5, 33, 25, 1, 41, 27, col(1, 0.88, 0.1)], [-4, 34.5, 27, 0, 39.5, 30.5, col(1, 0.15, 0.15)]],
]
const MARKER_POS = [
  new vec3(18, 7.5, 31),
  new vec3(-20, 48, 31),
  new vec3(20, 50, 31),
  new vec3(24, 76, -10),
  new vec3(-2, 45, 33),
]
const MARKER_R = 3
const MARKER_HIT_R = 5

const SIDE_PANEL_X = 68
const SIDE_PANEL_Y = 42
const SIDE_PANEL_Z = 30
const SIDE_W = 30
// The card sits in front of the part, toward the user, so it stays inside the
// narrow view while the part it explains is still visible beside it.
const CARD_W = 24
const CARD_Z = 72
const CARD_X = 14

function obj(parent: SceneObject, name: string, pos?: vec3): SceneObject {
  const so = global.scene.createSceneObject(name)
  so.setParent(parent)
  if (pos) so.getTransform().setLocalPosition(pos)
  return so
}

function txt(host: SceneObject, s: string, role: Role, w: number, color: vec4,
    align: HorizontalAlignment = HorizontalAlignment.Left, lines = 1): Text {
  const t = host.createComponent("Component.Text") as Text
  t.text = s
  t.depthTest = true
  t.size = role.size
  t.weight = role.weight
  const h = role.size * GLYPH_CM_PER_SIZE * lines
  t.layoutRect = Rect.create(-w / 2, w / 2, -h / 2, h / 2)
  t.horizontalOverflow = lines > 1 ? HorizontalOverflow.Wrap : HorizontalOverflow.Ellipsis
  t.horizontalAlignment = align
  t.verticalAlignment = VerticalAlignment.Center
  t.textFill.mode = TextFillMode.Solid
  t.textFill.color = color
  return t
}

function flex(parent: SceneObject, dir: FlexDirection, w: number, h: number, gap = 0,
    justify = FlexJustify.Start, align = FlexAlign.Stretch): SceneObject {
  const c = obj(parent, "Flex", new vec3(0, 0, LIFT_LAYOUT))
  const f = c.createComponent(FlexLayout.getTypeName()) as FlexLayout
  const i = c.createComponent(FlexItem.getTypeName()) as FlexItem
  i.overrideWidth = w
  i.overrideHeight = h
  f.onInitialized.add(() => {
    f.width = w
    f.height = h
    f.direction = dir
    if (dir === FlexDirection.Row) f.columnGap = gap
    else f.rowGap = gap
    f.justifyContent = justify
    f.alignItems = align
  })
  return c
}

function item(parent: SceneObject, w: number, h: number, build: (o: SceneObject) => void,
    name = "Item", lift = LIFT_LAYOUT): SceneObject {
  const child = obj(parent, name, new vec3(0, 0, lift))
  const i = child.createComponent(FlexItem.getTypeName()) as FlexItem
  i.overrideWidth = w
  i.overrideHeight = h
  i.flexGrow = 0
  i.flexShrink = 0
  build(child)
  return child
}

function quad(data: number[], idx: number[], p: vec3[], n: vec3, c: vec4): void {
  const base = data.length / 10
  for (const v of p) data.push(v.x, v.y, v.z, n.x, n.y, n.z, c.x, c.y, c.z, c.w)
  idx.push(base, base + 1, base + 2, base, base + 2, base + 3)
}

// Each face winds counter-clockwise seen from outside, or it is culled.
function box(data: number[], idx: number[], b: Box, bright: number): void {
  const [x0, y0, z0, x1, y1, z1, c0] = b
  const c = new vec4(
    Math.min(1, c0.x + (1 - c0.x) * bright),
    Math.min(1, c0.y + (1 - c0.y) * bright),
    Math.min(1, c0.z + (1 - c0.z) * bright), 1)
  const v = (x: number, y: number, z: number) => new vec3(x, y, z)
  quad(data, idx, [v(x0, y0, z1), v(x1, y0, z1), v(x1, y1, z1), v(x0, y1, z1)], v(0, 0, 1), c)
  quad(data, idx, [v(x1, y0, z0), v(x0, y0, z0), v(x0, y1, z0), v(x1, y1, z0)], v(0, 0, -1), c)
  quad(data, idx, [v(x1, y0, z1), v(x1, y0, z0), v(x1, y1, z0), v(x1, y1, z1)], v(1, 0, 0), c)
  quad(data, idx, [v(x0, y0, z0), v(x0, y0, z1), v(x0, y1, z1), v(x0, y1, z0)], v(-1, 0, 0), c)
  quad(data, idx, [v(x0, y1, z1), v(x1, y1, z1), v(x1, y1, z0), v(x0, y1, z0)], v(0, 1, 0), c)
  quad(data, idx, [v(x0, y0, z0), v(x1, y0, z0), v(x1, y0, z1), v(x0, y0, z1)], v(0, -1, 0), c)
}

function meshOf(fill: (data: number[], idx: number[]) => void): RenderMesh {
  const b = new MeshBuilder([
    {name: "position", components: 3},
    {name: "normal", components: 3, normalized: true},
    {name: "color", components: 4},
  ])
  b.topology = MeshTopology.Triangles
  b.indexType = MeshIndexType.UInt16
  const data: number[] = []
  const idx: number[] = []
  fill(data, idx)
  b.appendVerticesInterleaved(data)
  b.appendIndices(idx)
  b.updateMesh()
  return b.getMesh()
}

function boxesMesh(boxes: Box[], bright = 0): RenderMesh {
  return meshOf((d, i) => boxes.forEach((b) => box(d, i, b, bright)))
}

// Octahedron-based gem, flat-shaded: reads as a marker, not as a part.
function gemMesh(r: number, c: vec4): RenderMesh {
  return meshOf((data, idx) => {
    const p = [new vec3(r, 0, 0), new vec3(0, 0, -r), new vec3(-r, 0, 0), new vec3(0, 0, r)]
    const top = new vec3(0, r * 1.3, 0)
    const bot = new vec3(0, -r * 1.3, 0)
    for (let k = 0; k < 4; k += 1) {
      const a = p[k]
      const b = p[(k + 1) % 4]
      for (const [tip, tri] of [[top, [a, b, top]], [bot, [b, a, bot]]] as [vec3, vec3[]][]) {
        const n = tri[1].sub(tri[0]).cross(tri[2].sub(tri[0])).normalize()
        const base = data.length / 10
        for (const v of tri) data.push(v.x, v.y, v.z, n.x, n.y, n.z, c.x, c.y, c.z, c.w)
        idx.push(base, base + 1, base + 2)
        void tip
      }
    }
  })
}

// A thin two-sided strip from a to b: the leader line between a card and its part.
function lineMesh(a: vec3, b: vec3, c: vec4): RenderMesh {
  return meshOf((data, idx) => {
    const d = b.sub(a)
    const w = d.cross(new vec3(0, 0, 1)).normalize().uniformScale(0.25)
    const n = new vec3(0, 0, 1)
    quad(data, idx, [a.sub(w), a.add(w), b.add(w), b.sub(w)], n, c)
    quad(data, idx, [a.add(w), a.sub(w), b.sub(w), b.add(w)], n.uniformScale(-1), c)
  })
}

function yawToward(localPos: vec3): quat {
  const w = localPos.add(ROOT_POS)
  return quat.fromEulerAngles(0, Math.atan2(-w.x, -w.z), 0)
}

type Row =
  | {kind: "text"; key: string; text: string; role: Role; color: vec4; lines?: number; align?: HorizontalAlignment}
  | {kind: "buttons"; key: string; labels: string[]; onTap: (() => void)[]}
  | {kind: "bar"; key: string}

interface PanelHandles {
  root: SceneObject
  texts: Map<string, Text>
  buttons: Map<string, SceneObject[]>
  labels: Map<string, Text[]>
  bars: Map<string, SceneObject>
}

@component
export class SiteSight extends BaseScriptComponent {
  private model = new InspectionModel()
  private scanned = false
  private started = false
  private selected = -1
  private flagging = false
  private scanT = -1
  private clock = 0

  private world!: SceneObject
  private generator!: SceneObject
  private scanLine!: SceneObject
  private scanBtn!: PanelHandles
  private partVisuals: RenderMeshVisual[] = []
  private markers: SceneObject[] = []
  private markerVisuals: RenderMeshVisual[] = []
  private info!: PanelHandles
  private checklist!: PanelHandles
  private card!: PanelHandles
  private summary!: PanelHandles
  private leader!: RenderMeshVisual

  onAwake(): void {
    ThemeService.getInstance().setTheme(System3)
    this.world = obj(this.getSceneObject(), "SiteSightRoot", ROOT_POS)

    this.generator = obj(this.world, "Generator")
    const bodyVis = obj(this.generator, "Body").createComponent("Component.RenderMeshVisual") as RenderMeshVisual
    bodyVis.mesh = boxesMesh(BODY_BOXES)
    bodyVis.mainMaterial = PROP_MAT
    PARTS.forEach((p, i) => {
      const v = obj(this.generator, `Part_${p.id}`).createComponent("Component.RenderMeshVisual") as RenderMeshVisual
      v.mesh = boxesMesh(PART_BOXES[i])
      v.mainMaterial = PROP_MAT
      this.partVisuals.push(v)
    })
    this.scanLine = obj(this.generator, "ScanLine")
    const sl = this.scanLine.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
    sl.mesh = boxesMesh([[-44, -0.4, -30, 44, 0.4, 30, CYAN]])
    sl.mainMaterial = PROP_MAT
    this.scanLine.enabled = false
    this.generator.enabled = false

    PARTS.forEach((p, i) => this.markers.push(this.buildMarker(i)))
    const leaderObj = obj(this.world, "Leader")
    this.leader = leaderObj.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
    this.leader.mainMaterial = PROP_MAT
    leaderObj.enabled = false

    this.scanBtn = this.panel("ScanPanel", new vec3(0, 50, 30), 30, [
      {kind: "text", key: "hint", text: "Look at the equipment, then tap Scan.", role: CAPTION, color: DIM, align: HorizontalAlignment.Center},
      {kind: "buttons", key: "scan", labels: ["Scan Equipment"], onTap: [() => this.scan()]},
    ])

    this.info = this.panel("InfoPanel", new vec3(-SIDE_PANEL_X, SIDE_PANEL_Y, SIDE_PANEL_Z), SIDE_W, [
      {kind: "text", key: "name", text: GENERATOR.name, role: STRONG, color: WHITE},
      {kind: "text", key: "type", text: GENERATOR.type, role: CAPTION, color: DIM},
      {kind: "text", key: "status", text: GENERATOR.status, role: BODY, color: GREEN},
      {kind: "text", key: "specs", text: GENERATOR.specs, role: CAPTION, color: DIM},
      {kind: "text", key: "summary", text: "Inspection not started", role: BODY, color: CYAN},
      {kind: "buttons", key: "start", labels: ["Start Inspection"], onTap: [() => this.startInspection()]},
    ])

    this.checklist = this.panel("ChecklistPanel", new vec3(SIDE_PANEL_X, SIDE_PANEL_Y, SIDE_PANEL_Z), SIDE_W, [
      {kind: "text", key: "title", text: "Inspection Checklist", role: STRONG, color: WHITE},
      ...PARTS.map((p, i): Row => ({kind: "text", key: `row${i}`, text: "", role: BODY, color: WHITE})),
      {kind: "text", key: "progress", text: "", role: BODY, color: CYAN},
      {kind: "bar", key: "bar"},
      {kind: "buttons", key: "finish", labels: ["Finish Inspection"], onTap: [() => this.finish()]},
    ])

    this.card = this.panel("ComponentCard", new vec3(0, 30, CARD_Z), CARD_W, [
      {kind: "text", key: "title", text: "", role: STRONG, color: WHITE},
      {kind: "text", key: "purpose", text: "", role: CAPTION, color: DIM, lines: 2},
      {kind: "text", key: "level", text: "", role: BODY, color: RED},
      {kind: "text", key: "warning", text: "", role: CAPTION, color: WHITE, lines: 2},
      {kind: "text", key: "steps", text: "", role: CAPTION, color: WHITE, lines: 3},
      // In flag mode the same two buttons become the two problem choices.
      {kind: "buttons", key: "actions", labels: ["Mark as Inspected", "Flag Issue"],
        onTap: [
          () => (this.flagging ? this.flagIssue(0) : this.markInspected()),
          () => (this.flagging ? this.flagIssue(1) : this.showFlagOptions()),
        ]},
    ])

    this.summary = this.panel("SummaryPanel", new vec3(-SIDE_PANEL_X, SIDE_PANEL_Y, SIDE_PANEL_Z), SIDE_W, [
      {kind: "text", key: "headline", text: "", role: STRONG, color: GREEN},
      {kind: "text", key: "progress", text: "", role: BODY, color: WHITE},
      {kind: "text", key: "passed", text: "", role: CAPTION, color: GREEN, lines: 2},
      {kind: "text", key: "flagged", text: "", role: CAPTION, color: RED, lines: 2},
      {kind: "text", key: "pending", text: "", role: CAPTION, color: DIM, lines: 2},
      {kind: "text", key: "issues", text: "", role: CAPTION, color: AMBER, lines: 3},
      {kind: "buttons", key: "end", labels: ["Review Results", "Restart"],
        onTap: [() => this.review(), () => this.restart()]},
    ])

    this.info.root.enabled = false
    this.checklist.root.enabled = false
    this.card.root.enabled = false
    this.summary.root.enabled = false
    this.markers.forEach((m) => (m.enabled = false))

    this.createEvent("UpdateEvent").bind(() => this.tick(getDeltaTime()))
  }

  // ─── Public actions (buttons call these; LEAF tests can too) ─────────────

  scan(): void {
    if (this.scanned) return
    this.scanned = true
    this.scanBtn.root.enabled = false
    this.generator.enabled = true
    this.scanLine.enabled = true
    this.scanT = 0
  }

  startInspection(): void {
    if (!this.scanned) return
    if (this.model.isFinished()) {
      this.showSummary()
      return
    }
    this.started = true
    this.checklist.root.enabled = true
    this.refresh()
  }

  select(i: number): void {
    if (!this.scanned || this.scanT >= 0) return
    if (this.model.isFinished() && this.summary.root.enabled) return
    if (!this.started) this.startInspection()
    this.selected = i
    this.flagging = false
    const p = PARTS[i]
    const c = this.card
    c.texts.get("title")!.text = p.name
    c.texts.get("purpose")!.text = p.purpose
    const lvl = c.texts.get("level")!
    lvl.text = p.severity === "critical" ? "CRITICAL HAZARD" : "CAUTION"
    lvl.textFill.color = p.severity === "critical" ? RED : AMBER
    c.texts.get("warning")!.text = p.warning
    // The card sits beside the part, on the part's side of the generator.
    const m = MARKER_POS[i]
    const side = m.x >= 0 ? 1 : -1
    const pos = new vec3(side * CARD_X, 46, CARD_Z)
    c.root.getTransform().setLocalPosition(pos)
    c.root.getTransform().setLocalRotation(yawToward(pos))
    c.root.enabled = true
    this.leader.mesh = lineMesh(m, pos.add(new vec3(-side * (CARD_W / 2 + 1), 0, 0)), CYAN)
    this.leader.getSceneObject().enabled = true
    this.refresh()
  }

  markInspected(): void {
    if (this.selected < 0) return
    this.model.markInspected(this.selected)
    this.closeCard()
  }

  showFlagOptions(): void {
    if (this.selected < 0) return
    this.flagging = true
    this.refresh()
  }

  flagIssue(k: number): void {
    if (this.selected < 0 || !this.flagging) return
    this.model.flag(this.selected, PARTS[this.selected].issues[k])
    this.closeCard()
  }

  finish(): void {
    if (!this.started) return
    this.model.finishNow()
    this.closeCard()
  }

  review(): void {
    this.summary.root.enabled = false
    this.info.root.enabled = true
    this.checklist.root.enabled = true
    this.markers.forEach((m) => (m.enabled = true))
    this.refresh()
  }

  restart(): void {
    this.model.reset()
    this.started = false
    this.selected = -1
    this.flagging = false
    this.summary.root.enabled = false
    this.checklist.root.enabled = false
    this.card.root.enabled = false
    this.leader.getSceneObject().enabled = false
    this.info.root.enabled = true
    this.markers.forEach((m) => (m.enabled = true))
    this.refresh()
  }

  statusOf(i: number): PartStatus {
    return this.model.statusOf(i)
  }

  // ─── Internals ──────────────────────────────────────────────────────────

  private closeCard(): void {
    this.selected = -1
    this.flagging = false
    this.card.root.enabled = false
    this.leader.getSceneObject().enabled = false
    if (this.model.isFinished()) this.showSummary()
    else this.refresh()
  }

  private showSummary(): void {
    const m = this.model
    const s = this.summary
    const outcome = m.outcome()
    const head = s.texts.get("headline")!
    if (outcome === "passed") {
      head.text = "Inspection Complete"
      head.textFill.color = GREEN
    } else if (outcome === "issues") {
      head.text = "Complete: issues open"
      head.textFill.color = AMBER
    } else {
      head.text = "Inspection incomplete"
      head.textFill.color = AMBER
    }
    s.texts.get("progress")!.text = `${m.done()} / ${PARTS.length} components checked`
    const list = (names: string[]) => (names.length ? names.join(", ") : "none")
    s.texts.get("passed")!.text = `Passed: ${list(m.namesWith("passed"))}`
    s.texts.get("flagged")!.text = `Flagged: ${list(m.namesWith("flagged"))}`
    s.texts.get("pending")!.text = `Not inspected: ${list(m.namesWith("pending"))}`
    const open = m.unresolved()
    s.texts.get("issues")!.text = open.length ? `Unresolved:\n${open.join("\n")}` : "No unresolved issues"
    this.info.root.enabled = false
    this.checklist.root.enabled = false
    s.root.enabled = true
    // Only flagged parts keep a marker: the issue stays pinned to the machine.
    this.markers.forEach((mk, i) => (mk.enabled = m.statusOf(i) === "flagged"))
    this.refresh()
  }

  private refresh(): void {
    const m = this.model
    PARTS.forEach((p, i) => {
      const st = m.statusOf(i)
      let c = CYAN
      if (st === "passed") c = GREEN
      else if (st === "flagged") c = RED
      if (this.selected === i) c = WHITE
      else if (this.selected >= 0 && st === "pending") c = new vec4(CYAN.x * 0.55, CYAN.y * 0.55, CYAN.z * 0.55, 1)
      this.markerVisuals[i].mesh = gemMesh(MARKER_R, c)
      this.partVisuals[i].mesh = boxesMesh(PART_BOXES[i], this.selected === i ? 0.4 : 0)
      this.markers[i].getTransform().setLocalScale(vec3.one())

      const row = this.checklist.texts.get(`row${i}`)!
      const mark = st === "passed" ? "[x]" : st === "flagged" ? "[!]" : "[  ]"
      const tail = st === "passed" ? "passed" : st === "flagged" ? m.issueOf(i) : "pending"
      row.text = `${mark} ${p.name}: ${tail}`
      row.textFill.color = st === "passed" ? GREEN : st === "flagged" ? RED : WHITE
    })
    const done = m.done()
    this.checklist.texts.get("progress")!.text = `Progress: ${done} / ${PARTS.length}`
    const fill = this.checklist.bars.get("bar")!
    const frac = done / PARTS.length
    const barW = SIDE_W - 2
    fill.getTransform().setLocalScale(new vec3(Math.max(frac, 0.001), 1, 1))
    fill.getTransform().setLocalPosition(new vec3(-barW / 2 * (1 - frac), 0, LIFT_LAYOUT * 2))
    fill.enabled = frac > 0

    const sum = this.info.texts.get("summary")!
    if (!this.started) sum.text = "Inspection not started"
    else if (m.isFinished()) sum.text = `Finished: ${m.count("passed")} passed, ${m.count("flagged")} flagged`
    else sum.text = `Inspecting: ${done} of ${PARTS.length} checked`
    this.info.labels.get("start")![0].text = m.isFinished() ? "View Summary" : "Start Inspection"
    this.info.buttons.get("start")![0].enabled = !this.started || m.isFinished()

    if (this.selected >= 0) {
      const p = PARTS[this.selected]
      const steps = this.card.texts.get("steps")!
      steps.text = this.flagging
        ? "What did you find? Pick one below."
        : p.steps.map((s, k) => `${k + 1}. ${s}`).join("\n")
      steps.textFill.color = this.flagging ? AMBER : WHITE
      const labels = this.card.labels.get("actions")!
      labels[0].text = this.flagging ? p.issues[0] : "Mark as Inspected"
      labels[1].text = this.flagging ? p.issues[1] : "Flag Issue"
    }
  }

  private tick(dt: number): void {
    this.clock += dt
    if (this.scanT >= 0) {
      this.scanT += dt
      const k = Math.min(this.scanT / 1.6, 1)
      this.scanLine.getTransform().setLocalPosition(new vec3(0, k * 72, 0))
      if (k >= 1) {
        this.scanT = -1
        this.scanLine.enabled = false
        this.info.root.enabled = true
        this.markers.forEach((mk) => (mk.enabled = true))
        this.refresh()
      }
    }
    // Pending markers bob gently so they read as "tap me"; the selected one pulses.
    PARTS.forEach((_, i) => {
      const t = this.markers[i].getTransform()
      const base = MARKER_POS[i]
      const pending = this.model.statusOf(i) === "pending"
      t.setLocalPosition(base.add(new vec3(0, pending ? Math.sin(this.clock * 2.4 + i) * 0.8 : 0, 0)))
      const s = this.selected === i ? 1 + 0.18 * Math.sin(this.clock * 6) : 1
      t.setLocalScale(new vec3(s, s, s))
      t.setLocalRotation(quat.fromEulerAngles(0, this.clock * 1.2 + i, 0))
    })
  }

  private buildMarker(i: number): SceneObject {
    const m = obj(this.world, `Marker_${PARTS[i].id}`, MARKER_POS[i])
    const v = m.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
    v.mesh = gemMesh(MARKER_R, CYAN)
    v.mainMaterial = PROP_MAT
    this.markerVisuals.push(v)
    const collider = m.createComponent("Physics.ColliderComponent") as ColliderComponent
    const sphere = Shape.createSphereShape()
    sphere.radius = MARKER_HIT_R
    collider.shape = sphere
    const it = m.createComponent(Interactable.getTypeName()) as Interactable
    it.onTriggerStart.add(() => this.select(i))
    return m
  }

  private panel(name: string, pos: vec3, w: number, rows: Row[]): PanelHandles {
    const root = obj(this.world, name, pos)
    root.getTransform().setLocalRotation(yawToward(pos))
    root.createComponent("Component.Canvas")
    const h: PanelHandles = {root, texts: new Map(), buttons: new Map(), labels: new Map(), bars: new Map()}
    const heights = rows.map((r) => (r.kind === "buttons" ? TAP_H : r.kind === "bar" ? 1.4
      : (r.lines ?? 1) > 1 ? WRAP_H * ((r.lines ?? 1) / 2) : TEXT_H * (r.role === STRONG ? 1.3 : 1)))
    const colH = heights.reduce((a, b) => a + b, 0) + GAP * (rows.length - 1)

    const plate = root.createComponent(RoundedRectangle.getTypeName()) as RoundedRectangle
    plate.size = new vec2(w + PAD * 2, colH + PAD * 2)
    plate.cornerRadius = 1.5
    plate.backgroundColor = PLATE

    const column = flex(obj(root, "Content", new vec3(0, 0, LIFT_CONTENT)),
      FlexDirection.Column, w, colH, GAP, FlexJustify.Center, FlexAlign.Center)
    rows.forEach((r, ri) => {
      const rh = heights[ri]
      if (r.kind === "text") {
        item(column, w, rh, (host) => {
          h.texts.set(r.key, txt(host, r.text, r.role, w, r.color, r.align ?? HorizontalAlignment.Left, r.lines ?? 1))
        }, `Text_${r.key}`)
      } else if (r.kind === "bar") {
        item(column, w, rh, (host) => {
          const bg = host.createComponent(RoundedRectangle.getTypeName()) as RoundedRectangle
          bg.size = new vec2(w - 2, 1.2)
          bg.cornerRadius = 0.6
          bg.backgroundColor = new vec4(0.25, 0.27, 0.32, 1)
          const fillObj = obj(host, "Fill", new vec3(0, 0, LIFT_LAYOUT * 2))
          const fill = fillObj.createComponent(RoundedRectangle.getTypeName()) as RoundedRectangle
          fill.size = new vec2(w - 2, 1.2)
          fill.cornerRadius = 0.6
          fill.backgroundColor = new vec4(0.2, 0.85, 0.45, 1)
          h.bars.set(r.key, fillObj)
        }, `Bar_${r.key}`)
      } else {
        const n = r.labels.length
        const bw = (w - GAP * (n - 1)) / n
        item(column, w, rh, (host) => {
          const rowObj = flex(host, FlexDirection.Row, w, rh, GAP, FlexJustify.Center, FlexAlign.Center)
          const btns: SceneObject[] = []
          const lbls: Text[] = []
          r.labels.forEach((label, k) => {
            btns.push(item(rowObj, bw, rh, (bh) => {
              const b = bh.createComponent(Button.getTypeName()) as Button
              b.size = new vec3(bw, rh, 1)
              lbls.push(txt(obj(bh, "Label", new vec3(0, 0, LIFT_OVERLAY)), label, BODY, bw - 1.5, WHITE,
                HorizontalAlignment.Center))
              b.onTriggerUp.add(() => r.onTap[k]())
            }, `Btn_${label.replace(/\s+/g, "")}`))
          })
          h.buttons.set(r.key, btns)
          h.labels.set(r.key, lbls)
        }, `Buttons_${r.key}`)
      }
    })
    return h
  }
}
