import {
  Document,
  Packer,
  Paragraph,
  AlignmentType,
  ImageRun,
} from "docx";
import { PresetShape, TranslationStep } from "../data";

// Helper function to convert base64 image data to Uint8Array for docx ImageRun compatibility
function base64ToUint8Array(base64: string): Uint8Array {
  const binaryString = window.atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

// Helper function to draw a kawaii flower on canvas
function drawKawaiiFlower(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, color: string) {
  ctx.save();
  ctx.translate(cx, cy);
  
  // Draw 5 petals
  ctx.fillStyle = color;
  for (let i = 0; i < 5; i++) {
    ctx.rotate((72 * Math.PI) / 180);
    ctx.beginPath();
    ctx.arc(size * 0.55, 0, size * 0.45, 0, 2 * Math.PI);
    ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.15)";
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  
  // Center pistil (yellow)
  ctx.fillStyle = "#FBBF24"; // Amber 300
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.35, 0, 2 * Math.PI);
  ctx.fill();
  ctx.strokeStyle = "#D97706"; // Amber 600
  ctx.lineWidth = 1.5;
  ctx.stroke();
  
  ctx.restore();
}

// Helper to draw left and right side floral stalks
function drawFlowerVines(ctx: CanvasRenderingContext2D, x: number, minY: number, maxY: number) {
  ctx.save();
  // Draw safe stalk with slight curves
  ctx.strokeStyle = "#86EFAC"; // Green-300
  ctx.lineWidth = 4.5;
  ctx.lineCap = "round";
  
  ctx.beginPath();
  let currentY = minY;
  ctx.moveTo(x, currentY);
  while (currentY < maxY) {
    const nextY = Math.min(maxY, currentY + 140);
    const midY = (currentY + nextY) / 2;
    // wave slightly left/right alternately
    const offset = 18 * Math.sin(currentY * 0.01);
    ctx.bezierCurveTo(x + offset, midY, x - offset, midY, x, nextY);
    currentY = nextY;
  }
  ctx.stroke();

  // Draw cute mini leaves along the stalk
  ctx.fillStyle = "#A3E635"; // Lime-400
  const leafPoints = 14;
  for (let i = 0; i < leafPoints; i++) {
    const t = i / (leafPoints - 1);
    const cy = minY + t * (maxY - minY);
    const cx = x + 12 * Math.sin(cy * 0.01);
    
    // Left leaf
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.6 + 0.3 * Math.sin(cy * 0.05));
    ctx.beginPath();
    ctx.ellipse(-14, 0, 15, 7, 0, 0, 2 * Math.PI);
    ctx.fill();
    ctx.strokeStyle = "#15803D"; // Green-700
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();

    // Right leaf
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(0.6 + 0.3 * Math.sin(cy * 0.05));
    ctx.beginPath();
    ctx.ellipse(14, 0, 15, 7, 0, 0, 2 * Math.PI);
    ctx.fill();
    ctx.strokeStyle = "#15803D";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }

  // Draw colorful buds and sweet flowers
  const colors = ["#FB7185", "#FDBA74", "#FDE047", "#60A5FA", "#C084FC", "#F472B6", "#22D3EE"];
  const flowerPoints = 9;
  for (let i = 0; i < flowerPoints; i++) {
    const t = i / (flowerPoints - 1);
    const cy = minY + t * (maxY - minY);
    const cx = x + 12 * Math.sin(cy * 0.01);
    const color = colors[i % colors.length];
    drawKawaiiFlower(ctx, cx, cy, 17, color);
  }
  ctx.restore();
}

