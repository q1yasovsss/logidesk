import { jsPDF } from 'jspdf';
import type { ZayavkaFormData } from '../types/zayavka';
import {
  CONTRACT_ORDER_LABELS,
  EXPEDITION_ANNEX_LABELS,
  formatFreightCostDisplay,
  formatLongDocumentDate,
  formatShortDocumentDate,
  getContractOrderClauses,
} from './zayavkaTemplates';

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Möhür şəkli yüklənə bilmədi.'));
    img.src = src;
  });
}

function wrapTextToLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const safeText = (text || '').replace(/\r\n/g, '\n');
  if (!safeText.trim()) return [''];

  const paragraphs = safeText.split('\n');
  const result: string[] = [];

  for (const para of paragraphs) {
    if (!para.trim()) {
      result.push('');
      continue;
    }

    const words = para.split(/\s+/);
    let currentLine = '';

    for (const word of words) {
      // Break ultra-long unbroken tokens safely so they never overflow cells
      if (ctx.measureText(word).width > maxWidth) {
        if (currentLine) {
          result.push(currentLine);
          currentLine = '';
        }
        let chunk = '';
        for (const ch of word) {
          if (ctx.measureText(chunk + ch).width > maxWidth && chunk) {
            result.push(chunk);
            chunk = ch;
          } else {
            chunk += ch;
          }
        }
        currentLine = chunk;
        continue;
      }

      const candidate = currentLine ? `${currentLine} ${word}` : word;
      if (ctx.measureText(candidate).width > maxWidth && currentLine) {
        result.push(currentLine);
        currentLine = word;
      } else {
        currentLine = candidate;
      }
    }

    if (currentLine) {
      result.push(currentLine);
    }
  }

  return result.length > 0 ? result : [''];
}

function drawLines(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  x: number,
  startY: number,
  lineHeight: number
): number {
  let y = startY;
  for (const line of lines) {
    if (line) {
      ctx.fillText(line, x, y);
    }
    y += lineHeight;
  }
  return y;
}

async function drawStampOverlay(
  ctx: CanvasRenderingContext2D,
  stampUrl: string,
  x: number,
  y: number,
  maxSize: number
): Promise<void> {
  try {
    const img = await loadImageElement(stampUrl);
    const ratio = Math.min(maxSize / img.width, maxSize / img.height);
    const drawW = img.width * ratio;
    const drawH = img.height * ratio;
    ctx.save();
    ctx.globalAlpha = 0.92;
    ctx.drawImage(img, x, y, drawW, drawH);
    ctx.restore();
  } catch {
    // Continue export cleanly if image fails to decode
  }
}

/**
 * Generates an exact print-ready A4 PDF matching either:
 * 1) CONTRACT_ORDER ("Договор – Заявка на автоперевозку" / "Müqavilə – Zayavka")
 * 2) EXPEDITION_ANNEX ("Заявка на организацию ТЭУ к договору" / "Ekspedisiya Zayavkası")
 * Supports full Azerbaijani (Ə, ş, ğ, ı, ö, ü, ç) and Russian Cyrillic Unicode cleanly with dynamic multi-line row heights.
 */
export async function buildZayavkaPdfFile(data: ZayavkaFormData): Promise<File> {
  // 200 DPI A4 Sheet (1654 x 2339 px)
  const W = 1654;
  const H = 2339;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('PDF render mühərriki işə düşmədi.');
  }

  // White paper background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, W, H);

  if (data.template === 'CONTRACT_ORDER') {
    await renderContractOrderTemplate(ctx, W, H, data);
  } else {
    await renderExpeditionAnnexTemplate(ctx, W, H, data);
  }

  const imgData = canvas.toDataURL('image/jpeg', 0.95);
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297);
  const blob = pdf.output('blob');

  const safeDocNo = (data.template === 'CONTRACT_ORDER' ? data.docNumber : data.masterContractNo)
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 32) || 'doc';
  const prefix = data.template === 'CONTRACT_ORDER' ? 'Muqavile_Zayavka' : 'Ekspedisiya_Zayavka';

  return new File([blob], `${prefix}_${data.lang.toUpperCase()}_${safeDocNo}.pdf`, {
    type: 'application/pdf',
    lastModified: Date.now(),
  });
}

