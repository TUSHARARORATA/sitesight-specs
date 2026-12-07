---
status: approved
---

# Design brief: SiteSight AI

## The one spatial moment
Standing on a construction site in front of an unfamiliar portable diesel generator, with both hands busy, the user taps "Scan Equipment". One tap turns the unfamiliar machine into something they can understand, inspect and interact with: markers appear on its parts, a card opens beside whichever part they select with its purpose, risks and inspection steps, and a checklist beside the generator tracks the inspection to a final result.

## Why it belongs on glasses
- Uses: draws in the world, leaves your body free.
- Why it's better than the phone or laptop version: the information sits on the part it is about (the heat warning on the exhaust, the fuel-leak warning on the tank), so the user's attention stays on the physical machine and their hands stay on the work, instead of switching to a phone and matching a manual to the real parts.

## Product or overlay
- Type: overlay: it responds to a real generator.
- What the real version would sense: the camera recognising the generator and its components.
- Stand-in for the preview: a "Scan Equipment" button. Pressing it plays a subtle scanning animation over a real-scale 3D generator model and then shows the results. The simulated operating status, readings and component details are hard-coded sample data.

## Where things live
- Where the user is looking during the main task: at the generator and the part they are inspecting, slightly down.
- Generator (3D stand-in): on the floor about 1.6 m in front of the user at start (default), real scale about 100 cm long, 70 cm tall, 65 cm wide (default).
- "Scan Equipment" button: next to the generator, beside its front left corner at about 90 cm height (default), about 12 cm wide (default).
- Main information panel: compact, beside the generator on the left, roughly 30 x 20 cm (default), a little below eye level, facing the user. Shows the 3D nameplate, equipment name and type, simulated operating status, specifications and the overall inspection summary.
- Part markers: five, each anchored directly on its component: fuel tank, control panel, engine compartment, exhaust outlet, emergency stop button. Each marker about 6 cm across (default).
- Component information card: beside the selected part, about 25 x 18 cm (default). Shows the part's purpose, potential risks, recommended inspection steps, and the "Mark as Inspected" and "Flag Issue" buttons.
- Safety warnings: next to the relevant component. Red for critical hazards (heat beside the exhaust outlet), amber for cautions (fuel leak check beside the fuel tank). Each explains the risk and the recommended precaution.
- Inspection checklist: compact, beside the generator on the right, roughly 22 x 26 cm (default), with a checkbox per component and a progress indicator.
- Completion panel: replaces the main panel beside the generator when the inspection ends.

## Hands and input
- Press "Scan Equipment": pinch (button).
- Press "Start Inspection": pinch (small button on the main panel).
- Select a component: pinch its marker.
- "Mark as Inspected" and "Flag Issue": pinch (buttons on the component card).
- Choose the simulated problem after "Flag Issue": pinch one of the component's issue options, for example fuel leak, overheating, damaged wiring, blocked ventilation (default: one or two options per component).
- "Review Results" and "Restart Inspection": pinch (buttons on the completion panel).
- Targets are big and highlight when aimed at.
- Voice (if any) and the button that does the same job: no voice in this version; every action is a button.

## When things show
- Generator, scanning animation, main panel, five subtle markers, "Start Inspection": show after "Scan Equipment". All detailed information and safety warnings stay hidden.
- Component card, its glow and its warning: show when that component is selected. Selecting another component replaces the previous card. Other markers stay visible but subdued.
- Completed component: its marker becomes a green completion indicator, its card and warning hide, the checklist and progress indicator update. Progress on other components is kept.
- Flagged component: a persistent red indicator stays anchored to that part, its card hides, and the issue is added to the unresolved issues list.
- Completion: when all five components are either inspected or flagged (default), the component cards and unnecessary markers hide and a clean completion panel shows beside the generator: inspection summary, checklist (5/5), components passed, components with flagged issues, components not yet inspected, and unresolved issues. "Inspection Complete" shows as fully successful only when all five are inspected and no unresolved issues remain; otherwise it shows as complete with issues. Buttons to review the results or restart.
- If something needs attention out of view: a soft chime and a small arrow toward a red (critical) warning when it is outside the view (default).

