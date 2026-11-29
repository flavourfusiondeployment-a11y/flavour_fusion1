"""
Builds src/data/cateringMenu.ts from Catering_Menu.xlsx.

Run from the project root whenever the spreadsheet changes:

    python scripts/import-catering-menu.py

The spreadsheet is the single source of truth for dish names and prices. Needs openpyxl
(`pip install openpyxl`). Photos are reused from public/menu-images where a dish clearly matches
an old-site product (see PHOTO_FROM below). Dishes with their own <slug>.webp photo (see
src/data/photoCredits.ts for where those came from) use that. Dishes with neither have no photo.
"""
import json
import re
import sys
from pathlib import Path

import openpyxl

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "Catering_Menu.xlsx"
OUT = ROOT / "src" / "data" / "cateringMenu.ts"
IMAGES = ROOT / "public" / "menu-images"

# Fixes for clear typos in the spreadsheet. Everything else is kept exactly as written.
RENAME = {"Panner Tikka": "Paneer Tikka"}

# New dish name -> old-site product slug whose photo shows the same dish (public/menu-images/<slug>.*).
PHOTO_FROM = {
    "Seekh Kebab": "chicken-sekha-kebab",
    "Chicken Tikka": "chicken-tikka-2",
    "Chicken Pakora": "chicken-pakora",
    "Paneer Tikka": "paneer-tikka",
    "Gobi Manchurian": "gobi-manchurian",
    "Mix Pakora": "vegetarian-pakora",
    "Chilli Chicken Dry": "chilli-chicken",
    "Chilli Paneer Dry": "chilli-paneer",
    "Hakka Noodles Chicken": "haka-chow-mein",
    "Hakka Noodles Veg": "haka-chow-mein",
    "Fried Rice": "fried-rice-vegetable",
    "Chicken Tikka Masala (Boneless)": "chicken-tikka-masala",
    "Goat Curry": "goat-curry",
    "Lamb Curry": "lamb-curry",
    "Chicken Curry": "chicken-curry",
    "Lamb Vindaloo (Boneless)": "lamb-vindaloo",
    "Goat Vindaloo": "goat-vindaloo",
    "Lamb Roganjosh (Boneless)": "lamb-rogan-josh",
    "Saag Chicken (Boneless)": "chicken-palak",
    "Chilli Chicken Gravy": "chilli-chicken",
    "Goat Achari": "goat-achari",
    "Dal Makhni": "dal-makhani",
    "Dal Tadka": "dal-tadka",
    "Paneer Makhni": "paneer-makhano",
    "Aloo Gobi Masala": "aloo-gobi-masala",
    "Aloo Palak": "palak-aloo",
    "Palak Paneer": "palak-paneer",
    "Navratan Korma": "navratan-korma",
    "Meethi Malai Mutter": "methi-malai-mutter",
    "Malai Kofta": "malai-kofta",
    "Channa Masala": "channa-masala",
    "Kashmiri Aloo Dum": "dum-aloo",
    "Fish Fry - Ilish Mach": "fish-fry",
    "Fish Fry - Bhetki": "fish-fry",
    "Fish Fry - Ruhi": "fish-fry",
    "Fish Fry - Katla": "fish-fry",
    "Garlic Naan": "garlic-naan",
    "Sesame Naan": "sesame-naan",
    "Butter Naan": "butter-naan",
    "Plain Naan": "plain-naan",
    "Chicken Briyani": "chicken-briyani",
    "Chicken Tikka Briyani": "chicken-tikka-briyani",
    "Goat Briyani": "goat-briyani",
    "Shrimp Briyani": "shrimp-briyani",
    "Vegetable Fried Rice": "fried-rice-vegetable",
    "Chicken Fried Rice": "fried-rice-chicken",
}

CATEGORIES = [
    ("appetizer", "Appetizer"),
    ("curry", "Curry"),
    ("veg-curry", "Veg Curry"),
    ("special-bengali", "Special Bengali"),
    ("naan", "Naan"),
    ("briyani", "Briyani & Rice"),
]
SECTION_TO_CATEGORY = {
    "appetizer": "appetizer",
    "curry": "curry",
    "veg curry": "veg-curry",
    "special bengali": "special-bengali",
}


