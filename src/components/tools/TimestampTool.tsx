import { useEffect, useState } from "react";
import { CopyButton } from "../Modal";

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function formatDate(date: Date) {
  return date.toLocaleString("de-DE", {
    dateStyle: "medium",
    timeStyle: "medium",
  });
}

// Unix-Timestamp: Uhr, Umrechnung Unix → Datum und Datum → Unix.
export default function TimestampTool() {
  const [now, setNow] = useState(() => Date.now());
  const [unixInput, setUnixInput] = useState("");
  const [dateInput, setDateInput] = useState("");

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const seconds = Math.floor(now / 1000);

  const unixDate = (() => {
    const value = unixInput.trim();
    if (!value) return null;
    const isMs = value.length > 10;
    const parsed = new Date(Number(value) * (isMs ? 1 : 1000));
    if (!value || Number.isNaN(parsed.getTime())) return { invalid: true as const };
    return { date: parsed, isMs };
  })();

  const dateUnix = (() => {
    if (!dateInput) return null;
    const parsed = new Date(dateInput);
    if (Number.isNaN(parsed.getTime())) return { invalid: true as const };
    return { unix: Math.floor(parsed.getTime() / 1000), date: parsed };
  })();

  return (
    <div className="tool">
      <div className="ts-now">
        <div>
          <span className="ts-label">Jetzt (Unix)</span>
          <code>{seconds}</code>
        </div>
        <CopyButton value={String(seconds)} label="Kopieren" />
      </div>
      <div className="ts-grid">
        <label className="ts-field">
          Unix → Datum
          <input
            type="text"
            inputMode="numeric"
            placeholder="z. B. 1765112953"
            value={unixInput}
            onChange={(event) => setUnixInput(event.target.value)}
          />
          {unixDate?.invalid && <span className="tool-error">Keine Zahl.</span>}
          {unixDate && !unixDate.invalid && (
            <span className="ts-result">
              {formatDate(unixDate.date)}
              {unixDate.isMs && <small> (Millisekunden erkannt)</small>}
            </span>
          )}
        </label>
        <label className="ts-field">
          Datum → Unix
          <input
            type="datetime-local"
            value={dateInput}
            onChange={(event) => setDateInput(event.target.value)}
          />
          {dateUnix?.invalid && <span className="tool-error">Ungültiges Datum.</span>}
          {dateUnix && !dateUnix.invalid && (
            <span className="ts-result">
              {dateUnix.unix}
              <small> · {formatDate(dateUnix.date)}</small>
            </span>
          )}
        </label>
      </div>
    </div>
  );
}