// Inspection state for one generator: which parts are pending, passed or
// flagged, and what the final result is. No Lens Studio APIs, so the rules can
// be read and tested on their own.

export type PartStatus = "pending" | "passed" | "flagged"
export type Severity = "critical" | "caution"

export interface PartInfo {
  id: string
  name: string
  purpose: string
  warning: string
  severity: Severity
  steps: string[]
  issues: string[]
}

// Made-up sample data for a generic 20 kVA portable diesel generator.
export const GENERATOR = {
  name: "Portable Diesel Generator",
  type: "20 kVA, 3-phase, skid-mounted",
  status: "Running, 415 V / 50 Hz, 62% load",
  specs: "Fuel 95 L, 8 h at 75% load",
}

export const PARTS: PartInfo[] = [
  {
    id: "fuel",
    name: "Fuel Tank",
    purpose: "Holds diesel for the engine. Level: 68%.",
    warning: "Check for fuel leaks. Spilled diesel is a slip and fire risk.",
    severity: "caution",
    steps: ["Read the fuel gauge", "Look for drips under the tank", "Check the cap is sealed"],
    issues: ["Fuel leak", "Cap not sealed"],
  },
  {
    id: "control",
    name: "Control Panel",
    purpose: "Shows output. Now 415 V, 50 Hz, running normally.",
    warning: "Live terminals behind the panel. Do not open while running.",
    severity: "caution",
    steps: ["Voltage reads 400-430 V", "Frequency reads 50 Hz", "No alarm lights on"],
    issues: ["Voltage out of range", "Damaged wiring"],
  },
  {
    id: "engine",
    name: "Engine Compartment",
    purpose: "Diesel engine and alternator. Coolant 84 C.",
    warning: "Hot surfaces and moving parts. Keep doors shut while running.",
    severity: "critical",
    steps: ["Coolant under 95 C", "Vents are clear", "No knocking sounds"],
    issues: ["Overheating", "Blocked ventilation"],
  },
  {
    id: "exhaust",
    name: "Exhaust Outlet",
    purpose: "Vents engine gases up and away from the crew.",
    warning: "Outlet above 400 C. Keep 1 m clear. Needs open air.",
    severity: "critical",
    steps: ["Outlet points away from people", "Nothing within 1 m", "No black smoke"],
    issues: ["Blocked ventilation", "Black smoke"],
  },
  {
    id: "estop",
    name: "Emergency Stop",
    purpose: "Press to cut the engine at once. Twist to release.",
    warning: "Must be reachable and unblocked at all times.",
    severity: "caution",
    steps: ["Button is not blocked", "Label is readable", "Button is not jammed"],
    issues: ["Stuck button", "Missing label"],
  },
]

export type Outcome = "in_progress" | "passed" | "issues" | "incomplete"

export class InspectionModel {
  private status: PartStatus[] = PARTS.map(() => "pending")
  private issue: string[] = PARTS.map(() => "")
  private finishedEarly = false

  statusOf(i: number): PartStatus {
    return this.status[i]
  }

  issueOf(i: number): string {
    return this.issue[i]
  }

  markInspected(i: number): void {
    this.status[i] = "passed"
    this.issue[i] = ""
  }

  flag(i: number, issue: string): void {
    this.status[i] = "flagged"
    this.issue[i] = issue
  }

  count(s: PartStatus): number {
    return this.status.filter((x) => x === s).length
  }

  done(): number {
    return PARTS.length - this.count("pending")
  }

  allChecked(): boolean {
    return this.count("pending") === 0
  }

  finishNow(): void {
    this.finishedEarly = true
  }

  isFinished(): boolean {
    return this.allChecked() || this.finishedEarly
  }

  outcome(): Outcome {
    if (!this.isFinished()) return "in_progress"
    if (this.count("pending") > 0) return "incomplete"
    if (this.count("flagged") > 0) return "issues"
    return "passed"
  }

  namesWith(s: PartStatus): string[] {
    return PARTS.filter((_, i) => this.status[i] === s).map((p) => p.name)
  }

  unresolved(): string[] {
    return PARTS.map((p, i) => (this.status[i] === "flagged" ? `${p.name}: ${this.issue[i]}` : ""))
      .filter((x) => x.length > 0)
  }

  reset(): void {
    this.status = PARTS.map(() => "pending")
    this.issue = PARTS.map(() => "")
    this.finishedEarly = false
  }
}
