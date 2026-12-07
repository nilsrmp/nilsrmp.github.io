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
export const MODAL_TOOLS: Record<string, ModalToolDef> = {
  uuid: {
    title: "UUID Generator",
    subtitle: "Version 4, lokal erzeugt",
    icon: "uuid",
    Component: lazy(() => import("./tools/UuidTool")),
  },
  base64: {
    title: "Base64",
    subtitle: "Text enkodieren & dekodieren",
    icon: "code",
    Component: lazy(() => import("./tools/Base64Tool")),
  },
  passwort: {
    title: "Passwort Generator",
    subtitle: "Sichere Zufallspasswörter",
    icon: "key",
    Component: lazy(() => import("./tools/PasswordTool")),
  },
  farben: {
    title: "Farben",
    subtitle: "HEX, RGB & HSL umrechnen",
    icon: "colors",
    Component: lazy(() => import("./tools/ColorTool")),
  },
  prompts: {
    title: "Prompts",
    subtitle: "Vorlagen aus public/prompts",
    icon: "prompts",
    Component: lazy(() => import("./tools/PromptsTool")),
  },
};
