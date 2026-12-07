import { jsPDF } from 'jspdf';
import type { CurrencyCode } from '../types/api';
import { formatBakuDateOnly, formatCurrency } from './formatters';

export interface ZayavkaDocumentFields {
  docNumber: string;
  docDate: string;
  brokerCompany: string;
  brokerContactName: string;
  brokerPhone: string;
  stampImageUrl: string | null;
  includeStamp: boolean;
  driverName: string;
  driverPhone: string;
  truckPlate: string;
  trailerPlate: string;
  truckType: string;
  passportNo: string;
  licenseNo: string;
  origin: string;
  destination: string;
  cargoDesc: string;
  weightTons: string;
  freightAmount: number;
  freightCurrency: CurrencyCode;
  showFreightAmount: boolean;
  specialTerms: string;
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Möhür şəkli yüklənə bilmədi.'));
    img.src = src;
  });
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(/\s+/);
  let line = '';
  let currentY = y;

  for (let i = 0; i < words.length; i += 1) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && i > 0) {
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

/**
 * Generates a high-DPI A4 PDF Zayavka with full Azerbaijani Unicode typography (Ə, ş, ğ, ı, ö, ü, ç)
 * and optional broker company stamp image overlay.
 */
export async function buildZayavkaPdfFile(fields: ZayavkaDocumentFields): Promise<File> {
  // 200 DPI A4 Canvas (1654 x 2339)
  const W = 1654;
  const H = 2339;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('PDF render mühərriki işə düşmədi.');
  }

  const fontSans = 'Inter, Arial, "Segoe UI", sans-serif';
  const marginX = 110;
  const contentW = W - marginX * 2;

  // White A4 background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, W, H);

  // Top Navy Header Bar
  ctx.fillStyle = '#1B365D';
  ctx.fillRect(marginX, 95, contentW, 118);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 34px ${fontSans}`;
  ctx.fillText('BEYNƏLXALQ YÜKDAŞIMA SİFARİŞİ (ZAYAVKA)', marginX + 36, 152);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = `500 21px ${fontSans}`;
  ctx.fillText(
    `Sənəd №: ${fields.docNumber}   |   Tarix: ${formatBakuDateOnly(fields.docDate)}`,
    marginX + 36,
    188
  );

  let y = 265;

  // Party Header Row (Sifarişçi vs Daşıyıcı)
  const colW = (contentW - 30) / 2;
  ctx.fillStyle = '#F8FAFC';
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;

  ctx.fillRect(marginX, y, colW, 215);
  ctx.strokeRect(marginX, y, colW, 215);

  ctx.fillRect(marginX + colW + 30, y, colW, 215);
  ctx.strokeRect(marginX + colW + 30, y, colW, 215);

  // Left Box: Dispatcher / Broker
  ctx.fillStyle = '#64748B';
  ctx.font = `600 18px ${fontSans}`;
  ctx.fillText('SİFARİŞÇİ (EKSPEKTOR / MAKLER)', marginX + 24, y + 38);

  ctx.fillStyle = '#1E293B';
  ctx.font = `700 25px ${fontSans}`;
  ctx.fillText(fields.brokerCompany || fields.brokerContactName, marginX + 24, y + 80);

  ctx.fillStyle = '#334155';
  ctx.font = `400 21px ${fontSans}`;
  ctx.fillText(`Məsul şəxs: ${fields.brokerContactName}`, marginX + 24, y + 122);
  ctx.fillText(`Əlaqə / WhatsApp: ${fields.brokerPhone}`, marginX + 24, y + 158);

  // Right Box: Carrier / Driver
  const rightX = marginX + colW + 54;
  ctx.fillStyle = '#64748B';
  ctx.font = `600 18px ${fontSans}`;
  ctx.fillText('DAŞIYICI (SÜRÜCÜ VƏ NƏQLİYYAT)', rightX, y + 38);

  ctx.fillStyle = '#1E293B';
  ctx.font = `700 25px ${fontSans}`;
  ctx.fillText(fields.driverName || '—', rightX, y + 80);

  ctx.fillStyle = '#334155';
  ctx.font = `400 21px ${fontSans}`;
  ctx.fillText(`Telefon: ${fields.driverPhone || '—'}`, rightX, y + 122);
  ctx.fillText(
    `Pasport: ${fields.passportNo || '—'}  |  Vəsiqə: ${fields.licenseNo || '—'}`,
    rightX,
    y + 158
  );
  ctx.font = `600 21px ${fontSans}`;
  ctx.fillText(
    `Dartıcı: ${fields.truckPlate || '—'}  /  Qoşqu: ${fields.trailerPlate || '—'}`,
    rightX,
    y + 194
  );

  y += 265;

  // Section Title: Route & Cargo Table
  ctx.fillStyle = '#1B365D';
  ctx.font = `700 23px ${fontSans}`;
  ctx.fillText('1. MARŞRUT VƏ YÜK MƏLUMATLARI', marginX, y);
  y += 22;

  const rows: Array<[string, string]> = [
    ['Yükləmə məntəqəsi (Haradan)', fields.origin || '—'],
    ['Boşaltma məntəqəsi (Haraya)', fields.destination || '—'],
    ['Nəqliyyat vasitəsinin tipi', fields.truckType || '—'],
    ['Yükün adı və rejimi', fields.cargoDesc || '—'],
    ['Yükün xalis çəkisi', fields.weightTons ? `${fields.weightTons} ton` : '—'],
  ];

  if (fields.showFreightAmount && fields.freightAmount > 0) {
    rows.push([
      'Razılaşdırılmış daşıma haqqı',
      formatCurrency(fields.freightAmount, fields.freightCurrency),
    ]);
  }

  const labelColW = 460;
  const rowH = 68;

  rows.forEach(([label, val], idx) => {
    const rowY = y + idx * rowH;
    ctx.fillStyle = idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC';
    ctx.fillRect(marginX, rowY, contentW, rowH);

    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(marginX, rowY, contentW, rowH);

    ctx.beginPath();
    ctx.moveTo(marginX + labelColW, rowY);
    ctx.lineTo(marginX + labelColW, rowY + rowH);
    ctx.stroke();

    ctx.fillStyle = '#475569';
    ctx.font = `600 20px ${fontSans}`;
    ctx.fillText(label, marginX + 22, rowY + 42);

    ctx.fillStyle = '#0F172A';
    ctx.font = `600 21px ${fontSans}`;
    ctx.fillText(val, marginX + labelColW + 24, rowY + 42);
  });

  y += rows.length * rowH + 55;

  // Section 2: Terms & Obligations
  ctx.fillStyle = '#1B365D';
  ctx.font = `700 23px ${fontSans}`;
  ctx.fillText('2. DAŞIMA ŞƏRTLƏRİ VƏ ÖHDƏLİKLƏR', marginX, y);
  y += 36;

  ctx.fillStyle = '#334155';
  ctx.font = `400 20px ${fontSans}`;

  const standardClauses = [
    '• Daşıyıcı nəqliyyat vasitəsini texniki saz vəziyyətdə və yükə uyğun temperatur/təmizlik rejimində yükləmə ünvanına təqdim etməlidir.',
    '• Gömrük rəsmiləşdirilməsi, marşrut üzrə gecikmə və ya hər hansı fors-major hal baş verdikdə sürücü dərhal Sifarişçiyə məlumat verməlidir.',
    '• Yük təhvil verildikdən sonra alıcı tərəfindən möhürlənmiş CMR qaiməsinin aydın şəkli Sifarişçiyə təqdim olunmalıdır.',
  ];

  for (const clause of standardClauses) {
    y = drawWrappedText(ctx, clause, marginX, y, contentW, 32) + 10;
  }

  if (fields.specialTerms.trim()) {
    y += 12;
    ctx.fillStyle = '#1E293B';
    ctx.font = `600 20px ${fontSans}`;
    ctx.fillText('Əlavə qeyd və şərtlər:', marginX, y);
    y += 32;
    ctx.fillStyle = '#334155';
    ctx.font = `400 20px ${fontSans}`;
    y = drawWrappedText(ctx, fields.specialTerms.trim(), marginX, y, contentW, 32);
  }

  // Signatures & Stamp Footer
  const sigY = Math.max(y + 90, 1880);
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.strokeRect(marginX, sigY, colW, 270);
  ctx.strokeRect(marginX + colW + 30, sigY, colW, 270);

  // Left signature box
  ctx.fillStyle = '#1B365D';
  ctx.font = `700 20px ${fontSans}`;
  ctx.fillText('SİFARİŞÇİ TƏSDİQİ (İMZA / MÖHÜR)', marginX + 24, sigY + 40);

  ctx.fillStyle = '#475569';
  ctx.font = `400 19px ${fontSans}`;
  ctx.fillText(fields.brokerCompany || fields.brokerContactName, marginX + 24, sigY + 78);

  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(marginX + 24, sigY + 215);
  ctx.lineTo(marginX + 360, sigY + 215);
  ctx.stroke();

  // Optional Broker Stamp Image Overlay
  if (fields.includeStamp && fields.stampImageUrl) {
    try {
      const stampImg = await loadImageElement(fields.stampImageUrl);
      const maxStampSize = 175;
      const ratio = Math.min(maxStampSize / stampImg.width, maxStampSize / stampImg.height);
      const drawW = stampImg.width * ratio;
      const drawH = stampImg.height * ratio;
      ctx.drawImage(stampImg, marginX + colW - drawW - 36, sigY + 60, drawW, drawH);
    } catch {
      // Continue PDF export even if stamp fails to decode
    }
  }

  // Right signature box
  ctx.fillStyle = '#1B365D';
  ctx.font = `700 20px ${fontSans}`;
  ctx.fillText('DAŞIYICI TƏSDİQİ (İMZA)', rightX, sigY + 40);

  ctx.fillStyle = '#475569';
  ctx.font = `400 19px ${fontSans}`;
  ctx.fillText(fields.driverName || 'Sürücü', rightX, sigY + 78);

  ctx.beginPath();
  ctx.moveTo(rightX, sigY + 215);
  ctx.lineTo(rightX + 336, sigY + 215);
  ctx.stroke();

  // Footer meta line
  ctx.fillStyle = '#94A3B8';
  ctx.font = `400 16px ${fontSans}`;
  ctx.fillText(
    `LogiDesk elektron sənəd dövriyyəsi • Sənəd kodu: ${fields.docNumber}`,
    marginX,
    H - 65
  );

  // Export Canvas to A4 jsPDF
  const imgData = canvas.toDataURL('image/jpeg', 0.94);
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297);
  const pdfBlob = pdf.output('blob');
  const safeCode = fields.docNumber.replace(/[^a-zA-Z0-9_-]/g, '_');

  return new File([pdfBlob], `Zayavka_${safeCode}.pdf`, {
    type: 'application/pdf',
    lastModified: Date.now(),
  });
}
