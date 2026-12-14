/* PyToolkit Studio — Interactive Frontend (Python API + Seamless Local Fallback) */

(() => {
  "use strict";

  const state = {
    apiOnline: false,
    actionsCount: 0,
    activity: [],
    calcHistory: [],
    lockedSwatches: {},
    currentPalette: [],
    pwdMode: "standard",
    convCategory: "length",
    lastShufflerText: "",
  };

  const TOOLS_META = [
    {
      id: "calculator",
      title: "Calculadora Científica",
      tag: "Calculadora Simples.py",
      icon: "🧮",
      desc: "Expressões matemáticas, trigonometria, logaritmos, fatorial e histórico clicável.",
      keywords: "calculadora soma subtracao multiplicacao divisao cientifica",
    },
    {
      id: "polynomial",
      title: "Polinômios & Complexos",
      tag: "equação-polinomial.py",
      icon: "📈",
      desc: "Resolva equações quadráticas com raízes reais/complexas, gráfico SVG e álgebra complexa.",
      keywords: "polinomio equacao segundo grau bhaskara complexo raizes grafico",
    },
    {
      id: "password",
      title: "Gerador de Senhas",
      tag: "Gerar-senha.py",
      icon: "🔐",
      desc: "Senhas seguras, frases-senha memoráveis, lote e cálculo de entropia em bits.",
      keywords: "senha password seguranca entropia passphrase",
    },
    {
      id: "colors",
      title: "Paletas & Cores",
      tag: "cor aleatoria.py",
      icon: "🎨",
      desc: "Harmonias cromáticas, contraste WCAG, bloqueio de cores e exportação de variáveis CSS.",
      keywords: "cor cores paleta hex rgb hsl contraste css",
    },
    {
      id: "random",
      title: "Números Aleatórios",
      tag: "gerar-1-100.py",
      icon: "🎲",
      desc: "Sorteios em intervalo customizado, presets (D6, D20, Mega-Sena) e estatísticas.",
      keywords: "numero aleatorio sorteio dado megasena 1 100",
    },
    {
      id: "shuffler",
      title: "Embaralhar & Equipes",
      tag: "Embaralhar aleatorio.py",
      icon: "🔀",
      desc: "Embaralhe listas, sorteie vencedores únicos ou divida participantes em equipes.",
      keywords: "embaralhar lista sortear equipes times grupos",
    },
    {
      id: "converter",
      title: "Conversor de Unidades",
      tag: "Novo",
      icon: "⚖️",
      desc: "Converta comprimento, massa, temperatura, armazenamento digital e tempo instantaneamente.",
      keywords: "converter unidades metro km celsius fahrenheit gb mb",
    },
    {
      id: "text",
      title: "Analisador de Texto",
      tag: "Novo",
      icon: "📝",
      desc: "Contagem de palavras, tempo de leitura, camelCase, snake_case, slugify e Base64.",
      keywords: "texto palavras caracteres base64 slug maiuscula minuscula",
    },
  ];

  const UNIT_CATEGORIES = {
    length: {
      mm: ["Milímetro (mm)", 0.001],
      cm: ["Centímetro (cm)", 0.01],
      m: ["Metro (m)", 1],
      km: ["Quilômetro (km)", 1000],
      in: ["Polegada (in)", 0.0254],
      ft: ["Pé (ft)", 0.3048],
      mi: ["Milha (mi)", 1609.344],
    },
    mass: {
      mg: ["Miligrama (mg)", 0.001],
      g: ["Grama (g)", 1],
      kg: ["Quilograma (kg)", 1000],
      t: ["Tonelada (t)", 1000000],
      oz: ["Onça (oz)", 28.349523125],
      lb: ["Libra (lb)", 453.59237],
    },
    temperature: {
      C: ["Celsius (°C)", 1],
      F: ["Fahrenheit (°F)", 1],
      K: ["Kelvin (K)", 1],
    },
    data: {
      B: ["Byte (B)", 1],
      KB: ["Kilobyte (KB)", 1024],
      MB: ["Megabyte (MB)", 1024 ** 2],
      GB: ["Gigabyte (GB)", 1024 ** 3],
      TB: ["Terabyte (TB)", 1024 ** 4],
    },
    time: {
      ms: ["Milissegundo (ms)", 0.001],
      s: ["Segundo (s)", 1],
      min: ["Minuto (min)", 60],
      h: ["Hora (h)", 3600],
      d: ["Dia (d)", 86400],
      wk: ["Semana (sem)", 604800],
    },
  };

  const WORDLIST_PT = [
    "aurora", "brisa", "cosmos", "delta", "eclipse", "farol", "galaxia", "horizonte",
    "ilha", "jade", "lagoa", "meteoro", "neblina", "oceano", "prisma", "quartzo",
    "raio", "safira", "trovao", "universo", "vento", "zenite", "acorde", "bussola",
    "cristal", "diamante", "esfera", "floresta", "granito", "harpa", "infinito", "jaspe",
  ];

  /* -------------------- Utilities -------------------- */

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  let toastTimer = null;
  function showToast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2400);
  }

  async function copyText(text, msg = "Copiado para a área de transferência!") {
    try {
      await navigator.clipboard.writeText(text);
      showToast(msg);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showToast(msg);
    }
  }

  function logActivity(tool, summary) {
    state.actionsCount += 1;
    $("#statActionsCount").textContent = String(state.actionsCount);
    const time = new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    state.activity.unshift({ tool, summary, time });
    if (state.activity.length > 15) state.activity.pop();
    renderActivity();
  }

  function renderActivity() {
    const list = $("#activityList");
    if (!state.activity.length) {
      list.innerHTML = `<li class="empty-state">Nenhuma operação executada nesta sessão ainda.</li>`;
      return;
    }
    list.innerHTML = state.activity
      .map(
        (item) => `
      <li class="activity-item">
        <span><strong>${escapeHtml(item.tool)}</strong> — ${escapeHtml(item.summary)}</span>
        <span class="muted mono">${item.time}</span>
      </li>`
      )
      .join("");
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* -------------------- API Bridge + Local Fallback -------------------- */

  async function checkBackend() {
    const badge = $("#engineBadge");
    const label = $("#engineText");
    if (window.location.protocol === "file:") {
      state.apiOnline = false;
      badge.classList.add("local");
      label.textContent = "Modo Local (Browser)";
      return;
    }
    try {
      const res = await fetch("/api/health", { method: "GET" });
      if (res.ok) {
        const data = await res.json();
        if (data.engine === "python") {
          state.apiOnline = true;
          badge.classList.add("online");
          label.textContent = `Python API v${data.version}`;
          return;
        }
      }
    } catch {
      // Fallback to local
    }
    state.apiOnline = false;
    badge.classList.add("local");
    label.textContent = "Modo Local (Browser)";
  }

  async function callApi(endpoint, payload, localFn) {
    if (state.apiOnline) {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro na API Python.");
      return data;
    }
    return localFn(payload);
  }

  /* -------------------- Local Implementations -------------------- */

  function localEvalCalc({ expression }) {
    const cleaned = String(expression || "")
      .trim()
      .replace(/×/g, "*")
      .replace(/÷/g, "/")
      .replace(/−/g, "-")
      .replace(/\^/g, "**")
      .replace(/π/g, "pi")
      .replace(/,/g, ".");
    if (!cleaned) throw new Error("Digite uma expressão para calcular.");
    if (!/^[0-9a-zA-Z+\-*/().%\s]+$/.test(cleaned)) {
      throw new Error("Caracteres não permitidos na expressão.");
    }
    const env = {
      sin: (x) => Math.sin((x * Math.PI) / 180),
      cos: (x) => Math.cos((x * Math.PI) / 180),
      tan: (x) => Math.tan((x * Math.PI) / 180),
      sqrt: Math.sqrt,
      abs: Math.abs,
      log: Math.log10,
      ln: Math.log,
      exp: Math.exp,
      fact: (n) => {
        const k = Math.trunc(n);
        if (k < 0 || k > 170) throw new Error("Fatorial fora dos limites.");
        let r = 1;
        for (let i = 2; i <= k; i++) r *= i;
        return r;
      },
      pi: Math.PI,
      e: Math.E,
    };
    const fn = new Function(...Object.keys(env), `"use strict"; return (${cleaned});`);
    const result = fn(...Object.values(env));
    if (typeof result !== "number" || !Number.isFinite(result)) {
      throw new Error("Resultado inválido ou divisão por zero.");
    }
    const formatted = Number.isInteger(result) ? String(result) : Number(result.toPrecision(10)).toString();
    return { expression: expression.trim(), result, formatted };
  }

  function formatComplex(re, im) {
    const r = Math.abs(re) < 1e-10 ? 0 : Number(re.toFixed(6));
    const i = Math.abs(im) < 1e-10 ? 0 : Number(im.toFixed(6));
    const fmt = (v) => (Number.isInteger(v) ? String(v) : Number(v.toPrecision(6)).toString());
    if (i === 0) return fmt(r);
    if (r === 0) return i === 1 ? "i" : i === -1 ? "-i" : `${fmt(i)}i`;
    const sign = i > 0 ? "+" : "-";
    const absI = Math.abs(i);
    return `${fmt(r)} ${sign} ${absI === 1 ? "i" : `${fmt(absI)}i`}`;
  }

  function localSolveQuadratic({ a, b, c }) {
    if (a === 0) {
      if (b === 0) throw new Error("Coeficientes 'a' e 'b' não podem ser ambos zero.");
      const root = -c / b;
      return {
        degree: 1,
        equation: `${b}x + ${c} = 0`,
        discriminant: null,
        nature: "Equação de 1º grau (1 raiz real)",
        roots: [{ real: root, imag: 0, formatted: formatComplex(root, 0) }],
        steps: [`${b}x = ${-c}`, `x = ${formatComplex(root, 0)}`],
        vertex: null,
      };
    }
    const delta = b * b - 4 * a * c;
    let r1, r2, nature;
    if (delta >= 0) {
      const sd = Math.sqrt(delta);
      r1 = { real: (-b + sd) / (2 * a), imag: 0 };
      r2 = { real: (-b - sd) / (2 * a), imag: 0 };
      nature = delta > 0 ? "Duas raízes reais distintas (Δ > 0)" : "Uma raiz real dupla (Δ = 0)";
    } else {
      const sd = Math.sqrt(-delta);
      r1 = { real: -b / (2 * a), imag: sd / (2 * a) };
      r2 = { real: -b / (2 * a), imag: -sd / (2 * a) };
      nature = "Duas raízes complexas conjugadas (Δ < 0)";
    }
    r1.formatted = formatComplex(r1.real, r1.imag);
    r2.formatted = formatComplex(r2.real, r2.imag);
    const vx = -b / (2 * a);
    const vy = a * vx * vx + b * vx + c;
    return {
      degree: 2,
      equation: `${a}x² + ${b}x + ${c} = 0`,
      discriminant: Number(delta.toFixed(6)),
      nature,
      roots: [r1, r2],
      steps: [
        `Δ = b² - 4ac = (${b})² - 4(${a})(${c}) = ${delta}`,
        `x = (-(${b}) ± √(${delta})) / (2 · ${a})`,
        `x₁ = ${r1.formatted}`,
        `x₂ = ${r2.formatted}`,
      ],
      vertex: { x: Number(vx.toFixed(6)), y: Number(vy.toFixed(6)) },
    };
  }

  function localComplexOps({ r1, i1, r2, i2 }) {
    const pack = (re, im) => ({
      real: Number(re.toFixed(6)),
      imag: Number(im.toFixed(6)),
      formatted: formatComplex(re, im),
      modulus: Number(Math.hypot(re, im).toFixed(6)),
      angle_deg: Number(((Math.atan2(im, re) * 180) / Math.PI).toFixed(2)),
    });
    const denom = r2 * r2 + i2 * i2;
    return {
      z1: pack(r1, i1),
      z2: pack(r2, i2),
      sum: pack(r1 + r2, i1 + i2),
      difference: pack(r1 - r2, i1 - i2),
      product: pack(r1 * r2 - i1 * i2, r1 * i2 + i1 * r2),
      quotient: denom === 0 ? null : pack((r1 * r2 + i1 * i2) / denom, (i1 * r2 - r1 * i2) / denom),
      conjugate_z1: pack(r1, -i1),
      conjugate_z2: pack(r2, -i2),
    };
  }

  function evalPasswordStrength(pwd) {
    let pool = 0;
    if (/[a-z]/.test(pwd)) pool += 26;
    if (/[A-Z]/.test(pwd)) pool += 26;
    if (/[0-9]/.test(pwd)) pool += 10;
    if (/[^a-zA-Z0-9]/.test(pwd)) pool += 32;
    const entropy = pool && pwd ? Number((pwd.length * Math.log2(pool)).toFixed(1)) : 0;
    let label = "Muito Forte";
    let score = 4;
    if (entropy < 36) { label = "Fraca"; score = 1; }
    else if (entropy < 56) { label = "Média"; score = 2; }
    else if (entropy < 80) { label = "Forte"; score = 3; }
    return { entropy_bits: entropy, label, score };
  }

  function secureRand(max) {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return arr[0] % max;
  }

  function localGeneratePassword(opts) {
    const ambiguous = new Set("0O1lI|`'\"");
    let groups = [];
    if (opts.use_lower) groups.push("abcdefghijklmnopqrstuvwxyz");
    if (opts.use_upper) groups.push("ABCDEFGHIJKLMNOPQRSTUVWXYZ");
    if (opts.use_digits) groups.push("0123456789");
    if (opts.use_symbols) groups.push("!@#$%^&*()-_=+[]{}|;:,.<>?");
    if (!groups.length) throw new Error("Selecione pelo menos um tipo de caractere.");
    if (opts.exclude_ambiguous) {
      groups = groups.map((g) => [...g].filter((c) => !ambiguous.has(c)).join("")).filter(Boolean);
    }
    const alpha = groups.join("");
    const passwords = [];
    for (let n = 0; n < (opts.count || 1); n++) {
      const chars = groups.slice(0, opts.length).map((g) => g[secureRand(g.length)]);
      while (chars.length < opts.length) chars.push(alpha[secureRand(alpha.length)]);
      for (let i = chars.length - 1; i > 0; i--) {
        const j = secureRand(i + 1);
        [chars[i], chars[j]] = [chars[j], chars[i]];
      }
      const pwd = chars.join("");
      passwords.push({ password: pwd, strength: evalPasswordStrength(pwd) });
    }
    return { passwords, length: opts.length };
  }

  function localGeneratePassphrase({ words, separator, include_number }) {
    const chosen = [];
    for (let i = 0; i < words; i++) {
      const w = WORDLIST_PT[secureRand(WORDLIST_PT.length)];
      chosen.push(w.charAt(0).toUpperCase() + w.slice(1));
    }
    if (include_number) chosen.push(String(secureRand(900) + 100));
    const password = chosen.join(separator);
    return { password, strength: evalPasswordStrength(password) };
  }

  function hslToHex(h, s, l) {
    h = ((h % 360) + 360) % 360;
    s = Math.max(0, Math.min(100, s)) / 100;
    l = Math.max(0, Math.min(100, l)) / 100;
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = l - c / 2;
    let r = 0, g = 0, b = 0;
    if (h < 60) [r, g, b] = [c, x, 0];
    else if (h < 120) [r, g, b] = [x, c, 0];
    else if (h < 180) [r, g, b] = [0, c, x];
    else if (h < 240) [r, g, b] = [0, x, c];
    else if (h < 300) [r, g, b] = [x, 0, c];
    else [r, g, b] = [c, 0, x];
    const toHex = (v) => Math.round((v + m) * 255).toString(16).padStart(2, "0").toUpperCase();
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  }

  function hexToRgb(hex) {
    const h = hex.replace("#", "");
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }

  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
    }
    return [Math.round(h), Math.round(s * 100), Math.round(l * 100)];
  }

  function describeColor(hex) {
    const [r, g, b] = hexToRgb(hex);
    const [h, s, l] = rgbToHsl(r, g, b);
    const lum = (c) => {
      const v = c / 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    };
    const L = 0.2126 * lum(r) + 0.7152 * lum(g) + 0.0722 * lum(b);
    const cw = Number(((1.05) / (L + 0.05)).toFixed(2));
    const cb = Number(((L + 0.05) / 0.05).toFixed(2));
    return {
      hex: hex.toUpperCase(),
      rgb: `rgb(${r}, ${g}, ${b})`,
      hsl: `hsl(${h}, ${s}%, ${l}%)`,
      contrast_white: cw,
      contrast_black: cb,
      recommended_text: cw >= cb ? "#FFFFFF" : "#0F172A",
    };
  }

  function localGeneratePalette({ mode, base_hex, count }) {
    let h, s, l;
    if (base_hex) {
      [h, s, l] = rgbToHsl(...hexToRgb(base_hex));
    } else {
      h = Math.floor(Math.random() * 360);
      s = 55 + Math.floor(Math.random() * 30);
      l = 42 + Math.floor(Math.random() * 18);
    }
    const hexes = [];
    for (let i = 0; i < count; i++) {
      if (mode === "monochromatic") {
        hexes.push(hslToHex(h, s, 22 + (i * 50) / Math.max(1, count - 1)));
      } else if (mode === "analogous") {
        hexes.push(hslToHex(h - 30 * Math.floor(count / 2) + i * 24, s, l + (i - Math.floor(count / 2)) * 5));
      } else if (mode === "complementary") {
        const offsets = [0, 0, 180, 180, 30, 210];
        const lShifts = [-14, 4, -10, 8, 12, -6];
        hexes.push(hslToHex(h + offsets[i % offsets.length], s, l + lShifts[i % lShifts.length]));
      } else if (mode === "triadic") {
        const offsets = [0, 120, 240, 0, 120, 240];
        const lShifts = [0, 0, 0, -15, 15, -12];
        hexes.push(hslToHex(h + offsets[i % offsets.length], s, l + lShifts[i % lShifts.length]));
      } else {
        hexes.push(hslToHex(Math.floor(Math.random() * 360), 52 + Math.floor(Math.random() * 36), 36 + Math.floor(Math.random() * 30)));
      }
    }
    const colors = hexes.map(describeColor);
    const css = `:root {\n${colors.map((c, idx) => `  --color-${idx + 1}: ${c.hex};`).join("\n")}\n}`;
    return { mode, colors, css };
  }

  function localGenerateNumbers({ min, max, quantity, unique, sort }) {
    let lo = Math.trunc(min), hi = Math.trunc(max);
    if (lo > hi) [lo, hi] = [hi, lo];
    const span = hi - lo + 1;
    if (unique && quantity > span) {
      throw new Error(`Não é possível gerar ${quantity} números únicos no intervalo [${lo}, ${hi}].`);
    }
    let numbers = [];
    if (unique) {
      const pool = Array.from({ length: span }, (_, i) => lo + i);
      for (let i = 0; i < quantity; i++) {
        const j = i + Math.floor(Math.random() * (pool.length - i));
        [pool[i], pool[j]] = [pool[j], pool[i]];
        numbers.push(pool[i]);
      }
    } else {
      for (let i = 0; i < quantity; i++) {
        numbers.push(lo + Math.floor(Math.random() * span));
      }
    }
    if (sort) numbers.sort((a, b) => a - b);
    const sum = numbers.reduce((a, b) => a + b, 0);
    return {
      numbers,
      min: Math.min(...numbers),
      max: Math.max(...numbers),
      sum,
      average: Number((sum / numbers.length).toFixed(2)),
    };
  }

  function localShuffle({ items }) {
    const arr = [...items];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return { result: arr };
  }

  function localPick({ items, count }) {
    const shuffled = localShuffle({ items }).result;
    return { picked: shuffled.slice(0, Math.min(count, shuffled.length)) };
  }

  function localTeams({ items, num_teams }) {
    const n = Math.max(2, Math.min(items.length, num_teams));
    const shuffled = localShuffle({ items }).result;
    const teams = Array.from({ length: n }, (_, i) => ({ name: `Equipe ${i + 1}`, members: [] }));
    shuffled.forEach((item, idx) => teams[idx % n].members.push(item));
    return { teams };
  }

  function localConvert({ category, value, from_unit, to_unit }) {
    const val = Number(value);
    let result;
    if (category === "temperature") {
      let c = val;
      if (from_unit === "F") c = ((val - 32) * 5) / 9;
      else if (from_unit === "K") c = val - 273.15;
      result = to_unit === "C" ? c : to_unit === "F" ? (c * 9) / 5 + 32 : c + 273.15;
    } else {
      const units = UNIT_CATEGORIES[category];
      result = (val * units[from_unit][1]) / units[to_unit][1];
    }
    return { result, formatted: Number(result.toPrecision(8)).toString() };
  }

  function localAnalyzeText({ text }) {
    const words = text.match(/[\p{L}\p{N}_]+/gu) || [];
    const lines = text ? text.split(/\r?\n/) : [];
    const noSpace = text.replace(/\s/g, "").length;
    return {
      characters: text.length,
      characters_no_spaces: noSpace,
      words: words.length,
      lines: lines.length,
      reading_time_sec: words.length ? Math.round((words.length / 200) * 60) : 0,
    };
  }

  function localTransformText({ text, action }) {
    const words = text.match(/[A-Za-zÀ-ÿ0-9]+/g) || [];
    let result = text;
    if (action === "upper") result = text.toUpperCase();
    else if (action === "lower") result = text.toLowerCase();
    else if (action === "title") result = text.replace(/\S+/g, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase());
    else if (action === "snake") result = words.map((w) => w.toLowerCase()).join("_");
    else if (action === "camel") result = words.length ? words[0].toLowerCase() + words.slice(1).map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase()).join("") : "";
    else if (action === "slug") {
      result = text.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase();
    } else if (action === "reverse") result = [...text].reverse().join("");
    else if (action === "base64_encode") result = btoa(unescape(encodeURIComponent(text)));
    else if (action === "base64_decode") {
      try {
        result = decodeURIComponent(escape(atob(text.trim())));
      } catch {
        throw new Error("Texto Base64 inválido.");
      }
    }
    return { result };
  }

  /* -------------------- Navigation & Theme -------------------- */

  function switchView(viewId) {
    $$(".view").forEach((v) => v.classList.toggle("active", v.id === `view-${viewId}`));
    $$(".nav-item").forEach((n) => n.classList.toggle("active", n.dataset.view === viewId));
    $("#sidebar").classList.remove("open");
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function renderDashboardCards(filter = "") {
    const q = filter.trim().toLowerCase();
    const grid = $("#dashboardToolGrid");
    const filtered = TOOLS_META.filter(
      (t) => !q || t.title.toLowerCase().includes(q) || t.desc.toLowerCase().includes(q) || t.keywords.includes(q)
    );
    grid.innerHTML = filtered
      .map(
        (t) => `
      <button class="tool-card" data-open-tool="${t.id}">
        <div class="tool-card-top">
          <div class="tool-icon">${t.icon}</div>
          <span class="tool-tag">${escapeHtml(t.tag)}</span>
        </div>
        <h3>${escapeHtml(t.title)}</h3>
        <p>${escapeHtml(t.desc)}</p>
      </button>`
      )
      .join("");
    grid.querySelectorAll("[data-open-tool]").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.openTool));
    });
  }

  function initTheme() {
    const saved = localStorage.getItem("pytoolkit-theme") || "dark";
    applyTheme(saved);
    $("#themeToggle").addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(next);
      localStorage.setItem("pytoolkit-theme", next);
    });
  }

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    $("#themeIconSun").classList.toggle("hidden", theme === "light");
    $("#themeIconMoon").classList.toggle("hidden", theme === "dark");
  }

  /* -------------------- Tool 1: Calculator -------------------- */

  function initCalculator() {
    const input = $("#calcInput");
    const preview = $("#calcExprPreview");

    async function runCalc() {
      const expr = input.value.trim();
      if (!expr) return;
      try {
        const res = await callApi("/api/calculator/eval", { expression: expr }, localEvalCalc);
        preview.textContent = `${res.expression} =`;
        input.value = res.formatted;
        state.calcHistory.unshift({ expr: res.expression, result: res.formatted });
        if (state.calcHistory.length > 20) state.calcHistory.pop();
        renderCalcHistory();
        logActivity("Calculadora", `${res.expression} = ${res.formatted}`);
      } catch (err) {
        showToast(err.message);
      }
    }

    function renderCalcHistory() {
      const list = $("#calcHistoryList");
      if (!state.calcHistory.length) {
        list.innerHTML = `<li class="empty-state">Os resultados aparecerão aqui. Clique em um item para reutilizar.</li>`;
        return;
      }
      list.innerHTML = state.calcHistory
        .map(
          (item) => `
        <li class="history-item" data-expr="${escapeHtml(item.expr)}">
          <span class="mono muted">${escapeHtml(item.expr)}</span>
          <strong class="mono">${escapeHtml(item.result)}</strong>
        </li>`
        )
        .join("");
      list.querySelectorAll(".history-item").forEach((li) => {
        li.addEventListener("click", () => {
          input.value = li.dataset.expr;
          input.focus();
        });
      });
    }

    $$("#view-calculator .calc-key").forEach((key) => {
      key.addEventListener("click", () => {
        if (key.dataset.insert) {
          input.value += key.dataset.insert;
          input.focus();
        } else if (key.dataset.action === "clear") {
          input.value = "";
          preview.innerHTML = "&nbsp;";
        } else if (key.dataset.action === "backspace") {
          input.value = input.value.slice(0, -1);
        } else if (key.dataset.action === "eval") {
          runCalc();
        }
      });
    });

    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        runCalc();
      }
    });

    $("#clearCalcHistory").addEventListener("click", () => {
      state.calcHistory = [];
      renderCalcHistory();
    });
  }

  /* -------------------- Tool 2: Polynomial & Complex -------------------- */

  function renderPolyPlot(a, b, c, data) {
    const wrap = $("#polyPlotWrap");
    const label = $("#polyPlotLabel");
    const hasComplexRoots = data.roots.some((r) => Math.abs(r.imag) > 1e-9);

    if (hasComplexRoots) {
      label.textContent = "Plano Complexo (Argand-Gauss)";
      const maxCoord = Math.max(4, ...data.roots.map((r) => Math.max(Math.abs(r.real), Math.abs(r.imag)))) * 1.35;
      const mapX = (x) => 180 + (x / maxCoord) * 140;
      const mapY = (y) => 145 - (y / maxCoord) * 115;

      const points = data.roots
        .map(
          (r, i) => `
          <line x1="180" y1="145" x2="${mapX(r.real)}" y2="${mapY(r.imag)}" stroke="#6366f1" stroke-width="2" stroke-dasharray="4 3" />
          <circle cx="${mapX(r.real)}" cy="${mapY(r.imag)}" r="6" fill="#06b6d4" stroke="#fff" stroke-width="2" />
          <text x="${mapX(r.real) + 10}" y="${mapY(r.imag) - 6}" fill="#f1f5f9" font-size="11" font-family="JetBrains Mono">x${i + 1}: ${escapeHtml(r.formatted)}</text>`
        )
        .join("");

      wrap.innerHTML = `
        <svg viewBox="0 0 360 290">
          <line x1="20" y1="145" x2="340" y2="145" stroke="rgba(148,163,184,0.35)" stroke-width="1.2" />
          <line x1="180" y1="15" x2="180" y2="275" stroke="rgba(148,163,184,0.35)" stroke-width="1.2" />
          <text x="320" y="138" fill="#94a3b8" font-size="11">Re</text>
          <text x="188" y="28" fill="#94a3b8" font-size="11">Im</text>
          ${points}
        </svg>`;
      return;
    }

    label.textContent = "Gráfico da Função f(x) = ax² + bx + c";
    const vx = data.vertex ? data.vertex.x : 0;
    const spanX = 8;
    const xs = [];
    const ys = [];
    for (let i = 0; i <= 80; i++) {
      const x = vx - spanX + (i / 80) * (2 * spanX);
      const y = a * x * x + b * x + c;
      xs.push(x);
      ys.push(y);
    }
    const minY = Math.min(...ys, -2);
    const maxY = Math.max(...ys, 2);
    const rangeY = Math.max(1, maxY - minY);
    const mapX = (x) => 30 + ((x - (vx - spanX)) / (2 * spanX)) * 300;
    const mapY = (y) => 260 - ((y - minY) / rangeY) * 230;
    const pathD = xs.map((x, idx) => `${idx === 0 ? "M" : "L"}${mapX(x).toFixed(1)},${mapY(ys[idx]).toFixed(1)}`).join(" ");
    const zeroY = mapY(0);
    const zeroX = mapX(0);

    const rootDots = data.roots
      .map(
        (r) => `<circle cx="${mapX(r.real).toFixed(1)}" cy="${zeroY.toFixed(1)}" r="5.5" fill="#10b981" stroke="#fff" stroke-width="2" />`
      )
      .join("");

    wrap.innerHTML = `
      <svg viewBox="0 0 360 290">
        ${zeroY >= 15 && zeroY <= 275 ? `<line x1="20" y1="${zeroY.toFixed(1)}" x2="340" y2="${zeroY.toFixed(1)}" stroke="rgba(148,163,184,0.35)" stroke-width="1.2" />` : ""}
        ${zeroX >= 20 && zeroX <= 340 ? `<line x1="${zeroX.toFixed(1)}" y1="15" x2="${zeroX.toFixed(1)}" y2="275" stroke="rgba(148,163,184,0.35)" stroke-width="1.2" />` : ""}
        <path d="${pathD}" fill="none" stroke="#6366f1" stroke-width="2.6" />
        ${rootDots}
      </svg>`;
  }

  function initPolynomial() {
    async function solve() {
      const a = Number($("#polyA").value);
      const b = Number($("#polyB").value);
      const c = Number($("#polyC").value);
      try {
        const res = await callApi("/api/polynomial/quadratic", { a, b, c }, localSolveQuadratic);
        $("#polyResultBox").innerHTML = `
          <div><strong>${escapeHtml(res.equation)}</strong></div>
          <div class="muted">${escapeHtml(res.nature)}</div>
          <div class="root-pills">
            ${res.roots.map((r, i) => `<span class="root-pill">x${i + 1} = ${escapeHtml(r.formatted)}</span>`).join("")}
          </div>
          <ul class="steps-list">
            ${res.steps.map((s) => `<li>• ${escapeHtml(s)}</li>`).join("")}
          </ul>`;
        renderPolyPlot(a, b, c, res);
        logActivity("Polinômios", `${res.equation} → ${res.roots.map((r) => r.formatted).join(", ")}`);
      } catch (err) {
        showToast(err.message);
      }
    }

    async function calcComplex() {
      const payload = {
        r1: Number($("#z1Real").value),
        i1: Number($("#z1Imag").value),
        r2: Number($("#z2Real").value),
        i2: Number($("#z2Imag").value),
      };
      try {
        const res = await callApi("/api/polynomial/complex", payload, localComplexOps);
        const cards = [
          ["Soma (z₁ + z₂)", res.sum.formatted],
          ["Diferença (z₁ − z₂)", res.difference.formatted],
          ["Produto (z₁ · z₂)", res.product.formatted],
          ["Divisão (z₁ ÷ z₂)", res.quotient ? res.quotient.formatted : "Indefinido (z₂ = 0)"],
          ["Módulo |z₁| e Ângulo", `${res.z1.modulus} ∠ ${res.z1.angle_deg}°`],
          ["Conjugado z̄₁", res.conjugate_z1.formatted],
        ];
        $("#complexResultsGrid").innerHTML = cards
          .map(([label, val]) => `<div class="complex-card"><span>${label}</span><strong>${escapeHtml(val)}</strong></div>`)
          .join("");
        logActivity("Complexos", `(${res.z1.formatted}) & (${res.z2.formatted})`);
      } catch (err) {
        showToast(err.message);
      }
    }

    $("#solvePolyBtn").addEventListener("click", solve);
    $("#polyPresetOriginal").addEventListener("click", () => {
      $("#polyA").value = 1;
      $("#polyB").value = 2;
      $("#polyC").value = 10;
      solve();
    });
    $("#calcComplexBtn").addEventListener("click", calcComplex);

    solve();
    calcComplex();
  }

  /* -------------------- Tool 3: Password Generator -------------------- */

  function initPassword() {
    const lengthInput = $("#pwdLength");
    const wordsInput = $("#phraseWords");

    lengthInput.addEventListener("input", () => {
      $("#pwdLengthVal").textContent = lengthInput.value;
    });
    wordsInput.addEventListener("input", () => {
      $("#phraseWordsVal").textContent = wordsInput.value;
    });

    $$("[data-pwd-tab]").forEach((tab) => {
      tab.addEventListener("click", () => {
        state.pwdMode = tab.dataset.pwdTab;
        $$("[data-pwd-tab]").forEach((t) => t.classList.toggle("active", t === tab));
        $("#pwdStandardControls").classList.toggle("hidden", state.pwdMode !== "standard");
        $("#pwdPhraseControls").classList.toggle("hidden", state.pwdMode !== "passphrase");
        generate();
      });
    });

    function updateStrength(strength) {
      const colors = { 1: "#ef4444", 2: "#f59e0b", 3: "#06b6d4", 4: "#10b981" };
      const fill = $("#strengthFill");
      fill.style.width = `${strength.score * 25}%`;
      fill.style.background = colors[strength.score] || "#6366f1";
      $("#strengthLabel").textContent = `Força: ${strength.label}`;
      $("#strengthEntropy").textContent = `${strength.entropy_bits} bits`;
    }

    async function generate() {
      try {
        if (state.pwdMode === "standard") {
          const payload = {
            length: Number(lengthInput.value),
            use_upper: $("#pwdUpper").checked,
            use_lower: $("#pwdLower").checked,
            use_digits: $("#pwdDigits").checked,
            use_symbols: $("#pwdSymbols").checked,
            exclude_ambiguous: $("#pwdNoAmbiguous").checked,
            count: Math.max(1, Math.min(10, Number($("#pwdBatchCount").value) || 1)),
          };
          const res = await callApi("/api/password/generate", payload, localGeneratePassword);
          const first = res.passwords[0];
          $("#passwordOutput").textContent = first.password;
          updateStrength(first.strength);

          const batchEl = $("#pwdBatchList");
          if (res.passwords.length > 1) {
            batchEl.classList.remove("hidden");
            batchEl.innerHTML = res.passwords
              .map(
                (p) => `
              <div class="batch-item">
                <span class="mono">${escapeHtml(p.password)}</span>
                <button class="btn btn-ghost btn-sm" data-copy="${escapeHtml(p.password)}">Copiar</button>
              </div>`
              )
              .join("");
            batchEl.querySelectorAll("[data-copy]").forEach((btn) => {
              btn.addEventListener("click", () => copyText(btn.dataset.copy));
            });
          } else {
            batchEl.classList.add("hidden");
          }
          logActivity("Senhas", `${res.passwords.length} senha(s) de ${payload.length} caracteres`);
        } else {
          const payload = {
            words: Number(wordsInput.value),
            separator: $("#phraseSep").value,
            include_number: $("#phraseNum").checked,
          };
          const res = await callApi("/api/password/passphrase", payload, localGeneratePassphrase);
          $("#passwordOutput").textContent = res.password;
          $("#pwdBatchList").classList.add("hidden");
          updateStrength(res.strength);
          logActivity("Senhas", `Frase-senha de ${payload.words} palavras`);
        }
      } catch (err) {
        showToast(err.message);
      }
    }

    $("#generatePasswordBtn").addEventListener("click", generate);
    $("#copyPasswordBtn").addEventListener("click", () => copyText($("#passwordOutput").textContent, "Senha copiada!"));
    generate();
  }

  /* -------------------- Tool 4: Color Palette -------------------- */

  function initColors() {
    async function generate() {
      const count = Number($("#paletteCount").value);
      const payload = {
        mode: $("#paletteMode").value,
        base_hex: $("#useBaseColor").checked ? $("#paletteBaseColor").value : null,
        count,
      };
      const res = await callApi("/api/colors/palette", payload, localGeneratePalette);
      const merged = res.colors.map((c, idx) => state.lockedSwatches[idx] || c);
      state.currentPalette = merged;
      renderPalette(merged);
      logActivity("Paletas", `Paleta ${payload.mode} com ${count} cores`);
    }

    function renderPalette(colors) {
      const grid = $("#paletteGrid");
      grid.innerHTML = colors
        .map((c, idx) => {
          const locked = Boolean(state.lockedSwatches[idx]);
          return `
          <div class="swatch">
            <div class="swatch-color" style="background:${c.hex}; color:${c.recommended_text};" data-copy-hex="${c.hex}">
              <button class="swatch-lock" data-lock-idx="${idx}" title="Bloquear/desbloquear cor">${locked ? "🔒 Fixa" : "🔓 Livre"}</button>
              <span class="swatch-hex">${c.hex}</span>
            </div>
            <div class="swatch-meta mono">
              <span>${c.rgb}</span>
              <span>${c.hsl}</span>
              <span>Contraste W:${c.contrast_white} / B:${c.contrast_black}</span>
            </div>
          </div>`;
        })
        .join("");

      grid.querySelectorAll("[data-copy-hex]").forEach((el) => {
        el.addEventListener("click", (e) => {
          if (e.target.closest("[data-lock-idx]")) return;
          copyText(el.dataset.copyHex, `Cor ${el.dataset.copyHex} copiada!`);
        });
      });

      grid.querySelectorAll("[data-lock-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.lockIdx);
          if (state.lockedSwatches[idx]) delete state.lockedSwatches[idx];
          else state.lockedSwatches[idx] = state.currentPalette[idx];
          renderPalette(state.currentPalette);
        });
      });

      const css = `:root {\n${colors.map((c, i) => `  --color-${i + 1}: ${c.hex};`).join("\n")}\n}`;
      $("#paletteCssPreview").textContent = css;
    }

    $("#generatePaletteBtn").addEventListener("click", generate);
    $("#paletteMode").addEventListener("change", generate);
    $("#paletteCount").addEventListener("change", () => {
      state.lockedSwatches = {};
      generate();
    });
    $("#copyCssVarsBtn").addEventListener("click", () => copyText($("#paletteCssPreview").textContent, "Variáveis CSS copiadas!"));

    generate();
  }

  /* -------------------- Tool 5: Random Numbers -------------------- */

  function initRandomNumbers() {
    async function generate() {
      const payload = {
        min: Number($("#rngMin").value),
        max: Number($("#rngMax").value),
        quantity: Number($("#rngQty").value),
        unique: $("#rngUnique").checked,
        sort: $("#rngSort").checked,
      };
      try {
        const res = await callApi("/api/random/numbers", payload, localGenerateNumbers);
        $("#rngBalls").innerHTML = res.numbers.map((n) => `<div class="rng-ball">${n}</div>`).join("");
        $("#rngStats").innerHTML = `
          <span>Mín: <strong>${res.min}</strong></span>
          <span>Máx: <strong>${res.max}</strong></span>
          <span>Soma: <strong>${res.sum}</strong></span>
          <span>Média: <strong>${res.average}</strong></span>`;
        logActivity("Números Aleatórios", `Sorteado(s): ${res.numbers.slice(0, 6).join(", ")}${res.numbers.length > 6 ? "..." : ""}`);
      } catch (err) {
        showToast(err.message);
      }
    }

    $$("[data-rng-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [min, max, qty, unique] = btn.dataset.rngPreset.split(",");
        $("#rngMin").value = min;
        $("#rngMax").value = max;
        $("#rngQty").value = qty;
        $("#rngUnique").checked = unique === "true";
        $("#rngSort").checked = unique === "true";
        generate();
      });
    });

    $("#generateRngBtn").addEventListener("click", generate);
    generate();
  }

  /* -------------------- Tool 6: Shuffler -------------------- */

  function initShuffler() {
    const input = $("#shufflerInput");
    const output = $("#shufflerOutput");
    const title = $("#shufflerResultTitle");

    const getItems = () =>
      input.value
        .split(/[\n,;]+/)
        .map((s) => s.trim())
        .filter(Boolean);

    const PRESETS = {
      frutas: "Maçã\nBanana\nCereja\nTâmara\nFigo\nManga\nUva",
      nomes: "Ana\nBruno\nCarla\nDiego\nEduarda\nFelipe\nGabriel\nHelena",
    };

    $$("[data-list-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        input.value = PRESETS[btn.dataset.listPreset] || "";
      });
    });

    $("#btnShuffle").addEventListener("click", async () => {
      const items = getItems();
      if (!items.length) return showToast("Informe pelo menos um item.");
      try {
        const res = await callApi("/api/shuffler/shuffle", { items }, localShuffle);
        title.textContent = `Lista Embaralhada (${res.result.length} itens)`;
        state.lastShufflerText = res.result.join("\n");
        output.innerHTML = res.result
          .map((item, i) => `<div class="shuffler-list-item"><span class="shuffler-idx">${i + 1}</span><span>${escapeHtml(item)}</span></div>`)
          .join("");
        logActivity("Embaralhador", `Lista de ${res.result.length} itens embaralhada`);
      } catch (err) {
        showToast(err.message);
      }
    });

    $("#btnPick").addEventListener("click", async () => {
      const items = getItems();
      const count = Number($("#pickCount").value) || 1;
      if (!items.length) return showToast("Informe pelo menos um item.");
      try {
        const res = await callApi("/api/shuffler/pick", { items, count, unique: true }, localPick);
        title.textContent = `Sorteado(s) (${res.picked.length})`;
        state.lastShufflerText = res.picked.join("\n");
        output.innerHTML = res.picked
          .map((item, i) => `<div class="shuffler-list-item"><span class="shuffler-idx">★</span><strong>${escapeHtml(item)}</strong></div>`)
          .join("");
        logActivity("Embaralhador", `Sorteado: ${res.picked.join(", ")}`);
      } catch (err) {
        showToast(err.message);
      }
    });

    $("#btnTeams").addEventListener("click", async () => {
      const items = getItems();
      const num_teams = Number($("#teamCount").value) || 2;
      if (items.length < 2) return showToast("Informe pelo menos 2 itens para dividir em equipes.");
      try {
        const res = await callApi("/api/shuffler/teams", { items, num_teams }, localTeams);
        title.textContent = `${res.teams.length} Equipes Formadas`;
        state.lastShufflerText = res.teams.map((t) => `${t.name}: ${t.members.join(", ")}`).join("\n");
        output.innerHTML = res.teams
          .map(
            (t) => `
          <div class="team-card">
            <h4>${escapeHtml(t.name)}</h4>
            <div class="team-tags">${t.members.map((m) => `<span class="team-tag">${escapeHtml(m)}</span>`).join("")}</div>
          </div>`
          )
          .join("");
        logActivity("Embaralhador", `${res.teams.length} equipes criadas`);
      } catch (err) {
        showToast(err.message);
      }
    });

    $("#copyShufflerBtn").addEventListener("click", () => {
      if (!state.lastShufflerText) return showToast("Nada para copiar ainda.");
      copyText(state.lastShufflerText);
    });
  }

  /* -------------------- Tool 7: Unit Converter -------------------- */

  function initConverter() {
    const fromSel = $("#convFrom");
    const toSel = $("#convTo");
    const input = $("#convInput");
    const output = $("#convOutput");

    function populateUnits(cat) {
      const entries = Object.entries(UNIT_CATEGORIES[cat]);
      const opts = entries.map(([k, [label]]) => `<option value="${k}">${label}</option>`).join("");
      fromSel.innerHTML = opts;
      toSel.innerHTML = opts;
      if (entries.length > 1) {
        fromSel.selectedIndex = cat === "length" ? 2 : 0;
        toSel.selectedIndex = cat === "length" ? 3 : 1;
      }
      convert();
    }

    async function convert() {
      const val = Number(input.value);
      if (Number.isNaN(val)) {
        output.value = "";
        return;
      }
      const payload = {
        category: state.convCategory,
        value: val,
        from_unit: fromSel.value,
        to_unit: toSel.value,
      };
      try {
        const res = await callApi("/api/converter/convert", payload, localConvert);
        output.value = res.formatted;
      } catch (err) {
        output.value = "Erro";
      }
    }

    $$("#converterTabs .tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        state.convCategory = tab.dataset.cat;
        $$("#converterTabs .tab").forEach((t) => t.classList.toggle("active", t === tab));
        populateUnits(state.convCategory);
      });
    });

    input.addEventListener("input", convert);
    fromSel.addEventListener("change", convert);
    toSel.addEventListener("change", convert);
    $("#convSwapBtn").addEventListener("click", () => {
      const tmp = fromSel.value;
      fromSel.value = toSel.value;
      toSel.value = tmp;
      convert();
    });

    populateUnits(state.convCategory);
  }

  /* -------------------- Tool 8: Text Analyzer -------------------- */

  function initTextTools() {
    const ta = $("#textToolInput");

    async function analyze() {
      const res = await callApi("/api/text/analyze", { text: ta.value }, localAnalyzeText);
      $("#mWords").textContent = String(res.words);
      $("#mChars").textContent = String(res.characters);
      $("#mNoSpace").textContent = String(res.characters_no_spaces);
      $("#mLines").textContent = String(res.lines);
      $("#mRead").textContent = `${res.reading_time_sec}s`;
    }

    ta.addEventListener("input", analyze);

    $$("[data-text-action]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        if (!ta.value) return showToast("Digite algum texto primeiro.");
        try {
          const res = await callApi("/api/text/transform", { text: ta.value, action: btn.dataset.textAction }, localTransformText);
          ta.value = res.result;
          analyze();
          logActivity("Texto", `Transformação: ${btn.textContent}`);
        } catch (err) {
          showToast(err.message);
        }
      });
    });

    $("#copyTextToolBtn").addEventListener("click", () => {
      if (!ta.value) return showToast("Campo de texto vazio.");
      copyText(ta.value, "Texto copiado!");
    });

    analyze();
  }

  /* -------------------- Bootstrap -------------------- */

  function init() {
    initTheme();
    renderDashboardCards();
    checkBackend();

    $$(".nav-item").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.view));
    });

    $("#mobileMenuBtn").addEventListener("click", () => {
      $("#sidebar").classList.toggle("open");
    });

    $("#globalSearch").addEventListener("input", (e) => {
      const q = e.target.value;
      switchView("dashboard");
      renderDashboardCards(q);
    });

    $("#clearActivityBtn").addEventListener("click", () => {
      state.activity = [];
      renderActivity();
    });

    initCalculator();
    initPolynomial();
    initPassword();
    initColors();
    initRandomNumbers();
    initShuffler();
    initConverter();
    initTextTools();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
