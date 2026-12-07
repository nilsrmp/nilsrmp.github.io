import { useEffect, useState } from "react";

// QR-Code aus Text oder Link, lokal im Browser erzeugt, mit PNG-Download.
export default function QrTool() {
  const [text, setText] = useState("");
  const [dataUrl, setDataUrl] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const value = text.trim();
    if (!value) {
      setDataUrl("");
      setError("");
      return;
    }
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const QRCode = await import("qrcode");
        const url = await QRCode.toDataURL(value, {
          width: 512,
          margin: 2,
          errorCorrectionLevel: "M",
        });
        if (!cancelled) {
          setDataUrl(url);
          setError("");
        }
      } catch {
        if (!cancelled) {
          setDataUrl("");
          setError("Der Text ist zu lang für einen QR-Code.");
        }
      }
    }, 180);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [text]);

  return (
    <div className="tool">
      <textarea
        className="tool-input"
        rows={4}
        placeholder="Text oder Link einfügen …"
        value={text}
        onChange={(event) => setText(event.target.value)}
        spellCheck={false}
      />
      {error && <p className="tool-error">{error}</p>}
      {dataUrl && (
        <div className="qr-preview">
          <img src={dataUrl} alt="QR-Code" width={200} height={200} />
          <a
            className="ghost-btn"
            href={dataUrl}
            download="qrcode.png"
          >
            PNG herunterladen
          </a>
        </div>
      )}
      {!text.trim() && !error && (
        <p className="hint">Der QR-Code erscheint, sobald Text eingetragen ist.</p>
      )}
    </div>
  );
}