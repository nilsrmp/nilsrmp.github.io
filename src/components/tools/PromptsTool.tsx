import { useEffect, useState } from "react";
import { CopyButton } from "../Modal";
import { Icon } from "../Icon";
import { renderMarkdown } from "../../lib/markdown";

type PromptMeta = { file: string; title: string; description?: string };

export default function PromptsTool() {
  const [items, setItems] = useState<PromptMeta[] | null>(null);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<PromptMeta | null>(null);
  const [content, setContent] = useState<string | null>(null);

  useEffect(() => {
    fetch("prompts/manifest.json", { cache: "no-cache" })
      .then((response) => {
        if (!response.ok) throw new Error(String(response.status));
        return response.json() as Promise<{ prompts?: PromptMeta[] }>;
      })
      .then((data) => setItems(data.prompts ?? []))
      .catch(() => {
        setError("Prompts konnten nicht geladen werden.");
        setItems([]);
      });
  }, []);

  async function openPrompt(prompt: PromptMeta) {
    setSelected(prompt);
    setContent(null);
    try {
      const response = await fetch(`prompts/${prompt.file}`, { cache: "no-cache" });
      setContent(await response.text());
    } catch {
      setContent("*Prompt konnte nicht geladen werden.*");
    }
  }

  if (selected) {
    return (
      <div className="tool prompt-detail">
        <div className="tool-row between">
          <button
            type="button"
            className="ghost-btn"
            onClick={() => {
              setSelected(null);
              setContent(null);
            }}
          >
            <Icon name="back" size={15} /> Alle Prompts
          </button>
          {content !== null && <CopyButton value={content} label="Prompt kopieren" />}
        </div>
        <h3 className="prompt-title">{selected.title}</h3>
        <div className="markdown">
          {content === null ? <p className="hint">Lädt …</p> : renderMarkdown(content)}
        </div>
      </div>
    );
  }

  return (
    <div className="tool">
      {items === null && <p className="hint">Lädt …</p>}
      {error && <p className="tool-error">{error}</p>}
      {items !== null && items.length === 0 && !error && (
        <p className="hint">
          Noch keine Prompts gefunden. Eine .md-Datei in <code>public/prompts</code> ablegen
          und in der <code>manifest.json</code> eintragen.
        </p>
      )}
      <ul className="prompt-list">
        {items?.map((prompt) => (
          <li key={prompt.file}>
            <button type="button" onClick={() => openPrompt(prompt)}>
              <span className="prompt-list-icon">
                <Icon name="prompts" size={17} />
              </span>
              <span className="tool-text">
                <span className="tool-title">{prompt.title}</span>
                {prompt.description && (
                  <span className="tool-desc">{prompt.description}</span>
                )}
              </span>
              <span className="tool-meta">↗</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