## Done criteria
Each one can be checked in Lens Studio's preview.
1. Clicking "Scan Equipment" displays the 3D generator, its main information panel, and five interactive markers anchored to the correct components.
2. Clicking any component marker highlights that specific part and opens its contextual information card with relevant inspection instructions and safety warnings. Selecting another component automatically replaces the previous card.
3. Clicking "Mark as Inspected" changes the component marker to green, updates the checklist, and increments the inspection progress without resetting other components.
4. Clicking "Flag Issue" lets the user report a simulated problem, changes the relevant component marker to red, and adds that issue to the unresolved issues list.
5. Completing the inspection displays a final summary showing all five component statuses, total progress, flagged issues, and an appropriate completion status. Restarting the inspection resets all component statuses and progress.

## Out of scope
- Real camera recognition of equipment, live sensor readings, voice commands, real-time translation, and proactive AI suggestions.
- Saving inspections between sessions or sending reports anywhere.
- Any real company's equipment data, names or screens; all equipment details are made-up sample data.

## Risks and open questions
- Recognition is faked by the "Scan Equipment" button; a real version needs reliable equipment recognition on a busy site.
- A 100 cm generator at 1.6 m nearly fills the narrow SPECS view, so the side panels may sit at the edge of view; only real glasses can confirm the comfort of that layout (feel unproven).
- Reading small text on a noisy, bright construction site is unproven in the preview.

## Build notes for CLAD
- Build for SPECS so it runs and can be demonstrated in Lens Studio's preview. No SPECS device is available.
- Use Spectacles Interaction Kit (SIK) and UI Kit for all interactions, so they work with the mouse in Interactive Preview and with LEAF.
- Build any stand-in exactly as described above, and keep it obvious in the scene.
- Use real-world scale in centimeters. Keep content inside the user's view during the main task.
- The display is additive: black renders as transparent. Don't rely on black or very dark content to be seen; keep text light and readable from where the user stands.
- Get the basic flow working first, then add detail.
- Write LEAF scenarios for each done criterion, run them in preview, and report which pass. Say which criteria have no test.
- Don't record, identify, or follow people.

## After the build: judge it
This part is for you, after CLAD finishes.

1. **Does it work?** Ask your agent which LEAF tests passed and which done criteria have no test.
2. **Walk around it.** Open the preview in Interactive Preview. Use WASD to move, Q and E to go down and up, and right-drag (or hold Shift) to look around. Clicking acts as a pinch. Stand where a user would and look at the task.
3. **Ask the three questions.**
   - Does it use what I'm looking at?
   - Does it put something in my space, where it belongs?
   - Does it free my hands or let me keep my eyes up?
   - Would it be just as good on a phone? If so, what would make it need the glasses?
4. **Check comfort.**
   - Everything I need is in view while I do the task. Nothing sits at the edges, behind me, or stuck to my face.
   - Every control is within reach of someone standing there.
   - Text reads easily from where I stand. No dark UI disappearing.
   - Things show when needed and get out of the way.
5. **Label what you know.** Write "logic proven" next to anything the tests and preview show working, and "feel unproven" next to anything only real glasses could tell you (comfort over time, real hand tracking, real recognition).
6. **Fix with design notes, not code.** Tell your agent what to change in design terms, for example: "Move the step card 15 cm lower and next to the pan. Make the Next button twice as big. Re-run the tests." If a fix takes under a minute, like nudging a panel, do it yourself in the scene.
7. **Submit.** Record a video under 3 minutes of your Lens in the preview, public on YouTube. Make your repo public with your Lens Studio project and this `devpost/` folder. Details are on the hackathon site: https://learn-specs.devpost.com/resources
