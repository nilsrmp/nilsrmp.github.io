import { Suspense, lazy, useEffect, useState } from "react";
import { AnimatePresence } from "motion/react";
import Backdrop from "./components/Backdrop";
import Spotlight from "./components/Spotlight";
import { Modal } from "./components/Modal";
import { Icon } from "./components/Icon";
import { MODAL_TOOLS, preloadToolChunks } from "./components/toolRegistry";

const Converter = lazy(() => import("./components/Converter"));

// Alte Konverter-Seiten öffnen jetzt als Pop-up im Modal-Design.
const LEGACY_ROUTES: Record<string, string> = {
  "#/convert": "konverter-bilder",
  "#/convert/bilder": "konverter-bilder",
  "#/convert/dokumente": "konverter-dokumente",
};

export default function App() {
  const [route, setRoute] = useState(window.location.hash);

  useEffect(() => {
    const legacy = LEGACY_ROUTES[window.location.hash];
    if (legacy) window.location.hash = `#/tool/${legacy}`;
  }, []);

  useEffect(() => {
    const change = () => setRoute(window.location.hash);
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);

  // Alle Tool-Chunks direkt beim Start laden, damit Popups ohne
  // Ladezustand und ohne Verzögerung öffnen.
  useEffect(() => {
    const timer = window.setTimeout(preloadToolChunks, 100);
    return () => window.clearTimeout(timer);
  }, []);

  const toolId = route.startsWith("#/tool/") ? route.slice("#/tool/".length) : null;
  const modal = toolId ? MODAL_TOOLS[toolId] : undefined;
  const isConverter =
    toolId === "konverter-bilder" || toolId === "konverter-dokumente";

  return (
    <main className="landing-shell">
      <Backdrop paused={Boolean(modal)} />
      <div className="landing-stage">
        <Spotlight />
      </div>
      <AnimatePresence>
        {modal && toolId && (
          <Modal
            key={toolId}
            title={modal.title}
            subtitle={modal.subtitle}
            icon={<Icon name={modal.icon} size={19} />}
            wide={modal.wide}
            onClose={() => {
              window.location.hash = "";
            }}
          >
            <Suspense fallback={null}>
              {isConverter ? (
                <Converter
                  section={
                    toolId === "konverter-dokumente" ? "documents" : "images"
                  }
                  embedded
                />
              ) : (
                <modal.Component />
              )}
            </Suspense>
          </Modal>
        )}
      </AnimatePresence>
    </main>
  );
}