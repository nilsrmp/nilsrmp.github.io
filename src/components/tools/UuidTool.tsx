import { useState } from "react";
import { CopyButton } from "../Modal";

export default function UuidTool() {
  const [ids, setIds] = useState<string[]>([]);
  const [count, setCount] = useState(3);
  const [copiedId, setCopiedId] = useState("");

  function generate() {
    const next: string[] = [];
    for (let i = 0; i < count; i += 1) next.push(crypto.randomUUID());
    setIds(next);
    setCopiedId("");
  }

  async function copyId(id: string) {
    try {
      await navigator.clipboard.writeText(id);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(""), 1200);
    } catch {
      // Clipboard kann blockiert sein.
    }
  }

  return (
    <div className="tool">
      <div className="tool-row">
        <label className="field">
          Anzahl
          <input
            type="number"
            min={1}
            max={20}
            value={count}
            onChange={(event) =>
              setCount(
                Math.min(20, Math.max(1, Math.trunc(Number(event.target.value)) || 1)),
              )
            }
          />
        </label>
        <button type="button" className="primary-btn" onClick={generate}>
          Generieren
        </button>
        {ids.length > 0 && <CopyButton value={ids.join("\n")} label="Alle kopieren" />}
      </div>
      <ul className="id-list">
        {ids.length === 0 && (
          <li className="hint">Klicke auf „Generieren“, um UUIDs zu erzeugen.</li>
        )}
        {ids.map((id) => (
          <li key={id}>
            <button
              type="button"
              className={`id-chip ${copiedId === id ? "copied" : ""}`}
              title="Klicken zum Kopieren"
              onClick={() => copyId(id)}
            >
              {copiedId === id ? "Kopiert ✓" : id}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
