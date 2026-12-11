import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

function findMatchingBraceEnd(str: string, openBraceIdx: number): number {
  let depth = 0;
  for (let i = openBraceIdx; i < str.length; i++) {
    const ch = str[i];
    if (ch === '{') {
      depth++;
    } else if (ch === '}') {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function hexToRgbTuple(hex: string): [number, number, number] | null {
  const clean = hex.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ];
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ];
  }
  return null;
}

/**
 * Smart TV & Legacy Chromium (Chromium 64–110 / Safari 12–16.3) CSS Compatibility Plugin.
 *
 * Tailwind CSS v4 wraps its theme (`--spacing`, colors, fonts), base reset, and utility classes
 * inside `@layer`, uses logical properties (`padding-inline`, `margin-block`), CSS Color 4
 * `color-mix(in oklab, ...)` / `in oklab` gradients, `100dvh`, and `:where()` selectors.
 *
 * On older Smart TV WebViews (Samsung Tizen, LG webOS, ViewSonic ViewBoard, older Android TV)
 * and older iOS Safari, unsupported `@layer`, `color-mix()`, `in oklab`, and `dvh` rules are
 * dropped completely by the CSS parser. This plugin compiles them down to universal CSS.
 */
export function transformCssForSmartTvCompatibility(inputCss: string): string {
  let out = inputCss;

  // Build lookup table of CSS color custom properties (`--color-amber-200: #fee685`, etc.)
  const colorVarHexMap: Record<string, string> = {
    '--color-white': '#ffffff',
    '--color-black': '#000000',
  };
  const varDefRegex = /(--color-[a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{3,6})\b/g;
  let varMatch: RegExpExecArray | null;
  while ((varMatch = varDefRegex.exec(out)) !== null) {
    colorVarHexMap[varMatch[1]] = varMatch[2];
  }

  // 1. Remove standalone @layer declaration statements (e.g. `@layer components;`)
  out = out.replace(/@layer\s+[a-zA-Z0-9_.,\s-]+;/g, '');

  // 2. Unwrap all `@layer <name> { ... }` blocks in cascade order
  while (true) {
    const match = /@layer(\s+[a-zA-Z0-9_.-]+)?\s*\{/.exec(out);
    if (!match) break;
    const openIdx = match.index + match[0].length - 1;
    const closeIdx = findMatchingBraceEnd(out, openIdx);
    if (closeIdx === -1) break;
    const inner = out.slice(openIdx + 1, closeIdx);
    out = out.slice(0, match.index) + inner + out.slice(closeIdx + 1);
  }

  // 3. Unwrap Tailwind v4's `@supports (((-webkit-hyphens:none)) ...)` wrapper around `--tw-*` initializers
  while (true) {
    const match = /@supports\s*\(\(\(-webkit-hyphens:none\)\)[^\{]+\{/.exec(out);
    if (!match) break;
    const openIdx = match.index + match[0].length - 1;
    const closeIdx = findMatchingBraceEnd(out, openIdx);
    if (closeIdx === -1) break;
    const inner = out.slice(openIdx + 1, closeIdx);
    out = out.slice(0, match.index) + inner + out.slice(closeIdx + 1);
  }

  // 4. Normalize `:where()` / `:is()` selectors for Chromium < 88 / Safari < 14
  out = out.replace(/:is\(:where\(\.group\):hover\s+([^)]+)\)/g, '.group:hover $1');
  out = out.replace(/:where\((\.[^()>]+>:not\(:last-child\))\)/g, '$1');
  out = out.replace(/abbr:where\(\[title\]\)/g, 'abbr[title]');
  out = out.replace(
    /\[hidden\]:where\(:not\(\[hidden=['"]?until-found['"]?\]\)\)/g,
    '[hidden]:not([hidden=until-found])'
  );
  out = out.replace(
    /input:where\(\[type=['"]?button['"]?\],\[type=['"]?reset['"]?\],\[type=['"]?submit['"]?\]\)/g,
    'input[type=button],input[type=reset],input[type=submit]'
  );

  // 5. Expand logical shorthands (`padding-inline`, `padding-block`, `margin-inline`, `margin-block`, `inset-inline`, `inset-block`) for Chromium < 87
  out = out.replace(/padding-inline:([^;\}]+)/g, 'padding-left:$1;padding-right:$1');
  out = out.replace(/padding-block:([^;\}]+)/g, 'padding-top:$1;padding-bottom:$1');
  out = out.replace(/margin-inline:([^;\}]+)/g, 'margin-left:$1;margin-right:$1');
  out = out.replace(/margin-block:([^;\}]+)/g, 'margin-top:$1;margin-bottom:$1');
  out = out.replace(/inset-inline:([^;\}]+)/g, 'left:$1;right:$1');
  out = out.replace(/inset-block:([^;\}]+)/g, 'top:$1;bottom:$1');
  out = out.replace(/margin-inline-start:([^;\}]+)/g, 'margin-left:$1');
  out = out.replace(/margin-inline-end:([^;\}]+)/g, 'margin-right:$1');
  out = out.replace(/margin-block-start:([^;\}]+)/g, 'margin-top:$1');
  out = out.replace(/margin-block-end:([^;\}]+)/g, 'margin-bottom:$1');
  out = out.replace(/padding-inline-start:([^;\}]+)/g, 'padding-left:$1');
  out = out.replace(/padding-inline-end:([^;\}]+)/g, 'padding-right:$1');
  out = out.replace(/padding-block-start:([^;\}]+)/g, 'padding-top:$1');
  out = out.replace(/padding-block-end:([^;\}]+)/g, 'padding-bottom:$1');

  // 6. Add standard `transform:` fallbacks before individual CSS `translate`, `scale`, `rotate` properties (Chromium < 104)
  out = out.replace(
    /([\{;])translate:var\(--tw-translate-x\)\s+var\(--tw-translate-y\)/g,
    '$1transform:translate(var(--tw-translate-x),var(--tw-translate-y));translate:var(--tw-translate-x) var(--tw-translate-y)'
  );
  out = out.replace(
    /([\{;])scale:var\(--tw-scale-x\)\s+var\(--tw-scale-y\)/g,
    '$1transform:scale(var(--tw-scale-x),var(--tw-scale-y));scale:var(--tw-scale-x) var(--tw-scale-y)'
  );
  out = out.replace(/([\{;])scale:([0-9.]+)/g, '$1transform:scale($2);scale:$2');
  out = out.replace(/([\{;])rotate:(-?[0-9.]+deg)/g, '$1transform:rotate($2);rotate:$2');

  // 7. Remove `@supports (background-image:linear-gradient(in lab, red, red)){...}`,
  // `@supports (color:lab(0% 0 0)){...}`, and `@supports (color:color-mix(in lab, red, red)){...}`
  while (true) {
    const match =
      /@supports\s*\((?:background-image:linear-gradient\(in\s+lab|color:lab\(0%\s+0\s+0\)|color:color-mix\(in\s+lab)[^\{]*\{/.exec(
        out
      );
    if (!match) break;
    const openIdx = match.index + match[0].length - 1;
    const closeIdx = findMatchingBraceEnd(out, openIdx);
    if (closeIdx === -1) break;
    out = out.slice(0, match.index) + out.slice(closeIdx + 1);
  }

  // 8. Strip CSS Color 4 ` in oklab` / ` in oklch` / ` in lab` / ` in lch` from gradient directions
  out = out.replace(
    /(--tw-gradient-position\s*:\s*[^;\}]+?)\s+in\s+(?:oklab|oklch|lab|lch|srgb|hsl)\b/gi,
    '$1'
  );
  out = out.replace(
    /(linear-gradient\(\s*to\s+[a-z\s]+?)\s+in\s+(?:oklab|oklch|lab|lch|srgb|hsl)\b/gi,
    '$1'
  );

  // 9. Ensure 2-stop gradients (`from-* to-*` without `via-*`) resolve directly without `@property`
  out = out.replace(
    /--tw-gradient-via-stops:initial/g,
    '--tw-gradient-via-stops:var(--tw-gradient-position),var(--tw-gradient-from) var(--tw-gradient-from-position),var(--tw-gradient-to) var(--tw-gradient-to-position)'
  );

  // 10. Convert `color-mix(in oklab, <color> <pct>%, transparent)` to universal `rgba(r,g,b,a)`
  // Prevents Chromium < 111 / older Smart TVs & Safari < 16.2 from dropping borders, glass cards, and modal backdrops
  out = out.replace(
    /color-mix\(\s*in\s+(?:oklab|oklch|lab|lch|srgb)\s*,\s*(var\((--color-[a-z0-9-]+)\)|#[0-9a-fA-F]{3,6}|white|black|currentcolor)\s+([0-9.]+)%\s*,\s*transparent\s*\)/gi,
    (fullMatch, token: string, varName: string | undefined, pctStr: string) => {
      const alpha = Math.max(0, Math.min(1, Number((parseFloat(pctStr) / 100).toFixed(3))));
      const lowerToken = token.toLowerCase();
      if (lowerToken === 'currentcolor') {
        return `rgba(100,116,139,${alpha})`;
      }
      const hex =
        lowerToken === 'white'
          ? '#ffffff'
          : lowerToken === 'black'
          ? '#000000'
          : varName
          ? colorVarHexMap[varName]
          : token;
      if (hex) {
        const rgb = hexToRgbTuple(hex);
        if (rgb) {
          return `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha})`;
        }
      }
      return fullMatch;
    }
  );

  // 10b. Convert 8-digit `#RRGGBBAA` hex colors (unsupported in Chrome < 62 / Safari < 10 / Tizen 4 / webOS 4)
  // to universal `rgba(r,g,b,a)`, and remove redundant `lab(...)` overrides that follow an sRGB fallback
  out = out.replace(
    /(:[^;{}]*?)#([0-9a-fA-F]{2})([0-9a-fA-F]{2})([0-9a-fA-F]{2})([0-9a-fA-F]{2})(?![0-9a-fA-F])/g,
    (_m, prefix: string, rHex: string, gHex: string, bHex: string, aHex: string) => {
      const r = parseInt(rHex, 16);
      const g = parseInt(gHex, 16);
      const b = parseInt(bHex, 16);
      const a = Number((parseInt(aHex, 16) / 255).toFixed(3));
      return `${prefix}rgba(${r},${g},${b},${a})`;
    }
  );
  // Convert 4-digit `#0000` (transparent) to `transparent`
  out = out.replace(/:(\s*)#0000(?![0-9a-fA-F])/g, ':$1transparent');
  // Strip redundant `;prop:lab(...)` declarations when the same property already has a preceding sRGB/rgba declaration
  out = out.replace(
    /([a-z-]+):([^;{}]+);(\1):lab\([^)]*\)/gi,
    '$1:$2'
  );

  // 11. Add `vh` fallbacks before `dvh` declarations for Smart TV WebViews & iOS Safari < 15.4
  out = out.replace(/([\{;])height:100dvh(?=[;\}])/g, '$1height:100vh;height:100dvh');
  out = out.replace(/([\{;])min-height:100dvh(?=[;\}])/g, '$1min-height:100vh;min-height:100dvh');
  out = out.replace(
    /([\{;])max-width:min\(1440px,\s*177\.778dvh\s*-\s*206\.222px\)(?=[;\}])/g,
    '$1max-width:min(1440px,calc((100vh - 116px) * 16 / 9));max-width:min(1440px,177.778dvh - 206.222px)'
  );

  return out;
}

function smartTvCssCompatibilityPlugin(): Plugin {
  return {
    name: 'mystudyzone-smart-tv-css-compat',
    enforce: 'post',
    transform(code, id) {
      if (id.endsWith('.css') || id.includes('.css?')) {
        return {
          code: transformCssForSmartTvCompatibility(code),
          map: null,
        };
      }
      return null;
    },
    generateBundle(_options, bundle) {
      for (const fileName of Object.keys(bundle)) {
        const chunk = bundle[fileName];
        if (chunk.type === 'asset' && fileName.endsWith('.css')) {
          const rawSource =
            typeof chunk.source === 'string'
              ? chunk.source
              : Buffer.from(chunk.source).toString('utf-8');
          chunk.source = transformCssForSmartTvCompatibility(rawSource);
        }
      }
    },
  };
}

/**
 * Lexer-aware BigInt literal transformer for Smart TV & older browser compatibility.
 *
 * Firebase SDK v13 (@firebase/firestore) emits 360+ ES2020 BigInt literals (`0n`, `1n`,
 * `1000000000n`, `18446744073709551615n`) in its shared bundle. On browsers without BigInt
 * syntax support (Chrome < 67, Samsung Tizen 4.0/5.0, LG webOS 4.0, Safari < 14, older Android
 * TV WebViews), a single `0n` literal causes a fatal parse-time `SyntaxError` before React boots,
 * producing a completely blank white screen.
 *
 * This lexer safely skips strings, template literals (handling nested `${...}`), comments, and
 * regex literals, rewriting only genuine numeric BigInt literal tokens to `__mszBI(...)`:
 * - On modern browsers: returns native `BigInt(...)` (100% bit-exact 64-bit math).
 * - On legacy Smart TV engines without native `BigInt`: falls back cleanly to `Number(...)` so
 *   module parsing & initialization never crash.
 */
function transformBigIntLiteralsForSmartTv(code: string): { code: string; replacedCount: number } {
  if (!/[0-9a-fA-F]n\b/.test(code)) {
    return { code, replacedCount: 0 };
  }

  const len = code.length;
  const parts: string[] = [];
  let lastFlush = 0;
  let replacedCount = 0;
  let i = 0;
  // Track whether `/` starts a regex literal vs division operator
  let regexAllowed = true;
  // Brace stack for `${...}` inside template literals
  const templateBraceDepths: number[] = [];

  const isIdentStart = (ch: string) =>
    (ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z') || ch === '_' || ch === '$';
  const isIdentPart = (ch: string) =>
    isIdentStart(ch) || (ch >= '0' && ch <= '9');
  const isDigit = (ch: string) => ch >= '0' && ch <= '9';
  const isHexDigit = (ch: string) =>
    isDigit(ch) || (ch >= 'a' && ch <= 'f') || (ch >= 'A' && ch <= 'F');

  const REGEX_PREV_KEYWORDS = new Set([
    'return', 'case', 'throw', 'in', 'of', 'typeof', 'void', 'delete',
    'yield', 'await', 'new', 'do', 'else', 'instanceof',
  ]);

  while (i < len) {
    const ch = code[i];

    // 1. Whitespace
    if (ch === ' ' || ch === '\t' || ch === '\r' || ch === '\n' || ch === '\f' || ch === '\v') {
      i++;
      continue;
    }

    // 2. Single-line comment
    if (ch === '/' && code[i + 1] === '/') {
      i += 2;
      while (i < len && code[i] !== '\n' && code[i] !== '\r') i++;
      continue;
    }

    // 3. Multi-line comment
    if (ch === '/' && code[i + 1] === '*') {
      i += 2;
      while (i < len && !(code[i] === '*' && code[i + 1] === '/')) i++;
      i += 2;
      continue;
    }

    // 4. Single or double quoted string
    if (ch === "'" || ch === '"') {
      const quote = ch;
      i++;
      while (i < len) {
        if (code[i] === '\\') {
          i += 2;
        } else if (code[i] === quote) {
          i++;
          break;
        } else {
          i++;
        }
      }
      regexAllowed = false;
      continue;
    }

    // 5. Template literal start
    if (ch === '`') {
      i++;
      while (i < len) {
        if (code[i] === '\\') {
          i += 2;
        } else if (code[i] === '$' && code[i + 1] === '{') {
          i += 2;
          templateBraceDepths.push(0);
          regexAllowed = true;
          break;
        } else if (code[i] === '`') {
          i++;
          regexAllowed = false;
          break;
        } else {
          i++;
        }
      }
      continue;
    }

    // 6. Template literal `${...}` continuation on closing `}`
    if (ch === '}' && templateBraceDepths.length > 0) {
      const topDepth = templateBraceDepths[templateBraceDepths.length - 1];
      if (topDepth === 0) {
        templateBraceDepths.pop();
        i++;
        // Resume scanning template literal text
        while (i < len) {
          if (code[i] === '\\') {
            i += 2;
          } else if (code[i] === '$' && code[i + 1] === '{') {
            i += 2;
            templateBraceDepths.push(0);
            regexAllowed = true;
            break;
          } else if (code[i] === '`') {
            i++;
            regexAllowed = false;
            break;
          } else {
            i++;
          }
        }
        continue;
      } else {
        templateBraceDepths[templateBraceDepths.length - 1] = topDepth - 1;
        i++;
        regexAllowed = true;
        continue;
      }
    }

    if (ch === '{' && templateBraceDepths.length > 0) {
      templateBraceDepths[templateBraceDepths.length - 1]++;
      i++;
      regexAllowed = true;
      continue;
    }

    // 7. Regex literal (only when `/` can begin a regex)
    if (ch === '/' && regexAllowed) {
      i++;
      let inCharClass = false;
      while (i < len) {
        const rc = code[i];
        if (rc === '\\') {
          i += 2;
        } else if (rc === '[') {
          inCharClass = true;
          i++;
        } else if (rc === ']') {
          inCharClass = false;
          i++;
        } else if (rc === '/' && !inCharClass) {
          i++;
          while (i < len && isIdentStart(code[i])) i++; // flags
          break;
        } else if (rc === '\n' || rc === '\r') {
          break;
        } else {
          i++;
        }
      }
      regexAllowed = false;
      continue;
    }

    // 8. Identifiers & keywords
    if (isIdentStart(ch)) {
      const start = i;
      i++;
      while (i < len && isIdentPart(code[i])) i++;
      const word = code.slice(start, i);
      regexAllowed = REGEX_PREV_KEYWORDS.has(word);
      continue;
    }

    // 9. Numeric literals (check for BigInt `n` suffix!)
    if (isDigit(ch)) {
      const start = i;
      let isHex = false;
      let isBin = false;
      let isOct = false;
      if (ch === '0' && i + 1 < len) {
        const next = code[i + 1];
        if (next === 'x' || next === 'X') {
          isHex = true;
          i += 2;
          while (i < len && (isHexDigit(code[i]) || code[i] === '_')) i++;
        } else if (next === 'b' || next === 'B') {
          isBin = true;
          i += 2;
          while (i < len && (code[i] === '0' || code[i] === '1' || code[i] === '_')) i++;
        } else if (next === 'o' || next === 'O') {
          isOct = true;
          i += 2;
          while (i < len && ((code[i] >= '0' && code[i] <= '7') || code[i] === '_')) i++;
        }
      }
      if (!isHex && !isBin && !isOct) {
        while (i < len && (isDigit(code[i]) || code[i] === '_')) i++;
      }

      if (i < len && code[i] === 'n' && (i + 1 >= len || !isIdentPart(code[i + 1]))) {
        // Genuine BigInt literal token!
        const rawDigits = code.slice(start, i).replace(/_/g, '');
        const useStringArg = isHex || isBin || isOct || rawDigits.length > 15;
        const replacement = useStringArg ? `__mszBI("${rawDigits}")` : `__mszBI(${rawDigits})`;
        parts.push(code.slice(lastFlush, start), replacement);
        i++; // consume trailing 'n'
        lastFlush = i;
        replacedCount++;
        regexAllowed = false;
        continue;
      }

      // Regular number (fraction / exponent)
      if (!isHex && !isBin && !isOct) {
        if (code[i] === '.') {
          i++;
          while (i < len && (isDigit(code[i]) || code[i] === '_')) i++;
        }
        if (code[i] === 'e' || code[i] === 'E') {
          i++;
          if (code[i] === '+' || code[i] === '-') i++;
          while (i < len && (isDigit(code[i]) || code[i] === '_')) i++;
        }
      }
      regexAllowed = false;
      continue;
    }

    // 10. Punctuation / operators
    if (ch === ')' || ch === ']') {
      regexAllowed = false;
    } else if (ch === '.' && isDigit(code[i + 1] || '')) {
      // Fractional number like `.5`
      i++;
      while (i < len && (isDigit(code[i]) || code[i] === '_')) i++;
      if (code[i] === 'e' || code[i] === 'E') {
        i++;
        if (code[i] === '+' || code[i] === '-') i++;
        while (i < len && (isDigit(code[i]) || code[i] === '_')) i++;
      }
      regexAllowed = false;
      continue;
    } else {
      regexAllowed = true;
    }
    i++;
  }

  if (replacedCount === 0) {
    return { code, replacedCount: 0 };
  }

  parts.push(code.slice(lastFlush));
  const helper =
    'function __mszBI(v){return typeof globalThis!=="undefined"&&typeof globalThis.__mszBI==="function"?globalThis.__mszBI(v):typeof BigInt==="function"?BigInt(v):Number(v)}\n';
  return {
    code: helper + parts.join(''),
    replacedCount,
  };
}

function smartTvJsCompatibilityPlugin(): Plugin {
  return {
    name: 'mystudyzone-smart-tv-js-compat',
    apply: 'build',
    enforce: 'post',
    renderChunk(code, chunk) {
      if (!chunk.fileName.endsWith('.js')) return null;

      // Vite 8 / Rolldown natively downlevels ES2019-ES2022 syntax (`??`, `?.`, `||=`, `&&=`,
      // optional `catch {}`) via `build.target: ['es2018', 'chrome61', 'safari12']`.
      // Here we only run the lightweight lexer pass to rewrite ES2020 BigInt literals (`0n`,
      // `1000000000n`, etc. from @firebase/firestore) into `__mszBI(...)` so older Smart TV
      // browsers (Chrome < 67 / Tizen 4-5 / webOS 4 / Safari < 14) never hit a parse SyntaxError.
      const biResult = transformBigIntLiteralsForSmartTv(code);
      if (biResult.replacedCount === 0) return null;

      return {
        code: biResult.code,
        map: null,
      };
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      smartTvCssCompatibilityPlugin(),
      smartTvJsCompatibilityPlugin(),
      VitePWA({
        registerType: 'autoUpdate',
        manifestFilename: 'manifest.json',
        includeAssets: [
          'pwa-192x192.png',
          'pwa-512x512.png',
          'pwa-maskable-512x512.png',
          'apple-touch-icon.png',
          'file_00000000b7dc8211912b865fa7acee86.webp',
          'assets/aistudio/mystudyzone_hero_promo_clean.jpg',
          'icon.svg',
        ],
        manifest: {
          id: '/',
          name: 'MyStudyZone',
          short_name: 'MyStudyZone',
          description:
            'MyStudyZone – Complete Online Learning Platform for Nursery, LKG, UKG & Classes 1 to 10 (Maharashtra State Board, CBSE & ICSE), Scholarship & TET/CTET Exam Prep.',
          start_url: '/',
          scope: '/',
          display: 'standalone',
          background_color: '#fffbeb',
          theme_color: '#d97706',
          orientation: 'any',
          categories: ['education', 'books'],
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
          cleanupOutdatedCaches: true,
          clientsClaim: true,
          skipWaiting: true,
          globPatterns: [
            '**/*.{css,html,ico,woff,woff2}',
            'assets/index-*.js',
            'assets/vendor-*.js',
            'assets/core-shared-*.js',
          ],
          globIgnores: [
            '**/assets/aistudio/*.png',
            '**/data-tet-*',
            '**/data-scholarship-*',
            '**/data-questions-*',
            '**/data-worksheets*',
            '**/data-stories-*',
            '**/data-drawings-*',
            '**/data-study-library-*',
            '**/data-verified-syllabus-*',
            '**/data-additional-curriculum-*',
            '**/lesson-planner-engine-*',
            '**/pdf-exporters-*',
            '**/vendor-pdf-office-*',
            '**/admin-*',
          ],
          navigateFallback: '/index.html',
          navigateFallbackDenylist: [
            /^\/api\//,
            /^\/functions\//,
            /^\/\.netlify\//,
            /^\/assets\//,
            /\.[a-z0-9]{2,6}(?:\?.*)?$/i,
          ],
          runtimeCaching: [
            {
              // Never intercept /api/audio/* inside Service Worker — Safari, iPadOS & Smart TV
              // <audio> HTTP Range (206) streaming breaks when piped through SW fetch() handlers!
              urlPattern: /^\/api\/(?!audio\/).*/i,
              handler: 'NetworkOnly',
            },
            {
              urlPattern: /^\/functions\/.*/i,
              handler: 'NetworkOnly',
            },
            {
              urlPattern: /^\/\.netlify\/.*/i,
              handler: 'NetworkOnly',
            },
            {
              urlPattern: /^https:\/\/(checkout|api)\.razorpay\.com\/.*/i,
              handler: 'NetworkOnly',
            },
            {
              urlPattern:
                /^https:\/\/(firestore|identitytoolkit|securetoken)\.googleapis\.com\/.*/i,
              handler: 'NetworkOnly',
            },
            {
              urlPattern: /^https:\/\/.*\.firebaseapp\.com\/.*/i,
              handler: 'NetworkOnly',
            },
            {
              urlPattern: ({ request }) => request.mode === 'navigate',
              handler: 'NetworkFirst',
              options: {
                cacheName: 'mystudyzone-pages-cache',
                networkTimeoutSeconds: 4,
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^\/assets\/aistudio\/.*\.(?:webp|png|jpg|jpeg|svg)$/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'mystudyzone-static-images-cache',
                expiration: {
                  maxEntries: 60,
                  maxAgeSeconds: 60 * 60 * 24 * 30,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^\/content\/syllabus\/.*\.json$/i,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'mystudyzone-syllabus-json-cache',
                expiration: {
                  maxEntries: 50,
                  maxAgeSeconds: 60 * 60 * 24 * 7,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
        devOptions: {
          enabled: false,
          type: 'module',
        },
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(process.cwd(), '.'),
      },
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      strictPort: true,
      allowedHosts: [
        'mystudyzone.in',
        'www.mystudyzone.in',
        '.netlify.app',
        'ais-dev-alhqutb2uhqexyjuas5mhs-851623560969.asia-northeast1.run.app',
        'ais-pre-alhqutb2uhqexyjuas5mhs-851623560969.asia-northeast1.run.app',
        '.run.app',
        'localhost',
        '127.0.0.1',
      ],
      // Disable HMR WebSocket in preview/container environment so payment checkout is never affected by WebSocket disconnects
      hmr: false,
      ws: false as const,
      watch: null,
    },
    build: {
      target: ['es2018', 'chrome61', 'safari12'],
      cssTarget: 'chrome61',
      modulePreload: {
        polyfill: false,
        resolveDependencies: (_filename, deps) => {
          // Only preload core runtime/UI dependencies; never eagerly preload exam/question/syllabus banks, audio engine, feature services, or admin panels
          return deps.filter(
            (d) =>
              !d.includes('data-') &&
              !d.includes('audio-engine') &&
              !d.includes('feature-') &&
              !d.includes('lesson-planner-engine') &&
              !d.includes('pdf-exporters') &&
              !d.includes('vendor-pdf-office') &&
              !d.includes('admin-')
          );
        },
      },
      chunkSizeWarningLimit: 25000,
      rolldownOptions: {
        onwarn(warning, defaultHandler) {
          // BigInt literals in @firebase/firestore are safely rewritten by smartTvJsCompatibilityPlugin
          if (warning.code === 'TOLERATED_TRANSFORM') return;
          defaultHandler(warning);
        },
        output: {
          codeSplitting: {
            includeDependenciesRecursively: false,
            groups: [
              {
                name(id: string) {
                  if (
                    id.startsWith('\0') ||
                    id.includes('preload-helper') ||
                    id.includes('commonjsHelpers')
                  ) {
                    return 'vendor-ui';
                  }
                  if (id.includes('node_modules')) {
                    if (
                      /[\\/]node_modules[\\/].*(?:@firebase|firebase|idb)[\\/]/.test(id) ||
                      id.includes('node_modules/@firebase') ||
                      id.includes('node_modules/firebase')
                    ) {
                      return 'vendor-firebase';
                    }
                    if (
                      id.includes('node_modules/react/') ||
                      id.includes('node_modules/react-dom/') ||
                      id.includes('node_modules/scheduler/') ||
                      id.includes('lucide-react')
                    ) {
                      return 'vendor-ui';
                    }
                    return undefined;
                  }

                  // Isolate heavy verified syllabus registry/entries before generic utils/meta rules
                  if (
                    id.includes('src/data/verifiedSyllabus/') &&
                    !id.includes('syllabusFeatureFlags')
                  ) {
                    return 'data-verified-syllabus';
                  }
                  if (
                    id.includes('src/data/lessonPlanner/verifiedSyllabusRegistry') ||
                    id.includes('src/services/centralSyllabusService')
                  ) {
                    return 'data-verified-syllabus';
                  }
                  if (
                    id.includes('src/data/additionalCurriculum/') ||
                    id.includes('src/services/additionalCurriculumPersistence')
                  ) {
                    return 'data-additional-curriculum';
                  }
                  if (
                    id.includes('src/data/notes/') ||
                    id.includes('src/data/studyLibrary/') ||
                    id.includes('src/utils/masterChapterAdapter')
                  ) {
                    return 'data-study-library';
                  }
                  if (id.includes('src/utils/lessonPlanner/')) {
                    return 'lesson-planner-engine';
                  }
                  if (
                    id.includes('src/data/boards/boardMeta') ||
                    id.includes('src/data/boards/cbseCurriculumConfig') ||
                    id.includes('src/data/boards/icseCurriculumConfig') ||
                    id.includes('src/data/classCurriculumConfig')
                  ) {
                    return 'data-curriculum-meta';
                  }

                  // PRIORITY 1.1 — TET / CTET GRANULAR PAPER 1 & PAPER 2 CHUNKING
                  if (id.includes('src/data/tetCtetVerifiedBatchManifestPaper1')) {
                    return 'data-tet-manifest-p1';
                  }
                  if (id.includes('src/data/tetCtetVerifiedBatchManifestPaper2')) {
                    return 'data-tet-manifest-p2';
                  }
                  if (id.includes('src/data/tetCtetAuditBatches/')) {
                    const match = id.match(/tetCtetAuditBatches[\\/]([^.]+)/);
                    if (match) return `data-tet-batch-${match[1]}`;
                  }
                  if (id.includes('src/data/demoPaper2CuratedBanks')) {
                    return 'data-tet-p2-curated';
                  }
                  if (id.includes('src/data/tetCtetCentralAuditEngine')) {
                    return 'data-tet-audit-engine';
                  }
                  if (id.includes('src/data/tetCtetSyllabi')) {
                    return 'data-tet-meta';
                  }
                  if (
                    id.includes('src/data/tetCtetLanguageBanks') ||
                    id.includes('src/data/tetCtetSubjectBanks') ||
                    id.includes('src/data/tetCtetUnifiedSyllabusBanks') ||
                    id.includes('src/data/tetCtetAutoReplacementBank') ||
                    id.includes('src/data/tetCtetQuestionEngine') ||
                    id.includes('src/data/tetCtetDynamicBankRegistry')
                  ) {
                    return 'data-tet-engine';
                  }

                  // PRIORITY 1.2 — SCHOLARSHIP PER-CLASS & PER-TEST CHUNKING
                  const scholTestMatch = id.match(
                    /src[\\/]data[\\/]scholarship[\\/](std4|std7)[\\/](test\d+)/
                  );
                  if (scholTestMatch) {
                    return `data-scholarship-${scholTestMatch[1]}-${scholTestMatch[2]}`;
                  }
                  if (id.includes('src/data/msceEnglishBank')) return 'data-msce-en';
                  if (id.includes('src/data/msceMarathiBankPart1')) return 'data-msce-mr-std4';
                  if (id.includes('src/data/msceMarathiStd7')) return 'data-msce-mr-std7';
                  if (id.includes('src/data/msceHindiStd4')) return 'data-msce-hi-std4';
                  if (id.includes('src/data/msceHindiStd7')) return 'data-msce-hi-std7';
                  if (id.includes('src/data/msceMathsStd4')) return 'data-msce-maths-std4';
                  if (id.includes('src/data/msceMathsStd7')) return 'data-msce-maths-std7';
                  if (id.includes('src/data/msceIntelligenceStd4')) return 'data-msce-intel-std4';
                  if (id.includes('src/data/msceIntelligenceStd7')) return 'data-msce-intel-std7';
                  if (
                    id.includes('src/data/scholarshipDemoStd4') ||
                    id.includes('src/data/scholarshipDemoStd7') ||
                    id.includes('src/data/demoScholarship')
                  ) {
                    return 'data-scholarship-demo';
                  }
                  if (
                    id.includes('src/data/scholarshipData') ||
                    id.includes('src/data/scholarshipDynamicRegistry') ||
                    id.includes('src/data/msceMock') ||
                    id.includes('src/data/msceAcademicAudit') ||
                    id.includes('src/data/msceQuestionHelpers')
                  ) {
                    return 'data-scholarship-engine';
                  }

                  // PRIORITY 1.3 — QUIZZES PER-SUBJECT-PART & PER-BOARD CHUNKING
                  const quizPartMatch = id.match(/src[\\/]data[\\/]questions[\\/]subject40BankPart(\d+)/);
                  if (quizPartMatch) return `data-quiz-part${quizPartMatch[1]}`;
                  if (id.includes('src/data/questions/cbseQuestionBank')) return 'data-quiz-cbse';
                  if (id.includes('src/data/questions/icseQuestionBank')) return 'data-quiz-icse';
                  const quizClassMatch = id.match(/src[\\/]data[\\/]questions[\\/](class\d+)/);
                  if (quizClassMatch) return `data-quiz-${quizClassMatch[1]}`;
                  if (
                    id.includes('src/services/questionBankService') ||
                    id.includes('src/services/curriculumQuestionBank') ||
                    id.includes('src/services/quizDynamicBankRegistry') ||
                    id.includes('src/services/quizBankCacheStore')
                  ) {
                    return 'data-quiz-engine';
                  }

                  // PRIORITY 1.4 — WORKSHEETS PER-BOARD & PER-CLASS-PAIR CHUNKING
                  const wsPairMatch = id.match(/src[\\/]data[\\/]worksheets[\\/]((?:mh|cbse|icse)C\d+C\d+)/);
                  if (wsPairMatch) return `data-ws-${wsPairMatch[1]}`;
                  if (id.includes('src/data/classDemoWorksheetsData')) {
                    return 'data-worksheets-demo';
                  }
                  if (
                    id.includes('src/data/worksheets/') ||
                    id.includes('src/data/worksheetsData')
                  ) {
                    return 'data-worksheets-engine';
                  }

                  if (id.includes('src/data/stories') || id.includes('src/data/shivajiStoriesData')) {
                    return 'data-stories';
                  }
                  if (id.includes('src/data/drawingsData') || id.includes('src/data/readyMadeDrawings')) {
                    return 'data-drawings';
                  }

                  // PRIORITY 2 — SEPARATE NON-STARTUP ENGINES FROM core-shared
                  if (
                    id.includes('src/services/globalAudioCoordinator') ||
                    id.includes('src/services/universalAudioService') ||
                    id.includes('src/services/speechService')
                  ) {
                    return 'audio-engine';
                  }
                  if (id.includes('src/services/paymentService')) {
                    return 'feature-payments';
                  }
                  if (id.includes('src/services/supportService')) {
                    return 'feature-support';
                  }
                  if (id.includes('src/services/specialContentFirestoreService')) {
                    return 'feature-special-content';
                  }
                  // Isolate heavy admin analytics separately from lightweight adminPasswordAuth
                  if (id.includes('src/utils/adminAnalytics')) {
                    return 'admin-analytics';
                  }

                  // Minimal startup core utilities only (dramatically smaller than previous 831 KB core-shared)
                  if (
                    id.includes('src/services/firebase') ||
                    id.includes('src/services/deviceSessionService') ||
                    id.includes('src/services/portalFirestoreService') ||
                    id.includes('src/services/lazyAudioBridge') ||
                    id.includes('src/utils/adminPasswordAuth') ||
                    id.includes('src/utils/subscriptionAccess') ||
                    id.includes('src/utils/subscriptionDateUtils') ||
                    id.includes('src/utils/referralCoding') ||
                    id.includes('src/utils/legacyContentCompatibility') ||
                    id.includes('src/utils/lazyWithRetry') ||
                    id.includes('src/utils/smartTvCompatibility') ||
                    id.includes('src/utils/studyLibraryLocalStore') ||
                    id.includes('src/hooks/useExamFullscreen') ||
                    id.includes('src/hooks/usePWAInstall') ||
                    id.includes('src/data/planCatalog') ||
                    id.includes('src/data/navigationConfig') ||
                    id.includes('src/types/') ||
                    id.endsWith('src/types.ts')
                  ) {
                    return 'core-shared';
                  }
                  return undefined;
                },
                includeDependenciesRecursively: false,
              },
            ],
          },
        },
      },
    },
  };
});
