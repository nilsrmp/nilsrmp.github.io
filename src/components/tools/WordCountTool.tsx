import { useMemo, useState } from "react";

// Textzähler: Zeichen, Wörter, Zeilen, Sätze und Lesezeit in Echtzeit.
export default function WordCountTool() {
  const [text, setText] = useState("");

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/u).length : 0;
    const lines = trimmed ? text.split(/\n/u).length : 0;
    const sentences = trimmed
      ? (trimmed.match(/[.!?…]+(?=\s|$)/gu) ?? []).length +
        (!/[.!?…]$/u.test(trimmed) && trimmed.length > 0 ? 1 : 0)
      : 0;
    const minutes = words / 200;
    return {
      characters: [...text].length,
      noSpaces: [...text.replace(/\s+/gu, "")].length,
      words,
      lines,
      sentences,
      reading:
        words === 0
          ? "–"
          : minutes < 1
            ? "< 1 Min"
            : `${Math.ceil(minutes)} Min`,
    };
  }, [text]);

  return (
    <div className="tool">
      <textarea
        className="tool-input"
        rows={7}
        placeholder="Text hier einfügen oder eintippen …"
        value={text}
        onChange={(event) => setText(event.target.value)}
        spellCheck={false}
      />
      <dl className="stat-grid">
        <div>
          <dt>Wörter</dt>
          <dd>{stats.words}</dd>
        </div>
        <div>
          <dt>Zeichen</dt>
          <dd>{stats.characters}</dd>
        </div>
        <div>
          <dt>Zeichen (ohne Leerzeichen)</dt>
          <dd>{stats.noSpaces}</dd>
        </div>
        <div>
          <dt>Zeilen</dt>
          <dd>{stats.lines}</dd>
        </div>
        <div>
          <dt>Sätze</dt>
          <dd>{stats.sentences}</dd>
        </div>
        <div>
          <dt>Lesezeit</dt>
          <dd>{stats.reading}</dd>
        </div>
      </dl>
    </div>
  );
}