import { useState } from "react";
import { CopyButton } from "../Modal";

// JSON-Formatierer: prüfen, schön formatieren oder minimieren – lokal.
export default function JsonTool() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  function run(mode: "format" | "minify") {
    setOutput("");
    setError("");
    const raw = input.trim();
    if (!raw) {
      setError("Bitte zuerst JSON einfügen.");
      return;
    }
    try {
      const parsed = JSON.parse(raw);
      setOutput(JSON.stringify(parsed, null, mode === "format" ? 2 : 0));
    } catch (parseError) {
      setError(
        parseError instanceof Error
          ? `Ungültiges JSON: ${parseError.message}`
          : "Ungültiges JSON.",
      );
    }
  }

  return (
    <div className="tool">
      <textarea
        className="tool-input"
        rows={7}
        placeholder='JSON einfügen, z. B. {"hallo":"welt"}'
        value={input}
        onChange={(event) => setInput(event.target.value)}
        spellCheck={false}
      />
      <div className="tool-row">
        <button type="button" className="primary-btn" onClick={() => run("format")}>
          Formatieren
        </button>
        <button type="button" className="ghost-btn" onClick={() => run("minify")}>
          Minimieren
        </button>
        {output && <CopyButton value={output} />}
      </div>
      {error && <p className="tool-error">{error}</p>}
      {output && (
        <textarea
          className="tool-output"
          rows={8}
          readOnly
          value={output}
          onFocus={(event) => event.target.select()}
        />
      )}
    </div>
  );
}