// ------------------------------------------------------------------------
// DRAW HIGH-DPI CANVAS (1414 x 2000 px) CORRESPONDING PERFECTLY TO A4 PORTRAIT (1:1.414)
// PAGE 1: Header, Student Identity, Target shape info, Worksheets Petunjuk, and expanded Grid Card
// ------------------------------------------------------------------------
export function drawPage1Canvas(
  shape: { name: string; title: string; initialPoint: [number, number]; coordinates: [number, number][] },
  isTeacher: boolean
): string {
  const canvas = document.createElement("canvas");
  // Precise A4 paper dimensions at 300 DPI high-resolution
  canvas.width = 1748;
  canvas.height = 2480;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  // Scale layout coordinates to fit 1748 x 2480 high resolution seamlessly
  ctx.scale(1748 / 1414, 2480 / 2000);

  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  // White base background
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, 1414, 2000);

  const drawRoundedRect = (
    c: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    fill = true,
    stroke = true
  ) => {
    c.beginPath();
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y);
    c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r);
    c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
    if (fill) c.fill();
    if (stroke) c.stroke();
  };

  const drawKawaiiStar = (c: CanvasRenderingContext2D, cx: number, cy: number, r: number) => {
    c.save();
    c.beginPath();
    c.fillStyle = "#FDE047";
    c.strokeStyle = "#EAB308";
    c.lineWidth = 2.5;
    const spikes = 5;
    let rot = Math.PI / 2 * 3;
    let x = cx;
    let y = cy;
    const step = Math.PI / spikes;

    c.moveTo(cx, cy - r);
    for (let i = 0; i < spikes; i++) {
      x = cx + Math.cos(rot) * r;
      y = cy + Math.sin(rot) * r;
      c.lineTo(x, y);
      rot += step;

      x = cx + Math.cos(rot) * (r * 0.4);
      y = cy + Math.sin(rot) * (r * 0.4);
      c.lineTo(x, y);
      rot += step;
    }
    c.lineTo(cx, cy - r);
    c.closePath();
    c.fill();
    c.stroke();
    c.restore();
  };

  const drawKawaiiHeart = (c: CanvasRenderingContext2D, cx: number, cy: number, r: number) => {
    c.save();
    c.translate(cx, cy);
    c.beginPath();
    c.fillStyle = "#FB7185";
    c.strokeStyle = "#E11D48";
    c.lineWidth = 2;
    c.moveTo(0, -r * 0.4);
    c.bezierCurveTo(-r * 0.4, -r, -r * 1.1, -r * 0.4, 0, r * 0.9);
    c.bezierCurveTo(r * 1.1, -r * 0.4, r * 0.4, -r, 0, -r * 0.4);
    c.closePath();
    c.fill();
    c.stroke();
    c.restore();
  };

  // 1. Draw beautiful colorful flower borders
  drawFlowerVines(ctx, 50, 110, 1890);
  drawFlowerVines(ctx, 1364, 110, 1890);

  drawKawaiiStar(ctx, 100, 240, 16);
  drawKawaiiStar(ctx, 1314, 240, 16);
  drawKawaiiHeart(ctx, 95, 1870, 14);
  drawKawaiiHeart(ctx, 1319, 1870, 14);

  // 2. Paper airplane
  ctx.save();
  ctx.translate(130, 100);
  ctx.rotate(-12 * Math.PI / 180);
  ctx.strokeStyle = "#F472B6";
  ctx.lineWidth = 3.2;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(-40, 80);
  ctx.bezierCurveTo(0, 110, 40, -10, -20, -20);
  ctx.bezierCurveTo(-70, -20, -20, 50, 20, 20);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "#FFE4E6";
  ctx.strokeStyle = "#EC4899";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(60, 15);
  ctx.lineTo(-10, 25);
  ctx.lineTo(15, -5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 3. Main Header Typography
  const fontTitleFmt = "bold 84px 'Arial Black', Impact, Arial, sans-serif";
  const drawBubbleTextShadowed = (
    c: CanvasRenderingContext2D,
    txt: string,
    tx: number,
    ty: number,
    fontStr: string,
    fillCol: string,
    outlineCol: string,
    shadowCol: string,
    shadowOffset: number
  ) => {
    c.save();
    c.font = fontStr;
    c.textAlign = "center";
    c.textBaseline = "middle";

    c.fillStyle = shadowCol;
    c.fillText(txt, tx + shadowOffset, ty + shadowOffset);

    c.strokeStyle = outlineCol;
    c.lineWidth = 16;
    c.lineJoin = "round";
    c.strokeText(txt, tx, ty);

    c.fillStyle = fillCol;
    c.fillText(txt, tx, ty);
    c.restore();
  };

  drawBubbleTextShadowed(
    ctx,
    "Worksheet",
    540,
    95,
    fontTitleFmt,
    "#1E3A8A",
    "#FFFFFF",
    "rgba(30, 58, 138, 0.22)",
    7
  );

  ctx.save();
  const subTitleText = `GeoConnect-Level ${isTeacher ? "Guru" : "1"}`;
  ctx.font = "bold 78px 'Arial Black', Impact, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const subX = 490;
  const subY = 185;

  ctx.fillStyle = "rgba(109, 40, 217, 0.22)";
  ctx.fillText(subTitleText, subX + 7, subY + 7);

  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 14;
  ctx.lineJoin = "round";
  ctx.strokeText(subTitleText, subX, subY);

  const titleGrad = ctx.createLinearGradient(subX - 350, subY, subX + 350, subY);
  titleGrad.addColorStop(0, "#06B6D4");
  titleGrad.addColorStop(0.35, "#EC4899");
  titleGrad.addColorStop(0.7, "#8B5CF6");
  titleGrad.addColorStop(1, "#A78BFA");

  ctx.fillStyle = titleGrad;
  ctx.fillText(subTitleText, subX, subY);
  ctx.restore();

  // 4. Pupils Metadata Box
  ctx.save();
  ctx.strokeStyle = "#F472B6";
  ctx.lineWidth = 3;
  ctx.setLineDash([7, 4]);
  ctx.fillStyle = "#FFF1F2";
  drawRoundedRect(ctx, 950, 40, 360, 130, 22, true, true);
  ctx.restore();

  ctx.fillStyle = "#1E293B";
  ctx.font = "bold 15.5px Arial, 'Helvetica Neue', Helvetica, sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";

  ctx.fillText("Nama Siswa :", 975, 75);
  ctx.fillText("Kelas           :", 975, 105);
  ctx.fillText("No Absen    :", 975, 135);

  ctx.fillStyle = "#D1D5DB";
  ctx.fillText("________________________", 1080, 72);
  ctx.fillText("________________________", 1080, 102);
  ctx.fillText("________________________", 1080, 132);

  if (isTeacher) {
    ctx.fillStyle = "#10B981";
    ctx.font = "bold italic 13px Arial, sans-serif";
    ctx.fillText("KUNCI JAWABAN", 1085, 72);
    ctx.fillText("GURU UTAMA", 1085, 102);
    ctx.fillText("UTUH", 1085, 132);
  }

  drawKawaiiFlower(ctx, 950, 40, 13, "#FF8A00");
  drawKawaiiFlower(ctx, 1310, 40, 13, "#00C2FF");

  // 5. Centered shape title banner
  ctx.save();
  const bentukText = `Bentuk : ${shape.name.toUpperCase()}`;
  ctx.font = "bold 32px 'Arial Black', Impact, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const bannerW = ctx.measureText(bentukText).width + 120;
  const bannerH = 68;
  const bannerX = 707 - bannerW / 2;
  const bannerY = 265;

  ctx.fillStyle = "#FF8A00";
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 4.5;
  ctx.shadowColor = "rgba(251, 146, 60, 0.4)";
  ctx.shadowBlur = 10;
  drawRoundedRect(ctx, bannerX, bannerY, bannerW, bannerH, 34, true, true);
  ctx.shadowBlur = 0;

  ctx.strokeStyle = "#78350F";
  ctx.lineWidth = 5;
  ctx.strokeText(bentukText, 707, bannerY + bannerH / 2);
  ctx.fillStyle = "#FFFFFF";
  ctx.fillText(bentukText, 707, bannerY + bannerH / 2);

  drawKawaiiStar(ctx, bannerX + 40, bannerY + bannerH / 2, 16);
  drawKawaiiStar(ctx, bannerX + bannerW - 40, bannerY + bannerH / 2, 16);
  ctx.restore();

  // 6. Petunjuk Pengerjaan Box (On Page 1)
  ctx.save();
  const petunjukX = 120;
  const petunjukY = 360;
  const petunjukW = 1174;
  const petunjukH = 225; // Increased height to comfortably fit larger font with generous spacing

  ctx.fillStyle = "#FFFBEB"; // amber-50
  ctx.strokeStyle = "#FDE68A"; // amber-200
  ctx.lineWidth = 3.5;
  drawRoundedRect(ctx, petunjukX, petunjukY, petunjukW, petunjukH, 20, true, true);

  // Pink Tab badge "PETUNJUK"
  ctx.fillStyle = "#F43F5E";
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, petunjukX + 30, petunjukY - 18, 260, 36, 18, true, true);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 15px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("🌸 PETUNJUK PENGERJAAN", petunjukX + 160, petunjukY);

  const instructions = [
    `Mulai dari titik koordinat awal: A(${shape.initialPoint[0]}, ${shape.initialPoint[1]}) pada Papan Koordinat Kartesius.`,
    "Terapkan translasi berurutan sesuai arah pergeseran yang tertera di Halaman 2 (KOTAK INSTRUKSI TRANSLASI).",
    "Rumus Pergeseran Translasi: A' = (x + Tx, y + Ty). Berikan nama titik baru hasil translasi: T1, T2, dst.",
    "Hubungkan titik hasil translasi terbaru dengan titik sebelumnya secara langsung membentuk garis lurus.",
    "Lanjutkan memindahkan titik demi titik hingga seluruh instruksi translasi selesai, lalu warnai lukisan kreatifmu!"
  ];

  ctx.textAlign = "left";
  ctx.font = "bold 18.5px Arial, sans-serif"; // Significantly larger, extremely clear text
  ctx.fillStyle = "#1E293B"; // Dark slate for ultra-clear readability
  instructions.forEach((inst, idx) => {
    // 18.5px font size with 36px offset provides a generous 1.5 line height + clear paragraph gap
    const yLine = petunjukY + 48 + idx * 36;
    drawKawaiiFlower(ctx, petunjukX + 35, yLine, 10, "#F472B6");
    ctx.fillText(inst, petunjukX + 60, yLine + 2);
  });
  ctx.restore();

  // 7. EXPANDED Cartesian Grid Card
  ctx.save();
  const gridCardX = 120;
  const gridCardY = 600; // Shifted down slightly to fit the premium petunjuk block
  const gridCardW = 1174;
  const gridCardH = 1255; // Slightly reduced to keep exactly within boundaries of Page 1

  ctx.fillStyle = "#FFFFFF";
  ctx.strokeStyle = "#0EA5E9"; // Sky Blue solid border
  ctx.lineWidth = 5;
  drawRoundedRect(ctx, gridCardX, gridCardY, gridCardW, gridCardH, 24, true, true);

  const centerX = 707;
  const centerY = 1210; // Center coordinates within the huge height
  const stepSize = 55; // 500 px wide grid canvas inside the card expanded scale

  // Thick grey grid lines
  ctx.strokeStyle = "#94A3B8";
  ctx.lineWidth = 1.8;
  for (let i = -10; i <= 10; i++) {
    const gx = centerX + i * stepSize;
    const gy = centerY - i * stepSize;

    // vertical gridline
    ctx.beginPath();
    ctx.moveTo(gx, centerY - 10 * stepSize);
    ctx.lineTo(gx, centerY + 10 * stepSize);
    ctx.stroke();

    // horizontal gridline
    ctx.beginPath();
    ctx.moveTo(centerX - 10 * stepSize, gy);
    ctx.lineTo(centerX + 10 * stepSize, gy);
    ctx.stroke();
  }

  // Draw bold axis lines with arrowheads
  ctx.strokeStyle = "#0F172A";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";

  // Y-axis
  ctx.beginPath();
  ctx.moveTo(centerX, centerY - 10.6 * stepSize);
  ctx.lineTo(centerX, centerY + 10.6 * stepSize);
  ctx.stroke();

  // X-axis
  ctx.beginPath();
  ctx.moveTo(centerX - 10.6 * stepSize, centerY);
  ctx.lineTo(centerX + 10.6 * stepSize, centerY);
  ctx.stroke();

  // Arrow drawing function
  const drawCleanArrow = (tx: number, ty: number, angle: number) => {
    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(angle);
    ctx.fillStyle = "#0F172A";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-12, -6);
    ctx.lineTo(-12, 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  drawCleanArrow(centerX, centerY - 10.6 * stepSize, -Math.PI / 2);
  drawCleanArrow(centerX, centerY + 10.6 * stepSize, Math.PI / 2);
  drawCleanArrow(centerX + 10.6 * stepSize, centerY, 0);
  drawCleanArrow(centerX - 10.6 * stepSize, centerY, Math.PI);

  // Axis letters labels
  ctx.fillStyle = "#0F172A";
  ctx.font = "bold 28px Arial, sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("Y", centerX + 20, centerY - 10 * stepSize);
  ctx.fillText("X", centerX + 10 * stepSize + 20, centerY - 20);

  // Axis number labels and division units ticks
  ctx.font = "bold 14px monospace, Arial";
  for (let i = -10; i <= 10; i++) {
    const gx = centerX + i * stepSize;
    const gy = centerY - i * stepSize;

    // Draw little tick marks on axes line
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 2.5;

    // horizontal ticks
    ctx.beginPath();
    ctx.moveTo(gx, centerY - 5);
    ctx.lineTo(gx, centerY + 5);
    ctx.stroke();

    // vertical ticks
    ctx.beginPath();
    ctx.moveTo(centerX - 5, gy);
    ctx.lineTo(centerX + 5, gy);
    ctx.stroke();

    if (i !== 0) {
      // Horizontal labels
      ctx.fillStyle = "#1E293B";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(String(i), gx, centerY + 12);

      // Vertical labels
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText(String(i), centerX - 12, gy);
    }
  }

  // Draw 0 at origin intersection
  ctx.fillStyle = "#0F172A";
  ctx.textAlign = "right";
  ctx.textBaseline = "top";
  ctx.fillText("0", centerX - 8, centerY + 8);

  // If Teacher Mode, render the complete shape solution in the grid
  if (isTeacher && shape.coordinates && shape.coordinates.length > 0) {
    const mapXCoord = (x: number) => centerX + x * stepSize;
    const mapYCoord = (y: number) => centerY - y * stepSize;
    const coordsList = shape.coordinates;

    // Draw filled solution polygon
    ctx.fillStyle = "rgba(139, 92, 246, 0.16)";
    ctx.strokeStyle = "#8B5CF6";
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(mapXCoord(coordsList[0][0]), mapYCoord(coordsList[0][1]));
    for (let j = 1; j < coordsList.length; j++) {
      ctx.lineTo(mapXCoord(coordsList[j][0]), mapYCoord(coordsList[j][1]));
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Draw Cyan pergeseran vector dotted paths
    ctx.strokeStyle = "#06B6D4";
    ctx.lineWidth = 3;
    ctx.setLineDash([5, 5]);

    for (let j = 1; j < coordsList.length; j++) {
      const px = mapXCoord(coordsList[j - 1][0]);
      const py = mapYCoord(coordsList[j - 1][1]);
      const cx = mapXCoord(coordsList[j][0]);
      const cy = mapYCoord(coordsList[j][1]);

      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(cx, cy);
      ctx.stroke();

      // Bold Arrow guidance along vector path
      const angle = Math.atan2(cy - py, cx - px);
      ctx.save();
      ctx.setLineDash([]);
      ctx.fillStyle = "#06B6D4";
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-9, -4.5);
      ctx.lineTo(-9, 4.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.setLineDash([]);

    // Draw vertices node dots
    coordsList.forEach((pt, j) => {
      const px = mapXCoord(pt[0]);
      const py = mapYCoord(pt[1]);
      const isInitialPT = j === 0;

      ctx.fillStyle = isInitialPT ? "rgba(239, 68, 68, 0.25)" : "rgba(139, 92, 246, 0.25)";
      ctx.beginPath();
      ctx.arc(px, py, 11, 0, 2 * Math.PI);
      ctx.fill();

      // Bold node point dot
      ctx.fillStyle = isInitialPT ? "#EF4444" : "#8B5CF6";
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(px, py, 6, 0, 2 * Math.PI);
      ctx.fill();
      ctx.stroke();

      // Labeled vertices tags popup
      ctx.font = "bold 11.5px Arial, sans-serif";
      const txtLabel = isInitialPT ? "A awal" : `T${j}`;
      const fullLabelStr = `${txtLabel} (${pt[0]},${pt[1]})`;
      const txtW = ctx.measureText(fullLabelStr).width;

      ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
      ctx.fillRect(px + 8, py - 16, txtW + 8, 16);
      ctx.strokeStyle = isInitialPT ? "#FCA5A5" : "#C084FC";
      ctx.lineWidth = 1;
      ctx.strokeRect(px + 8, py - 16, txtW + 8, 16);

      ctx.fillStyle = "#0F172A";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(fullLabelStr, px + 12, py - 8);
    });
  }
  ctx.restore();

  // 8. Bottom Inspirational Footer
  ctx.save();
  ctx.strokeStyle = "#E2E8F0";
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.moveTo(110, 1872);
  ctx.lineTo(1304, 1872);
  ctx.stroke();
  ctx.setLineDash([]);

  // Swirly elegant botanical vine decoration
  ctx.strokeStyle = "#86EFAC";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(480, 1915);
  ctx.bezierCurveTo(550, 1935, 610, 1905, 707, 1915);
  ctx.bezierCurveTo(804, 1905, 864, 1935, 934, 1915);
  ctx.stroke();

  ctx.fillStyle = "#A3E635";
  for (let lx = 520; lx <= 890; lx += 60) {
    ctx.beginPath();
    ctx.ellipse(lx, 1915 + 4 * Math.sin(lx * 0.1), 8, 4, Math.PI / 4, 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();
  }

  drawKawaiiFlower(ctx, 380, 1915, 20, "#FB7185");
  drawKawaiiFlower(ctx, 1034, 1915, 20, "#C084FC");

  ctx.fillStyle = "#4F46E5";
  ctx.font = "bold italic 20px 'Comic Sans MS', 'Helvetica Neue', Helvetica, cursive, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Belajar asik -Matematika menarik-dengan menggambar dengan GeoConnect berbasis permainan dot-to-dot", 707, 1915);

  ctx.fillStyle = "#94A3B8";
  ctx.font = "bold 13.5px monospace, Arial";
  ctx.fillText("© 2026 Worksheet GeoConnect. Halaman 1 — Papan Menggambar & Identitas.", 707, 1955);
  ctx.restore();

  return canvas.toDataURL("image/png");
}

// ------------------------------------------------------------------------
// PAGE 2: Header branding and beautiful Translation Instructions Card Cells (T1 to T20/24)
// ------------------------------------------------------------------------
export function drawPage2Canvas(
  shape: { name: string; title: string; initialPoint: [number, number]; coordinates: [number, number][] },
  translations: TranslationStep[],
  numTranslasi: number,
  isTeacher: boolean
): string {
  const canvas = document.createElement("canvas");
  // Precise A4 paper dimensions at 300 DPI high-resolution
  canvas.width = 1748;
  canvas.height = 2480;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  // Scale layout coordinates to fit 1748 x 2480 high resolution seamlessly
  ctx.scale(1748 / 1414, 2480 / 2000);

  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  // White base background
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, 1414, 2000);

  const drawRoundedRect = (
    c: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    fill = true,
    stroke = true
  ) => {
    c.beginPath();
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y);
    c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r);
    c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
    if (fill) c.fill();
    if (stroke) c.stroke();
  };

  const drawKawaiiStar = (c: CanvasRenderingContext2D, cx: number, cy: number, r: number) => {
    c.save();
    c.beginPath();
    c.fillStyle = "#FDE047";
    c.strokeStyle = "#EAB308";
    c.lineWidth = 2.5;
    const spikes = 5;
    let rot = Math.PI / 2 * 3;
    let x = cx;
    let y = cy;
    const step = Math.PI / spikes;

    c.moveTo(cx, cy - r);
    for (let i = 0; i < spikes; i++) {
      x = cx + Math.cos(rot) * r;
      y = cy + Math.sin(rot) * r;
      c.lineTo(x, y);
      rot += step;

      x = cx + Math.cos(rot) * (r * 0.4);
      y = cy + Math.sin(rot) * (r * 0.4);
      c.lineTo(x, y);
      rot += step;
    }
    c.lineTo(cx, cy - r);
    c.closePath();
    c.fill();
    c.stroke();
    c.restore();
  };

  const drawKawaiiHeart = (c: CanvasRenderingContext2D, cx: number, cy: number, r: number) => {
    c.save();
    c.translate(cx, cy);
    c.beginPath();
    c.fillStyle = "#FB7185";
    c.strokeStyle = "#E11D48";
    c.lineWidth = 2;
    c.moveTo(0, -r * 0.4);
    c.bezierCurveTo(-r * 0.4, -r, -r * 1.1, -r * 0.4, 0, r * 0.9);
    c.bezierCurveTo(r * 1.1, -r * 0.4, r * 0.4, -r, 0, -r * 0.4);
    c.closePath();
    c.fill();
    c.stroke();
    c.restore();
  };

  // 1. Decorative borders and elements
  drawFlowerVines(ctx, 50, 110, 1890);
  drawFlowerVines(ctx, 1364, 110, 1890);

  drawKawaiiStar(ctx, 100, 240, 16);
  drawKawaiiStar(ctx, 1314, 240, 16);
  drawKawaiiHeart(ctx, 95, 1870, 14);
  drawKawaiiHeart(ctx, 1319, 1870, 14);

  // 2. Paper airplane drawing at top left
  ctx.save();
  ctx.translate(130, 100);
  ctx.rotate(-12 * Math.PI / 180);
  ctx.strokeStyle = "#F472B6";
  ctx.lineWidth = 3.2;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(-40, 80);
  ctx.bezierCurveTo(0, 110, 40, -10, -20, -20);
  ctx.bezierCurveTo(-70, -20, -20, 50, 20, 20);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "#FFE4E6";
  ctx.strokeStyle = "#EC4899";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(60, 15);
  ctx.lineTo(-10, 25);
  ctx.lineTo(15, -5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 3. Main Header Typography
  const fontTitleFmt = "bold 84px 'Arial Black', Impact, Arial, sans-serif";
  const drawBubbleTextShadowed = (
    c: CanvasRenderingContext2D,
    txt: string,
    tx: number,
    ty: number,
    fontStr: string,
    fillCol: string,
    outlineCol: string,
    shadowCol: string,
    shadowOffset: number
  ) => {
    c.save();
    c.font = fontStr;
    c.textAlign = "center";
    c.textBaseline = "middle";

    c.fillStyle = shadowCol;
    c.fillText(txt, tx + shadowOffset, ty + shadowOffset);

    c.strokeStyle = outlineCol;
    c.lineWidth = 16;
    c.lineJoin = "round";
    c.strokeText(txt, tx, ty);

    c.fillStyle = fillCol;
    c.fillText(txt, tx, ty);
    c.restore();
  };

  drawBubbleTextShadowed(
    ctx,
    "Worksheet",
    540,
    95,
    fontTitleFmt,
    "#1E3A8A",
    "#FFFFFF",
    "rgba(30, 58, 138, 0.22)",
    7
  );

  ctx.save();
  const subTitleText = `GeoConnect-Level ${isTeacher ? "Guru" : "1"}`;
  ctx.font = "bold 78px 'Arial Black', Impact, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const subX = 490;
  const subY = 185;

  ctx.fillStyle = "rgba(109, 40, 217, 0.22)";
  ctx.fillText(subTitleText, subX + 7, subY + 7);

  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 14;
  ctx.lineJoin = "round";
  ctx.strokeText(subTitleText, subX, subY);

  const titleGrad = ctx.createLinearGradient(subX - 350, subY, subX + 350, subY);
  titleGrad.addColorStop(0, "#06B6D4");
  titleGrad.addColorStop(0.35, "#EC4899");
  titleGrad.addColorStop(0.7, "#8B5CF6");
  titleGrad.addColorStop(1, "#A78BFA");

  ctx.fillStyle = titleGrad;
  ctx.fillText(subTitleText, subX, subY);
  ctx.restore();

  // 4. Little top-right mini label designating Halaman kedua
  ctx.save();
  ctx.fillStyle = "#FFF1F2";
  ctx.strokeStyle = "#F472B6";
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, 980, 48, 300, 75, 16, true, true);
  ctx.fillStyle = "#BE185D";
  ctx.font = "bold 15px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Halaman 2 / Penunjuk Arah", 1130, 72);
  ctx.font = "bold 13px 'Courier New', monospace";
  ctx.fillStyle = "#475569";
  ctx.fillText(`Target: ${shape.name.toUpperCase()}`, 1130, 98);
  ctx.restore();

  // 5. Ribbon "INFORMASI TRANSLASI"
  const drawRibbonBanner = (
    c: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    w: number,
    h: number,
    text: string
  ) => {
    c.save();
    c.translate(cx, cy);

    c.fillStyle = "#9D174D";
    c.beginPath();
    c.moveTo(-15, h - 8);
    c.lineTo(5, h + 12);
    c.lineTo(25, h - 8);
    c.closePath();
    c.fill();

    c.beginPath();
    c.moveTo(w + 15, h - 8);
    c.lineTo(w - 5, h + 12);
    c.lineTo(w - 25, h - 8);
    c.closePath();
    c.fill();

    // Left block ribbon ear
    c.fillStyle = "#F472B6";
    c.strokeStyle = "#9D174D";
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(15, 8);
    c.lineTo(-45, 18);
    c.lineTo(-25, h - 5);
    c.lineTo(15, h - 8);
    c.closePath();
    c.fill();
    c.stroke();

    // Right block ribbon ear
    c.beginPath();
    c.moveTo(w - 15, 8);
    c.lineTo(w + 45, 18);
    c.lineTo(w + 25, h - 5);
    c.lineTo(w - 15, h - 8);
    c.closePath();
    c.fill();
    c.stroke();

    // Main header block
    const ribbonGrad = c.createLinearGradient(0, 0, w, 0);
    ribbonGrad.addColorStop(0, "#EC4899");
    ribbonGrad.addColorStop(0.5, "#D946EF");
    ribbonGrad.addColorStop(1, "#EC4899");
    c.fillStyle = ribbonGrad;
    c.strokeStyle = "#FFFFFF";
    c.lineWidth = 3.5;
    drawRoundedRect(c, 0, 0, w, h, 16, true, true);

    c.save();
    c.strokeStyle = "#FFFFFF";
    c.lineWidth = 2;
    c.setLineDash([7, 4]);
    drawRoundedRect(c, 7, 7, w - 14, h - 14, 11, false, true);
    c.restore();

    c.fillStyle = "#FFFFFF";
    c.font = "bold 26px 'Arial Black', Impact, sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.letterSpacing = "2px";
    c.shadowColor = "rgba(0, 0, 0, 0.3)";
    c.shadowBlur = 4;
    c.shadowOffsetX = 1.8;
    c.shadowOffsetY = 1.8;
    c.fillText(text, w / 2, h / 2);
    c.restore();
  };

  const ribbonW = 750;
  const ribbonH = 60;
  const ribbonX = 707 - ribbonW / 2;
  const ribbonY = 265;
  drawRibbonBanner(ctx, ribbonX, ribbonY, ribbonW, ribbonH, "KOTAK INSTRUKSI TRANSLASI");

  drawKawaiiFlower(ctx, ribbonX - 25, ribbonY + ribbonH / 2, 14, "#4ADE80");
  drawKawaiiFlower(ctx, ribbonX + ribbonW + 25, ribbonY + ribbonH / 2, 14, "#60A5FA");

  // 6. Large, highly spacious Translation instruction cells
  // Content box size: width 1174, height 1345 (Y = 360 to Y = 1705)
  ctx.save();
  const instructBoxX = 120;
  const instructBoxY = 360;
  const instructBoxW = 1174;
  const instructBoxH = 1345; // reduced slightly to fit Starting Point banner below

  ctx.fillStyle = "rgba(240, 253, 250, 0.2)";
  ctx.strokeStyle = "#CCFBF1";
  ctx.lineWidth = 3.5;
  drawRoundedRect(ctx, instructBoxX, instructBoxY, instructBoxW, instructBoxH, 24, true, true);

  // Filter out zero moves (0,0) so we only display active translations
  const activeTranslations = translations.filter(
    (step) => step && !(step.vector[0] === 0 && step.vector[1] === 0)
  );
  const displayCount = activeTranslations.length;

  // Dynamic columns generator for best formatting (Page 2)
  const maxCols = 5;
  const cols = Math.min(maxCols, displayCount || 1);
  const rows = Math.ceil((displayCount || 1) / cols);
  const spacingX = 16;
  const spacingY = 16;

  const cellW = (instructBoxW - 40 - (cols - 1) * spacingX) / cols;
  const maxCellHeight = 280;
  const rawCellH = (instructBoxH - 40 - (rows - 1) * spacingY) / rows;
  const cellH = Math.min(maxCellHeight, rawCellH);

  // Center horizontally and vertically inside the instructBox
  const totalGridW = cols * cellW + (cols - 1) * spacingX;
  const totalGridH = rows * cellH + (rows - 1) * spacingY;
  const startX = instructBoxX + 20 + (instructBoxW - 40 - totalGridW) / 2;
  const startY = instructBoxY + 20 + (instructBoxH - 40 - totalGridH) / 2;

  const flowerColorsList = ["#FB7185", "#FDBA74", "#FDE047", "#86EFAC", "#93C5FD", "#C084FC", "#F472B6", "#5EEAD4", "#E9D5FF", "#FFEDD5"];

  ctx.textAlign = "center";
  for (let idx = 0; idx < displayCount; idx++) {
    const step = activeTranslations[idx];
    const colIdx = idx % cols;
    const rowIdx = Math.floor(idx / cols);

    const cellX = startX + colIdx * (cellW + spacingX);
    const cellY = startY + rowIdx * (cellH + spacingY);

    const themeColor = flowerColorsList[idx % flowerColorsList.length];

    ctx.fillStyle = "#FFFFFF";
    ctx.strokeStyle = themeColor;
    ctx.lineWidth = 3;
    ctx.shadowColor = "rgba(0,0,0,0.02)";
    ctx.shadowBlur = 4;
    ctx.setLineDash([6, 3]);
    drawRoundedRect(ctx, cellX, cellY, cellW, cellH, 16, true, true);
    ctx.setLineDash([]);
    ctx.shadowBlur = 0;

    // Seated kawaii flower bullet on top axis border
    drawKawaiiFlower(ctx, cellX + cellW / 2, cellY, 13, themeColor);

    // Step mini header
    ctx.font = `bold ${cellW > 160 ? "11.5px" : "10px"} Arial, sans-serif`;
    ctx.fillStyle = "#64748B";
    ctx.fillText(`INSTRUKSI ${step.index}`, cellX + cellW / 2, cellY + cellH * 0.32);

    // Giant bold solid black translation coordinate step T1(x, y)
    ctx.fillStyle = "#000000"; // Solid black color
    ctx.font = `bold ${cellW > 165 ? "32px" : "26px"} Arial, sans-serif`; // clear and responsive readable font
    ctx.fillText(`T${step.index}(${step.vector[0]}, ${step.vector[1]})`, cellX + cellW / 2, cellY + cellH * 0.64);

    // Bottom decorative bar
    ctx.fillStyle = themeColor;
    drawRoundedRect(ctx, cellX + 16, cellY + cellH - 8, cellW - 32, 4, 2, true, false);
  }
  ctx.restore();

  // 6.5. GORGEOUS STARTING POINT CARD BELOW THE INSTRUCTION BOX
  ctx.save();
  const startBoxX = 120;
  const startBoxY = 1720;
  const startBoxW = 1174;
  const startBoxH = 115;

  ctx.fillStyle = "#FEF2F2"; // Light elegant warm rose card background
  ctx.strokeStyle = "#FCA5A5"; // Soft pastel red alert border
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, startBoxX, startBoxY, startBoxW, startBoxH, 20, true, true);

  // Big, solid black coordinate title
  ctx.fillStyle = "#000000";
  ctx.font = "bold 32px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const startingClueText = `📍 TITIK AWAL MEMULAI MENGGAMBAR (STARTING POINT): A(${shape.initialPoint[0]}, ${shape.initialPoint[1]})`;
  ctx.fillText(startingClueText, startBoxX + startBoxW / 2, startBoxY + startBoxH / 2);
  ctx.restore();

  // 7. Footer quote and elements
  ctx.save();
  ctx.strokeStyle = "#E2E8F0";
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.moveTo(110, 1872);
  ctx.lineTo(1304, 1872);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeStyle = "#86EFAC";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(480, 1915);
  ctx.bezierCurveTo(550, 1935, 610, 1905, 707, 1915);
  ctx.bezierCurveTo(804, 1905, 864, 1935, 934, 1915);
  ctx.stroke();

  ctx.fillStyle = "#A3E635";
  for (let lx = 520; lx <= 890; lx += 60) {
    ctx.beginPath();
    ctx.ellipse(lx, 1915 + 4 * Math.sin(lx * 0.1), 8, 4, Math.PI / 4, 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();
  }

  drawKawaiiFlower(ctx, 380, 1915, 20, "#FB7185");
  drawKawaiiFlower(ctx, 1034, 1915, 20, "#C084FC");

  ctx.fillStyle = "#4F46E5";
  ctx.font = "bold italic 20px 'Comic Sans MS', 'Helvetica Neue', Helvetica, cursive, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Belajar asik -Matematika menarik-dengan menggambar dengan GeoConnect berbasis permainan dot-to-dot", 707, 1915);

  ctx.fillStyle = "#94A3B8";
  ctx.font = "bold 13.5px monospace, Arial";
  ctx.fillText("© 2026 Worksheet GeoConnect. Halaman 2 — Kotak Instruksi Pergeseran Translasi.", 707, 1955);
  ctx.restore();

  return canvas.toDataURL("image/png");
}

