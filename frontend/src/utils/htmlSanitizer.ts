const ALLOWED_TAGS = new Set([
  "p",
  "br",
  "b",
  "strong",
  "i",
  "em",
  "u",
  "s",
  "strike",
  "del",
  "h1",
  "h2",
  "h3",
  "h4",
  "ul",
  "ol",
  "li",
  "blockquote",
  "pre",
  "code",
  "a",
  "span",
  "div",
  "hr",
  "img",
]);

const SAFE_URL_REGEX = /^(https?:|mailto:|\/)/i;
const SAFE_IMG_SRC_REGEX = /^(https?:|\/|data:image\/(png|jpe?g|gif|webp|bmp);base64,)/i;

/**
 * Sanitizes HTML produced by the rich text editor to prevent XSS.
 * Keeps only safe formatting tags, safe anchor hrefs, and safe image sources.
 */
export const sanitizeHtml = (raw = ""): string => {
  if (!raw) return "";
  if (typeof window === "undefined" || typeof DOMParser === "undefined") {
    return raw.replace(/<[^>]*>/g, "");
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(raw, "text/html");

  const cleanNode = (node: Node) => {
    if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as HTMLElement;
      const tag = el.tagName.toLowerCase();

      if (!ALLOWED_TAGS.has(tag)) {
        const parent = el.parentNode;
        if (parent) {
          if (
            tag === "script" ||
            tag === "style" ||
            tag === "iframe" ||
            tag === "object" ||
            tag === "embed"
          ) {
            parent.removeChild(el);
            return;
          }
          while (el.firstChild) {
            parent.insertBefore(el.firstChild, el);
          }
          parent.removeChild(el);
          return;
        }
      }

      // Strip unsafe attributes
      Array.from(el.attributes).forEach((attr) => {
        const attrName = attr.name.toLowerCase();
        if (tag === "a" && attrName === "href") {
          const val = attr.value.trim();
          if (!SAFE_URL_REGEX.test(val)) {
            el.removeAttribute(attr.name);
          } else {
            el.setAttribute("target", "_blank");
            el.setAttribute("rel", "noopener noreferrer");
          }
        } else if (tag === "a" && (attrName === "target" || attrName === "rel")) {
          // handled above
        } else if (tag === "img" && attrName === "src") {
          const val = attr.value.trim();
          if (!SAFE_IMG_SRC_REGEX.test(val)) {
            el.removeAttribute(attr.name);
          }
        } else if (tag === "img" && attrName === "alt") {
          // keep alt text
        } else {
          el.removeAttribute(attr.name);
        }
      });

      if (tag === "img" && !el.getAttribute("src")) {
        el.parentNode?.removeChild(el);
        return;
      }
    }

    Array.from(node.childNodes).forEach(cleanNode);
  };

  Array.from(doc.body.childNodes).forEach(cleanNode);
  return doc.body.innerHTML;
};

/**
 * Extracts clean plain text from HTML string (with spaces between blocks/list items).
 */
export const stripHtml = (raw = ""): string => {
  if (!raw) return "";
  const spaced = raw
    .replace(/@\[([^\]]+)\]\(user:[^)]+\)/g, "@$1")
    .replace(/<\/?(p|div|li|br|h[1-6]|blockquote|pre|tr)\b[^>]*>/gi, " ")
    .replace(/\u00a0/g, " ");
  if (typeof window === "undefined" || typeof DOMParser === "undefined") {
    return spaced.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  }
  const doc = new DOMParser().parseFromString(spaced, "text/html");
  return (doc.body.textContent || "").replace(/\s+/g, " ").trim();
};

/**
 * Returns true if an HTML string has no visible text or inline images.
 */
export const isHtmlEmpty = (raw = ""): boolean => {
  if (!raw) return true;
  if (/<img\b/i.test(raw)) return false;
  return stripHtml(raw).length === 0;
};
