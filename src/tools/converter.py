"""Conversor de unidades multifuncional."""

from __future__ import annotations

from typing import Any, Dict

CATEGORIES: Dict[str, Dict[str, Any]] = {
    "length": {
        "label": "Comprimento",
        "units": {
            "mm": ("Milímetro (mm)", 0.001),
            "cm": ("Centímetro (cm)", 0.01),
            "m": ("Metro (m)", 1.0),
            "km": ("Quilômetro (km)", 1000.0),
            "in": ("Polegada (in)", 0.0254),
            "ft": ("Pé (ft)", 0.3048),
            "mi": ("Milha (mi)", 1609.344),
        },
    },
    "mass": {
        "label": "Massa",
        "units": {
            "mg": ("Miligrama (mg)", 0.001),
            "g": ("Grama (g)", 1.0),
            "kg": ("Quilograma (kg)", 1000.0),
            "t": ("Tonelada (t)", 1_000_000.0),
            "oz": ("Onça (oz)", 28.349523125),
            "lb": ("Libra (lb)", 453.59237),
        },
    },
    "temperature": {
        "label": "Temperatura",
        "units": {
            "C": ("Celsius (°C)", 1.0),
            "F": ("Fahrenheit (°F)", 1.0),
            "K": ("Kelvin (K)", 1.0),
        },
    },
    "data": {
        "label": "Armazenamento",
        "units": {
            "B": ("Byte (B)", 1.0),
            "KB": ("Kilobyte (KB)", 1024.0),
            "MB": ("Megabyte (MB)", 1024.0 ** 2),
            "GB": ("Gigabyte (GB)", 1024.0 ** 3),
            "TB": ("Terabyte (TB)", 1024.0 ** 4),
        },
    },
    "time": {
        "label": "Tempo",
        "units": {
            "ms": ("Milissegundo (ms)", 0.001),
            "s": ("Segundo (s)", 1.0),
            "min": ("Minuto (min)", 60.0),
            "h": ("Hora (h)", 3600.0),
            "d": ("Dia (d)", 86400.0),
            "wk": ("Semana (sem)", 604800.0),
        },
    },
}


def convert_unit(category: str, value: float, from_unit: str, to_unit: str) -> Dict[str, Any]:
    """Converte um valor entre duas unidades da mesma categoria."""
    if category not in CATEGORIES:
        raise ValueError(f"Categoria desconhecida: {category}")
    units = CATEGORIES[category]["units"]
    if from_unit not in units or to_unit not in units:
        raise ValueError("Unidade inválida para a categoria informada.")

    val = float(value)
    if category == "temperature":
        if from_unit == "C":
            celsius = val
        elif from_unit == "F":
            celsius = (val - 32.0) * 5.0 / 9.0
        else:
            celsius = val - 273.15

        if to_unit == "C":
            result = celsius
        elif to_unit == "F":
            result = celsius * 9.0 / 5.0 + 32.0
        else:
            result = celsius + 273.15
    else:
        base_value = val * units[from_unit][1]
        result = base_value / units[to_unit][1]

    formatted = f"{result:.8g}"
    return {
        "category": category,
        "value": val,
        "from_unit": from_unit,
        "to_unit": to_unit,
        "result": result,
        "formatted": formatted,
    }
