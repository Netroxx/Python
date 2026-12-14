"""Servidor Web e API REST do PyToolkit Studio (zero dependências externas)."""

from __future__ import annotations

import argparse
import json
import mimetypes
import threading
import webbrowser
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any, Callable, Dict
from urllib.parse import urlparse

from src import __version__
from src.tools import (
    analyze_text,
    complex_operations,
    convert_unit,
    evaluate_expression,
    generate_numbers,
    generate_palette,
    generate_passphrase,
    generate_password,
    pick_random,
    random_color,
    shuffle_list,
    solve_expression,
    solve_quadratic,
    split_teams,
    transform_text,
)

WEB_DIR = Path(__file__).resolve().parent / "web"


def _handle_api(path: str, payload: Dict[str, Any]) -> Dict[str, Any]:
    routes: Dict[str, Callable[[Dict[str, Any]], Dict[str, Any]]] = {
        "/api/health": lambda _: {"status": "ok", "version": __version__, "engine": "python"},
        "/api/calculator/eval": lambda p: evaluate_expression(str(p.get("expression", ""))),
        "/api/colors/random": lambda p: random_color(bool(p.get("named_only", False))),
        "/api/colors/palette": lambda p: generate_palette(
            mode=str(p.get("mode", "analogous")),
            base_hex=p.get("base_hex") or None,
            count=int(p.get("count", 5)),
        ),
        "/api/shuffler/shuffle": lambda p: shuffle_list(list(p.get("items", []))),
        "/api/shuffler/pick": lambda p: pick_random(
            items=list(p.get("items", [])),
            count=int(p.get("count", 1)),
            unique=bool(p.get("unique", True)),
        ),
        "/api/shuffler/teams": lambda p: split_teams(
            items=list(p.get("items", [])),
            num_teams=int(p.get("num_teams", 2)),
        ),
        "/api/polynomial/quadratic": lambda p: solve_quadratic(
            a=float(p.get("a", 1)),
            b=float(p.get("b", 0)),
            c=float(p.get("c", 0)),
        ),
        "/api/polynomial/expression": lambda p: solve_expression(str(p.get("expression", ""))),
        "/api/polynomial/complex": lambda p: complex_operations(
            r1=float(p.get("r1", 0)),
            i1=float(p.get("i1", 0)),
            r2=float(p.get("r2", 0)),
            i2=float(p.get("i2", 0)),
        ),
        "/api/random/numbers": lambda p: generate_numbers(
            min_val=int(p.get("min", 1)),
            max_val=int(p.get("max", 100)),
            quantity=int(p.get("quantity", 1)),
            unique=bool(p.get("unique", False)),
            sort_results=bool(p.get("sort", False)),
        ),
        "/api/password/generate": lambda p: generate_password(
            length=int(p.get("length", 16)),
            use_upper=bool(p.get("use_upper", True)),
            use_lower=bool(p.get("use_lower", True)),
            use_digits=bool(p.get("use_digits", True)),
            use_symbols=bool(p.get("use_symbols", True)),
            exclude_ambiguous=bool(p.get("exclude_ambiguous", False)),
            count=int(p.get("count", 1)),
        ),
        "/api/password/passphrase": lambda p: generate_passphrase(
            words=int(p.get("words", 4)),
            separator=str(p.get("separator", "-")),
            include_number=bool(p.get("include_number", True)),
        ),
        "/api/converter/convert": lambda p: convert_unit(
            category=str(p.get("category", "length")),
            value=float(p.get("value", 0)),
            from_unit=str(p.get("from_unit", "m")),
            to_unit=str(p.get("to_unit", "km")),
        ),
        "/api/text/analyze": lambda p: analyze_text(str(p.get("text", ""))),
        "/api/text/transform": lambda p: transform_text(
            text=str(p.get("text", "")),
            action=str(p.get("action", "upper")),
        ),
    }
    if path not in routes:
        raise KeyError(f"Endpoint não encontrado: {path}")
    return routes[path](payload)


class PyToolkitHandler(BaseHTTPRequestHandler):
    """Manipulador HTTP para arquivos estáticos e endpoints da API."""

    def log_message(self, format: str, *args: Any) -> None:  # noqa: A002
        return

    def _send_json(self, status: int, data: Dict[str, Any]) -> None:
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _serve_file(self, rel_path: str) -> None:
        clean = rel_path.lstrip("/") or "index.html"
        target = (WEB_DIR / clean).resolve()
        if not str(target).startswith(str(WEB_DIR.resolve())) or not target.is_file():
            self.send_error(HTTPStatus.NOT_FOUND, "Arquivo não encontrado")
            return
        mime, _ = mimetypes.guess_type(str(target))
        content = target.read_bytes()
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", f"{mime or 'application/octet-stream'}; charset=utf-8")
        self.send_header("Content-Length", str(len(content)))
        self.end_headers()
        self.wfile.write(content)

    def do_GET(self) -> None:  # noqa: N802
        parsed = urlparse(self.path)
        if parsed.path == "/api/health":
            self._send_json(HTTPStatus.OK, _handle_api("/api/health", {}))
            return
        self._serve_file(parsed.path)

    def do_POST(self) -> None:  # noqa: N802
        parsed = urlparse(self.path)
        length = int(self.headers.get("Content-Length", "0"))
        raw = self.rfile.read(length) if length > 0 else b"{}"
        try:
            payload = json.loads(raw.decode("utf-8")) if raw else {}
        except json.JSONDecodeError:
            self._send_json(HTTPStatus.BAD_REQUEST, {"error": "JSON inválido."})
            return

        try:
            result = _handle_api(parsed.path, payload)
            self._send_json(HTTPStatus.OK, result)
        except KeyError as exc:
            self._send_json(HTTPStatus.NOT_FOUND, {"error": str(exc)})
        except (ValueError, ZeroDivisionError, RuntimeError) as exc:
            self._send_json(HTTPStatus.BAD_REQUEST, {"error": str(exc)})
        except Exception as exc:  # pragma: no cover
            self._send_json(HTTPStatus.INTERNAL_SERVER_ERROR, {"error": f"Erro interno: {exc}"})


def run_server(host: str = "127.0.0.1", port: int = 8000, open_browser: bool = True) -> None:
    """Inicia o servidor local do PyToolkit Studio."""
    server = ThreadingHTTPServer((host, port), PyToolkitHandler)
    url = f"http://{host}:{port}"
    print(f"PyToolkit Studio v{__version__} rodando em {url}")
    print("Pressione Ctrl+C para encerrar.")
    if open_browser:
        threading.Timer(0.6, lambda: webbrowser.open(url)).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nServidor encerrado.")
    finally:
        server.server_close()


def main() -> None:
    parser = argparse.ArgumentParser(description="PyToolkit Studio — Interface Web em Python")
    parser.add_argument("--host", default="127.0.0.1", help="Endereço de bind (padrão: 127.0.0.1)")
    parser.add_argument("--port", type=int, default=8000, help="Porta HTTP (padrão: 8000)")
    parser.add_argument("--no-browser", action="store_true", help="Não abrir o navegador automaticamente")
    args = parser.parse_args()
    run_server(host=args.host, port=args.port, open_browser=not args.no_browser)


if __name__ == "__main__":
    main()
