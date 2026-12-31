import {
  FONT_MAP,
  getPatternCss,
  hexToRgba,
  type ProfileThemeConfig,
} from "./themes";

/**
 * Extracts classic 2006 MySpace `<style>...</style>` blocks pasted inside About Me
 * (or any blurb), returning the stripped HTML and combined raw CSS separately.
 */
export function extractStyleBlocksFromHtml(input: string): {
  cleanedHtml: string;
  extractedCss: string;
} {
  if (!input) return { cleanedHtml: "", extractedCss: "" };
  const cssParts: string[] = [];
  const cleanedHtml = input.replace(
    /<style\b[^>]*>([\s\S]*?)<\/style>/gi,
    (_match, cssContent: string) => {
      if (cssContent && cssContent.trim()) {
        cssParts.push(cssContent.trim());
      }
      return "";
    }
  );
  return {
    cleanedHtml: cleanedHtml.trim(),
    extractedCss: cssParts.join("\n"),
  };
}

function sanitizeDeclarations(declBlock: string): string {
  const safeParts: string[] = [];
  const rawDecls = declBlock.split(";");

  for (const rawDecl of rawDecls) {
    const colonIdx = rawDecl.indexOf(":");
    if (colonIdx === -1) continue;

    const prop = rawDecl.slice(0, colonIdx).trim().toLowerCase();
    const val = rawDecl.slice(colonIdx + 1).trim();
    if (!prop || !val) continue;

    // Validate property name characters
    if (!/^[a-z-]+$/.test(prop)) continue;

    // Block dangerous legacy/XSS properties
    if (
      prop === "behavior" ||
      prop === "-moz-binding" ||
      prop === "content" // prevent CSS content spoofing
    ) {
      continue;
    }

    const lowerVal = val.toLowerCase();
    // Block javascript:, vbscript:, expression(), data: URIs, and @import tricks
    if (
      lowerVal.includes("javascript:") ||
      lowerVal.includes("vbscript:") ||
      lowerVal.includes("expression(") ||
      lowerVal.includes("data:") ||
      lowerVal.includes("@import")
    ) {
      continue;
    }

    // Block position: fixed so profiles cannot cover the top navigation bar or logout button
    if (prop === "position" && lowerVal.includes("fixed")) {
      continue;
    }

    // Validate any url(...) references strictly to https:// or /api/media/
    if (lowerVal.includes("url(")) {
      const urlMatches = [...val.matchAll(/url\(\s*(['"]?)(.*?)\1\s*\)/gi)];
      const allUrlsSafe =
        urlMatches.length > 0 &&
        urlMatches.every((m) => {
          const href = (m[2] || "").trim();
          return href.startsWith("https://") || href.startsWith("/api/media/");
        });
      if (!allUrlsSafe) continue;
    }

    safeParts.push(`${prop}: ${val}`);
  }

  return safeParts.join("; ");
}

function scopeSelectorList(rawSelectors: string, scopeClass: string): string {
  return rawSelectors
    .split(",")
    .map((sel) => sel.trim())
    .filter(Boolean)
    .map((sel) => {
      // Prevent escaping scope or targeting global header/footer
      const cleaned = sel
        .replace(/<\/style/gi, "")
        .replace(/\b(html|body|:root)\b/gi, scopeClass);
      if (cleaned.startsWith(scopeClass)) {
        return cleaned;
      }
      return `${scopeClass} ${cleaned}`;
    })
    .join(", ");
}

/**
 * Sanitizes user-written Custom CSS and strictly scopes every rule to `.profile-canvas`
 * (or a preview container class) so custom layouts can't break the global header or run scripts.
 */
export function sanitizeAndScopeProfileCss(
  rawCss: string,
  scopeClass = ".profile-canvas"
): string {
  if (!rawCss || !rawCss.trim()) return "";

  // Cap size for safety & performance
  const limited = rawCss.slice(0, 12_000);

  // Strip CSS comments & dangerous at-rules (@import, @charset, @namespace, @font-face)
  const stripped = limited
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/<\/?style\b[^>]*>/gi, "")
    .replace(/@(import|charset|namespace|font-face)\b[^;{}]*;?/gi, "");

  const outputRules: string[] = [];
  // Match simple `selector { declarations }` blocks (ignoring nested @media for simplicity & safety)
  const ruleRegex = /([^{}@]+)\{([^{}]*)\}/g;
  let match: RegExpExecArray | null;

  while ((match = ruleRegex.exec(stripped)) !== null) {
    const rawSelector = match[1].trim();
    const rawBody = match[2].trim();
    if (!rawSelector || !rawBody) continue;

    const safeDecls = sanitizeDeclarations(rawBody);
    if (!safeDecls) continue;

    const scopedSelector = scopeSelectorList(rawSelector, scopeClass);
    if (!scopedSelector) continue;

    outputRules.push(`${scopedSelector} { ${safeDecls}; }`);
  }

  return outputRules.join("\n");
}

/**
 * Builds the complete safe CSS stylesheet for a profile canvas from:
 * 1) No-code Theme Studio settings (`theme`)
 * 2) Dedicated Custom CSS editor (`customCss`)
 * 3) Classic `<style>` tags pasted inside About Me (`aboutMeStyleCss`)
 */
export function buildProfileThemeCss(
  theme: ProfileThemeConfig,
  customCss = "",
  aboutMeStyleCss = "",
  scopeClass = ".profile-canvas"
): string {
  const fontCss = FONT_MAP[theme.fontChoice]?.css || FONT_MAP.verdana.css;
  const boxRgba = hexToRgba(theme.boxBg, theme.cardOpacity);
  const patternCss = theme.wallpaperUrl
    ? `background-image: url("${theme.wallpaperUrl.replace(/"/g, "")}"); background-repeat: repeat; background-position: top center;`
    : getPatternCss(theme.patternId, theme.boxBorder);

  const baseThemeCss = `
${scopeClass} {
  --os-box-border: ${theme.boxBorder};
  --os-box-header-bg: ${theme.boxHeaderBg};
  --os-box-header-text: ${theme.boxHeaderText};
  --os-box-bg: ${boxRgba};
  --os-orange-bg: ${theme.accentBg};
  --os-orange-text: ${theme.accentText};
  --os-orange-border: ${theme.boxBorder};
  --os-table-label-bg: ${theme.tableLabelBg};
  --os-table-label-text: ${theme.textColor};
  --os-table-value-bg: ${theme.tableValueBg};
  --os-text: ${theme.textColor};
  --os-link: ${theme.linkColor};
  background-color: ${theme.canvasBg};
  ${patternCss}
  color: ${theme.textColor};
  font-family: ${fontCss};
  padding: 14px;
  border-radius: 2px;
}
${scopeClass} a {
  color: ${theme.linkColor};
}
${scopeClass} .os-box {
  background-color: ${boxRgba};
  border-color: ${theme.boxBorder};
  color: ${theme.textColor};
}
${scopeClass} .os-alert-box {
  background-color: ${boxRgba};
  border-color: ${theme.boxBorder};
  color: ${theme.textColor};
}
${scopeClass} .os-box-header {
  background-color: ${theme.boxHeaderBg};
  color: ${theme.boxHeaderText};
}
${scopeClass} .os-box-header a {
  color: ${theme.boxHeaderText};
}
${scopeClass} .os-orange-bar {
  background-color: ${theme.accentBg};
  color: ${theme.accentText};
  border-bottom-color: ${theme.boxBorder};
}
${scopeClass} .os-orange-bar a {
  color: ${theme.accentText};
}
${scopeClass} .os-extended-banner {
  background-color: ${boxRgba};
  border-color: ${theme.boxBorder};
  color: ${theme.textColor};
}
${scopeClass} .os-classic-table th {
  background-color: ${theme.tableLabelBg};
  color: ${theme.textColor};
}
${scopeClass} .os-classic-table td {
  background-color: ${theme.tableValueBg};
  color: ${theme.textColor};
}
${scopeClass} .os-themed-surface {
  background-color: ${boxRgba};
  color: ${theme.textColor};
}
${scopeClass} .os-themed-divider {
  border-color: ${theme.boxBorder}55;
}
${scopeClass} h1 {
  color: ${theme.textColor};
}
`;

  const scopedCustom = sanitizeAndScopeProfileCss(
    [aboutMeStyleCss, customCss].filter(Boolean).join("\n"),
    scopeClass
  );

  return `${baseThemeCss}\n${scopedCustom}`;
}
