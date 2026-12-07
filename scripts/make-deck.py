"""Build the SiteSight pitch deck (8 slides) from the real preview screenshots.

    python3 scripts/make-deck.py   -> docs/SiteSight-deck.pptx
"""
from pathlib import Path

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.util import Emu, Inches, Pt

ROOT = Path(__file__).resolve().parent.parent
MEDIA = ROOT / "docs" / "media"
OUT = ROOT / "docs" / "SiteSight-deck.pptx"

BG = RGBColor(9, 12, 18)
CARD = RGBColor(19, 25, 35)
CYAN = RGBColor(56, 214, 230)
WHITE = RGBColor(255, 255, 255)
GREY = RGBColor(156, 163, 175)
RED = RGBColor(248, 113, 113)
AMBER = RGBColor(255, 184, 77)
GREEN = RGBColor(74, 222, 128)
INK = RGBColor(9, 12, 18)

prs = Presentation()
prs.slide_width, prs.slide_height = Inches(13.333), Inches(7.5)
BLANK = prs.slide_layouts[6]


def slide():
    s = prs.slides.add_slide(BLANK)
    s.background.fill.solid()
    s.background.fill.fore_color.rgb = BG
    return s


def box(s, x, y, w, h, fill=CARD, line=None):
    r = s.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(x), Inches(y), Inches(w), Inches(h))
    r.adjustments[0] = 0.08
    r.fill.solid()
    r.fill.fore_color.rgb = fill
    if line:
        r.line.color.rgb = line
        r.line.width = Pt(1.5)
    else:
        r.line.fill.background()
    r.shadow.inherit = False
    return r


def text(s, x, y, w, h, t, size=20, color=WHITE, bold=False):
    tb = s.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = tb.text_frame
    tf.word_wrap = True
    lines = t if isinstance(t, list) else [t]
    for i, ln in enumerate(lines):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.text = ln
        p.font.size = Pt(size)
        p.font.color.rgb = color
        p.font.bold = bold
        p.font.name = "Arial"
        p.space_after = Pt(6)
    return tb


def header(s, kicker, title):
    text(s, 0.7, 0.45, 12, 0.4, kicker.upper(), 14, CYAN, True)
    text(s, 0.7, 0.8, 12, 1.0, title, 36, WHITE, True)


# 1. Title
s = slide()
s.shapes.add_picture(str(MEDIA / "poster.png"), 0, 0, prs.slide_width, prs.slide_height)

# 2. Problem
s = slide()
header(s, "The problem", "Rushed equipment checks hurt people.")
box(s, 0.7, 2.1, 5.6, 3.6, line=RED)
text(s, 1.0, 2.3, 5, 1.3, "749", 80, RED, True)
text(s, 1.0, 3.8, 5.1, 1.6, "carbon monoxide deaths linked to generators in the US, 2012 to 2022 (a minimum count)", 20, GREY)
box(s, 6.8, 2.1, 5.8, 3.6, line=AMBER)
text(s, 7.1, 2.3, 5.3, 0.6, "Paper checklists", 28, WHITE, True)
text(s, 7.1, 3.1, 5.3, 2.4, ["• do not show where to look", "• do not show the danger for each part", "• are easy to rush or skip"], 20, GREY)
text(s, 0.7, 6.3, 12, 0.5, "Source: U.S. CPSC, Fatal incidents with non-fire CO poisoning from engine-driven generators, 2012 to 2022 (July 2023)", 12, GREY)

# 3. Idea
s = slide()
header(s, "The idea", "Put the checklist on the machine.")
steps = [("Scan", "3D generator, 5 markers"), ("Learn", "one card per part, hazard first"), ("Mark or flag", "green when checked, red for issues"), ("Summary", "passed, flagged, still open")]
for i, (a, b) in enumerate(steps):
    x = 0.7 + i * 3.1
    hi = i == 2
    box(s, x, 2.4, 2.8, 2.6, fill=CYAN if hi else CARD, line=CYAN)
    text(s, x + 0.25, 2.6, 2.4, 0.5, f"0{i + 1}", 18, INK if hi else CYAN, True)
    text(s, x + 0.25, 3.1, 2.4, 0.7, a, 28, INK if hi else WHITE, True)
    text(s, x + 0.25, 3.9, 2.4, 1.0, b, 16, INK if hi else GREY)