// ============================================================================
// TEMPLATE 1: Договор – Заявка на автоперевозку / Birdəfəlik Müqavilə-Zayavka
// ============================================================================
async function renderContractOrderTemplate(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  data: ZayavkaFormData
): Promise<void> {
  const font = 'Calibri, Inter, Arial, "Segoe UI", sans-serif';
  const marginX = 95;
  const contentW = W - marginX * 2;
  const labels = CONTRACT_ORDER_LABELS[data.lang];

  let y = 92;

  // Centered Formal Title
  ctx.fillStyle = '#0F172A';
  ctx.textAlign = 'center';
  ctx.font = `700 28px ${font}`;
  ctx.fillText(
    `${labels.titlePrefix} ${data.docNumber || '____'}`,
    W / 2,
    y
  );
  y += 32;
  ctx.font = `600 22px ${font}`;
  ctx.fillText(labels.subtitle, W / 2, y);

  // Preamble Paragraph
  ctx.textAlign = 'left';
  y += 42;
  ctx.font = `400 20px ${font}`;
  ctx.fillStyle = '#1E293B';

  const custName = data.customerCompany.trim() || '_________________________';
  const custDir = data.customerDirector.trim() || '_____________________';
  const carrName = data.carrierCompany.trim() || '_________________________';
  const carrDir = data.carrierDirector.trim() || '_____________________';

  const preamble =
    data.lang === 'ru'
      ? `«${custName}», именуемое в дальнейшем «Заказчик», от имени которого действует директор ${custDir}, на основании Устава, с одной стороны, и «${carrName}» в лице Генерального директора ${carrDir}, в дальнейшем «Исполнитель», с другой стороны, заключили настоящий договор о нижеследующем: Перевозчик принимает на себя обязательство по перевозке груза, принадлежащего Заказчику, а Заказчик обязуется оплатить оказанные услуги согласно тарифам Перевозчика. Условия выполнения договора-заявки:`
      : `Bir tərəfdən Nizamnamə əsasında fəaliyyət göstərən direktor ${custDir} şəxsində «${custName}» (bundan sonra «Sifarişçi»), digər tərəfdən baş direktor ${carrDir} şəxsində «${carrName}» (bundan sonra «İcraçı») aşağıdakılar barədə hazırkı müqaviləni bağladılar: Daşıyıcı Sifarişçiyə məxsus yükün daşınması öhdəliyini üzərinə götürür, Sifarişçi isə göstərilən xidmətlərin haqqını Daşıyıcının tariflərinə uyğun ödəməyi öhdəsinə götürür. Müqavilə-zayavkanın icra şərtləri:`;

  const preambleLines = wrapTextToLines(ctx, preamble, contentW);
  y = drawLines(ctx, preambleLines, marginX, y, 27);

  // Manager Contact Line (Right aligned, matching .docx)
  y += 14;
  ctx.textAlign = 'right';
  ctx.font = `400 19px ${font}`;
  ctx.fillStyle = '#334155';
  const mgrLine = `${labels.manager}: ${data.managerName || '________'}   ${labels.phone} ${
    data.managerPhone || '____________'
  }${data.managerEmail ? `   ${labels.email}: ${data.managerEmail}` : ''}`;
  ctx.fillText(mgrLine, marginX + contentW, y);
  ctx.textAlign = 'left';

  y += 26;

  // 12-Row Contract Table (Exact structure of 2nd .docx)
  const leftColW = Math.round(contentW * 0.36);
  const rightColW = contentW - leftColW;
  const padX = 16;
  const padY = 12;
  const lineH = 24;

  const freightDisplay = data.showFreightAmount
    ? formatFreightCostDisplay(data.freightAmount, data.freightCurrency, data.lang)
    : '—';

  const plateDisplay = [data.truckPlate, data.trailerPlate && data.trailerPlate !== '—' ? data.trailerPlate : '']
    .filter(Boolean)
    .join(' / ');

  const rows: Array<[string, string]> = [
    [labels.rows.loadingDateTime, data.loadingDateTime || ''],
    [labels.rows.route, data.routeSummary || ''],
    [labels.rows.vehicleData, data.truckType || ''],
    [labels.rows.loadingPlace, data.loadingPlaceAndContacts || ''],
    [labels.rows.intermediatePoint, data.intermediatePoint || ''],
    [labels.rows.unloadingPlace, data.unloadingPlaceAndContacts || ''],
    [
      labels.rows.cargoDetails,
      [data.cargoNameAndTnved, data.cargoWeight ? `${data.cargoWeight} т / t` : '']
        .filter(Boolean)
        .join(', '),
    ],
    [labels.rows.deliveryDateTime, data.deliveryDateTime || ''],
    [labels.rows.freightCost, freightDisplay],
    [labels.rows.paymentTerms, data.paymentTermsContract || ''],
    [labels.rows.specialConditions, data.specialConditionsContract || ''],
    [
      `${labels.rows.plateLabel} ${plateDisplay}`,
      `${labels.rows.driverShort} ${data.driverName || '—'}    ${labels.rows.passportShort} ${
        data.driverPassport || '—'
      }`,
    ],
  ];

  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 1.6;

  for (const [leftText, rightText] of rows) {
    ctx.font = `700 18.5px ${font}`;
    const leftLines = wrapTextToLines(ctx, leftText, leftColW - padX * 2);

    ctx.font = `400 18.5px ${font}`;
    const rightLines = wrapTextToLines(ctx, rightText, rightColW - padX * 2);

    const maxLines = Math.max(leftLines.length, rightLines.length, 1);
    const rowH = Math.max(44, maxLines * lineH + padY * 2);

    ctx.strokeRect(marginX, y, leftColW, rowH);
    ctx.strokeRect(marginX + leftColW, y, rightColW, rowH);

    ctx.fillStyle = '#0F172A';
    ctx.font = `700 18.5px ${font}`;
    drawLines(ctx, leftLines, marginX + padX, y + padY + 17, lineH);

    ctx.fillStyle = '#1E293B';
    ctx.font = `400 18.5px ${font}`;
    drawLines(ctx, rightLines, marginX + leftColW + padX, y + padY + 17, lineH);

    y += rowH;
  }

  // 8 Legal Clauses
  y += 30;
  ctx.fillStyle = '#1E293B';
  ctx.font = `400 18px ${font}`;
  const clauses = getContractOrderClauses(data.lang, data.demurragePerDayUsd);
  for (const clause of clauses) {
    const clauseLines = wrapTextToLines(ctx, clause, contentW);
    y = drawLines(ctx, clauseLines, marginX, y, 23) + 5;
  }

  // Requisites & Signature Columns (Bottom)
  const sigTop = Math.max(y + 26, H - 360);
  const sigColW = (contentW - 60) / 2;
  const rightColX = marginX + sigColW + 60;

  ctx.fillStyle = '#0F172A';
  ctx.font = `700 20px ${font}`;
  ctx.fillText(labels.customerSignTitle, marginX, sigTop);
  ctx.fillText(labels.carrierSignTitle, rightColX, sigTop);

  // Customer requisites or blank formal lines (matching .docx)
  ctx.font = `400 18px ${font}`;
  ctx.fillStyle = '#334155';
  const custReqText =
    data.customerRequisites.trim() ||
    `${data.customerCompany}\n${data.customerDirector ? `Dir.: ${data.customerDirector}` : ''}\n${data.managerPhone}`;
  const custReqLines = wrapTextToLines(ctx, custReqText, sigColW);

  const carrReqText =
    data.carrierRequisites.trim() ||
    `${data.carrierCompany || data.driverName}\n${plateDisplay}\n${data.driverPhone}`;
  const carrReqLines = wrapTextToLines(ctx, carrReqText, sigColW);

  drawLines(ctx, custReqLines.slice(0, 5), marginX, sigTop + 32, 26);
  drawLines(ctx, carrReqLines.slice(0, 5), rightColX, sigTop + 32, 26);

  // Signature lines
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1.4;
  const lineStartY = sigTop + 195;
  for (let i = 0; i < 2; i += 1) {
    const ly = lineStartY + i * 38;
    ctx.beginPath();
    ctx.moveTo(marginX, ly);
    ctx.lineTo(marginX + sigColW, ly);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(rightColX, ly);
    ctx.lineTo(rightColX + sigColW, ly);
    ctx.stroke();
  }

  // Broker Stamp Overlay on Customer/Dispatcher Side
  if (data.includeStamp && data.stampImageUrl) {
    await drawStampOverlay(ctx, data.stampImageUrl, marginX + sigColW - 190, sigTop + 65, 175);
  }

  // Footer
  ctx.fillStyle = '#64748B';
  ctx.font = `400 15px ${font}`;
  ctx.textAlign = 'center';
  ctx.fillText(
    data.lang === 'ru'
      ? `Страница 1 из 1 • Дата: ${formatShortDocumentDate(data.docDate, 'ru')}`
      : `Səhifə 1 / 1 • Tarix: ${formatShortDocumentDate(data.docDate, 'az')}`,
    W / 2,
    H - 55
  );
  ctx.textAlign = 'left';
}

