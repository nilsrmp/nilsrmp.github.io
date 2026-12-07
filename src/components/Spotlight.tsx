import { AnimatePresence, motion } from "motion/react";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { searchTools, type Tool } from "../lib/tools";
import { preloadToolChunks } from "./toolRegistry";
import { Icon } from "./Icon";

export default function Spotlight() {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const results = useMemo(() => searchTools(query), [query]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  useEffect(() => {
    // Chunk-Vorladung im Leerlauf: Popups öffnen danach ohne Ladeverzögerung.
    const idle = window.setTimeout(() => {
      preloadToolChunks();
      void import("./Converter");
    }, 1200);
    return () => window.clearTimeout(idle);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent2) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    };
    const onPointerDown = (event: globalThis.PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, []);

  function openTool(tool: Tool) {
    window.location.hash =
      tool.kind === "page" && tool.route ? tool.route : `#/tool/${tool.id}`;
    setQuery("");
    setOpen(false);
    inputRef.current?.blur();
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      if (results.length > 0) setActive((a) => (a + 1) % results.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (results.length > 0)
        setActive((a) => (a - 1 + results.length) % results.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      const tool = results[active];
      if (tool) openTool(tool);
    } else if (event.key === "Escape") {
      if (query) setQuery("");
      else {
        setOpen(false);
        inputRef.current?.blur();
      }
    }
  }

  return (
    <div className="spotlight" ref={rootRef}>
      <div className="search-wrap">
      <div className={`search-bar ${open ? "focused" : ""}`}>
        <span className="search-icon">
          <Icon name="search" size={19} />
        </span>
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-label="Tools durchsuchen"
          aria-expanded={open}
          aria-controls="spotlight-results"
          aria-activedescendant={
            open && results[active] ? `spotlight-option-${results[active].id}` : undefined
          }
          placeholder="Suche nach Tools, Prompts, Convertern …"
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
        />
        <kbd className="kbd-hint">⌘K</kbd>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            className="spotlight-panel"
            initial={{ opacity: 0, y: -4, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -3, scale: 0.99 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            <ul
              className="spotlight-results"
              id="spotlight-results"
              role="listbox"
              aria-label="Tool-Ergebnisse"
            >
              {results.map((tool, index) => (
                <li key={tool.id}>
                  <button
                    type="button"
                    id={`spotlight-option-${tool.id}`}
                    role="option"
                    aria-selected={index === active}
                    className={`spotlight-row ${index === active ? "active" : ""}`}
                    onMouseEnter={() => setActive(index)}
                    onClick={() => openTool(tool)}
                  >
                    <span className="tool-icon">
                      <Icon name={tool.icon} size={18} />
                    </span>
                    <span className="tool-text">
                      <span className="tool-title">{tool.title}</span>
                      <span className="tool-desc">{tool.description}</span>
                    </span>
                    <span className="tool-meta">
                      {index === active ? (
                        <span className="enter-hint">↵ öffnen</span>
                      ) : (
                        tool.category
                      )}
                    </span>
                  </button>
                </li>
              ))}
              {results.length === 0 && (
                <li className="no-results">
                  Keine Treffer für „{query.trim()}“
                </li>
              )}
            </ul>
            <div className="spotlight-foot">
              <span>
                <kbd>↑</kbd>
                <kbd>↓</kbd> Auswählen
              </span>
              <span>
                <kbd>↵</kbd> Öffnen
              </span>
              <span>
                <kbd>esc</kbd> Schließen
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      </div>

      <p className="landing-note">
        Tools &amp; Prompts – alles läuft lokal im Browser.
      </p>
    </div>
  );
}

// Der globale Listener braucht den DOM-Typ, nicht den React-Keyboardevent-Typ.
type KeyboardEvent2 = globalThis.KeyboardEvent;
