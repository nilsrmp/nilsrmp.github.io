import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import {
  convertLocal,
  isLocalFile,
  localTargets,
  type LocalTarget,
} from "../lib/conversion";
import "./converter.css";

type Output = { name: string; blob: Blob; url: string };
type Entry = {
  id: string;
  file: File;
  target: string;
  state: "ready" | "working" | "done" | "error";
  error?: string;
  outputs: Output[];
};
const size = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${Math.ceil(bytes / 1024)} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
const lossy = (target: string) =>
  target === "jpg" || target === "jpeg" || target === "webp";

function Icon({
  kind = "arrow",
}: {
  kind?: "arrow" | "upload" | "file" | "check" | "download";
}) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {kind === "upload" ? (
        <>
          <path d="M12 16V3m-5 5 5-5 5 5" />
          <path d="M4 15v5a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-5" />
        </>
      ) : kind === "file" ? (
        <>
          <path d="M14 3H5v18h14V8z" />
          <path d="M14 3v5h5M8 13h8M8 17h5" />
        </>
      ) : kind === "check" ? (
        <path d="m5 12 4 4L19 6" />
      ) : kind === "download" ? (
        <>
          <path d="M12 3v13m-5-5 5 5 5-5M4 18v3h16v-3" />
        </>
      ) : (
        <path d="M4 12h16m-6-6 6 6-6 6" />
      )}
    </svg>
  );
}

// Sinnvolles Standard-Zielformat: PDF-Seiten als PNG, Text als PDF, Bilder als JPG.
function defaultTarget(file: File): string {
  const targets = localTargets(file);
  if (targets.length === 1) return targets[0];
  return file.name.split(".").pop()?.toLowerCase() === "pdf" ? "png" : "jpg";
}