export function drawFullA4WorksheetCanvas(
  shape: { name: string; title: string; initialPoint: [number, number]; coordinates: [number, number][] },
  translations: TranslationStep[],
  numTranslasi: number,
  isTeacher: boolean
): [string, string] {
  return [
    drawPage1Canvas(shape, isTeacher),
    drawPage2Canvas(shape, translations, numTranslasi, isTeacher),
  ];
}

export function generateGeoConnectDocx(
  shape: PresetShape | { name: string; title: string; initialPoint: [number, number]; coordinates: [number, number][] },
  translations: TranslationStep[],
  numTranslasi: number,
  isTeacher: boolean = false
): Promise<Blob> {
  const marginSize = 567; // Around 10mm margins in Word to maximize content sheet layout

  // Render both pages of the worksheet as high-resolution images
  const [page1DataUrl, page2DataUrl] = drawFullA4WorksheetCanvas(shape, translations, numTranslasi, isTeacher);
  const base64Page1 = page1DataUrl.split(",")[1];
  const base64Page2 = page2DataUrl.split(",")[1];
  
  const imageBytes1 = base64ToUint8Array(base64Page1);
  const imageBytes2 = base64ToUint8Array(base64Page2);

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: marginSize,
              bottom: marginSize,
              left: marginSize,
              right: marginSize,
            },
          },
        },
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new ImageRun({
                data: imageBytes1,
                transformation: {
                  width: 538, // Fits the remaining width of A4 portrait page exactly
                  height: 760, // Fits the height limit
                },
              } as any),
            ],
          }),
        ],
      },
      {
        properties: {
          page: {
            margin: {
              top: marginSize,
              bottom: marginSize,
              left: marginSize,
              right: marginSize,
            },
          },
        },
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new ImageRun({
                data: imageBytes2,
                transformation: {
                  width: 538,
                  height: 760,
                },
              } as any),
            ],
          }),
        ],
      },
    ],
  });

  return Packer.toBlob(doc);
}
