import { Suspense, lazy, useEffect, useState } from "react";
import { AnimatePresence } from "motion/react";
import Backdrop from "./components/Backdrop";
import Spotlight from "./components/Spotlight";
import { Modal } from "./components/Modal";
import { Icon } from "./components/Icon";
import { MODAL_TOOLS } from "./components/toolRegistry";

const Converter = lazy(() => import("./components/Converter"));

export default function App() {
  const [route, setRoute] = useState(window.location.hash);

  useEffect(() => {
    const change = () => setRoute(window.location.hash);
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);

  if (route.startsWith("#/convert")) {
    return (
      <Suspense
        fallback={
          <main className="loading-screen">Konverter wird geladen …</main>
        }
      >
        <Converter
          section={route === "#/convert/dokumente" ? "documents" : "images"}
        />
      </Suspense>
    );
  }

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
            onClose={() => {
              window.location.hash = "";
            }}
          >
            <Suspense fallback={<p className="hint">Wird geladen …</p>}>
              <modal.Component />
            </Suspense>
          </Modal>
        )}
      </AnimatePresence>
    </main>
  );
}
