"""Solucionador de equações polinomiais e números complexos (evolução de equação-polinomial.py)."""

from __future__ import annotations

import cmath
import math
from typing import Any, Dict, List

try:
    import sympy as sp  # type: ignore

    HAS_SYMPY = True
except Exception:
    HAS_SYMPY = False


def _format_complex(z: complex) -> str:
    re = 0.0 if abs(z.real) < 1e-10 else round(z.real, 6)
    im = 0.0 if abs(z.imag) < 1e-10 else round(z.imag, 6)

    def fmt(v: float) -> str:
        return str(int(v)) if v == int(v) else f"{v:.6g}"

    if im == 0:
        return fmt(re)
    if re == 0:
        if im == 1:
            return "i"
        if im == -1:
            return "-i"
        return f"{fmt(im)}i"
    sign = "+" if im > 0 else "-"
    abs_im = abs(im)
    im_part = "i" if abs_im == 1 else f"{fmt(abs_im)}i"
    return f"{fmt(re)} {sign} {im_part}"


def solve_quadratic(a: float, b: float, c: float) -> Dict[str, Any]:
    """Resolve ax² + bx + c = 0 no conjunto dos números complexos."""
    if a == 0:
        if b == 0:
            raise ValueError("Coeficientes 'a' e 'b' não podem ser ambos zero.")
        root = complex(-c / b, 0)
        return {
            "degree": 1,
            "equation": f"{b:g}x + {c:g} = 0",
            "discriminant": None,
            "nature": "Equação de 1º grau (1 raiz real)",
            "roots": [{"real": root.real, "imag": 0.0, "formatted": _format_complex(root)}],
            "steps": [
                f"Equação linear: {b:g}x = {-c:g}",
                f"x = {-c:g} / {b:g} = {_format_complex(root)}",
            ],
            "vertex": None,
        }

    delta = b * b - 4 * a * c
    sqrt_delta = cmath.sqrt(delta)
    r1 = (-b + sqrt_delta) / (2 * a)
    r2 = (-b - sqrt_delta) / (2 * a)

    if delta > 0:
        nature = "Duas raízes reais distintas (Δ > 0)"
    elif delta == 0:
        nature = "Uma raiz real dupla (Δ = 0)"
    else:
        nature = "Duas raízes complexas conjugadas (Δ < 0)"

    vx = -b / (2 * a)
    vy = a * vx * vx + b * vx + c

    return {
        "degree": 2,
        "equation": f"{a:g}x² + {b:g}x + {c:g} = 0",
        "discriminant": round(delta, 6),
        "nature": nature,
        "roots": [
            {"real": round(r1.real, 6), "imag": round(r1.imag, 6), "formatted": _format_complex(r1)},
            {"real": round(r2.real, 6), "imag": round(r2.imag, 6), "formatted": _format_complex(r2)},
        ],
        "steps": [
            f"Δ = b² - 4ac = ({b:g})² - 4({a:g})({c:g}) = {delta:g}",
            f"x = (-({b:g}) ± √({delta:g})) / (2 · {a:g})",
            f"x₁ = {_format_complex(r1)}",
            f"x₂ = {_format_complex(r2)}",
        ],
        "vertex": {"x": round(vx, 6), "y": round(vy, 6)},
        "sympy_available": HAS_SYMPY,
    }


def solve_expression(expr_str: str) -> Dict[str, Any]:
    """Resolve uma equação polinomial simbólica via SymPy quando disponível."""
    if not HAS_SYMPY:
        raise RuntimeError("SymPy não está instalado. Use o solucionador quadrático ou instale sympy.")
    x = sp.symbols("x")
    cleaned = expr_str.replace("^", "**").strip()
    if "=" in cleaned:
        left_s, right_s = cleaned.split("=", 1)
        eq = sp.Eq(sp.sympify(left_s), sp.sympify(right_s))
    else:
        eq = sp.Eq(sp.sympify(cleaned), 0)

    solutions = sp.solve(eq, x)
    roots: List[Dict[str, Any]] = []
    for sol in solutions:
        cval = complex(sol.evalf())
        roots.append({
            "real": round(cval.real, 6),
            "imag": round(cval.imag, 6),
            "formatted": _format_complex(cval),
            "exact": str(sol),
        })
    return {
        "equation": expr_str,
        "roots": roots,
        "sympy_available": True,
    }


def complex_operations(r1: float, i1: float, r2: float, i2: float) -> Dict[str, Any]:
    """Realiza operações completas com dois números complexos z₁ e z₂."""
    z1 = complex(r1, i1)
    z2 = complex(r2, i2)

    soma = z1 + z2
    sub = z1 - z2
    prod = z1 * z2
    div = z1 / z2 if z2 != 0 else None

    def pack(z: complex) -> Dict[str, Any]:
        return {
            "real": round(z.real, 6),
            "imag": round(z.imag, 6),
            "formatted": _format_complex(z),
            "modulus": round(abs(z), 6),
            "angle_deg": round(math.degrees(cmath.phase(z)), 2),
        }

    return {
        "z1": pack(z1),
        "z2": pack(z2),
        "sum": pack(soma),
        "difference": pack(sub),
        "product": pack(prod),
        "quotient": pack(div) if div is not None else None,
        "conjugate_z1": pack(z1.conjugate()),
        "conjugate_z2": pack(z2.conjugate()),
    }
