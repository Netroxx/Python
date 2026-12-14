"""Interface de linha de comando (CLI) interativa do PyToolkit Studio."""

from __future__ import annotations

from src import __version__
from src.tools import (
    analyze_text,
    complex_operations,
    convert_unit,
    evaluate_expression,
    generate_numbers,
    generate_palette,
    generate_password,
    shuffle_list,
    solve_quadratic,
    split_teams,
    transform_text,
)


def _prompt_float(label: str, default: float = 0.0) -> float:
    raw = input(f"{label} [{default}]: ").strip()
    return float(raw.replace(",", ".")) if raw else default


def _prompt_int(label: str, default: int = 1) -> int:
    raw = input(f"{label} [{default}]: ").strip()
    return int(raw) if raw else default


def menu() -> None:
    while True:
        print(f"\n=== PyToolkit Studio CLI v{__version__} ===")
        print("1. Calculadora Científica")
        print("2. Polinômios & Números Complexos")
        print("3. Gerador de Senhas Seguras")
        print("4. Gerador de Paletas & Cores")
        print("5. Gerador de Números Aleatórios")
        print("6. Embaralhar Lista / Montar Equipes")
        print("7. Conversor de Unidades")
        print("8. Analisador & Transformador de Texto")
        print("0. Sair")

        choice = input("\nEscolha uma opção: ").strip()
        try:
            if choice == "0":
                print("Até logo!")
                break
            elif choice == "1":
                expr = input("Expressão (ex: sqrt(144) + 2^3): ")
                res = evaluate_expression(expr)
                print(f"Resultado: {res['formatted']}")
            elif choice == "2":
                sub = input("[1] Equação ax²+bx+c=0  |  [2] Operações complexas: ").strip()
                if sub == "2":
                    r1 = _prompt_float("Re(z1)", 4)
                    i1 = _prompt_float("Im(z1)", 3)
                    r2 = _prompt_float("Re(z2)", 1)
                    i2 = _prompt_float("Im(z2)", -2)
                    res = complex_operations(r1, i1, r2, i2)
                    print(f"Soma: {res['sum']['formatted']}")
                    print(f"Produto: {res['product']['formatted']}")
                    if res["quotient"]:
                        print(f"Divisão: {res['quotient']['formatted']}")
                else:
                    a = _prompt_float("a", 1)
                    b = _prompt_float("b", 2)
                    c = _prompt_float("c", 10)
                    res = solve_quadratic(a, b, c)
                    print(res["nature"])
                    for idx, root in enumerate(res["roots"], 1):
                        print(f"  x{idx} = {root['formatted']}")
            elif choice == "3":
                length = _prompt_int("Tamanho da senha", 16)
                res = generate_password(length=length)
                item = res["passwords"][0]
                print(f"Senha: {item['password']}")
                print(f"Força: {item['strength']['label']} ({item['strength']['entropy_bits']} bits)")
            elif choice == "4":
                mode = input("Harmonia (analogous/monochromatic/complementary/triadic/random) [analogous]: ").strip() or "analogous"
                res = generate_palette(mode=mode)
                for col in res["colors"]:
                    print(f"  {col['hex']} | {col['rgb']} | {col['hsl']}")
            elif choice == "5":
                lo = _prompt_int("Mínimo", 1)
                hi = _prompt_int("Máximo", 100)
                qty = _prompt_int("Quantidade", 1)
                res = generate_numbers(min_val=lo, max_val=hi, quantity=qty)
                print(f"Números: {res['numbers']} (média: {res['average']})")
            elif choice == "6":
                raw = input("Itens separados por vírgula: ")
                items = [x.strip() for x in raw.split(",") if x.strip()]
                mode = input("[1] Embaralhar  |  [2] Dividir em equipes: ").strip()
                if mode == "2":
                    n = _prompt_int("Número de equipes", 2)
                    res = split_teams(items, num_teams=n)
                    for team in res["teams"]:
                        print(f"  {team['name']}: {', '.join(team['members'])}")
                else:
                    res = shuffle_list(items)
                    print("Embaralhado:", ", ".join(res["result"]))
            elif choice == "7":
                cat = input("Categoria (length/mass/temperature/data/time) [length]: ").strip() or "length"
                val = _prompt_float("Valor", 100)
                from_u = input("Unidade origem (ex: m, kg, C, MB, min): ").strip()
                to_u = input("Unidade destino (ex: km, lb, F, GB, h): ").strip()
                res = convert_unit(cat, val, from_u, to_u)
                print(f"Resultado: {res['formatted']} {to_u}")
            elif choice == "8":
                txt = input("Texto: ")
                stats = analyze_text(txt)
                print(f"Palavras: {stats['words']} | Caracteres: {stats['characters']} | Leitura: {stats['reading_time_sec']}s")
                act = input("Transformar (upper/lower/title/camel/snake/slug/reverse/base64_encode/base64_decode ou Enter): ").strip()
                if act:
                    print("Resultado:", transform_text(txt, act)["result"])
            else:
                print("Opção inválida.")
        except Exception as exc:
            print(f"Erro: {exc}")


if __name__ == "__main__":
    menu()
