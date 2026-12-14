"""Embaralhador, sorteador e divisor de equipes (evolução de Embaralhar aleatorio.py)."""

from __future__ import annotations

import random
from typing import Any, Dict, List


def _clean_items(items: List[str]) -> List[str]:
    cleaned = [item.strip() for item in items if item and item.strip()]
    if not cleaned:
        raise ValueError("Informe pelo menos um item na lista.")
    return cleaned


def shuffle_list(items: List[str]) -> Dict[str, Any]:
    """Embaralha uma lista sem modificar a original."""
    cleaned = _clean_items(items)
    shuffled = list(cleaned)
    random.shuffle(shuffled)
    return {
        "original_count": len(cleaned),
        "result": shuffled,
    }


def pick_random(items: List[str], count: int = 1, unique: bool = True) -> Dict[str, Any]:
    """Sorteia N itens da lista."""
    cleaned = _clean_items(items)
    count = max(1, int(count))
    if unique:
        if count > len(cleaned):
            count = len(cleaned)
        picked = random.sample(cleaned, count)
    else:
        picked = [random.choice(cleaned) for _ in range(count)]
    return {
        "picked": picked,
        "count": len(picked),
        "unique": unique,
    }


def split_teams(items: List[str], num_teams: int = 2) -> Dict[str, Any]:
    """Divide itens aleatoriamente em equipes equilibradas."""
    cleaned = _clean_items(items)
    num_teams = max(2, min(len(cleaned), int(num_teams)))
    shuffled = list(cleaned)
    random.shuffle(shuffled)
    teams: List[List[str]] = [[] for _ in range(num_teams)]
    for idx, item in enumerate(shuffled):
        teams[idx % num_teams].append(item)
    return {
        "teams": [{"name": f"Equipe {i + 1}", "members": members} for i, members in enumerate(teams)],
        "total_items": len(cleaned),
    }
