"""Calculadora científica segura baseada em AST (evolução de Calculadora Simples.py)."""

from __future__ import annotations

import ast
import math
import operator
from typing import Any, Dict

_BINARY_OPS = {
    ast.Add: operator.add,
    ast.Sub: operator.sub,
    ast.Mult: operator.mul,
    ast.Div: operator.truediv,
    ast.FloorDiv: operator.floordiv,
    ast.Mod: operator.mod,
    ast.Pow: operator.pow,
}

_UNARY_OPS = {
    ast.UAdd: operator.pos,
    ast.USub: operator.neg,
}

_SAFE_FUNCS = {
    "sin": lambda x: math.sin(math.radians(x)),
    "cos": lambda x: math.cos(math.radians(x)),
    "tan": lambda x: math.tan(math.radians(x)),
    "sinr": math.sin,
    "cosr": math.cos,
    "tanr": math.tan,
    "sqrt": math.sqrt,
    "abs": abs,
    "round": round,
    "log": math.log10,
    "ln": math.log,
    "exp": math.exp,
    "fact": lambda x: math.factorial(int(x)),
}

_SAFE_CONSTS = {
    "pi": math.pi,
    "e": math.e,
}


def basic_operation(op: str, x: float, y: float) -> float:
    """Executa uma operação aritmética básica com proteção contra divisão por zero."""
    ops = {
        "add": lambda a, b: a + b,
        "sub": lambda a, b: a - b,
        "mul": lambda a, b: a * b,
        "div": _safe_div,
        "pow": lambda a, b: a ** b,
        "mod": _safe_mod,
    }
    if op not in ops:
        raise ValueError(f"Operação desconhecida: {op}")
    return ops[op](x, y)


def _safe_div(a: float, b: float) -> float:
    if b == 0:
        raise ZeroDivisionError("Não é possível dividir por zero.")
    return a / b


def _safe_mod(a: float, b: float) -> float:
    if b == 0:
        raise ZeroDivisionError("Não é possível calcular resto por zero.")
    return a % b


def _eval_node(node: ast.AST) -> float:
    if isinstance(node, ast.Expression):
        return _eval_node(node.body)
    if isinstance(node, ast.Constant) and isinstance(node.value, (int, float)):
        return float(node.value)
    if isinstance(node, ast.Name):
        name = node.id.lower()
        if name in _SAFE_CONSTS:
            return _SAFE_CONSTS[name]
        raise ValueError(f"Constante desconhecida: {node.id}")
    if isinstance(node, ast.BinOp):
        op_type = type(node.op)
        if op_type not in _BINARY_OPS:
            raise ValueError("Operador não suportado.")
        left = _eval_node(node.left)
        right = _eval_node(node.right)
        if op_type in (ast.Div, ast.FloorDiv, ast.Mod) and right == 0:
            raise ZeroDivisionError("Não é possível dividir por zero.")
        if op_type is ast.Pow and abs(right) > 1000:
            raise ValueError("Expoente muito grande.")
        return float(_BINARY_OPS[op_type](left, right))
    if isinstance(node, ast.UnaryOp):
        op_type = type(node.op)
        if op_type not in _UNARY_OPS:
            raise ValueError("Operador unário não suportado.")
        return float(_UNARY_OPS[op_type](_eval_node(node.operand)))
    if isinstance(node, ast.Call) and isinstance(node.func, ast.Name):
        func_name = node.func.id.lower()
        if func_name not in _SAFE_FUNCS:
            raise ValueError(f"Função não permitida: {node.func.id}")
        args = [_eval_node(arg) for arg in node.args]
        return float(_SAFE_FUNCS[func_name](*args))
    raise ValueError("Expressão inválida.")


def evaluate_expression(expression: str) -> Dict[str, Any]:
    """Avalia uma expressão matemática com segurança usando AST."""
    cleaned = (
        expression.strip()
        .replace("×", "*")
        .replace("÷", "/")
        .replace("^", "**")
        .replace("π", "pi")
        .replace(",", ".")
    )
    if not cleaned:
        raise ValueError("Digite uma expressão para calcular.")

    try:
        tree = ast.parse(cleaned, mode="eval")
    except SyntaxError as exc:
        raise ValueError("Erro de sintaxe na expressão.") from exc

    result = _eval_node(tree)
    if math.isnan(result) or math.isinf(result):
        raise ValueError("Resultado fora dos limites numéricos.")

    formatted = str(int(result)) if result.is_integer() else f"{result:.10g}"
    return {
        "expression": expression.strip(),
        "result": result,
        "formatted": formatted,
    }