// Vereinheitlichter Datei-Konverter: ein Upload-Feld für alle lokal
// unterstützten Formate (JPG, PNG, WebP, PDF, TXT, MD), Zielformat und
// Qualität pro Auswahl, komplett clientseitig.
export default function Converter() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [quality, setQuality] = useState(90);
  const [drag, setDrag] = useState(false);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const urls = useRef(new Set<string>());
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      urls.current.forEach(URL.revokeObjectURL);
      urls.current.clear();
    };
  }, []);
  useEffect(() => {
    document.title = "Datei-Konverter · nilsrump";
    return () => {
      document.title = "nilsrump";
    };
  }, []);
  const pending = entries.filter((entry) => entry.state === "ready");
  const done = entries.filter((entry) => entry.state === "done");
  function addFiles(files: File[]) {
    if (busy) return;
    const errors: string[] = [];
    const added: Entry[] = [];
    for (const file of files) {
      const targets = isLocalFile(file) ? localTargets(file) : [];
      if (!targets.length) {
        errors.push(`${file.name}: Dateiformat wird hier nicht unterstützt.`);
        continue;
      }
      if (!file.size || file.size > 30 * 1024 * 1024) {
        errors.push(
          `${file.name}: Bitte eine Datei zwischen 1 Byte und 30 MB wählen.`,
        );
        continue;
      }
      if (entries.length + added.length >= 20) {
        errors.push("Maximal 20 Dateien pro Sitzung.");
        break;
      }
      added.push({
        id: crypto.randomUUID(),
        file,
        target: defaultTarget(file),
        state: "ready",
        outputs: [],
      });
    }
    setEntries((prev) => [...prev, ...added]);
    setNotice(errors.join(" "));
  }
  function remove(id: string) {
    const entry = entries.find((e) => e.id === id);
    entry?.outputs.forEach((o) => {
      URL.revokeObjectURL(o.url);
      urls.current.delete(o.url);
    });
    setEntries((prev) => prev.filter((e) => e.id !== id));
  }
  function patch(id: string, changes: Partial<Entry>) {
    setEntries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, ...changes } : e)),
    );
  }
  async function convert() {
    if (busy || !pending.length) return;
    setBusy(true);
    setNotice("");
    for (const entry of pending) {
      if (!mounted.current) break;
      patch(entry.id, { state: "working" });
      try {
        const results = await convertLocal(
          entry.file,
          entry.target as LocalTarget,
          quality / 100,
        );
        if (!mounted.current) break;
        const outputs = results.map((result) => {
          const url = URL.createObjectURL(result.blob);
          urls.current.add(url);
          return { ...result, url };
        });
        patch(entry.id, { state: "done", outputs });
      } catch (error) {
        if (mounted.current)
          patch(entry.id, {
            state: "error",
            error:
              error instanceof Error
                ? error.message
                : "Konvertierung fehlgeschlagen.",
          });
      }
    }
    if (mounted.current) setBusy(false);
  }
  async function downloadAll() {
    try {
      const { zipSync } = await import("fflate");
      const files: Record<string, Uint8Array> = {};
      for (const entry of done)
        for (const output of entry.outputs) {
          let name = output.name;
          let n = 2;
          while (files[name]) {
            name = output.name.replace(/(\.[^.]+)$/, `-${n++}$1`);
          }
          files[name] = new Uint8Array(await output.blob.arrayBuffer());
        }
      const url = URL.createObjectURL(
        new Blob([zipSync(files, { level: 0 }) as BlobPart], {
          type: "application/zip",
        }),
      );
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "konvertierte-dateien.zip";
      anchor.click();
      urls.current.add(url);
      setTimeout(() => {
        URL.revokeObjectURL(url);
        urls.current.delete(url);
      }, 30_000);
    } catch {
      setNotice(
        "Der ZIP-Download konnte nicht erstellt werden. Bitte lade die Ergebnisse einzeln herunter.",
      );
    }
  }
  return (
    <div className="converter-shell embedded">
      <main className="converter-main">
        <motion.section
          className="converter-card"
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0 }}
          aria-label="Dateikonverter"
        >
          <div className="card-top">
            <span className="converter-heading">Datei-Konverter</span>
            <span className="processing-badge">Lokal im Browser</span>
          </div>
          <div className="card-body">
            <input
              ref={input}
              type="file"
              className="sr-only"
              tabIndex={-1}
              aria-label="Dateien auswählen"
              multiple
              accept=".jpg,.jpeg,.png,.webp,.pdf,.txt,.md"
              onChange={(e) => {
                addFiles(Array.from(e.target.files ?? []));
                e.target.value = "";
              }}
            />
            <button
              type="button"
              className={`drop-zone ${drag ? "dragging" : ""}`}
              disabled={busy}
              onClick={() => input.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDrag(true);
              }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDrag(false);
                addFiles(Array.from(e.dataTransfer.files));
              }}
            >
              <span className="upload-orbit">
                <Icon kind="upload" />
              </span>
              <strong>{drag ? "Hier loslassen" : "Deine Datei beginnt hier."}</strong>
              <span>
                Hier hineinziehen oder <b>Datei(en) auswählen</b>
              </span>
              <small>
                JPG, PNG, WebP, PDF, TXT oder MD · bis 30 MB pro Datei
              </small>
            </button>
            <div role="alert">
              {notice && <p className="conversion-error">{notice}</p>}
            </div>
            <div className="file-list" aria-live="polite">
              <AnimatePresence initial={false}>
                {entries.map((entry) => (
                  <motion.div
                    className="file-row"
                    key={entry.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                  >
                    <span
                      className={`file-icon ${entry.state === "done" ? "complete" : ""}`}
                    >
                      <Icon kind={entry.state === "done" ? "check" : "file"} />
                    </span>
                    <div className="file-info">
                      <strong title={entry.file.name}>{entry.file.name}</strong>
                      <small>
                        {size(entry.file.size)} ·{" "}
                        {entry.state === "working"
                          ? "Wird konvertiert …"
                          : entry.state === "done"
                            ? `${entry.outputs.length} ${entry.outputs.length === 1 ? "Datei bereit" : "Dateien bereit"}`
                            : entry.state === "error"
                              ? "Fehlgeschlagen"
                              : "Bereit"}
                      </small>
                      {entry.error && (
                        <p className="conversion-error">{entry.error}</p>
                      )}
                      {entry.state === "done" && (
                        <div className="result-links">
                          {entry.outputs.map((output) => (
                            <a
                              key={output.url}
                              href={output.url}
                              download={output.name}
                            >
                              {output.name} <span aria-hidden="true">↓</span>
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                    <span className="format-arrow" aria-hidden="true">
                      →
                    </span>
                    <select
                      aria-label={`Zielformat für ${entry.file.name}`}
                      value={entry.target}
                      disabled={busy || entry.state !== "ready"}
                      onChange={(e) =>
                        patch(entry.id, { target: e.target.value })
                      }
                    >
                      {localTargets(entry.file).map((format) => (
                        <option key={format} value={format}>
                          {format.toUpperCase()}
                        </option>
                      ))}
                    </select>
                    <button
                      className="remove-file"
                      aria-label={`${entry.file.name} entfernen`}
                      disabled={busy}
                      onClick={() => remove(entry.id)}
                    >
                      ×
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
            {entries.some((entry) => lossy(entry.target)) && (
              <div className="quality-control">
                <label htmlFor="quality">
                  Qualität / Kompression <strong>{quality}%</strong>
                </label>
                <input
                  id="quality"
                  type="range"
                  min="10"
                  max="100"
                  step="5"
                  value={quality}
                  disabled={busy}
                  onChange={(e) => setQuality(Number(e.target.value))}
                />
                <small>
                  Gilt für JPG, JPEG und WebP. Niedrigere Werte komprimieren
                  stärker. JPG erhält einen weißen Hintergrund.
                </small>
              </div>
            )}
            <div className="converter-actions">
              <span className="queue-note">
                {entries.length
                  ? `${entries.length} ${entries.length === 1 ? "Datei ausgewählt" : "Dateien ausgewählt"}`
                  : "Eine Datei. Ein neues Format."}
              </span>
              <motion.button
                className="convert-button"
                whileHover={{ scale: 1.025 }}
                whileTap={{ scale: 0.975 }}
                onClick={convert}
                disabled={!pending.length || busy}
              >
                {busy ? (
                  <>
                    <span className="spinner" /> Konvertiert …
                  </>
                ) : (
                  <>
                    Konvertieren <Icon />
                  </>
                )}
              </motion.button>
            </div>
            {done.length > 0 && (
              <button
                className="zip-button"
                onClick={downloadAll}
                disabled={busy}
              >
                <Icon kind="download" /> Alle Ergebnisse als ZIP herunterladen
              </button>
            )}
          </div>
        </motion.section>
      </main>
    </div>
  );
}