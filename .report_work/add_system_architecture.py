from pathlib import Path
from textwrap import wrap

from PIL import Image, ImageDraw, ImageFont
from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Inches


ROOT = Path(r"C:\Cleansy")
WORK = ROOT / ".report_work"
PNG = WORK / "cleansy-system-architecture.png"
SOURCE = ROOT / "Cleansy Mini Project Report.docx"
OUTPUT = ROOT / "Cleansy Mini Project Report with System Architecture.docx"

W, H = 1800, 1340
NAVY = "#18324F"
BLUE = "#2E6EB5"
BLUE_LIGHT = "#EAF3FC"
TEAL = "#147D83"
TEAL_LIGHT = "#E8F5F4"
PURPLE = "#6C58A6"
PURPLE_LIGHT = "#F1EEFA"
GREEN = "#438154"
GREEN_LIGHT = "#EDF6EF"
TEXT = "#243447"
MUTED = "#607184"
LINE = "#9FB0C0"
BG = "#FFFFFF"

font_regular_path = Path(r"C:\Windows\Fonts\arial.ttf")
font_bold_path = Path(r"C:\Windows\Fonts\arialbd.ttf")


def font(size, bold=False):
    path = font_bold_path if bold else font_regular_path
    return ImageFont.truetype(str(path), size)


im = Image.new("RGB", (W, H), BG)
d = ImageDraw.Draw(im)


def rounded(box, fill, outline=LINE, radius=26, width=4):
    d.rounded_rectangle(box, radius=radius, fill=fill, outline=outline, width=width)


def draw_text_centered(text, box, f, fill=TEXT):
    x1, y1, x2, y2 = box
    bb = d.multiline_textbbox((0, 0), text, font=f, spacing=8, align="center")
    tw, th = bb[2] - bb[0], bb[3] - bb[1]
    d.multiline_text((x1 + (x2 - x1 - tw) / 2, y1 + (y2 - y1 - th) / 2), text,
                     font=f, fill=fill, spacing=8, align="center")


def card(box, title, lines, color, light, title_size=39, body_size=31, padding=28):
    rounded(box, light, color, radius=25, width=4)
    x1, y1, x2, y2 = box
    d.rounded_rectangle((x1, y1, x2, y1 + 72), radius=24, fill=color)
    d.rectangle((x1, y1 + 42, x2, y1 + 72), fill=color)
    draw_text_centered(title, (x1 + 8, y1 + 2, x2 - 8, y1 + 70), font(title_size, True), "#FFFFFF")
    y = y1 + 98
    max_chars = max(18, int((x2 - x1 - 2 * padding) / (body_size * 0.54)))
    for line in lines:
        chunks = wrap(line, width=max_chars, break_long_words=False, break_on_hyphens=False) or [""]
        for j, chunk in enumerate(chunks):
            prefix = "• " if j == 0 and len(lines) > 1 else ("  " if j else "")
            d.text((x1 + padding, y), prefix + chunk, font=font(body_size), fill=TEXT)
            y += body_size + 12
        y += 2


def arrow(start, end, color, width=9, head=24, dashed=False):
    x1, y1 = start
    x2, y2 = end
    if dashed:
        # The architecture's optional-service connector is horizontal.
        length = abs(x2 - x1)
        direction = 1 if x2 >= x1 else -1
        dash, gap = 22, 15
        n = 0
        while n < length - head:
            a = min(n + dash, length - head)
            d.line((x1 + direction * n, y1, x1 + direction * a, y2), fill=color, width=width)
            n += dash + gap
    else:
        d.line((x1, y1, x2, y2), fill=color, width=width)
    if x2 > x1:
        pts = [(x2, y2), (x2 - head, y2 - head * 0.72), (x2 - head, y2 + head * 0.72)]
    elif x2 < x1:
        pts = [(x2, y2), (x2 + head, y2 - head * 0.72), (x2 + head, y2 + head * 0.72)]
    elif y2 > y1:
        pts = [(x2, y2), (x2 - head * 0.72, y2 - head), (x2 + head * 0.72, y2 - head)]
    else:
        pts = [(x2, y2), (x2 - head * 0.72, y2 + head), (x2 + head * 0.72, y2 + head)]
    d.polygon(pts, fill=color)


# Title and high-level zones.
draw_text_centered("Cleansy System Architecture", (80, 24, W - 80, 88), font(52, True), NAVY)
draw_text_centered("Current upload, profile, cleaning and export workflow", (80, 88, W - 80, 138), font(29), MUTED)

client = (55, 175, 510, 1020)
server = (690, 175, 1745, 1020)
rounded(client, "#F8FBFE", "#A9C8E5", radius=32, width=5)
rounded(server, "#FBFCFE", "#A8BBCD", radius=32, width=5)
d.rounded_rectangle((55, 175, 510, 250), radius=30, fill=BLUE)
d.rectangle((55, 215, 510, 250), fill=BLUE)
d.rounded_rectangle((690, 175, 1745, 250), radius=30, fill=NAVY)
d.rectangle((690, 215, 1745, 250), fill=NAVY)
draw_text_centered("BROWSER CLIENT", (70, 177, 495, 247), font(36, True), "#FFFFFF")
draw_text_centered("NEXT.JS SERVER ROUTES AND PROCESSING", (710, 177, 1725, 247), font(36, True), "#FFFFFF")