def slugify(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


def photo_for(name: str):
    # A photo saved for exactly this dish (public/menu-images/<slug>.webp) wins.
    own = IMAGES / f"{slugify(name)}.webp"
    if own.exists():
        return f"/menu-images/{own.name}"
    old = PHOTO_FROM.get(name)
    if not old:
        return None
    matches = sorted(IMAGES.glob(f"{old}.*"))
    return f"/menu-images/{matches[0].name}" if matches else None


def number(value):
    return value if isinstance(value, (int, float)) and not isinstance(value, bool) else None


def clean(value) -> str:
    return re.sub(r"\s+", " ", str(value)).strip()


items = []


def add(name, category, tiers=None, piece=None):
    name = RENAME.get(name, name)
    entry = {"slug": slugify(name), "name": name, "category": category, "image": photo_for(name)}
    if tiers:
        entry["pricing"] = {"kind": "tray", "tiers": tiers}
    else:
        entry["pricing"] = {"kind": "piece", "price": piece}
    items.append(entry)


wb = openpyxl.load_workbook(SRC, data_only=True)

# ---- Sheet 1: Everything_Else (trays for 7 / 14 / 20 / 30 / 50 people, plus per-piece items) ----
ws = wb["Everything_Else"]
people = [int(re.search(r"\d+", clean(ws.cell(1, c).value)).group()) for c in range(2, 7)]
category = None
sub_prefix = ""
for r in range(2, ws.max_row + 1):
    raw = ws.cell(r, 1).value
    if raw is None or not clean(raw):
        continue
    label = clean(raw)
    prices = [number(ws.cell(r, c).value) for c in range(2, 7)]
    if all(p is None for p in prices):
        # A header row: a section, or a sub-header that prefixes the per-piece rows below it.
        key = label.lower()
        if key in SECTION_TO_CATEGORY:
            category, sub_prefix = SECTION_TO_CATEGORY[key], ""
        elif key == "fish fry":
            sub_prefix = "Fish Fry - "
        elif key.startswith("naan"):
            category, sub_prefix = "naan", ""
        else:
            sys.exit(f"Unrecognised header row {r}: {label!r}")
        continue
    if category is None:
        sys.exit(f"Row {r} ({label!r}) appears before any section header")
    per_piece = prices[1:] == [None] * 4
    if per_piece:
        name = re.sub(r"\s+per\s+pcs\.?$", "", label, flags=re.I)
        if category == "naan" and "naan" not in name.lower():
            name += " Naan"
        add(sub_prefix + name, category, piece=prices[0])
    else:
        tiers = [{"people": p, "price": v} for p, v in zip(people, prices) if v is not None]
        add(label, category, tiers=tiers)

# ---- Sheet 2: Briyani (trays for 5 / 10 / 15 / 25 / 40 people, with tray names in row 2) ----
ws = wb["Briyani"]
people = [int(re.search(r"\d+", clean(ws.cell(1, c).value)).group()) for c in range(2, 7)]
trays = [clean(ws.cell(2, c).value) for c in range(2, 7)]
for r in range(3, ws.max_row + 1):
    raw = ws.cell(r, 1).value
    if raw is None or not clean(raw):
        continue
    prices = [number(ws.cell(r, c).value) for c in range(2, 7)]
    tiers = [{"people": p, "price": v, "label": t} for p, v, t in zip(people, prices, trays) if v is not None]
    add(clean(raw), "briyani", tiers=tiers)

slugs = [i["slug"] for i in items]
dupes = {s for s in slugs if slugs.count(s) > 1}
if dupes:
    sys.exit(f"Duplicate dish slugs: {sorted(dupes)}")

order = {slug: n for n, (slug, _) in enumerate(CATEGORIES)}
items.sort(key=lambda i: order[i["category"]])  # stable: keeps the sheet's own row order inside each category

lines = [
    "/**",
    " * Catering menu and prices, generated from Catering_Menu.xlsx by scripts/import-catering-menu.py.",
    " * Do not edit by hand: change the spreadsheet and re-run the script.",
    " *",
    " * Tray dishes are priced per tray; each price covers that many people. Per-piece dishes are",
    " * priced per piece. See lib/order.ts for how an order is priced from these.",
    " */",
    "export interface PriceTier {",
    "  /** People the tray serves. */",
    "  people: number",
    "  /** Dollars for the tray. */",
    "  price: number",
    "  /** Tray name, where the spreadsheet gives one (briyani trays). */",
    "  label?: string",
    "}",
    "",
    "export type ItemPricing = { kind: 'tray'; tiers: PriceTier[] } | { kind: 'piece'; price: number }",
    "",
    "export interface CateringItem {",
    "  slug: string",
    "  name: string",
    "  category: string",
    "  /** Photo path, or null when we have none for this dish. */",
    "  image: string | null",
    "  pricing: ItemPricing",
    "}",
    "",
    "export interface CateringCategory {",
    "  slug: string",
    "  name: string",
    "}",
    "",
    "export const cateringCategories: CateringCategory[] = [",
    *[f"  {{ slug: '{s}', name: '{n}' }}," for s, n in CATEGORIES],
    "]",
    "",
    "export const cateringMenu: CateringItem[] = [",
]
for it in items:
    lines.append("  " + json.dumps(it, ensure_ascii=False) + ",")
lines.append("]")
text = "\n".join(lines) + "\n"
# Single quotes and unquoted keys, to match the project's style.
text = re.sub(r'"(slug|name|category|image|pricing|kind|tiers|people|price|label)":', r"\1:", text)
text = re.sub(r'"([^"\']*)"', lambda m: "'" + m.group(1) + "'", text)
OUT.write_text(text, encoding="utf-8")

with_photo = sum(1 for i in items if i["image"])
print(f"Wrote {OUT.relative_to(ROOT)}: {len(items)} dishes in {len(CATEGORIES)} categories, {with_photo} with a photo.")
for slug, name in CATEGORIES:
    print(f"  {name}: {sum(1 for i in items if i['category'] == slug)}")
print("No photo:", ", ".join(i["name"] for i in items if not i["image"]))
