#!/usr/bin/env python3
"""
Phase 1b — collapse the near-duplicate hexes.

After pass 1 the app still carried 96 distinct hex values, most of them
variations on a theme that nobody chose deliberately: eight near-blacks, seven
near-whites, six near-greens, five near-greys. Each one was somebody's
one-off. This pass snaps them onto the ramp.

Files that are deliberately multi-colour are skipped:
  · the camera paint palette (a colour picker must have colours)
  · the photo filter tints (same reason)
"""
import re
from pathlib import Path

ROOT = Path("/home/user/nearby-app-frontend/src")
SKIP = {
    "CameraOverlay.tsx",
    "useCameraAndVoice.ts",
    "useCapturePhoto.ts",
}

# every key is matched case-insensitively
MAP = {
    # ── near-black surfaces -> page black ────────────────────────────────
    "#16171B": "#111315",
    "#111214": "#111315",
    "#12141C": "#111315",
    "#070C14": "#111315",
    "#070A13": "#111315",
    "#07090E": "#111315",
    "#0B0D10": "#111315",
    # ── near-black surfaces -> card black ────────────────────────────────
    "#1F2C34": "#1A1C1F",
    "#111827": "#1A1C1F",
    # ── near-whites -> page white ─────────────────────────────────────────
    "#F9FAFB": "#F7F8FA",
    "#FAFAF9": "#F7F8FA",
    "#F4F5F7": "#F7F8FA",
    "#F8F9FB": "#F7F8FA",
    "#F5F5F4": "#F7F8FA",
    "#F3F4F6": "#F7F8FA",
    "#E5E7EB": "#ECECEC",
    # ── near-greys -> the two greys ───────────────────────────────────────
    "#737373": "#6E6E73",
    "#6B7280": "#6E6E73",
    # ── stray greens -> the brand ramp ────────────────────────────────────
    "#0C734F": "#0C7A53",
    "#0C704D": "#0C7A53",
    "#0B6244": "#0C7A53",
    "#EEF8F3": "#DDF7EC",
    # ── status ────────────────────────────────────────────────────────────
    "#EF4444": "#DC2626",
    "#E11D48": "#DC2626",
    "#B91C1C": "#DC2626",
    "#D97706": "#F59E0B",
    "#B45309": "#F59E0B",
    # ── borrowed brand colours that were never ours ───────────────────────
    "#FF7A59": "#0F8A5F",   # an orange accent
    "#34B7F1": "#0F8A5F",   # Telegram blue read-ticks
    "#FFFC00": "#0F8A5F",   # Snapchat yellow
    "#FF3008": "#0F8A5F",   # Instagram-ish red
    "#C724B1": "#0F8A5F",   # Instagram-ish magenta
    "#2563EB": "#0F8A5F",   # the second blue identity
    "#075E54": "#0F8A5F",   # WhatsApp dark teal
    "#00F0FF": "#0F8A5F",   # the wordmark's cyan end
}

counts = {k: 0 for k in MAP}

for path in ROOT.rglob("*"):
    if path.suffix not in {".tsx", ".ts"} or not path.is_file():
        continue
    if path.name in SKIP:
        continue
    original = path.read_text(encoding="utf8")
    text = original
    for old, new in MAP.items():
        pattern = re.compile(re.escape(old), re.IGNORECASE)
        text, n = pattern.subn(new, text)
        counts[old] += n
    if text != original:
        path.write_text(text, encoding="utf8")

print("hex collapses applied:")
total = 0
for k, v in counts.items():
    if v:
        print(f"  {k} -> {MAP[k]:<9} {v:>4}")
        total += v
print(f"\n  total: {total}")

# ── the last gradients on brand surfaces ─────────────────────────────────
# Brand surfaces should be flat. A gradient on the wordmark, the logo badge or
# the primary button is decoration standing in for identity.
GRAD_KILL = [
    ('bg-gradient-to-r from-brand-blue to-[#0F8A5F] bg-clip-text text-transparent', 'text-[#0F8A5F]'),
    ('bg-gradient-to-tr from-[#0F8A5F] to-[#0F8A5F]', 'bg-[#0F8A5F]'),
]
g = 0
for path in ROOT.rglob("*"):
    if path.suffix not in {".tsx", ".ts"} or not path.is_file():
        continue
    t = path.read_text(encoding="utf8")
    o = t
    for a, b in GRAD_KILL:
        t = t.replace(a, b)
    if t != o:
        path.write_text(t, encoding="utf8")
        g += 1
print(f"bland-surface gradients flattened in {g} files")
