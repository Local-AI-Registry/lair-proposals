// Stamps one reader's copy of the Lumis 2026 Wrapped master PDF (built by lumis/wrapped/tools/build-pdf.js).
// Quiet by default. On every copy:
//   - a copy number (e.g. LW-7K3F9Q) small in each page footer, like a serial number
//   - the reader's name, business, email and copy number in hidden metadata and in hidden text on every page
//     (it does not show, but text search, copy-paste and PDF tools find it)
//   - every link back to the report, and a QR code per page, carry the reader's ref, so anyone who opens
//     a forwarded copy and clicks through shows up in the dashboard as coming from this reader's PDF
// With visibleName true, the footer also shows "Prepared for <name>, <business>".
// Plain TypeScript with no imports so Deno (the edge function) and Node (tests) can both run it; pass pdf-lib and
// qrcode-generator in as deps.

export type Reader = { copy: string; ref: string; name: string; business: string; email: string; date: string };
export type Manifest = { url: string; w: number; h: number; pages: { id: string; fg: string; bg: string; qr: { x: number; y: number; s: number } | null; prep: { x: number; y: number } }[] };

function rgbOf(PDFLib: any, css: string, fallback: [number, number, number]) {
  const m = /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/.exec(css || "");
  const [r, g, b] = m ? [+m[1], +m[2], +m[3]] : fallback;
  return PDFLib.rgb(r / 255, g / 255, b / 255);
}

export function readerUrl(base: string, id: string, ref: string) {
  const u = new URL(base);
  u.searchParams.set("utm_source", "pdf"); u.searchParams.set("utm_medium", "pdf"); u.searchParams.set("ref", ref);
  u.hash = id; return u.toString();
}

export async function stampPdf(bytes: Uint8Array, man: Manifest, who: Reader, deps: { PDFLib: any; qrcode: any; visibleName?: boolean; linkBase?: string }) {
  const { PDFLib, qrcode } = deps;
  const base = deps.linkBase || man.url;                         // where links should land (PDF_LINK_BASE)
  const { PDFDocument, StandardFonts, PDFName, PDFString, PDFDict, PDFArray } = PDFLib;
  const doc = await PDFDocument.load(bytes);
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const label = `Prepared for ${who.name}${who.business ? ", " + who.business : ""}`;
  doc.setTitle("Lumis 2026 Wrapped");
  doc.setAuthor("Lumis Cognition");
  doc.setSubject(`${label}. Copy ${who.copy}, ${who.date}. © 2026 Lumis Cognition; share with credit.`);
  doc.setKeywords(["Lumis Cognition", "2026 Wrapped", who.copy, who.email]);
  doc.setCreator("Lumis Cognition"); doc.setProducer("Lumis Cognition");
  doc.setCreationDate(new Date()); doc.setModificationDate(new Date());
  const info = doc.getInfoDict();
  info.set(PDFName.of("LumisCopy"), PDFString.of(who.copy));
  info.set(PDFName.of("LumisReader"), PDFString.of(`${who.name} | ${who.business} | ${who.email}`));

  const pages = doc.getPages();
  pages.forEach((page: any, i: number) => {
    const m = man.pages[i]; if (!m) return;
    const { width, height } = page.getSize();
    const k = width / man.w;                                        // CSS px to PDF points
    const fg = rgbOf(PDFLib, m.fg, [11, 26, 46]);
    const url = readerUrl(base, m.id, who.ref);

    // 1) point every link back to the report at this reader's ref
    const annots = page.node.lookup(PDFName.of("Annots"));
    if (annots instanceof PDFArray) {
      for (let j = 0; j < annots.size(); j++) {
        const a = annots.lookup(j); if (!(a instanceof PDFDict)) continue;
        const act = a.lookup(PDFName.of("A")); if (!(act instanceof PDFDict)) continue;
        const uri = act.lookup(PDFName.of("URI")); if (!uri || !uri.decodeText) continue;
        const s = uri.decodeText();
        if (s.split(/[?#]/)[0] === man.url.split(/[?#]/)[0]) {
          const hash = s.includes("#") ? s.split("#")[1] : m.id;
          act.set(PDFName.of("URI"), PDFString.of(readerUrl(base, hash, who.ref)));
        }
      }
    }

    // 2) QR code in the footer slot, ink on a white tile so every phone can scan it
    if (m.qr) {
      const q = qrcode(0, "M"); q.addData(url); q.make();
      const n = q.getModuleCount(), size = m.qr.s * k, pad = 2, x0 = m.qr.x * k, yTop = height - m.qr.y * k;
      const cell = (size - pad * 2) / n;
      page.drawRectangle({ x: x0, y: yTop - size, width: size, height: size, color: PDFLib.rgb(1, 1, 1) });
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c))
        page.drawRectangle({ x: x0 + pad + c * cell, y: yTop - pad - (r + 1) * cell, width: cell + 0.02, height: cell + 0.02, color: PDFLib.rgb(11 / 255, 26 / 255, 46 / 255) });
      const link = doc.context.register(doc.context.obj({ Type: "Annot", Subtype: "Link", Rect: [x0, yTop - size, x0 + size, yTop], Border: [0, 0, 0],
        A: { Type: "Action", S: "URI", URI: PDFString.of(url) } }));
      page.node.addAnnot(link);
    }

    // 3) copy number in the footer (and the reader's name if asked for)
    const line = (deps.visibleName ? label + " · " : "") + "No. " + who.copy;
    page.drawText(line, { x: m.prep.x * k, y: height - m.prep.y * k, size: 4.6, font, color: fg, opacity: 0.55 });

    // 4) hidden text: invisible on the page, found by search, copy-paste and text extraction
    page.drawText(`Lumis Cognition 2026 Wrapped · ${label} · ${who.email} · copy ${who.copy} · ${who.date}`,
      { x: 12, y: 6, size: 2, font, color: fg, opacity: 0 });
  });
  return await doc.save();
}
