import { useState } from "react";
import { CopyButton } from "../Modal";

type Rgb = [number, number, number];

function parseHex(hex: string): Rgb | null {
  let value = hex.trim().replace(/^#/, "");
  if (value.length === 3) {
    value = value
      .split("")
      .map((c) => c + c)
      .join("");
  }
  if (!/^[0-9a-fA-F]{6}$/.test(value)) return null;
  return [
    Number.parseInt(value.slice(0, 2), 16),
    Number.parseInt(value.slice(2, 4), 16),
    Number.parseInt(value.slice(4, 6), 16),
  ];
}

function toRgbString([r, g, b]: Rgb): string {
  return `rgb(${r}, ${g}, ${b})`;
}

function toHslString([r0, g0, b0]: Rgb): string {
  const r = r0 / 255;
  const g = g0 / 255;
  const b = b0 / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  let h = 0;
  if (delta !== 0) {
    if (max === r) h = ((g - b) / delta) % 6;
    else if (max === g) h = (b - r) / delta + 2;
    else h = (r - g) / delta + 4;
  }
  h = Math.round(h * 60);
  if (h < 0) h += 360;
  const l = (max + min) / 2;
  const s = delta === 0 ? 0 : delta / (1 - Math.abs(2 * l - 1));
  return `hsl(${h}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
}

export default function ColorTool() {
  const [hex, setHex] = useState("#7c6ff0");
  const rgb = parseHex(hex);

  return (
    <div className="tool">
      <div className="color-preview">
        <span
          className="color-swatch"
          style={{ background: rgb ? `rgb(${rgb.join(", ")})` : "transparent" }}
          aria-hidden="true"
        />
        <div className="color-controls">
          <label className="field">
            HEX
            <input
              type="text"
              value={hex}
              onChange={(event) => setHex(event.target.value)}
              placeholder="#7c6ff0"
              aria-label="HEX-Farbe"
            />
          </label>
          <input
            type="color"
            className="color-picker"
            value={rgb ? `#${rgb.map((v) => v.toString(16).padStart(2, "0")).join("")}` : "#7c6ff0"}
            onChange={(event) => setHex(event.target.value)}
            aria-label="Farbwähler"
          />
        </div>
      </div>
      {!rgb && <p className="tool-error">Bitte gültigen HEX-Wert eingeben (z. B. #7c6ff0).</p>}
      {rgb && (
        <ul className="color-rows">
          {(
            [
              ["HEX", `#${rgb.map((v) => v.toString(16).padStart(2, "0")).join("")}`],
              ["RGB", toRgbString(rgb)],
              ["HSL", toHslString(rgb)],
            ] as const
          ).map(([label, value]) => (
            <li key={label}>
              <span className="color-label">{label}</span>
              <code>{value}</code>
              <CopyButton value={value} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
