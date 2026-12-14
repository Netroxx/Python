"""Analisador e transformador de texto."""

from __future__ import annotations

import base64
import re
import unicodedata
from typing import Any, Dict


def analyze_text(text: str) -> Dict[str, Any]:
    """Retorna estatísticas detalhadas de um texto."""
    words = re.findall(r"\b\w+\b", text, flags=re.UNICODE)
    sentences = [s for s in re.split(r"[.!?]+", text) if s.strip()]
    lines = text.splitlines() if text else []
    chars_total = len(text)
    chars_no_spaces = len(re.sub(r"\s", "", text))
    reading_seconds = round((len(words) / 200.0) * 60) if words else 0

    return {
        "characters": chars_total,
        "characters_no_spaces": chars_no_spaces,
        "words": len(words),
        "sentences": len(sentences),
        "lines": len(lines),
        "reading_time_sec": reading_seconds,
    }


def _slugify(text: str) -> str:
    normalized = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode("ascii")
    slug = re.sub(r"[^a-zA-Z0-9]+", "-", normalized).strip("-").lower()
    return slug


def transform_text(text: str, action: str) -> Dict[str, Any]:
    """Aplica transformações comuns ao texto."""
    if action == "upper":
        out = text.upper()
    elif action == "lower":
        out = text.lower()
    elif action == "title":
        out = text.title()
    elif action == "snake":
        words = re.findall(r"[A-Za-zÀ-ÿ0-9]+", text)
        out = "_".join(w.lower() for w in words)
    elif action == "camel":
        words = re.findall(r"[A-Za-zÀ-ÿ0-9]+", text)
        out = words[0].lower() + "".join(w.capitalize() for w in words[1:]) if words else ""
    elif action == "slug":
        out = _slugify(text)
    elif action == "reverse":
        out = text[::-1]
    elif action == "base64_encode":
        out = base64.b64encode(text.encode("utf-8")).decode("ascii")
    elif action == "base64_decode":
        try:
            out = base64.b64decode(text.encode("ascii")).decode("utf-8")
        except Exception as exc:
            raise ValueError("Texto Base64 inválido.") from exc
    else:
        raise ValueError(f"Ação desconhecida: {action}")

    return {"action": action, "result": out}
