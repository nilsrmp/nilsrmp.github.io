import type { IconName } from "../components/Icon";

// Central tool registry. Add a new tool by adding one entry here (and a
// component under src/components/tools for modal tools). Prompt markdown
// files live in public/prompts and are listed in public/prompts/manifest.json.
export type Tool = {
  id: string;
  title: string;
  description: string;
  keywords: string[];
  category: "Konverter" | "Tools" | "Prompts";
  kind: "modal" | "page";
  route?: string;
  icon: IconName;
};

export const TOOLS: Tool[] = [
  {
    id: "konverter-bilder",
    title: "Bildkonverter",
    description: "Bilder & PDF umwandeln, lokal im Browser",
    keywords: [
      "convert",
      "converter",
      "konverter",
      "bild",
      "bilder",
      "image",
      "pdf",
      "png",
      "jpg",
      "webp",
      "BILDER",
    ],
    category: "Konverter",
    kind: "modal",
    icon: "images",
  },
  {
    id: "konverter-dokumente",
    title: "Dokumentkonverter",
    description: "Word, Excel & Slides umwandeln (lokaler Dienst)",
    keywords: [
      "convert",
      "converter",
      "konverter",
      "office",
      "dokumente",
      "dokument",
      "word",
      "excel",
      "slides",
      "docx",
      "OFFICE",
    ],
    category: "Konverter",
    kind: "modal",
    icon: "documents",
  },
  {
    id: "uuid",
    title: "UUID Generator",
    description: "Zufällige Version-4-IDs erzeugen",
    keywords: ["uuid", "guid", "id", "generator", "zufällig", "random"],
    category: "Tools",
    kind: "modal",
    icon: "uuid",
  },
  {
    id: "base64",
    title: "Base64",
    description: "Text enkodieren und dekodieren",
    keywords: [
      "base64",
      "encode",
      "decode",
      "enkode",
      "dekodieren",
      "text",
      "kodierung",
    ],
    category: "Tools",
    kind: "modal",
    icon: "code",
  },
  {
    id: "passwort",
    title: "Passwort Generator",
    description: "Sichere Zufallspasswörter erstellen",
    keywords: [
      "passwort",
      "password",
      "generator",
      "sicher",
      "random",
      "zufall",
      "keys",
    ],
    category: "Tools",
    kind: "modal",
    icon: "key",
  },
  {
    id: "farben",
    title: "Farben",
    description: "HEX, RGB & HSL umrechnen",
    keywords: [
      "farbe",
      "farben",
      "color",
      "colour",
      "hex",
      "rgb",
      "hsl",
      "converter",
      "palette",
    ],
    category: "Tools",
    kind: "modal",
    icon: "colors",
  },
  {
    id: "prompts",
    title: "Prompts",
    description: "Gespeicherte Prompt-Vorlagen (.md)",
    keywords: [
      "prompt",
      "prompts",
      "vorlage",
      "vorlagen",
      "md",
      "markdown",
      "ki",
      "text",
    ],
    category: "Prompts",
    kind: "modal",
    icon: "prompts",
  },
  {
    id: "wortzahl",
    title: "Textzähler",
    description: "Wörter, Zeichen, Zeilen & Lesezeit zählen",
    keywords: [
      "wortzahl",
      "wörter",
      "zeichen",
      "text",
      "zaehler",
      "textzähler",
      "counter",
      "word",
      "character",
      "lesezeit",
      "reading time",
    ],
    category: "Tools",
    kind: "modal",
    icon: "text",
  },
  {
    id: "json",
    title: "JSON Formatierer",
    description: "JSON prüfen, formatieren & minimieren",
    keywords: [
      "json",
      "format",
      "formatter",
      "formatieren",
      "minify",
      "minimieren",
      "pretty",
      "validieren",
      "validate",
    ],
    category: "Tools",
    kind: "modal",
    icon: "braces",
  },
  {
    id: "timestamp",
    title: "Unix Timestamp",
    description: "Unix-Zeitstempel in Datum und zurück",
    keywords: [
      "timestamp",
      "unix",
      "zeit",
      "zeitstempel",
      "datum",
      "date",
      "epoch",
      "time",
      "uhrzeit",
    ],
    category: "Tools",
    kind: "modal",
    icon: "clock",
  },
  {
    id: "qr",
    title: "QR-Code",
    description: "Text oder Link als QR-Code erzeugen",
    keywords: [
      "qr",
      "qrcode",
      "code",
      "link",
      "url",
      "scan",
      "handy",
    ],
    category: "Tools",
    kind: "modal",
    icon: "qr",
  },
];

export function searchTools(query: string): Tool[] {
  const q = query.trim().toLowerCase();
  if (!q) return TOOLS;
  return TOOLS.map((tool) => ({ tool, score: scoreTool(tool, q) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.tool);
}

function scoreTool(tool: Tool, q: string): number {
  const title = tool.title.toLowerCase();
  if (title.startsWith(q)) return 100;
  if (title.includes(q)) return 80;
  const haystack = [
    title,
    tool.description.toLowerCase(),
    tool.category.toLowerCase(),
    ...tool.keywords.map((keyword) => keyword.toLowerCase()),
  ].join(" ");
  if (haystack.includes(q)) return 50;
  // Subsequence fallback, so "bs64" still finds "Base64".
  let index = 0;
  for (const character of haystack) {
    if (character === q[index]) {
      index += 1;
      if (index === q.length) return 20;
    }
  }
  return 0;
}
