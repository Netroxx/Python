"""Gerador de cores aleatórias e paletas harmônicas (evolução de cor aleatoria.py)."""

from __future__ import annotations

import colorsys
import random
from typing import Any, Dict, List, Optional, Tuple


NAMED_COLORS = [
    ("Vermelho", "#EF4444"),
    ("Azul", "#3B82F6"),
    ("Verde", "#10B981"),
    ("Amarelo", "#F59E0B"),
    ("Roxo", "#8B5CF6"),
    ("Ciano", "#06B6D4"),
    ("Rosa", "#EC4899"),
    ("Laranja", "#F97316"),
    ("Índigo", "#6366F1"),
    ("Esmeralda", "#059669"),
]


def hex_to_rgb(hex_color: str) -> Tuple[int, int, int]:
    """Converte HEX (#RRGGBB) para tupla RGB."""
    h = hex_color.lstrip("#")
    if len(h) == 3:
        h = "".join(ch * 2 for ch in h)
    if len(h) != 6:
        raise ValueError("Cor HEX inválida.")
    return int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)


def rgb_to_hex(r: int, g: int, b: int) -> str:
    """Converte RGB (0-255) para HEX maiúsculo."""
    return f"#{max(0, min(255, r)):02X}{max(0, min(255, g)):02X}{max(0, min(255, b)):02X}"


def rgb_to_hsl(r: int, g: int, b: int) -> Tuple[int, int, int]:
    """Converte RGB (0-255) para HSL (0-360, 0-100, 0-100)."""
    h, l, s = colorsys.rgb_to_hls(r / 255.0, g / 255.0, b / 255.0)
    return round(h * 360), round(s * 100), round(l * 100)


def hsl_to_hex(h: float, s: float, l: float) -> str:
    """Converte HSL (0-360, 0-100, 0-100) para HEX."""
    r, g, b = colorsys.hls_to_rgb((h % 360) / 360.0, max(0, min(100, l)) / 100.0, max(0, min(100, s)) / 100.0)
    return rgb_to_hex(round(r * 255), round(g * 255), round(b * 255))


def _relative_luminance(r: int, g: int, b: int) -> float:
    def channel(c: int) -> float:
        v = c / 255.0
        return v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4

    return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)


def contrast_ratio(hex1: str, hex2: str) -> float:
    """Calcula razão de contraste WCAG 2.1 entre duas cores HEX."""
    l1 = _relative_luminance(*hex_to_rgb(hex1))
    l2 = _relative_luminance(*hex_to_rgb(hex2))
    lighter, darker = max(l1, l2), min(l1, l2)
    return round((lighter + 0.05) / (darker + 0.05), 2)


def _describe_color(hex_color: str) -> Dict[str, Any]:
    r, g, b = hex_to_rgb(hex_color)
    h, s, l = rgb_to_hsl(r, g, b)
    c_white = contrast_ratio(hex_color, "#FFFFFF")
    c_black = contrast_ratio(hex_color, "#000000")
    text_color = "#FFFFFF" if c_white >= c_black else "#0F172A"
    return {
        "hex": hex_color.upper(),
        "rgb": f"rgb({r}, {g}, {b})",
        "hsl": f"hsl({h}, {s}%, {l}%)",
        "contrast_white": c_white,
        "contrast_black": c_black,
        "recommended_text": text_color,
    }


def random_color(named_only: bool = False) -> Dict[str, Any]:
    """Retorna uma cor aleatória completa."""
    if named_only:
        name, hx = random.choice(NAMED_COLORS)
        info = _describe_color(hx)
        info["name"] = name
        return info
    hx = rgb_to_hex(random.randint(20, 235), random.randint(20, 235), random.randint(20, 235))
    return _describe_color(hx)


def generate_palette(mode: str = "analogous", base_hex: Optional[str] = None, count: int = 5) -> Dict[str, Any]:
    """Gera uma paleta harmônica de cores."""
    count = max(3, min(8, count))
    if base_hex:
        r, g, b = hex_to_rgb(base_hex)
        h, s, l = rgb_to_hsl(r, g, b)
    else:
        h = random.randint(0, 359)
        s = random.randint(55, 85)
        l = random.randint(42, 60)

    hexes: List[str] = []
    if mode == "monochromatic":
        step = 50 / max(1, count - 1)
        for i in range(count):
            hexes.append(hsl_to_hex(h, s, 22 + i * step))
    elif mode == "analogous":
        start = h - 30 * (count // 2)
        for i in range(count):
            hexes.append(hsl_to_hex(start + i * 24, s, max(28, min(72, l + (i - count // 2) * 5))))
    elif mode == "complementary":
        offsets = [0, 0, 180, 180, 30, 210, 15, 195]
        l_shifts = [-14, 4, -10, 8, 12, -6, 16, 0]
        for i in range(count):
            hexes.append(hsl_to_hex(h + offsets[i % len(offsets)], s, max(24, min(76, l + l_shifts[i % len(l_shifts)]))))
    elif mode == "triadic":
        offsets = [0, 120, 240, 0, 120, 240, 60, 180]
        l_shifts = [0, 0, 0, -15, 15, -12, 8, -8]
        for i in range(count):
            hexes.append(hsl_to_hex(h + offsets[i % len(offsets)], s, max(24, min(76, l + l_shifts[i % len(l_shifts)]))))
    else:  # random
        for _ in range(count):
            hexes.append(hsl_to_hex(random.randint(0, 359), random.randint(50, 88), random.randint(35, 65)))

    colors = [_describe_color(hx) for hx in hexes]
    css_vars = ":root {\n" + "\n".join(f"  --color-{i + 1}: {c['hex']};" for i, c in enumerate(colors)) + "\n}"
    return {
        "mode": mode,
        "colors": colors,
        "css": css_vars,
    }