card((85, 280, 480, 700), "React 19 interface", [
    "Upload CSV, XLSX or XLS",
    "Preview data and quality report",
    "Choose cleaning rules",
    "Download CSV or JSON",
], BLUE, BLUE_LIGHT, title_size=33, body_size=31, padding=22)

card((85, 730, 480, 990), "Temporary client state", [
    "Dataset and report stay in React state",
    "Sent with clean and download requests",
], BLUE, "#F2F7FC", title_size=31, body_size=28, padding=22)

card((730, 280, 1150, 820), "API route handlers", [
    "POST /api/upload: parse and profile",
    "POST /api/clean: apply rules, reprofile",
    "POST /api/download: CSV or JSON file",
], TEAL, TEAL_LIGHT, title_size=34, body_size=29, padding=23)

card((730, 845, 1150, 990), "Runtime", [
    "Node.js runtime; max 60s",
], TEAL, "#F4FAFA", title_size=30, body_size=25, padding=22)

card((1225, 258, 1710, 438), "Parser", [
    "Papa Parse for CSV; SheetJS for Excel",
], PURPLE, PURPLE_LIGHT, title_size=31, body_size=25, padding=22)
card((1225, 448, 1710, 628), "Quality profiler", [
    "Missing, duplicates, whitespace, types",
], PURPLE, PURPLE_LIGHT, title_size=31, body_size=25, padding=22)
card((1225, 638, 1710, 850), "Cleaner", [
    "Trim, standardize names, deduplicate, handle missing values",
], PURPLE, PURPLE_LIGHT, title_size=31, body_size=24, padding=22)
card((1225, 860, 1710, 1008), "Exporter", [
    "CSV or JSON",
], PURPLE, PURPLE_LIGHT, title_size=31, body_size=25, padding=22)

# Browser/API request and response pathways.
d.text((520, 405), "REQUEST", font=font(25, True), fill=TEAL)
arrow((515, 455), (685, 455), TEAL, width=9, head=25)
d.text((535, 700), "RESULT", font=font(25, True), fill=GREEN)
arrow((685, 750), (515, 750), GREEN, width=9, head=25)

# The route handlers invoke the shared parser, quality, cleaning and export functions.
d.text((1152, 465), "uses", font=font(22, True), fill=PURPLE)
arrow((1155, 520), (1220, 520), PURPLE, width=8, head=21)

# Application runtime and optional persistence notes.
rounded((55, 1060, 865, 1280), GREEN_LIGHT, "#9BC6A4", radius=26, width=4)
d.text((88, 1082), "DEFAULT DATA PATH", font=font(31, True), fill=GREEN)
body = [
    "Routes return dataset data in API responses; core processing is in memory.",
    "Upload, clean and download routes are stateless by default.",
]
y = 1125
for line in body:
    for chunk in wrap(line, width=52, break_long_words=False):
        d.text((88, y), chunk, font=font(26), fill=TEXT)
        y += 34

rounded((910, 1060, 1745, 1280), "#FAF9FD", "#9A8BBF", radius=26, width=4)
d.text((943, 1082), "OPTIONAL SUPABASE HELPERS", font=font(31, True), fill=PURPLE)
optional = "Storage and cleaning-job metadata helpers exist when configured; the current upload, clean and download routes do not call them."
y = 1125
for chunk in wrap(optional, width=60, break_long_words=False):
    d.text((943, y), chunk, font=font(26), fill=TEXT)
    y += 34

im.save(PNG, dpi=(300, 300), optimize=True)

# Insert the figure immediately before its existing caption while retaining the template's styles.
doc = Document(SOURCE)
caption = next((p for p in doc.paragraphs if p.text.strip() == "Figure 3.1 Cleansy system architecture"), None)
if caption is None:
    raise RuntimeError("Could not find the existing Figure 3.1 caption in the report.")

content_width = doc.sections[0].page_width - doc.sections[0].left_margin - doc.sections[0].right_margin
figure_width = min(Inches(6.25), content_width)
figure = caption.insert_paragraph_before()
figure.alignment = WD_ALIGN_PARAGRAPH.CENTER
figure.paragraph_format.space_before = Inches(0.04)
figure.paragraph_format.space_after = Inches(0.04)
figure.paragraph_format.keep_with_next = True
shape = figure.add_run().add_picture(str(PNG), width=figure_width)
docpr = shape._inline.docPr
docpr.set("descr", "Cleansy architecture showing the React browser client, Next.js upload, clean and download routes, processing modules, in-memory data flow and optional Supabase helpers.")
doc.save(OUTPUT)

print(f"Created {PNG}")
print(f"Created {OUTPUT}")
