import { test, expect } from "@playwright/test";
import { unzipSync } from "fflate";
import { readFile } from "node:fs/promises";
import { PDFDocument } from "pdf-lib";

test("spotlight search finds the unified converter and legacy routes redirect", async ({
  page,
}) => {
  await page.goto("/");
  const search = page.getByRole("combobox", { name: "Tools durchsuchen" });
  await search.click();
  await search.fill("convert");
  await expect(page.getByRole("option").first()).toContainText("Datei-Konverter");
  await page.getByRole("option").first().click();
  await expect(page).toHaveURL(/#\/tool\/konverter$/);
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Datei-Konverter");
  await expect(dialog.locator(".converter-card")).toBeVisible();
  await expect(dialog.getByText("Lokal im Browser", { exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);

  // Alte Routen leiten auf das vereinheitlichte Tool um.
  for (const legacy of ["#/convert", "#/convert/bilder", "#/convert/dokumente"]) {
    await page.goto(`/${legacy}`);
    await expect(page.getByRole("dialog", { name: "Datei-Konverter" })).toBeVisible();
    await expect(page).toHaveURL(/#\/tool\/konverter$/);
    await page.keyboard.press("Escape");
  }
});

test("new tools open and work: text counter, JSON, timestamp, QR", async ({
  page,
}) => {
  await page.goto("/");
  const search = page.getByRole("combobox", { name: "Tools durchsuchen" });

  // Textzähler
  await search.fill("textz");
  await page.getByRole("option").first().click();
  let dialog = page.getByRole("dialog", { name: "Textzähler" });
  await expect(dialog).toContainText("Textzähler");
  await dialog.getByRole("textbox").fill("Hallo Welt, das ist ein Test.");
  await expect(dialog.locator(".stat-grid").first()).toContainText("6"); // Wörter
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Textzähler" })).toHaveCount(0);

  // JSON-Formatierer
  await search.fill("json");
  await page.getByRole("option").first().click();
  dialog = page.getByRole("dialog", { name: "JSON Formatierer" });
  await expect(dialog).toContainText("JSON Formatierer");
  await dialog.getByRole("textbox").fill('{"a":1,}');
  await dialog.getByRole("button", { name: "Formatieren" }).click();
  await expect(dialog.locator(".tool-error")).toContainText("Ungültiges JSON");
  await dialog.getByRole("textbox").fill('{"a":1}');
  await dialog.getByRole("button", { name: "Formatieren" }).click();
  await expect(dialog.locator(".tool-output")).toHaveValue('{\n  "a": 1\n}');
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "JSON Formatierer" })).toHaveCount(0);

  // Unix Timestamp
  await search.fill("unix");
  await page.getByRole("option").first().click();
  dialog = page.getByRole("dialog", { name: "Unix Timestamp" });
  await expect(dialog).toContainText("Unix Timestamp");
  await dialog.getByPlaceholder("z. B. 1765112953").fill("1765112953");
  await expect(dialog.locator(".ts-result").first()).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Unix Timestamp" })).toHaveCount(0);

  // QR-Code
  await search.fill("qr");
  await page.getByRole("option").first().click();
  dialog = page.getByRole("dialog", { name: "QR-Code" });
  await expect(dialog).toContainText("QR-Code");
  await dialog.getByRole("textbox").fill("https://nilsrump.me");
  await expect(dialog.locator(".qr-preview img")).toBeVisible();
});

test("modal tools open and close from spotlight", async ({ page }) => {
  await page.goto("/");
  const search = page.getByRole("combobox", { name: "Tools durchsuchen" });
  await search.fill("uuid");
  await page.getByRole("option").first().click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("UUID Generator");
  await dialog.getByRole("button", { name: "Generieren" }).click();
  await expect(dialog.locator(".id-chip").first()).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
});

test("real image formats, lossless JPEG rename, image PDF and PDF page exports", async ({
  page,
}) => {
  await page.goto("/#/tool/konverter");
  const result = await page.evaluate(async () => {
    const { convertLocal } = await import("/src/lib/conversion.ts");
    const canvas = document.createElement("canvas");
    canvas.width = 12;
    canvas.height = 8;
    const context = canvas.getContext("2d")!;
    context.fillStyle = "#7855ff";
    context.fillRect(0, 0, 6, 8);
    const blob = await new Promise<Blob>((resolve) =>
      canvas.toBlob((b) => resolve(b!), "image/png"),
    );
    const file = new File([blob], "test.png", { type: "image/png" });
    const results: Record<string, unknown> = {};
    for (const format of ["jpg", "jpeg", "png", "webp", "pdf"] as const) {
      const [output] = await convertLocal(file, format, 0.9);
      results[format] = {
        type: output.blob.type,
        name: output.name,
        bytes: output.blob.size,
      };
      if (format === "jpg") {
        const bitmap = await createImageBitmap(output.blob);
        context.clearRect(0, 0, 12, 8);
        context.drawImage(bitmap, 0, 0);
        results.white = Array.from(context.getImageData(11, 4, 1, 1).data);
        const [renamed] = await convertLocal(
          new File([output.blob], "original.jpeg", { type: "image/jpeg" }),
          "jpg",
          0.1,
        );
        results.lossless =
          JSON.stringify(
            Array.from(new Uint8Array(await renamed.blob.arrayBuffer())),
          ) ===
          JSON.stringify(
            Array.from(new Uint8Array(await output.blob.arrayBuffer())),
          );
      }
      if (format === "pdf") {
        results.pdfHeader = new TextDecoder().decode(
          await output.blob.slice(0, 5).arrayBuffer(),
        );
        for (const target of ["png", "jpg", "webp"] as const) {
          const pages = await convertLocal(
            new File([output.blob], "test.pdf", { type: "application/pdf" }),
            target,
            0.9,
          );
          results["pdf-" + target] = {
            count: pages.length,
            type: pages[0].blob.type,
            name: pages[0].name,
          };
        }
      }
    }

    // TXT und MD werden als PDF gerendert.
    for (const [name, mime] of [
      ["note.txt", "text/plain"],
      ["readme.md", "text/markdown"],
    ] as const) {
      const [output] = await convertLocal(
        new File([`Hallo Welt\nZeile zwei mit Umlauten: ä ö ü ß`], name, { type: mime }),
        "pdf",
        0.9,
      );
      results[name] = {
        type: output.blob.type,
        name: output.name,
        header: new TextDecoder().decode(await output.blob.slice(0, 5).arrayBuffer()),
      };
    }
    return results;
  });
  for (const [format, type] of Object.entries({
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    webp: "image/webp",
    pdf: "application/pdf",
  }))
    expect(result[format]).toMatchObject({ type, name: `test.${format}` });
  expect(result.lossless).toBe(true);
  for (const channel of (result.white as number[]).slice(0, 3)) expect(channel).toBeGreaterThanOrEqual(250);
  expect((result.white as number[])[3]).toBe(255);
  expect(result.pdfHeader).toBe("%PDF-");
  expect(result["pdf-png"]).toEqual({
    count: 1,
    type: "image/png",
    name: "test-page-01.png",
  });
  expect(result["pdf-jpg"]).toMatchObject({ count: 1, type: "image/jpeg" });
  expect(result["pdf-webp"]).toMatchObject({ count: 1, type: "image/webp" });
  expect(result["note.txt"]).toEqual({
    type: "application/pdf",
    name: "note.pdf",
    header: "%PDF-",
  });
  expect(result["readme.md"]).toEqual({
    type: "application/pdf",
    name: "readme.pdf",
    header: "%PDF-",
  });
});

test("batch conversion, downloads, ZIP, text upload and corrupt input handling", async ({
  page,
}) => {
  await page.goto("/#/tool/konverter");
  const bytes = await page.evaluate(async () => {
    const c = document.createElement("canvas");
    c.width = 10;
    c.height = 10;
    return Array.from(
      new Uint8Array(
        await (
          await new Promise<Blob>((r) => c.toBlob((b) => r(b!)))
        ).arrayBuffer(),
      ),
    );
  });
  await page.getByLabel("Dateien auswählen", { exact: true }).setInputFiles([
    { name: "one.png", mimeType: "image/png", buffer: Buffer.from(bytes) },
    { name: "two.png", mimeType: "image/png", buffer: Buffer.from(bytes) },
  ]);
  await expect(page.getByLabel("Zielformat für one.png")).toHaveValue("jpg");
  await page.getByRole("button", { name: "Konvertieren", exact: true }).click();
  await expect(page.getByRole("link", { name: "one.jpg" })).toBeVisible();
  await expect(page.getByRole("link", { name: "two.jpg" })).toBeVisible();
  const download = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Alle Ergebnisse als ZIP herunterladen" })
    .click();
  const saved = await download;
  const archive = unzipSync(await readFile((await saved.path())!));
  expect(Object.keys(archive)).toEqual(["one.jpg", "two.jpg"]);
  expect(Array.from(archive["one.jpg"].slice(0, 3))).toEqual([255, 216, 255]);

  // TXT-Upload im selben Feld: einziges Zielformat PDF, Download ist ein PDF.
  await page
    .getByLabel("Dateien auswählen", { exact: true })
    .setInputFiles({
      name: "notiz.txt",
      mimeType: "text/plain",
      buffer: Buffer.from("Eine Notiz mit Umlauten: ä ö ü"),
    });
  await expect(page.getByLabel("Zielformat für notiz.txt")).toHaveValue("pdf");
  await page.getByRole("button", { name: "Konvertieren", exact: true }).click();
  const textDownload = page.waitForEvent("download");
  await page.getByRole("link", { name: "notiz.pdf" }).click();
  const savedText = await textDownload;
  expect(
    (await readFile((await savedText.path())!)).subarray(0, 5).toString(),
  ).toBe("%PDF-");

  await page
    .getByLabel("Dateien auswählen", { exact: true })
    .setInputFiles({
      name: "broken.png",
      mimeType: "image/png",
      buffer: Buffer.from("broken"),
    });
  await page.getByRole("button", { name: "Konvertieren", exact: true }).click();
  await expect(page.getByText("Der Dateiinhalt stimmt nicht mit dem angegebenen Format überein.", { exact: true })).toBeVisible();
});

test("reject unsupported, empty and oversize inputs; PDF limit", async ({
  page,
}) => {
  await page.goto("/#/tool/konverter");
  await page
    .getByLabel("Dateien auswählen", { exact: true })
    .setInputFiles({
      name: "movie.mp4",
      mimeType: "video/mp4",
      buffer: Buffer.from("video"),
    });
  await expect(page.getByRole("alert")).toContainText(
    "Dateiformat wird hier nicht unterstützt",
  );
  const doc = await PDFDocument.create();
  for (let i = 0; i < 41; i++) doc.addPage();
  const pdfBytes = Array.from(await doc.save());
  const errors = await page.evaluate(async (pdfBytes) => {
    const { convertLocal } = await import("/src/lib/conversion.ts");
    const files = [
      new File([], "empty.png", { type: "image/png" }),
      new File([new Uint8Array(30 * 1024 * 1024 + 1)], "big.png", {
        type: "image/png",
      }),
      new File([new Uint8Array(pdfBytes)], "long.pdf", { type: "application/pdf" }),
    ];
    const result = [];
    for (const f of files)
      try {
        await convertLocal(f, "png", 0.9);
        result.push("unexpected-success");
      } catch (e) {
        result.push((e as Error).message);
      }
    return result;
  }, pdfBytes);
  expect(errors).toHaveLength(3);
  expect(errors.join(" ")).not.toContain("unexpected-success");
  expect(errors[2]).toContain("40");
});

test("quality slider appears for lossy targets and hides for PNG", async ({
  page,
}) => {
  await page.goto("/#/tool/konverter");
  const bytes = await page.evaluate(async () => {
    const c = document.createElement("canvas");
    c.width = 10;
    c.height = 10;
    return Array.from(
      new Uint8Array(
        await (
          await new Promise<Blob>((r) => c.toBlob((b) => r(b!)))
        ).arrayBuffer(),
      ),
    );
  });
  await page.getByLabel("Dateien auswählen", { exact: true }).setInputFiles({
    name: "foto.png",
    mimeType: "image/png",
    buffer: Buffer.from(bytes),
  });
  const quality = page.locator(".quality-control");
  await expect(quality).toBeVisible(); // Default JPG
  await expect(page.getByLabel("Zielformat für foto.png")).toContainText("JPG");
  await page.getByLabel("Zielformat für foto.png").selectOption("png");
  await expect(quality).toBeHidden();
  await page.getByLabel("Zielformat für foto.png").selectOption("webp");
  await expect(quality).toBeVisible();
});

test("desktop and mobile layouts fit viewport and render cleanly", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 1440, height: 1080 });
  await page.goto("/#/tool/konverter");
  const dialog = page.getByRole("dialog", { name: "Datei-Konverter" });
  await expect(dialog).toContainText("Datei-Konverter");
  await expect(page.locator(".converter-card")).toHaveCSS("opacity", "1");
  const box = await dialog.boundingBox();
  expect(box!.width).toBeLessThanOrEqual(1440);
  expect(box!.height).toBeLessThanOrEqual(1080);
  await page.screenshot({
    path: "test-results/converter-desktop.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );
  await page.screenshot({
    path: "test-results/converter-mobile.png",
    fullPage: true,
  });
  expect(errors).toEqual([]);
});