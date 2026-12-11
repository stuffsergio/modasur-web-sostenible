/**
 * Relación de contraste WCAG 2.2 (aprox. sRGB).
 * @see https://www.w3.org/TR/WCAG22/#dfn-contrast-ratio
 */

function parseCssColor(input) {
  const s = input.trim().toLowerCase();
  const hex = s.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hex) {
    let h = hex[1];
    if (h.length === 3) h = [...h].map((c) => c + c).join('');
    return {
      r: parseInt(h.slice(0, 2), 16),
      g: parseInt(h.slice(2, 4), 16),
      b: parseInt(h.slice(4, 6), 16),
    };
  }
  const rgb = s.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/);
  if (rgb) {
    return {
      r: Number(rgb[1]),
      g: Number(rgb[2]),
      b: Number(rgb[3]),
    };
  }
  return null;
}

function channelToLinear(c) {
  const v = c / 255;
  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance({ r, g, b }) {
  const R = channelToLinear(r);
  const G = channelToLinear(g);
  const B = channelToLinear(b);
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}

export function contrastRatio(fg, bg) {
  const L1 = relativeLuminance(fg);
  const L2 = relativeLuminance(bg);
  const lighter = Math.max(L1, L2);
  const darker = Math.min(L1, L2);
  return (lighter + 0.05) / (darker + 0.05);
}

export { parseCssColor };

export function toHex({ r, g, b }) {
  const h = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${h(r)}${h(g)}${h(b)}`;
}

/**
 * Sugiere el color de texto más cercano al original que alcanza `required`:1
 * sobre `bg`, mezclándolo hacia negro o blanco (lo que dé más contraste).
 * Determinista: no depende del modelo.
 */
export function suggestForeground(fg, bg, required, margin = 0.05) {
  const target = required + margin;
  const toBlack = contrastRatio({ r: 0, g: 0, b: 0 }, bg);
  const toWhite = contrastRatio({ r: 255, g: 255, b: 255 }, bg);
  const end = toBlack >= toWhite ? { r: 0, g: 0, b: 0 } : { r: 255, g: 255, b: 255 };
  for (let step = 0; step <= 100; step++) {
    const t = step / 100;
    const mix = {
      r: fg.r + (end.r - fg.r) * t,
      g: fg.g + (end.g - fg.g) * t,
      b: fg.b + (end.b - fg.b) * t,
    };
    const hex = toHex(mix);
    const ratio = contrastRatio(parseCssColor(hex), bg);
    if (ratio >= target) return { hex, ratio };
  }
  return null;
}
