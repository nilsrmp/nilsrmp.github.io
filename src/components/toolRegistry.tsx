import {
  lazy,
  type ComponentType,
  type LazyExoticComponent,
} from "react";
import type { IconName } from "./Icon";

export type ModalToolDef = {
  title: string;
  subtitle: string;
  icon: IconName;
  // Some entries (e.g. the embedded converter) receive props at render time;
  // the registry only needs the lazy handle for preloading.
  Component: LazyExoticComponent<ComponentType<any>>;
  wide?: boolean;
};

// Neue Modal-Tools hier registrieren: Eintrag ergänzen, Komponente darunter ablegen.
const load = {
  uuid: () => import("./tools/UuidTool"),
  base64: () => import("./tools/Base64Tool"),
  passwort: () => import("./tools/PasswordTool"),
  farben: () => import("./tools/ColorTool"),
  prompts: () => import("./tools/PromptsTool"),
  wortzahl: () => import("./tools/WordCountTool"),
  json: () => import("./tools/JsonTool"),
  timestamp: () => import("./tools/TimestampTool"),
  qr: () => import("./tools/QrTool"),
  "konverter-bilder": () => import("./Converter"),
  "konverter-dokumente": () => import("./Converter"),
} as const;

export const MODAL_TOOLS: Record<string, ModalToolDef> = {
  uuid: {
    title: "UUID Generator",
    subtitle: "Version 4, lokal erzeugt",
    icon: "uuid",
    Component: lazy(load.uuid),
  },
  base64: {
    title: "Base64",
    subtitle: "Text enkodieren & dekodieren",
    icon: "code",
    Component: lazy(load.base64),
  },
  passwort: {
    title: "Passwort Generator",
    subtitle: "Sichere Zufallspasswörter",
    icon: "key",
    Component: lazy(load.passwort),
  },
  farben: {
    title: "Farben",
    subtitle: "HEX, RGB & HSL umrechnen",
    icon: "colors",
    Component: lazy(load.farben),
  },
  prompts: {
    title: "Prompts",
    subtitle: "Vorlagen aus public/prompts",
    icon: "prompts",
    Component: lazy(load.prompts),
  },
  wortzahl: {
    title: "Textzähler",
    subtitle: "Wörter, Zeichen, Zeilen & Lesezeit",
    icon: "text",
    Component: lazy(load.wortzahl),
  },
  json: {
    title: "JSON Formatierer",
    subtitle: "Prüfen, formatieren & minimieren",
    icon: "braces",
    Component: lazy(load.json),
  },
  timestamp: {
    title: "Unix Timestamp",
    subtitle: "Zeitstempel konvertieren",
    icon: "clock",
    Component: lazy(load.timestamp),
  },
  qr: {
    title: "QR-Code",
    subtitle: "Text oder Link als QR-Code",
    icon: "qr",
    Component: lazy(load.qr),
  },
  "konverter-bilder": {
    title: "Bildkonverter",
    subtitle: "Bilder & PDF umwandeln, lokal im Browser",
    icon: "images",
    Component: lazy(load["konverter-bilder"]),
    wide: true,
  },
  "konverter-dokumente": {
    title: "Dokumentkonverter",
    subtitle: "Word, Excel & Slides umwandeln",
    icon: "documents",
    Component: lazy(load["konverter-dokumente"]),
    wide: true,
  },
};

// Lädt alle Tool-Chunks vor, damit Modal-Popups sofort ohne Ladezustand öffnen.
export function preloadToolChunks() {
  for (const loader of Object.values(load)) void loader();
}