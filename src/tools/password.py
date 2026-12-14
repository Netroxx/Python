"""Gerador de senhas seguras e análise de entropia (evolução de Gerar-senha.py)."""

from __future__ import annotations

import math
import secrets
import string
from typing import Any, Dict, List

AMBIGUOUS = set("0O1lI|`'\"")

WORDLIST_PT = [
    "aurora", "brisa", "cosmos", "delta", "eclipse", "farol", "galaxia", "horizonte",
    "ilha", "jade", "lagoa", "meteoro", "neblina", "oceano", "prisma", "quartzo",
    "raio", "safira", "trovao", "universo", "vento", "zenite", "acorde", "bussola",
    "cristal", "diamante", "esfera", "floresta", "granito", "harpa", "infinito", "jaspe",
    "luz", "montanha", "nucleo", "orbita", "planeta", "quimera", "rubi", "solstice",
]


def evaluate_strength(password: str) -> Dict[str, Any]:
    """Calcula entropia estimada em bits e nível de força da senha."""
    pool = 0
    if any(c.islower() for c in password):
        pool += 26
    if any(c.isupper() for c in password):
        pool += 26
    if any(c.isdigit() for c in password):
        pool += 10
    if any(not c.isalnum() for c in password):
        pool += 32

    entropy = round(len(password) * math.log2(pool), 1) if pool > 0 and password else 0.0
    if entropy < 36:
        label, score = "Fraca", 1
    elif entropy < 56:
        label, score = "Média", 2
    elif entropy < 80:
        label, score = "Forte", 3
    else:
        label, score = "Muito Forte", 4

    return {
        "entropy_bits": entropy,
        "label": label,
        "score": score,
    }


def generate_password(
    length: int = 16,
    use_upper: bool = True,
    use_lower: bool = True,
    use_digits: bool = True,
    use_symbols: bool = True,
    exclude_ambiguous: bool = False,
    count: int = 1,
) -> Dict[str, Any]:
    """Gera uma ou mais senhas criptograficamente seguras usando o módulo secrets."""
    length = max(4, min(128, int(length)))
    count = max(1, min(20, int(count)))

    groups: List[str] = []
    if use_lower:
        groups.append(string.ascii_lowercase)
    if use_upper:
        groups.append(string.ascii_uppercase)
    if use_digits:
        groups.append(string.digits)
    if use_symbols:
        groups.append("!@#$%^&*()-_=+[]{}|;:,.<>?")

    if not groups:
        raise ValueError("Selecione pelo menos um tipo de caractere.")

    if exclude_ambiguous:
        groups = ["".join(ch for ch in g if ch not in AMBIGUOUS) for g in groups]
        groups = [g for g in groups if g]

    alphabet = "".join(groups)
    passwords: List[Dict[str, Any]] = []

    for _ in range(count):
        chars = [secrets.choice(g) for g in groups[:length]]
        chars.extend(secrets.choice(alphabet) for _ in range(max(0, length - len(chars))))
        secrets.SystemRandom().shuffle(chars)
        pwd = "".join(chars)
        passwords.append({"password": pwd, "strength": evaluate_strength(pwd)})

    return {
        "passwords": passwords,
        "length": length,
    }


def generate_passphrase(words: int = 4, separator: str = "-", include_number: bool = True) -> Dict[str, Any]:
    """Gera uma frase-senha memorável e segura."""
    words = max(3, min(10, int(words)))
    chosen = [secrets.choice(WORDLIST_PT).capitalize() for _ in range(words)]
    if include_number:
        chosen.append(str(secrets.randbelow(900) + 100))
    phrase = separator.join(chosen)
    return {
        "password": phrase,
        "strength": evaluate_strength(phrase),
    }
