/**
 * Pure client-side A4 PDF generator for skin change observation summaries.
 * - Zero server uploads (all health data stays in the browser).
 * - Uses Canvas + embedded JPEG pages wrapped in a minimal spec-compliant PDF 1.4 binary,
 *   so Simplified Chinese text renders cleanly without bundling multi-MB CJK font files.
 */

import {
  CYCLE_PHASE_LABEL,
  DIET_LABEL,
  HYDRATION_LABEL,
  TRIGGER_LABEL,
  type DayPoint,
  type TrendsResult,
} from "./analysis";

const PAGE_W = 1240; // A4 @ 150 DPI
const PAGE_H = 1754;
const MARGIN = 84;
const CONTENT_W = PAGE_W - MARGIN * 2;
const PDF_PAGE_W = 595.28; // A4 in pt
const PDF_PAGE_H = 841.89;

const FONT_SANS =
  '"PingFang SC", "Microsoft YaHei", "Hiragino Sans GB", "Noto Sans CJK SC", sans-serif';
const FONT_SERIF = '"Songti SC", "STSong", "Noto Serif CJK SC", Georgia, serif';

const COLOR_INK = "#1a2230";
const COLOR_MUTED = "#5e6b80";
const COLOR_PRIMARY = "#2b5ce6";
const COLOR_LINE = "#dfe6f0";
const COLOR_BG_SOFT = "#f4f7fc";

function lifeFlags(day: DayPoint): string {
  const parts: string[] = [];
  if (day.sleepMinutes != null) {
    const h = Math.floor(day.sleepMinutes / 60);
    const m = day.sleepMinutes % 60;
    parts.push(`睡 ${h}h${m > 0 ? `${m}m` : ""}`);
  }
  if (day.hydrationLevel && day.hydrationLevel !== "unclear") {
    parts.push(`水 ${HYDRATION_LABEL[day.hydrationLevel]}`);
  }
  if (day.dietState === "usual") {
    parts.push("饮食平常");
  } else if (day.dietState === "answered" && day.dietTags.length > 0) {
    parts.push(
      day.dietTags
        .slice(0, 2)
        .map((tag) => DIET_LABEL[tag])
        .join("、"),
    );
  }
  if (day.cyclePhase && day.cyclePhase !== "unclear" && day.cyclePhase !== "declined") {
    parts.push(CYCLE_PHASE_LABEL[day.cyclePhase]);
  }
  if (day.triggerState === "answered" && day.triggerTags.length > 0) {
    parts.push(
      day.triggerTags
        .slice(0, 2)
        .map((tag) => TRIGGER_LABEL[tag])
        .join("、"),
    );
  }
  return parts.length > 0 ? parts.join(" · ") : "未记";
}

function lesionText(day: DayPoint): string {
  const s = day.skin;
  if (!s) return "未记录";
  if (s.lesionTotal == null) return s.uncertainCellCount > 0 ? "不确定" : "未填";
  return `${s.lesionTotal} (${s.inflammatoryTotal ?? "—"}/${s.comedoneTotal ?? "—"})`;
}

function sensitivityText(day: DayPoint): string {
  const s = day.skin;
  if (!s) return "未填";
  if (s.hasSensitivity) return s.sensitivityTags.join("、");
  if (s.explicitlyNoSensitivity) return "暂时没有";
  return "未填";
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  for (const para of text.split("\n")) {
    let line = "";
    for (const ch of para) {
      const next = line + ch;
      if (ctx.measureText(next).width > maxWidth && line.length > 0) {
        lines.push(line);
        line = ch;
      } else {
        line = next;
      }
    }
    if (line.length > 0) lines.push(line);
  }
  return lines.length > 0 ? lines : [""];
}

