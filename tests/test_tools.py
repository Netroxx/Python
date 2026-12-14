"""Testes unitários para todas as ferramentas do PyToolkit Studio."""

from __future__ import annotations

import unittest

from src.tools import (
    analyze_text,
    basic_operation,
    complex_operations,
    contrast_ratio,
    convert_unit,
    evaluate_expression,
    evaluate_strength,
    generate_numbers,
    generate_palette,
    generate_passphrase,
    generate_password,
    pick_random,
    random_color,
    shuffle_list,
    solve_quadratic,
    split_teams,
    transform_text,
)


class TestPyToolkitTools(unittest.TestCase):
    def test_calculator(self) -> None:
        self.assertEqual(basic_operation("add", 5, 3), 8)
        self.assertEqual(evaluate_expression("2 + 3 * 4")["formatted"], "14")
        self.assertEqual(evaluate_expression("sqrt(81) + 2^3")["formatted"], "17")
        with self.assertRaises(ZeroDivisionError):
            evaluate_expression("10 / 0")

    def test_polynomial_and_complex(self) -> None:
        # (x + 1)^2 + 9 = 0 => x^2 + 2x + 10 = 0 => -1 ± 3i
        res = solve_quadratic(1, 2, 10)
        self.assertEqual(res["discriminant"], -36)
        self.assertEqual(res["roots"][0]["formatted"], "-1 + 3i")
        self.assertEqual(res["roots"][1]["formatted"], "-1 - 3i")

        c_res = complex_operations(4, 3, 1, -2)
        self.assertEqual(c_res["sum"]["formatted"], "5 + i")
        self.assertEqual(c_res["product"]["formatted"], "10 - 5i")

    def test_colors(self) -> None:
        pal = generate_palette("analogous", "#6366F1", 5)
        self.assertEqual(len(pal["colors"]), 5)
        self.assertIn("--color-1:", pal["css"])
        self.assertGreater(contrast_ratio("#000000", "#FFFFFF"), 20)
        self.assertIn("hex", random_color(named_only=True))

    def test_shuffler(self) -> None:
        items = ["A", "B", "C", "D", "E", "F"]
        sh = shuffle_list(items)
        self.assertEqual(sorted(sh["result"]), sorted(items))
        pk = pick_random(items, count=2, unique=True)
        self.assertEqual(len(pk["picked"]), 2)
        self.assertEqual(len(set(pk["picked"])), 2)
        tm = split_teams(items, num_teams=3)
        self.assertEqual(len(tm["teams"]), 3)
        self.assertEqual(sum(len(t["members"]) for t in tm["teams"]), 6)

    def test_random_numbers(self) -> None:
        res = generate_numbers(1, 60, quantity=6, unique=True, sort_results=True)
        self.assertEqual(len(res["numbers"]), 6)
        self.assertEqual(len(set(res["numbers"])), 6)
        self.assertEqual(res["numbers"], sorted(res["numbers"]))

    def test_password(self) -> None:
        res = generate_password(length=20, count=2)
        self.assertEqual(len(res["passwords"]), 2)
        self.assertEqual(len(res["passwords"][0]["password"]), 20)
        self.assertGreater(evaluate_strength(res["passwords"][0]["password"])["entropy_bits"], 80)
        phrase = generate_passphrase(words=4, separator="-", include_number=True)
        self.assertEqual(len(phrase["password"].split("-")), 5)

    def test_converter(self) -> None:
        self.assertAlmostEqual(convert_unit("length", 1000, "m", "km")["result"], 1.0)
        self.assertAlmostEqual(convert_unit("temperature", 100, "C", "F")["result"], 212.0)
        self.assertAlmostEqual(convert_unit("data", 1, "GB", "MB")["result"], 1024.0)

    def test_text_tools(self) -> None:
        stats = analyze_text("Olá mundo Python!")
        self.assertEqual(stats["words"], 3)
        self.assertEqual(transform_text("Olá Mundo Python", "slug")["result"], "ola-mundo-python")
        enc = transform_text("PyToolkit", "base64_encode")["result"]
        self.assertEqual(transform_text(enc, "base64_decode")["result"], "PyToolkit")


if __name__ == "__main__":
    unittest.main()
