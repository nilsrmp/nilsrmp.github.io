import { Suspense, lazy, useEffect, useState } from "react";
import { AnimatePresence } from "motion/react";
import Backdrop from "./components/Backdrop";
import Spotlight from "./components/Spotlight";
import { Modal } from "./components/Modal";
import { Icon } from "./components/Icon";
import { MODAL_TOOLS, preloadToolChunks } from "./components/toolRegistry";

// Alte Konverter-Routen öffnen jetzt das vereinheitlichte Pop-up.
const LEGACY_ROUTES: Record<string, string> = {
  "#/convert": "konverter",
  "#/convert/bilder": "konverter",
  "#/convert/dokumente": "konverter",
};

export default function App() {
  const [route, setRoute] = useState(window.location.hash);

  useEffect(() => {
    const change = () => {
      const legacy = LEGACY_ROUTES[window.location.hash];
      if (legacy) {
        window.location.hash = `#/tool/${legacy}`;
        return;
      }
      setRoute(window.location.hash);
    };
    change();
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
              <modal.Component />
            </Suspense>
          </Modal>
        )}
      </AnimatePresence>
    </main>
  );
}