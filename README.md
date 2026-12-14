# 🐍 PyToolkit Studio

> **Estúdio moderno de utilitários em Python** com interface web responsiva, tema claro/escuro, API REST sem dependências externas e modo CLI interativo.

![Python](https://img.shields.io/badge/Python-3.9%2B-3776AB?style=for-the-badge&logo=python&logoColor=white)
![Zero Dependencies](https://img.shields.io/badge/Dependências-Zero%20(Stdlib)-10B981?style=for-the-badge)
![Interface](https://img.shields.io/badge/Interface-Web%20%2B%20CLI-6366F1?style=for-the-badge)
![Status](https://img.shields.io/badge/Versão-2.0.0-06B6D4?style=for-the-badge)

---

## ✨ Sobre o Projeto

Este repositório nasceu como uma coleção de scripts básicos em Python e evoluiu para o **PyToolkit Studio** — uma suíte completa, modular e visualmente moderna que reúne todas as ferramentas originais aprimoradas, além de novos utilitários de produtividade.

### Principais diferenciais
- 🎨 **Interface Web Moderna**: design escuro/claro, responsivo, com busca rápida, dashboard e histórico de atividades.
- ⚡ **Zero Dependências Obrigatórias**: o servidor web (`app.py`) e todos os módulos usam apenas a biblioteca padrão do Python (com suporte opcional a `sympy`).
- 🌐 **Funciona Online e Offline**: ao rodar `python app.py`, a interface se conecta à API Python; ao abrir `web/index.html` diretamente no navegador, funciona automaticamente em modo local.
- 💻 **CLI Interativa**: todas as ferramentas também estão disponíveis no terminal via `cli.py`.
- 🧪 **Código Modular e Testado**: arquitetura organizada em `src/tools/` com testes unitários em `tests/`.

---

## 🧰 Funcionalidades

| Ferramenta | Origem | O que faz |
| :--- | :--- | :--- |
| 🧮 **Calculadora Científica** | `Calculadora Simples.py` | Avaliador seguro (AST) com trigonometria (`sin`, `cos`, `tan`), `sqrt`, `log`, `ln`, fatorial (`n!`), constantes (`π`, `e`) e histórico clicável. |
| 📈 **Polinômios & Complexos** | `equação-polinomial.py` | Resolve equações $ax^2 + bx + c = 0$ com raízes reais e complexas, passo a passo, gráfico SVG (parábola ou plano de Argand-Gauss) e álgebra de números complexos. |
| 🔐 **Gerador de Senhas** | `Gerar-senha.py` | Geração criptograficamente segura (`secrets`), frases-senha memoráveis, exclusão de caracteres ambíguos, geração em lote e medidor de entropia em bits. |
| 🎨 **Paletas & Cores** | `cor aleatoria.py` | Harmonias cromáticas (análoga, monocromática, complementar, triádica, aleatória), bloqueio de cores, contraste WCAG e exportação de variáveis CSS. |
| 🎲 **Números Aleatórios** | `gerar-1-100.py` | Intervalo customizado, modo sem repetição, ordenação, presets (1–100, D6, D20, Mega-Sena, Lotofácil) e estatísticas (mín, máx, soma, média). |
| 🔀 **Embaralhar & Equipes** | `Embaralhar aleatorio.py` | Embaralha listas personalizadas, sorteia vencedores únicos e divide participantes em equipes equilibradas. |
| ⚖️ **Conversor de Unidades** | *Novo* | Conversão instantânea de Comprimento, Massa, Temperatura, Armazenamento Digital e Tempo. |
| 📝 **Analisador de Texto** | *Novo* | Contagem de palavras, caracteres e tempo de leitura, além de transformações (`UPPER`, `lower`, `Title`, `camelCase`, `snake_case`, `slug`, inverter e Base64). |

---

## 📁 Estrutura do Projeto

```text
Python/
├── app.py                  # Servidor web + API REST (abre o navegador automaticamente)
├── cli.py                  # Interface interativa de linha de comando (CLI)
├── requirements.txt        # Dependências opcionais (sympy)
├── README.md               # Documentação do projeto
├── src/
│   ├── __init__.py
│   └── tools/              # Módulos Python reutilizáveis
│       ├── calculator.py
│       ├── colors.py
│       ├── converter.py
│       ├── password.py
│       ├── polynomial.py
│       ├── random_numbers.py
│       ├── shuffler.py
│       └── text_tools.py
├── web/                    # Interface web (HTML, CSS, JS)
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── tests/
│   └── test_tools.py       # Suíte de testes unitários (unittest)
└── legacy/                 # Scripts originais preservados para referência
```

---

## 🚀 Como Executar

### Pré-requisitos
- **Python 3.9+** (para rodar o servidor web com API Python ou a CLI) — *ou apenas qualquer navegador moderno para abrir `web/index.html` diretamente.*

### 1. Clonar o repositório
```bash
git clone https://github.com/Netroxx/Python.git
cd Python
```

### 2. Iniciar a Interface Web (Recomendado)
```bash
python app.py
```
O servidor iniciará em `http://127.0.0.1:8000` e abrirá a interface automaticamente no navegador.

> **Opções úteis:**
> ```bash
> python app.py --port 8080 --no-browser
> ```

### 3. Usar pelo Terminal (CLI)
```bash
python cli.py
```

### 4. Abrir sem Python (Modo Local)
Basta abrir o arquivo `web/index.html` diretamente no seu navegador favorito. Todas as 8 ferramentas funcionam perfeitamente offline.

### 5. Instalar dependência opcional (SymPy)
Caso deseje utilizar resolução simbólica avançada de expressões polinomiais via API:
```bash
pip install -r requirements.txt
```

---

## 🧪 Executando os Testes

```bash
python -m unittest discover -s tests -v
```

---

## 🔌 Endpoints da API Local

Quando iniciado com `python app.py`, o servidor expõe uma API JSON local:

| Método | Endpoint | Descrição |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Status e versão do backend Python |
| `POST` | `/api/calculator/eval` | Avalia expressão matemática segura |
| `POST` | `/api/polynomial/quadratic` | Resolve equação $ax^2 + bx + c = 0$ |
| `POST` | `/api/polynomial/complex` | Operações com dois números complexos |
| `POST` | `/api/password/generate` | Gera senhas seguras + força/entropia |
| `POST` | `/api/password/passphrase` | Gera frase-senha memorável |
| `POST` | `/api/colors/palette` | Gera paleta harmônica + variáveis CSS |
| `POST` | `/api/random/numbers` | Sorteia números aleatórios com estatísticas |
| `POST` | `/api/shuffler/shuffle` | Embaralha lista de itens |
| `POST` | `/api/shuffler/pick` | Sorteia itens únicos da lista |
| `POST` | `/api/shuffler/teams` | Divide lista em equipes equilibradas |
| `POST` | `/api/converter/convert` | Converte unidades de medida |
| `POST` | `/api/text/analyze` | Retorna métricas do texto |
| `POST` | `/api/text/transform` | Transforma formato do texto / Base64 |

---

## 🤝 Contribuição

Contribuições são muito bem-vindas! Sinta-se à vontade para abrir uma *issue* ou enviar um *pull request* com novas ferramentas ou melhorias na interface.

---

<p align="center">
  Feito com 💙 e Python por <a href="https://github.com/Netroxx">Netroxx</a>
</p>