// ============================================================================
// TEMPLATE 2: Заявка на ТЭУ к договору / Ekspedisiya Zayavkası (3rd .docx)
// ============================================================================
async function renderExpeditionAnnexTemplate(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  data: ZayavkaFormData
): Promise<void> {
  const font = 'Georgia, "Times New Roman", Inter, serif';
  const marginX = 105;
  const contentW = W - marginX * 2;
  const labels = EXPEDITION_ANNEX_LABELS[data.lang];

  let y = 115;

  const contractNo = data.masterContractNo.trim() || '____';
  const contractDate = formatLongDocumentDate(data.masterContractDate, data.lang);
  const custCompany = data.customerCompany.trim() || 'ООО «____________»';

  // Formal Title (Matching 3rd .docx)
  ctx.fillStyle = '#0F172A';
  ctx.textAlign = 'center';
  ctx.font = `700 25px ${font}`;
  const titleText =
    data.lang === 'ru'
      ? `Заявка на организацию предоставления транспортно-экспедиционных услуг к договору № ${contractNo} от ${contractDate}`
      : `${contractDate} tarixli № ${contractNo} müqaviləyə əsasən nəqliyyat-ekspedisiya xidmətlərinin təşkili üzrə Zayavka`;

  const titleLines = wrapTextToLines(ctx, titleText, contentW);
  for (const line of titleLines) {
    ctx.fillText(line, W / 2, y);
    y += 34;
  }

  // Intro Sentence
  ctx.textAlign = 'left';
  y += 22;
  ctx.font = `400 21px ${font}`;
  ctx.fillStyle = '#1E293B';
  const introText =
    data.lang === 'ru'
      ? `Настоящим ${custCompany} просит Вас оказать транспортно-экспедиционные услуги в соответствии с условиями, указанными ниже:`
      : `Bununla ${custCompany} aşağıda göstərilən şərtlərə uyğun olaraq nəqliyyat-ekspedisiya xidmətlərinin göstərilməsini sizdən xahiş edir:`;

  const introLines = wrapTextToLines(ctx, introText, contentW);
  y = drawLines(ctx, introLines, marginX, y, 29) + 18;

  // 12-Row Customs & Expedition Table (Exact 3rd .docx structure)
  const leftColW = Math.round(contentW * 0.44);
  const rightColW = contentW - leftColW;
  const padX = 18;
  const padY = 14;
  const lineH = 26;

  const freightLine = data.showFreightAmount
    ? formatFreightCostDisplay(data.freightAmount, data.freightCurrency, data.lang)
    : '';
  const combinedCost = [freightLine, data.paymentTermsExpedition.trim()]
    .filter(Boolean)
    .join('\n');

  const plateSummary = [
    data.truckType,
    data.truckPlate ? `${data.truckPlate}${data.trailerPlate && data.trailerPlate !== '—' ? ` / ${data.trailerPlate}` : ''}` : '',
  ]
    .filter(Boolean)
    .join(' — ');

  const rows: Array<[string, string, number]> = [
    [labels.rows.cargoAndTnved, data.cargoNameAndTnved || '', 54],
    [labels.rows.weight, data.cargoWeight ? `${data.cargoWeight} ${data.lang === 'ru' ? 'т' : 'ton'}` : '', 48],
    [labels.rows.vehicleType, plateSummary || '', 48],
    [labels.rows.packagesCount, data.cargoPackagesCount || '', 48],
    [
      labels.rows.handoverDate,
      data.loadingDateTime || formatShortDocumentDate(data.docDate, data.lang),
      50,
    ],
    [labels.rows.originAddress, data.loadingPlaceAndContacts || '', 62],
    [labels.rows.shipper, data.shipperDetails || '', 115],
    [labels.rows.customsPlace, data.customsClearancePlace || '', 115],
    [labels.rows.consignee, data.consigneeDetails || '', 88],
    [labels.rows.destinationAddress, data.unloadingPlaceAndContacts || '', 64],
    [labels.rows.specialRequirements, data.specialConditionsExpedition || '', 130],
    [labels.rows.agreedCost, combinedCost || '', 135],
  ];

  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 1.6;

  for (const [leftText, rightText, minH] of rows) {
    ctx.font = `400 20px ${font}`;
    const leftLines = wrapTextToLines(ctx, leftText, leftColW - padX * 2);
    const rightLines = wrapTextToLines(ctx, rightText, rightColW - padX * 2);

    const maxLines = Math.max(leftLines.length, rightLines.length, 1);
    const rowH = Math.max(minH, maxLines * lineH + padY * 2);

    ctx.strokeRect(marginX, y, leftColW, rowH);
    ctx.strokeRect(marginX + leftColW, y, rightColW, rowH);

    ctx.fillStyle = '#0F172A';
    drawLines(ctx, leftLines, marginX + padX, y + padY + 18, lineH);
    drawLines(ctx, rightLines, marginX + leftColW + padX, y + padY + 18, lineH);

    y += rowH;
  }

  // Bottom Approval Signature Lines (Exact 3rd .docx style)
  const docDateShort = formatShortDocumentDate(data.docDate, data.lang);
  const custSigName = data.customerDirector.trim() || data.managerName.trim() || '_____________';
  const carrSigName = data.carrierDirector.trim() || data.driverName.trim() || '_____________';

  const sig1Y = Math.min(Math.max(y + 110, H - 360), H - 250);
  const sig2Y = sig1Y + 135;

  ctx.fillStyle = '#0F172A';
  ctx.font = `400 20px ${font}`;

  const line1 = `${labels.agreedCustomer} ________________________ / ${custSigName} / ${labels.dateWord} ${docDateShort}`;
  const line2 = `${labels.agreedCarrier} _______________________ / ${carrSigName} / ${labels.dateWord} ${docDateShort}`;

  drawLines(ctx, wrapTextToLines(ctx, line1, contentW), marginX, sig1Y, 28);
  drawLines(ctx, wrapTextToLines(ctx, line2, contentW), marginX, sig2Y, 28);

  // Optional Broker Stamp over Customer Approval
  if (data.includeStamp && data.stampImageUrl) {
    await drawStampOverlay(ctx, data.stampImageUrl, marginX + 430, sig1Y - 75, 165);
  }
}
