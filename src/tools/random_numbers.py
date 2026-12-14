"""Gerador de números aleatórios com estatísticas (evolução de gerar-1-100.py)."""

from __future__ import annotations

import random
from typing import Any, Dict


def generate_numbers(
    min_val: int = 1,
    max_val: int = 100,
    quantity: int = 1,
    unique: bool = False,
    sort_results: bool = False,
) -> Dict[str, Any]:
    """Gera números inteiros aleatórios no intervalo [min_val, max_val]."""
    min_val = int(min_val)
    max_val = int(max_val)
    quantity = max(1, min(1000, int(quantity)))

    if min_val > max_val:
        min_val, max_val = max_val, min_val

    span = max_val - min_val + 1
    if unique and quantity > span:
        raise ValueError(f"Não é possível gerar {quantity} números únicos no intervalo [{min_val}, {max_val}].")

    if unique:
        numbers = random.sample(range(min_val, max_val + 1), quantity)
    else:
        numbers = [random.randint(min_val, max_val) for _ in range(quantity)]

    if sort_results:
        numbers.sort()

    total = sum(numbers)
    return {
        "numbers": numbers,
        "min": min(numbers),
        "max": max(numbers),
        "sum": total,
        "average": round(total / len(numbers), 2),
        "range": [min_val, max_val],
    }
