import { useEffect, useState } from "react";
import { CopyButton } from "../Modal";

const SETS = {
  upper: "ABCDEFGHJKLMNPQRSTUVWXYZ",
  lower: "abcdefghijkmnpqrstuvwxyz",
  digits: "23456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.?/",
} as const;

type SetName = keyof typeof SETS;

const LABELS: Record<SetName, string> = {
  upper: "Großbuchstaben",
  lower: "Kleinbuchstaben",
  digits: "Zahlen",
  symbols: "Sonderzeichen",
};

export default function PasswordTool() {
  const [length, setLength] = useState(16);
  const [flags, setFlags] = useState<Record<SetName, boolean>>({
    upper: true,
    lower: true,
    digits: true,
    symbols: false,
  });
  const [password, setPassword] = useState("");

  useEffect(() => {
    let chars = "";
    (Object.keys(SETS) as SetName[]).forEach((name) => {
      if (flags[name]) chars += SETS[name];
    });
    if (!chars) {
      setPassword("");
      return;
    }
    const values = new Uint32Array(length);
    crypto.getRandomValues(values);
    let out = "";
    for (let i = 0; i < length; i += 1) out += chars[values[i] % chars.length];
    setPassword(out);
  }, [length, flags]);

  const activeSets = Object.values(flags).filter(Boolean).length;
  const strength =
    !password || activeSets === 0
      ? { label: "", score: 0 }
      : length >= 20 && activeSets >= 3
        ? { label: "Sehr stark", score: 3 }
        : length >= 14 && activeSets >= 2
          ? { label: "Stark", score: 2 }
          : length >= 10
            ? { label: "OK", score: 1 }
            : { label: "Länger wählen", score: 0 };

  return (
    <div className="tool">
      <div className="password-display">
        <code>{password || "Bitte mindestens eine Zeichenart wählen."}</code>
        <CopyButton value={password} />
      </div>
      {password && (
        <div className="strength" data-score={strength.score}>
          <span className="strength-bar" />
          <span>{strength.label}</span>
        </div>
      )}
      <label className="field slider-field">
        Länge <span className="slider-value">{length}</span>
        <input
          type="range"
          min={8}
          max={48}
          value={length}
          onChange={(event) => setLength(Number(event.target.value))}
        />
      </label>
      <div className="check-grid">
        {(Object.keys(SETS) as SetName[]).map((name) => (
          <label key={name} className="check">
            <input
              type="checkbox"
              checked={flags[name]}
              onChange={(event) =>
                setFlags((prev) => ({ ...prev, [name]: event.target.checked }))
              }
            />
            {LABELS[name]}
          </label>
        ))}
      </div>
      <p className="hint">Wird lokal im Browser erzeugt – nichts verlässt dein Gerät.</p>
    </div>
  );
}
