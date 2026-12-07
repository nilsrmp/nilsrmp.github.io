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
  Component: LazyExoticComponent<ComponentType>;
};

// Neue Modal-Tools hier registrieren: Eintrag ergänzen, Komponente darunter ablegen.
const load = {
  uuid: () => import("./tools/UuidTool"),
  base64: () => import("./tools/Base64Tool"),
  passwort: () => import("./tools/PasswordTool"),
  farben: () => import("./tools/ColorTool"),
  prompts: () => import("./tools/PromptsTool"),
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
};

// Lädt alle Tool-Chunks vor, damit Modal-Popups sofort ohne Ladezustand öffnen.
export function preloadToolChunks() {
  for (const loader of Object.values(load)) void loader();
}
