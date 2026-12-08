#!/usr/bin/env python3
"""
Phase 1 — token collapse.

Rules, in order of safety. Every rule reports how many times it fired.

  A. Collapse five grey ramps (neutral, zinc, stone, gray, slate) into one (neutral).
  B. Collapse every secondary hue into the single brand accent:
       indigo, blue, sky, cyan  -> emerald
       rose                     -> red   (rose is a red with a different name)
  C. Normalise every hardcoded green to the brand green.
  D. Delete font-mono from UI text.
  E. Demote the shouting: black/extrabold are removed from the system;
     bold on a label-sized element becomes medium.
  F. Snap arbitrary text sizes onto the type scale.
  G. Snap arbitrary radii onto the three-step radius scale.
"""
import re
import sys
from pathlib import Path

ROOT = Path("/home/user/nearby-app-frontend/src")
FILES = [p for p in ROOT.rglob("*") if p.suffix in {".tsx", ".ts"} and p.is_file()]

counts = {}

def bump(rule, n):
    counts[rule] = counts.get(rule, 0) + n

# ── A. one grey ramp ───────────────────────────────────────────────────────
GREY_PREFIX = r"(?:bg|text|border|ring|from|to|via|fill|stroke|divide|decoration|placeholder|outline|shadow|accent|caret)"

def rule_a(text):
    total = 0
    def sub(m):
        nonlocal total
        total += 1
        return f"{m.group(1)}-neutral-{m.group(2)}"
    text = re.sub(rf"\b({GREY_PREFIX})-(?:zinc|stone|gray|slate)-(\d{{2,3}})\b", sub, text)
    bump("A grey ramps merged -> neutral", total)
    return text

# ── B. one accent ──────────────────────────────────────────────────────────
def rule_b(text):
    total = 0
    def sub(m):
        nonlocal total
        total += 1
        hue = "red" if m.group(2) == "rose" else "emerald"
        return f"{m.group(1)}-{hue}-{m.group(3)}"
    text = re.sub(rf"\b({GREY_PREFIX})-(indigo|blue|sky|cyan|rose)-(\d{{2,3}})\b", sub, text)
    bump("B off-brand hues -> single accent", total)
    return text

# ── B2. the rgba glows that hardcode those hues ────────────────────────────
BRAND = "15, 138, 95"
def rule_b2(text):
    total = 0
    for src in ["99, 102, 241", "99,102,241", "56, 189, 248", "56,189,248",
                "6, 182, 212", "6,182,212", "59, 130, 246", "59,130,246"]:
        n = text.count(src)
        if n:
            text = text.replace(src, BRAND)
            total += n
    bump("B2 hardcoded glow rgb -> brand rgb", total)
    return text

# ── C. one green ──────────────────────────────────────────────────────────
GREENS = {
    "#10B981": "#0F8A5F", "#10b981": "#0F8A5F",
    "#22C55E": "#0F8A5F", "#22c55e": "#0F8A5F",
    "#20BA59": "#0F8A5F", "#20ba59": "#0F8A5F",
    "#00AFEF": "#0F8A5F", "#00afef": "#0F8A5F",   # Telegram blue
    "#25D366": "#0F8A5F", "#25d366": "#0F8A5F",   # WhatsApp green
    "#22D3EE": "#0F8A5F", "#22d3ee": "#0F8A5F",
    "#8E8E93": "#737373", "#8e8e93": "#737373",   # iOS grey
}
def rule_c(text):
    total = 0
    for old, new in GREENS.items():
        n = text.count(old)
        if n:
            text = text.replace(old, new)
            total += n
    bump("C stray greens/blues -> brand", total)
    return text

# ── D. mono is not a UI font ──────────────────────────────────────────────
def rule_d(text):
    n = len(re.findall(r"\bfont-mono\b", text))
    if n:
        text = re.sub(r"\bfont-mono\s*", "", text)
        text = re.sub(r"[ ]{2,}(?=[\"'`])", " ", text)
    bump("D font-mono removed", n)
    return text

# ── E + F: className-scoped rules ─────────────────────────────────────────
CLASS_ATTR = re.compile(r'className=(?:"([^"]*)"|\{`([^`]*)`\})')
TINY = re.compile(r"text-\[(?:8|8\.5|9|9\.5|10|10\.5|11|11\.5)px\]|\btext-\[10px\]|\btext-xs\b|\btext-\[11px\]")

SIZE_MAP = [
    (0,   12,  "text-xs"),
    (12,  15,  "text-sm"),
    (15,  17,  "text-base"),
    (17,  19,  "text-lg"),
    (19,  22,  "text-xl"),
    (22,  26,  "text-2xl"),
    (26,  31,  "text-3xl"),
    (31,  40,  "text-4xl"),
    (40,  999, "text-5xl"),
]

def snap_size(m):
    px = float(m.group(1))
    for lo, hi, cls in SIZE_MAP:
        if lo <= px < hi:
            return cls
    return m.group(0)

def rule_efg_in_class(cls):
    fired = {"E1": 0, "E2": 0, "E3": 0, "F": 0, "G": 0}
    tiny = bool(TINY.search(cls))

    def sub_black(m):
        fired["E1"] += 1
        return "font-medium" if tiny else "font-bold"
    cls = re.sub(r"\bfont-black\b", sub_black, cls)

    def sub_ext(m):
        fired["E2"] += 1
        return "font-medium" if tiny else "font-semibold"
    cls = re.sub(r"\bfont-extrabold\b", sub_ext, cls)

    if tiny:
        def sub_bold(m):
            fired["E3"] += 1
            return "font-medium"
        cls = re.sub(r"\bfont-bold\b", sub_bold, cls)

    def sub_size(m):
        fired["F"] += 1
        return snap_size(m)
    cls = re.sub(r"\btext-\[(\d+(?:\.\d+)?)px\]", sub_size, cls)

    def sub_radius(m):
        fired["G"] += 1
        px = float(m.group(1))
        if px <= 6:   return "rounded-md"
        if px <= 10:  return "rounded-lg"
        if px <= 14:  return "rounded-xl"
        if px <= 20:  return "rounded-2xl"
        return "rounded-3xl"
    cls = re.sub(r"\brounded-\[(\d+(?:\.\d+)?)px\]", sub_radius, cls)

    bump("E1 font-black removed", fired["E1"])
    bump("E2 font-extrabold removed", fired["E2"])
    bump("E3 bold demoted on label text", fired["E3"])
    bump("F arbitrary text sizes snapped to scale", fired["F"])
    bump("G arbitrary radii snapped to scale", fired["G"])
    return cls

def rule_efg(text):
    def sub(m):
        if m.group(1) is not None:
            return f'className="{rule_efg_in_class(m.group(1))}"'
        return f"className={{`{rule_efg_in_class(m.group(2))}`}}"
    return CLASS_ATTR.sub(sub, text)

# ── run ───────────────────────────────────────────────────────────────────
changed = 0
for path in FILES:
    original = path.read_text(encoding="utf8")
    text = original
    text = rule_a(text)
    text = rule_b(text)
    text = rule_b2(text)
    text = rule_c(text)
    text = rule_d(text)
    text = rule_efg(text)
    if text != original:
        path.write_text(text, encoding="utf8")
        changed += 1

print(f"files rewritten: {changed} / {len(FILES)}\n")
for k in sorted(counts):
    print(f"  {k:<48} {counts[k]}")
print(f"\n  TOTAL transform events: {sum(counts.values())}")
