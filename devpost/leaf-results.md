# LEAF results

Run in the Lens Studio 5.25.1 preview on 8 Dec 2026, one scenario at a time, through the LEAF plugin.
Scenario code: `Assets/Tests/`. Index: `Assets/Tests/LeafIndex.ts` (attached to the `LeafIndex` scene object).

| Done criterion (from `design-brief.md`) | LEAF scenario | Result |
| --- | --- | --- |
| 1. "Scan Equipment" shows the generator, its info panel and five markers | `c1-scan-shows-generator` | PASSED |
| 2. A marker opens that part's card with steps and warnings; a new marker replaces the card | `c2-marker-opens-card` | PASSED |
| 3. "Mark as Inspected" turns the part green, updates the checklist and adds one to progress, without resetting others | `c3-mark-inspected` | PASSED |
| 4. "Flag Issue" records a picked problem, turns the part red and adds it to unresolved issues | `c4-flag-issue` | PASSED |
| 5. Finishing shows the summary (all statuses, progress, flagged issues, outcome); Restart resets every status | `c5-summary-and-restart` | PASSED |

Criteria with no test: none.

Lens Studio log lines (scenario manager):

```
PASSED: c1-scan-shows-generator
PASSED: c2-marker-opens-card
[ 10.013s]PASSED: c3-mark-inspected
[  7.476s]PASSED: c4-flag-issue
[ 16.818s]PASSED: c5-summary-and-restart
```

## What the tests check

- Status is read from the checklist rows the user sees (`[x]` passed, `[!]` flagged, `[  ]` pending), not from hidden state.
- Progress checks are relative where state carries over (criterion 3 reads progress before and after one more inspection).
- The first run failed criteria 3 to 5 because the test helper could not look up the Lens component by type. The fix was in the test (read the checklist text), not in the Lens.

## Logic proven vs feel unproven

| Logic proven (tests + preview) | Feel unproven (needs real Spectacles) |
| --- | --- |
| Scan, markers, cards, mark and flag, checklist, progress, summary, restart | Panel comfort over a full inspection |
| One card at a time; flagged markers stay after the summary | Real hand tracking on small markers |
| Severity colours (red critical, amber caution) | Reading text outdoors on an additive display |
| | Real equipment recognition (the scan is a stand-in) |
