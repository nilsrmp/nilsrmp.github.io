import { useMemo, useState } from "react";
import { CopyButton } from "../Modal";

export default function Base64Tool() {
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [input, setInput] = useState("");

  const { output, error } = useMemo(() => {
    if (!input) return { output: "", error: "" };
    try {
      if (mode === "encode") {
        const bytes = new TextEncoder().encode(input);
        let binary = "";
        for (let i = 0; i < bytes.length; i += 0x8000) {
          binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
        }
        return { output: btoa(binary), error: "" };
      }
      const bytes = Uint8Array.from(atob(input.trim()), (c) => c.charCodeAt(0));
      return { output: new TextDecoder().decode(bytes), error: "" };
    } catch {
      return {
        output: "",
        error:
          mode === "decode"
            ? "Das ist kein gültiges Base64 – bitte Eingabe prüfen."
            : "Eingabe konnte nicht enkodiert werden.",
      };
    }
  }, [input, mode]);

  return (
    <div className="tool">
      <div className="segmented" role="group" aria-label="Richtung">
        <button
          type="button"
          className={mode === "encode" ? "active" : ""}
          aria-pressed={mode === "encode"}
          onClick={() => setMode("encode")}
        >
          Enkodieren
        </button>
        <button
          type="button"
          className={mode === "decode" ? "active" : ""}
          aria-pressed={mode === "decode"}
          onClick={() => setMode("decode")}
        >
          Dekodieren
        </button>
      </div>
      <textarea
        className="tool-input"
        rows={4}
        value={input}
        placeholder={mode === "encode" ? "Text eingeben …" : "Base64 eingeben …"}
        onChange={(event) => setInput(event.target.value)}
        aria-label={mode === "encode" ? "Eingabetext" : "Base64-Eingabe"}
      />
      <div className="tool-row between">
        <span className={`tool-error ${error ? "" : "hidden"}`} role="status">
          {error}
        </span>
        <CopyButton value={output} />
      </div>
      {output && (
        <textarea
          className="tool-output"
          rows={4}
          readOnly
          value={output}
          aria-label="Ausgabe"
          onFocus={(event) => event.currentTarget.select()}
        />
      )}
    </div>
  );
}
