import sanitizeHtml from "sanitize-html";

const ALLOWED_TAGS = [
  "b",
  "strong",
  "i",
  "em",
  "u",
  "s",
  "strike",
  "small",
  "big",
  "sub",
  "sup",
  "br",
  "hr",
  "p",
  "div",
  "span",
  "center",
  "blockquote",
  "pre",
  "code",
  "ul",
  "ol",
  "li",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "table",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
  "font",
  "marquee",
  "blink",
  "a",
  "img",
];

const SAFE_COLOR_REGEX =
  /^(#[0-9a-fA-F]{3,8}|rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)|rgba\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*(0|1|0?\.\d+)\s*\)|[a-zA-Z]{3,24})$/;

const SAFE_SIZE_REGEX = /^\d{1,3}(\.\d{1,2})?(px|em|rem|%|pt)$/;
const SAFE_SPACING_REGEX = /^(\d{1,3}(px|em|rem|%)|auto)(\s+(\d{1,3}(px|em|rem|%)|auto)){0,3}$/;
const SAFE_BORDER_REGEX = /^[\w\s#(),.%-]+$/;
const SAFE_FONT_FAMILY_REGEX = /^[a-zA-Z0-9\s,'"-]+$/;

const ALLOWED_STYLES: sanitizeHtml.IOptions["allowedStyles"] = {
  "*": {
    color: [SAFE_COLOR_REGEX],
    "background-color": [SAFE_COLOR_REGEX],
    "font-size": [SAFE_SIZE_REGEX],
    "font-weight": [/^(normal|bold|bolder|lighter|[1-9]00)$/],
    "font-style": [/^(normal|italic|oblique)$/],
    "font-family": [SAFE_FONT_FAMILY_REGEX],
    "text-align": [/^(left|right|center|justify)$/],
    "text-decoration": [/^(none|underline|line-through|overline)$/],
    "letter-spacing": [SAFE_SIZE_REGEX],
    padding: [SAFE_SPACING_REGEX],
    margin: [SAFE_SPACING_REGEX],
    border: [SAFE_BORDER_REGEX],
    "border-radius": [SAFE_SPACING_REGEX],
    "max-width": [SAFE_SIZE_REGEX],
  },
};

function hasBlockHtml(input: string): boolean {
  return /<\s*(p|div|table|ul|ol|blockquote|center|h[1-6]|br|hr|marquee)\b/i.test(input);
}

/**
 * Sanitizes classic 2006 MySpace HTML (<b>, <center>, <font>, <marquee>, <blink>,
 * glitter <img>, <a>, tables, safe inline styles) while strictly stripping
 * <script>, <iframe>, event handlers, javascript: URLs, and fixed overlays.
 */
export function sanitizeClassicHtml(raw: string): string {
  if (!raw || !raw.trim()) return "";

  const normalized = hasBlockHtml(raw) ? raw : raw.replace(/\r?\n/g, "<br />");

  return sanitizeHtml(normalized, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: {
      a: ["href", "title", "target", "rel", "style"],
      img: ["src", "alt", "title", "width", "height", "style"],
      font: ["color", "size", "face", "style"],
      marquee: ["direction", "behavior", "scrollamount", "style"],
      table: ["border", "cellpadding", "cellspacing", "width", "style"],
      td: ["colspan", "rowspan", "align", "valign", "bgcolor", "style"],
      th: ["colspan", "rowspan", "align", "valign", "bgcolor", "style"],
      "*": ["style", "align"],
    },
    allowedSchemes: ["http", "https"],
    allowedSchemesByTag: {
      img: ["http", "https"],
      a: ["http", "https", "mailto"],
    },
    allowProtocolRelative: false,
    allowedStyles: ALLOWED_STYLES,
    transformTags: {
      a: (_tagName, attribs) => ({
        tagName: "a",
        attribs: {
          ...attribs,
          target: "_blank",
          rel: "noopener noreferrer nofollow",
        },
      }),
      img: (_tagName, attribs) => {
        const src = (attribs.src || "").trim();
        const isSafeSrc =
          src.startsWith("https://") ||
          src.startsWith("http://") ||
          src.startsWith("/api/media/");
        if (!isSafeSrc) {
          return { tagName: "span", attribs: {} };
        }
        return {
          tagName: "img",
          attribs: {
            ...attribs,
            loading: "lazy",
          },
        };
      },
      // Emulate classic <marquee> and <blink> with modern CSS classes
      marquee: (_tagName, attribs) => ({
        tagName: "div",
        attribs: {
          class: "os-marquee",
          ...(attribs.style ? { style: attribs.style } : {}),
        },
      }),
      blink: (_tagName, attribs) => ({
        tagName: "span",
        attribs: {
          class: "os-blink",
          ...(attribs.style ? { style: attribs.style } : {}),
        },
      }),
    },
  });
}