text(s, 0.7, 5.6, 12, 0.8, "Progressive disclosure: one card at a time, the summary only at the end.", 20, GREY)

# 4. Walkthrough
s = slide()
header(s, "In the Specs preview", "Scan, learn, mark, flag.")
for i, (img, cap) in enumerate([("01-scanned", "Five part markers"), ("02-part-card", "Card: purpose, level, steps"), ("03-flag-issue", "Flag Issue: pick what you found")]):
    x = 0.7 + i * 4.1
    s.shapes.add_picture(str(MEDIA / f"{img}.png"), Inches(x), Inches(1.9), Inches(3.8), Inches(3.8))
    text(s, x, 5.85, 3.8, 0.5, cap, 18, WHITE, True)

# 5. Progress and summary
s = slide()
header(s, "Progress and summary", "Know what passed and what is still open.")
s.shapes.add_picture(str(MEDIA / "04-checklist.png"), Inches(0.7), Inches(1.9), Inches(4.4), Inches(4.4))
s.shapes.add_picture(str(MEDIA / "05-summary.png"), Inches(5.4), Inches(1.9), Inches(4.4), Inches(4.4))
text(s, 10.1, 2.0, 2.9, 4.4, ["Checklist: [x] passed, [!] flagged, [  ] pending", "Progress bar fills as you go", "Summary lists open issues", "Flagged markers stay on the machine", "Restart for the next unit"], 16, GREY)

# 6. Tested
s = slide()
header(s, "Tested in the preview", "Five done criteria. Five LEAF tests. All pass.")
tests = ["Scan shows the generator, info panel and 5 markers", "A marker opens that part's card; a new one replaces it",
         "Mark as Inspected turns it green and adds progress", "Flag Issue records the problem and turns it red", "Summary shows every status; Restart clears them"]
for i, t in enumerate(tests):
    y = 2.0 + i * 0.9
    box(s, 0.7, y, 10.0, 0.75)
    text(s, 0.95, y + 0.14, 1.8, 0.5, f"Criterion {i + 1}", 16, CYAN, True)
    text(s, 2.8, y + 0.12, 7.8, 0.5, t, 18, WHITE)
    box(s, 10.9, y, 1.7, 0.75, fill=GREEN)
    text(s, 11.15, y + 0.14, 1.4, 0.5, "PASSED", 18, INK, True)

# 7. How it is built
s = slide()
header(s, "How it is built", "Planned by me. Built by agents. Proven by tests.")
cells = [("Design brief", "plan-lens interview, my answers", AMBER), ("Agent tools", "Lens Studio skills and agents", CYAN), ("Lens Studio MCP", "scene, scripts, preview, tests", CYAN),
         ("Inspection model", "pure TypeScript rules", GREEN), ("Scene builder", "generator mesh, UI Kit panels, markers", GREEN), ("LEAF tests", "5 scenarios, run in preview", GREEN)]
for i, (a, b, col) in enumerate(cells):
    x, y = 0.7 + (i % 3) * 4.1, 2.1 + (i // 3) * 2.0
    box(s, x, y, 3.8, 1.6, line=col)
    text(s, x + 0.25, y + 0.2, 3.4, 0.6, a, 24, WHITE, True)
    text(s, x + 0.25, y + 0.85, 3.4, 0.6, b, 16, GREY)
text(s, 0.7, 6.4, 12, 0.5, "Lens Studio 5.25  ·  Spectacles Interaction Kit  ·  UI Kit  ·  TypeScript  ·  LEAF", 16, GREY)

# 8. Limits and next
s = slide()
header(s, "Honest limits and next steps", "Logic proven. Feel still to test on Spectacles.")
text(s, 0.7, 2.0, 6, 3.5, ["• The scan is a stand-in, not real recognition", "• Generator data is sample data", "• Tested in the preview, not yet on device"], 20, GREY)
text(s, 7.0, 2.0, 5.8, 3.5, ["Next:", "• Object tracking on a real generator", "• Out-of-view warning chime and arrow", "• Save reports and photos of flagged issues"], 20, WHITE)
text(s, 0.7, 6.0, 12, 0.6, "github.com/TUSHARARORATA/sitesight-specs", 22, CYAN, True)

prs.save(OUT)
print("WROTE", OUT)