function dataUrlToBytes(dataUrl: string): Uint8Array {
  const base64 = dataUrl.slice(dataUrl.indexOf(",") + 1);
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

function concatBytes(chunks: Uint8Array[]): Uint8Array {
  const total = chunks.reduce((sum, c) => sum + c.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.length;
  }
  return out;
}

/** Wraps one or more JPEG canvas snapshots into a minimal valid PDF 1.4 binary. */
function buildPdfFromJpegs(jpegs: { bytes: Uint8Array; width: number; height: number }[]): Blob {
  const enc = new TextEncoder();
  const objects: Uint8Array[] = [];
  const pushObj = (parts: (string | Uint8Array)[]) => {
    objects.push(
      concatBytes(parts.map((p) => (typeof p === "string" ? enc.encode(p) : p))),
    );
    return objects.length; // 1-based object number
  };

  // Reserve 1: Catalog, 2: Pages
  pushObj(["<< /Type /Catalog /Pages 2 0 R >>"]);
  pushObj([""]); // placeholder for Pages object

  const pageIds: number[] = [];
  for (let i = 0; i < jpegs.length; i += 1) {
    const img = jpegs[i];
    const imgId = pushObj([
      `<< /Type /XObject /Subtype /Image /Width ${img.width} /Height ${img.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.bytes.length} >>\nstream\n`,
      img.bytes,
      "\nendstream",
    ]);
    const contentStream = `q\n${PDF_PAGE_W.toFixed(2)} 0 0 ${PDF_PAGE_H.toFixed(2)} 0 0 cm\n/Im${i} Do\nQ\n`;
    const contentBytes = enc.encode(contentStream);
    const contentId = pushObj([
      `<< /Length ${contentBytes.length} >>\nstream\n`,
      contentBytes,
      "\nendstream",
    ]);
    const pageId = pushObj([
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PDF_PAGE_W.toFixed(2)} ${PDF_PAGE_H.toFixed(2)}] /Resources << /XObject << /Im${i} ${imgId} 0 R >> >> /Contents ${contentId} 0 R >>`,
    ]);
    pageIds.push(pageId);
  }

  objects[1] = enc.encode(
    `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>`,
  );

  const bodyChunks: Uint8Array[] = [enc.encode("%PDF-1.4\n%\xFF\xFF\xFF\xFF\n")];
  const offsets: number[] = [0];
  let cursor = bodyChunks[0].length;

  for (let i = 0; i < objects.length; i += 1) {
    offsets.push(cursor);
    const header = enc.encode(`${i + 1} 0 obj\n`);
    const footer = enc.encode("\nendobj\n");
    bodyChunks.push(header, objects[i], footer);
    cursor += header.length + objects[i].length + footer.length;
  }

  const xrefStart = cursor;
  const xrefLines = [`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`];
  for (let i = 1; i <= objects.length; i += 1) {
    xrefLines.push(`${String(offsets[i]).padStart(10, "0")} 00000 n \n`);
  }
  const trailer = `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
  bodyChunks.push(enc.encode(xrefLines.join("") + trailer));

  const pdfBytes = concatBytes(bodyChunks);
  const copy = new Uint8Array(pdfBytes.length);
  copy.set(pdfBytes);
  return new Blob([copy], { type: "application/pdf" });
}

class PageCursor {
  pages: HTMLCanvasElement[] = [];
  canvas!: HTMLCanvasElement;
  ctx!: CanvasRenderingContext2D;
  y = MARGIN;

  constructor() {
    this.newPage();
  }

  newPage() {
    const canvas = document.createElement("canvas");
    canvas.width = PAGE_W;
    canvas.height = PAGE_H;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("无法创建 PDF 画布");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, PAGE_W, PAGE_H);
    this.pages.push(canvas);
    this.canvas = canvas;
    this.ctx = ctx;
    this.y = MARGIN;
  }

  ensureSpace(height: number) {
    if (this.y + height > PAGE_H - MARGIN - 40) {
      this.newPage();
    }
  }
}

export function renderSkinReportPdf(data: TrendsResult): Blob {
  const { skin } = data;
  const cursor = new PageCursor();
  const detailRows =
    data.range === 7 ? data.days : data.days.filter((day) => day.recorded);
  const omittedCount = data.days.length - detailRows.length;

  // Header
  {
    const { ctx } = cursor;
    ctx.fillStyle = COLOR_INK;
    ctx.font = `700 40px ${FONT_SERIF}`;
    ctx.fillText("Mikee · 皮肤变化观察摘要", MARGIN, cursor.y + 38);

    ctx.fillStyle = COLOR_MUTED;
    ctx.font = `400 20px ${FONT_SANS}`;
    const rangeText = `${data.from} 至 ${data.to}（近 ${data.range} 天）`;
    const rw = ctx.measureText(rangeText).width;
    ctx.fillText(rangeText, PAGE_W - MARGIN - rw, cursor.y + 34);

    cursor.y += 58;
    const noteLines = wrapLines(
      ctx,
      `生成日期：${data.to} · 数据仅来自本次浏览器访问记录，未上传服务器。本摘要仅用于自我回看与就医沟通参考，不构成医疗诊断或因果定性。缺记录与不确定均不按 0 计算。`,
      CONTENT_W,
    );
    ctx.fillStyle = COLOR_MUTED;
    ctx.font = `400 18px ${FONT_SANS}`;
    for (const line of noteLines) {
      ctx.fillText(line, MARGIN, cursor.y + 20);
      cursor.y += 28;
    }

    cursor.y += 14;
    ctx.strokeStyle = COLOR_LINE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(MARGIN, cursor.y);
    ctx.lineTo(PAGE_W - MARGIN, cursor.y);
    ctx.stroke();
    cursor.y += 32;
  }

  // Section 1: 皮肤状态概览
  {
    cursor.ensureSpace(270);
    const { ctx } = cursor;
    ctx.fillStyle = COLOR_INK;
    ctx.font = `700 26px ${FONT_SANS}`;
    ctx.fillText("一、皮肤状态概览", MARGIN, cursor.y + 26);
    cursor.y += 42;

    const gap = 18;
    const boxW = (CONTENT_W - gap * 2) / 3;
    const boxH = 122;
    const drawSummaryBox = (idx: number, title: string, main: string, sub: string) => {
      const x = MARGIN + idx * (boxW + gap);
      ctx.fillStyle = COLOR_BG_SOFT;
      ctx.strokeStyle = COLOR_LINE;
      ctx.lineWidth = 1.5;
      ctx.fillRect(x, cursor.y, boxW, boxH);
      ctx.strokeRect(x, cursor.y, boxW, boxH);

      ctx.fillStyle = COLOR_MUTED;
      ctx.font = `400 18px ${FONT_SANS}`;
      ctx.fillText(title, x + 20, cursor.y + 34);

      ctx.fillStyle = COLOR_INK;
      ctx.font = `700 24px ${FONT_SANS}`;
      ctx.fillText(main, x + 20, cursor.y + 72);

      ctx.fillStyle = COLOR_MUTED;
      ctx.font = `400 16px ${FONT_SANS}`;
      const subLines = wrapLines(ctx, sub, boxW - 40);
      ctx.fillText(subLines[0] ?? "", x + 20, cursor.y + 102);
    };

    drawSummaryBox(
      0,
      "皮肤记录覆盖",
      `${skin.recordedDays} / ${data.coverage.window} 天`,
      `未记录 ${skin.missingDays} 天（不按 0 算）`,
    );
    drawSummaryBox(
      1,
      "已知痘痘总数（均）",
      skin.avgLesionTotal != null ? `${skin.avgLesionTotal} 颗` : "暂未计数",
      skin.minLesionTotal != null && skin.maxLesionTotal != null
        ? `区间 ${skin.minLesionTotal}–${skin.maxLesionTotal} · 炎 ${skin.avgInflammatory ?? "—"} / 粉 ${skin.avgComedone ?? "—"}`
        : "需在分区计数中填写数字",
    );
    drawSummaryBox(
      2,
      "刺激体感汇总",
      skin.sensitivityCounts.length > 0
        ? `${skin.sensitivityCounts.length} 类出现`
        : skin.noSensitivityDays > 0
          ? "暂时没有"
          : "暂未记录",
      skin.sensitivityCounts.length > 0
        ? skin.sensitivityCounts.map((i) => `${i.label} ${i.count}天`).join(" · ")
        : skin.noSensitivityDays > 0
          ? `明确无刺激 ${skin.noSensitivityDays} 天`
          : "未填写刺激体感",
    );
    cursor.y += boxH + 18;

    const halfW = (CONTENT_W - gap) / 2;
    const drawHalfBox = (idx: number, title: string, value: string) => {
      const x = MARGIN + idx * (halfW + gap);
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = COLOR_LINE;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x, cursor.y, halfW, 76);

      ctx.fillStyle = COLOR_INK;
      ctx.font = `700 18px ${FONT_SANS}`;
      ctx.fillText(title, x + 18, cursor.y + 30);

      ctx.fillStyle = COLOR_MUTED;
      ctx.font = `400 17px ${FONT_SANS}`;
      const lines = wrapLines(ctx, value, halfW - 36);
      ctx.fillText(lines[0] ?? "", x + 18, cursor.y + 58);
    };

    drawHalfBox(
      0,
      "出油情况分布",
      skin.oilCounts.length > 0
        ? skin.oilCounts.map((i) => `${i.label} ${i.count}天`).join(" · ")
        : "暂未记录",
    );
    drawHalfBox(
      1,
      "干燥情况分布",
      skin.drynessCounts.length > 0
        ? skin.drynessCounts.map((i) => `${i.label} ${i.count}天`).join(" · ")
        : "暂未记录",
    );
    cursor.y += 96;

    if (skin.lesionTypeAvgs.length > 0) {
      ctx.fillStyle = COLOR_MUTED;
      ctx.font = `400 17px ${FONT_SANS}`;
      ctx.fillText(
        `分类日均已知数：${skin.lesionTypeAvgs.map((i) => `${i.label} ${i.avg} (${i.days}天)`).join(" · ")}`,
        MARGIN,
        cursor.y + 18,
      );
      cursor.y += 32;
    }
    cursor.y += 20;
  }

  // Section 2: 逐日皮肤变化明细（方案 A）
  {
    cursor.ensureSpace(120);
    const { ctx } = cursor;
    ctx.fillStyle = COLOR_INK;
    ctx.font = `700 26px ${FONT_SANS}`;
    ctx.fillText("二、逐日皮肤变化明细", MARGIN, cursor.y + 26);

    ctx.fillStyle = COLOR_MUTED;
    ctx.font = `400 17px ${FONT_SANS}`;
    const subNote =
      data.range === 7
        ? "近 7 天展示全部日期，空白标注「未记录」"
        : `已省略 ${omittedCount} 个无记录日期，仅列出有记录的日子`;
    const snw = ctx.measureText(subNote).width;
    ctx.fillText(subNote, PAGE_W - MARGIN - snw, cursor.y + 25);
    cursor.y += 42;

    const cols = [
      { label: "日期", w: 100 },
      { label: "痘痘 (总/炎/粉)", w: 170 },
      { label: "出油", w: 120 },
      { label: "干燥", w: 125 },
      { label: "刺激体感", w: 185 },
      { label: "当日生活标记", w: CONTENT_W - 700 },
    ];

    const drawHeaderRow = () => {
      const c = cursor.ctx;
      c.fillStyle = COLOR_BG_SOFT;
      c.fillRect(MARGIN, cursor.y, CONTENT_W, 44);
      c.strokeStyle = COLOR_LINE;
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(MARGIN, cursor.y);
      c.lineTo(PAGE_W - MARGIN, cursor.y);
      c.moveTo(MARGIN, cursor.y + 44);
      c.lineTo(PAGE_W - MARGIN, cursor.y + 44);
      c.stroke();

      let x = MARGIN + 10;
      c.fillStyle = COLOR_INK;
      c.font = `700 17px ${FONT_SANS}`;
      for (const col of cols) {
        c.fillText(col.label, x, cursor.y + 28);
        x += col.w;
      }
      cursor.y += 44;
    };

    drawHeaderRow();

    if (detailRows.length === 0) {
      cursor.ctx.fillStyle = COLOR_MUTED;
      cursor.ctx.font = `400 18px ${FONT_SANS}`;
      cursor.ctx.fillText("这段时间还没有记录。", MARGIN + 10, cursor.y + 34);
      cursor.y += 50;
    } else {
      for (const day of detailRows) {
        const values = [
          day.monthDay,
          lesionText(day),
          day.skin?.oilSummary ?? "未填",
          day.skin?.drynessSummary ?? "未填",
          sensitivityText(day),
          lifeFlags(day),
        ];

        cursor.ctx.font = `400 17px ${FONT_SANS}`;
        const cellLines = values.map((val, idx) =>
          wrapLines(cursor.ctx, val, cols[idx].w - 18),
        );
        const maxLines = Math.max(...cellLines.map((l) => l.length));
        const rowH = Math.max(44, maxLines * 24 + 18);

        if (cursor.y + rowH > PAGE_H - MARGIN - 40) {
          cursor.newPage();
          drawHeaderRow();
        }

        const c = cursor.ctx;
        let x = MARGIN + 10;
        for (let idx = 0; idx < cols.length; idx += 1) {
          c.fillStyle = idx <= 1 ? COLOR_INK : COLOR_MUTED;
          c.font = `${idx === 0 ? "700" : "400"} 17px ${FONT_SANS}`;
          cellLines[idx].forEach((line, li) => {
            c.fillText(line, x, cursor.y + 27 + li * 24);
          });
          x += cols[idx].w;
        }
        cursor.y += rowH;
        c.strokeStyle = COLOR_LINE;
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(MARGIN, cursor.y);
        c.lineTo(PAGE_W - MARGIN, cursor.y);
        c.stroke();
      }
    }
    cursor.y += 32;
  }

  // Section 3: 生活记录 × 皮肤状态同步线索
  {
    cursor.ensureSpace(120);
    cursor.ctx.fillStyle = COLOR_INK;
    cursor.ctx.font = `700 26px ${FONT_SANS}`;
    cursor.ctx.fillText("三、生活记录 × 皮肤状态同步线索", MARGIN, cursor.y + 26);
    cursor.y += 44;

    for (const item of data.skinComparisons) {
      const bodyText =
        item.status === "ok" && item.conclusion
          ? `${item.conclusion} 这是同一批记录里的共同出现，不代表因果，也不是诊断。`
          : `样本还不够。${item.insufficientNote ?? ""}`;
      cursor.ctx.font = `400 17px ${FONT_SANS}`;
      const lines = wrapLines(cursor.ctx, bodyText, CONTENT_W - 40);
      const boxH = 54 + lines.length * 26;

      cursor.ensureSpace(boxH + 14);
      const c = cursor.ctx;
      c.fillStyle = "#ffffff";
      c.strokeStyle = COLOR_LINE;
      c.lineWidth = 1.5;
      c.strokeRect(MARGIN, cursor.y, CONTENT_W, boxH);

      c.fillStyle = COLOR_PRIMARY;
      c.fillRect(MARGIN, cursor.y, 6, boxH);

      c.fillStyle = COLOR_INK;
      c.font = `700 19px ${FONT_SANS}`;
      c.fillText(item.title, MARGIN + 22, cursor.y + 32);

      c.fillStyle = COLOR_MUTED;
      c.font = `400 17px ${FONT_SANS}`;
      lines.forEach((line, li) => {
        c.fillText(line, MARGIN + 22, cursor.y + 62 + li * 26);
      });

      cursor.y += boxH + 14;
    }
    cursor.y += 20;
  }

  // Section 4: 看诊备忘
  {
    cursor.ensureSpace(180);
    const c = cursor.ctx;
    c.fillStyle = COLOR_INK;
    c.font = `700 26px ${FONT_SANS}`;
    c.fillText("四、看诊备忘 / 想问医生的问题", MARGIN, cursor.y + 26);
    cursor.y += 50;

    c.strokeStyle = COLOR_LINE;
    c.lineWidth = 1.5;
    for (let i = 0; i < 3; i += 1) {
      c.beginPath();
      c.moveTo(MARGIN, cursor.y + 36);
      c.lineTo(PAGE_W - MARGIN, cursor.y + 36);
      c.stroke();
      cursor.y += 48;
    }
  }

  // Page numbers
  cursor.pages.forEach((page, index) => {
    const c = page.getContext("2d");
    if (!c) return;
    c.fillStyle = COLOR_MUTED;
    c.font = `400 15px ${FONT_SANS}`;
    const footer = `Mikee · 第 ${index + 1} / ${cursor.pages.length} 页 · 仅本地生成，不代表医疗诊断`;
    const fw = c.measureText(footer).width;
    c.fillText(footer, (PAGE_W - fw) / 2, PAGE_H - 40);
  });

  const jpegs = cursor.pages.map((page) => ({
    bytes: dataUrlToBytes(page.toDataURL("image/jpeg", 0.92)),
    width: page.width,
    height: page.height,
  }));

  return buildPdfFromJpegs(jpegs);
}

export function downloadSkinReportPdf(data: TrendsResult): void {
  const blob = renderSkinReportPdf(data);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `mikee-皮肤变化摘要-${data.to}-近${data.range}天.pdf`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
