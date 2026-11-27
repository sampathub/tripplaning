import {CATEGORIES, COVER_PRESETS} from '../data/presets';
import {Language, ShareConfig, Trip} from '../types/budget';
import {
  formatDateRange,
  formatMoney,
  getCategoryLabel,
  getDaySummaryRows,
  getExpenseTotal,
  getFoodVariantLabel,
  getSubCategoryLabel,
  getTripDaysCount,
  getTripTypeLabel,
} from './formatters';

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function fitText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let truncated = text;
  while (truncated.length > 1 && ctx.measureText(`${truncated}…`).width > maxWidth) {
    truncated = truncated.slice(0, -1);
  }
  return `${truncated}…`;
}

export async function renderBudgetCardBlob(
  trip: Trip,
  config: ShareConfig,
  lang: Language
): Promise<Blob> {
  const isSi = lang === 'si';
  const cents = trip.showCents;
  const daysCount = getTripDaysCount(trip.startDate, trip.endDate);
  const travelerCount = Math.max(1, trip.travelers.length);
  const totalPlanned = trip.expenses.reduce(
    (s, e) => s + getExpenseTotal(e),
    0
  );
  const totalPaid = trip.expenses
    .filter((e) => e.status === 'paid')
    .reduce((s, e) => s + getExpenseTotal(e), 0);
  const remaining = trip.targetBudget - totalPlanned;
  const perPerson = totalPlanned / travelerCount;
  const tripTypeLabel = getTripTypeLabel(trip.tripType, lang);

  const coverPreset =
    COVER_PRESETS.find((p) => p.id === trip.coverPreset) ?? COVER_PRESETS[0];
  const coverImg = await loadImage(coverPreset.imageUrl);

  const fontSans =
    '"DM Sans", "Noto Sans Sinhala", "Plus Jakarta Sans", system-ui, sans-serif';
  const fontMono = '"JetBrains Mono", ui-monospace, monospace';

  // Day-by-Day rows
  const dayRows = getDaySummaryRows(trip, lang);

  // Category rows
  const categoryRows = CATEGORIES.map((cat) => {
    const catItems = trip.expenses.filter((e) => e.category === cat.id);
    const catTotal = catItems.reduce((s, e) => s + getExpenseTotal(e), 0);
    const pct = totalPlanned > 0 ? Math.round((catTotal / totalPlanned) * 100) : 0;
    const subNames = Array.from(
      new Set(
        catItems
          .map((i) => getSubCategoryLabel(cat.id, i.subCategory, lang))
          .filter(Boolean)
      )
    );
    return {
      label: getCategoryLabel(cat.id, lang),
      subNames,
      count: catItems.length,
      pct,
      amount: catTotal,
    };
  }).filter((r) => r.amount > 0);

  // Itemized rows
  const itemizedRows =
    config.detailLevel === 'itemized'
      ? [...trip.expenses]
          .sort((a, b) => a.day - b.day)
          .map((item) => {
            const dayLbl = isSi
              ? item.day === 0
                ? 'පෙර සූදානම්'
                : `දිනය ${item.day}`
              : item.day === 0
                ? 'Pre-Trip'
                : `Day ${item.day}`;
            const subLbl = getSubCategoryLabel(
              item.category,
              item.subCategory,
              lang
            );
            const varLbl = getFoodVariantLabel(item.variant, lang);
            const typeMeta = [
              getCategoryLabel(item.category, lang),
              subLbl,
              varLbl,
            ]
              .filter(Boolean)
              .join(' · ');
            const rateLbl =
              item.entryMode === 'lump'
                ? isSi
                  ? 'පොදු මුදල'
                  : 'Lump Sum'
                : `${item.quantity} × ${formatMoney(
                    item.unitCost,
                    trip.currency,
                    cents
                  )}`;

            return {
              col1: dayLbl,
              col2: `${item.title} (${typeMeta})`,
              col3: rateLbl,
              col4: formatMoney(getExpenseTotal(item), trip.currency, cents),
              col5: isSi
                ? item.status === 'paid'
                  ? 'ගෙවා ඇත'
                  : 'සැලසුම්'
                : item.status === 'paid'
                  ? 'Paid'
                  : 'Planned',
              isPaid: item.status === 'paid',
            };
          })
      : [];

  const width = 1080;
  const outerPad = 36;
  const cardWidth = width - outerPad * 2;
  const tableX = outerPad + 28;
  const tableW = cardWidth - 56;

  const heroHeight = 192;
  const kpiHeight = 92;

  const summaryRowHeight = 36;
  const summaryHeaderHeight = 36;
  const summaryMaxRows = Math.max(1, dayRows.length, categoryRows.length);
  const showDualSummary = config.detailLevel !== 'summary';
  const dualSummaryHeight = showDualSummary
    ? summaryHeaderHeight + summaryMaxRows * summaryRowHeight + 24
    : summaryHeaderHeight + Math.max(1, categoryRows.length) * summaryRowHeight + 24;

  const itemRowHeight = 42;
  const itemHeaderHeight = 40;
  const itemizedSectionHeight =
    config.detailLevel === 'itemized'
      ? 28 + itemHeaderHeight + Math.max(1, itemizedRows.length) * itemRowHeight
      : 0;

  const splitHeight =
    config.includeSettlements && trip.travelers.length > 1 ? 66 : 0;
  const notesHeight = config.includeNotes && trip.notes.trim() ? 66 : 0;
  const introHeight = config.customMessage.trim() ? 52 : 0;
  const footerHeight = 52;

  const height =
    outerPad * 2 +
    introHeight +
    heroHeight +
    kpiHeight +
    24 +
    dualSummaryHeight +
    itemizedSectionHeight +
    20 +
    splitHeight +
    notesHeight +
    footerHeight;

  const scale = 2;
  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }
  ctx.scale(scale, scale);

  // Outer scenic tinted backdrop
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#E2ECEB');
  bgGrad.addColorStop(0.5, '#EDF2F7');
  bgGrad.addColorStop(1, '#E2E8F0');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  let cursorY = outerPad;
  if (config.customMessage.trim()) {
    ctx.fillStyle = '#0F172A';
    ctx.font = `500 16px ${fontSans}`;
    ctx.fillText(
      fitText(ctx, config.customMessage.trim(), cardWidth),
      outerPad + 4,
      cursorY + 26
    );
    cursorY += introHeight;
  }

  // Main white card shadow + surface
  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.12)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  roundRectPath(
    ctx,
    outerPad,
    cursorY,
    cardWidth,
    height - outerPad - cursorY,
    16
  );
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();

  // Clip inner card
  ctx.save();
  roundRectPath(
    ctx,
    outerPad,
    cursorY,
    cardWidth,
    height - outerPad - cursorY,
    16
  );
  ctx.clip();

  // Hero Cover Banner
  if (coverImg) {
    const imgRatio = coverImg.width / coverImg.height;
    const boxRatio = cardWidth / heroHeight;
    let drawW = cardWidth;
    let drawH = heroHeight;
    let drawX = outerPad;
    let drawY = cursorY;
    if (imgRatio > boxRatio) {
      drawW = heroHeight * imgRatio;
      drawX = outerPad - (drawW - cardWidth) / 2;
    } else {
      drawH = cardWidth / imgRatio;
      drawY = cursorY - (drawH - heroHeight) / 2;
    }
    ctx.drawImage(coverImg, drawX, drawY, drawW, drawH);
  } else {
    const heroGrad = ctx.createLinearGradient(
      outerPad,
      cursorY,
      outerPad + cardWidth,
      cursorY + heroHeight
    );
    heroGrad.addColorStop(0, '#0F766E');
    heroGrad.addColorStop(1, '#0F172A');
    ctx.fillStyle = heroGrad;
    ctx.fillRect(outerPad, cursorY, cardWidth, heroHeight);
  }

  const scrim = ctx.createLinearGradient(
    0,
    cursorY,
    0,
    cursorY + heroHeight
  );
  scrim.addColorStop(0, 'rgba(15, 23, 42, 0.45)');
  scrim.addColorStop(1, 'rgba(15, 23, 42, 0.85)');
  ctx.fillStyle = scrim;
  ctx.fillRect(outerPad, cursorY, cardWidth, heroHeight);

  const heroPadX = outerPad + 32;
  ctx.fillStyle = '#5EEAD4';
  ctx.font = `600 14px ${fontSans}`;
  ctx.fillText(
    `${tripTypeLabel}  ·  ${trip.destination}`,
    heroPadX,
    cursorY + 50
  );

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 30px ${fontSans}`;
  ctx.fillText(
    fitText(ctx, trip.title, cardWidth - 64),
    heroPadX,
    cursorY + 98
  );

  ctx.fillStyle = '#E2E8F0';
  ctx.font = `400 15px ${fontSans}`;
  const dateStr = isSi
    ? `${formatDateRange(trip.startDate, trip.endDate, 'si')}  ·  දින ${daysCount}  ·  සාමාජිකයින් ${travelerCount}`
    : `${formatDateRange(trip.startDate, trip.endDate, 'en')}  ·  ${daysCount} days  ·  ${travelerCount} travelers`;
  ctx.fillText(dateStr, heroPadX, cursorY + 136);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = `500 13px ${fontSans}`;
  ctx.fillText(
    fitText(
      ctx,
      trip.travelers.map((t) => t.name).join(' · '),
      cardWidth - 64
    ),
    heroPadX,
    cursorY + 166
  );

  cursorY += heroHeight;

  // 4-Column KPI Row
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(outerPad, cursorY, cardWidth, kpiHeight);

  const kpis = [
    {
      label: isSi ? 'මුළු ඇස්තමේන්තුව' : 'Total Planned',
      val: formatMoney(totalPlanned, trip.currency, cents),
      color: '#0F172A',
    },
    {
      label: isSi ? 'ඉලක්කගත අයවැය' : 'Target Budget',
      val: formatMoney(trip.targetBudget, trip.currency, cents),
      color: '#0F172A',
    },
    {
      label:
        remaining >= 0
          ? isSi
            ? 'ඉතිරි මුදල'
            : 'Remaining Buffer'
          : isSi
            ? 'අයවැය ඉක්මවා'
            : 'Over Budget',
      val: formatMoney(Math.abs(remaining), trip.currency, cents),
      color: remaining >= 0 ? '#047857' : '#DC2626',
    },
    {
      label: isSi ? 'එක් අයෙකුගේ කොටස' : 'Per Person',
      val: formatMoney(perPerson, trip.currency, cents),
      color: '#0F766E',
    },
  ];

  const colW = cardWidth / 4;
  kpis.forEach((k, idx) => {
    const kx = outerPad + idx * colW;
    if (idx > 0) {
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(kx, cursorY + 16, 1, kpiHeight - 32);
    }
    ctx.fillStyle = '#64748B';
    ctx.font = `500 13px ${fontSans}`;
    ctx.fillText(k.label, kx + 24, cursorY + 34);

    ctx.fillStyle = k.color;
    ctx.font = `700 21px ${fontMono}`;
    ctx.fillText(fitText(ctx, k.val, colW - 36), kx + 24, cursorY + 66);
  });

  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(outerPad, cursorY + kpiHeight - 1, cardWidth, 1);

  cursorY += kpiHeight + 24;

  // Dual Summary Tables (Day-by-Day + Category Summary)
  if (showDualSummary) {
    const gap = 20;
    const halfW = (tableW - gap) / 2;
    const leftX = tableX;
    const rightX = tableX + halfW + gap;
    const boxH = summaryHeaderHeight + summaryMaxRows * summaryRowHeight;

    // Helper to draw a summary table box
    const drawSummaryTable = (
      bx: number,
      titleLeft: string,
      titleRight: string,
      headerBg: string,
      rows: {label: string; sub?: string; pct: number; amount: number}[]
    ) => {
      ctx.save();
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 1;
      roundRectPath(ctx, bx, cursorY, halfW, boxH, 10);
      ctx.stroke();

      roundRectPath(ctx, bx, cursorY, halfW, boxH, 10);
      ctx.clip();

      ctx.fillStyle = headerBg;
      ctx.fillRect(bx, cursorY, halfW, summaryHeaderHeight);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = `600 12px ${fontSans}`;
      ctx.textAlign = 'left';
      ctx.fillText(titleLeft, bx + 14, cursorY + 22);
      ctx.textAlign = 'right';
      ctx.fillText(titleRight, bx + halfW - 14, cursorY + 22);

      let ry = cursorY + summaryHeaderHeight;
      if (rows.length === 0) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(bx, ry, halfW, summaryRowHeight);
        ctx.textAlign = 'center';
        ctx.fillStyle = '#64748B';
        ctx.font = `400 12px ${fontSans}`;
        ctx.fillText(
          isSi ? 'දත්ත නොමැත' : 'No data',
          bx + halfW / 2,
          ry + 22
        );
      } else {
        for (let i = 0; i < summaryMaxRows; i++) {
          const r = rows[i];
          ctx.fillStyle = i % 2 === 1 ? '#F8FAFC' : '#FFFFFF';
          ctx.fillRect(bx, ry, halfW, summaryRowHeight);

          ctx.fillStyle = '#E2E8F0';
          ctx.fillRect(bx, ry + summaryRowHeight - 1, halfW, 1);

          if (r) {
            ctx.textAlign = 'left';
            ctx.fillStyle = '#0F172A';
            ctx.font = `500 12px ${fontSans}`;
            const labelTxt = r.sub ? `${r.label} · ${r.sub}` : r.label;
            ctx.fillText(fitText(ctx, labelTxt, halfW - 165), bx + 14, ry + 22);

            ctx.textAlign = 'right';
            ctx.fillStyle = '#64748B';
            ctx.font = `400 11px ${fontMono}`;
            ctx.fillText(`${r.pct}%`, bx + halfW - 115, ry + 22);

            ctx.fillStyle = '#0F172A';
            ctx.font = `600 12px ${fontMono}`;
            ctx.fillText(
              formatMoney(r.amount, trip.currency, cents),
              bx + halfW - 14,
              ry + 22
            );
          }
          ry += summaryRowHeight;
        }
      }
      ctx.restore();
      ctx.textAlign = 'left';
    };

    drawSummaryTable(
      leftX,
      isSi ? 'දින අනුව වියදම්' : 'Day-by-Day Summary',
      isSi ? 'මුළු මුදල' : 'Total',
      '#0F766E',
      dayRows.map((d) => ({
        label: d.label,
        sub: isSi ? `අයිතම ${d.count}` : `${d.count} items`,
        pct: d.pct,
        amount: d.amount,
      }))
    );

    drawSummaryTable(
      rightX,
      isSi ? 'වර්ග අනුව වියදම්' : 'Category Summary',
      isSi ? 'මුළු මුදල' : 'Total',
      '#1E293B',
      categoryRows.map((c) => ({
        label: c.label,
        sub: isSi ? `අයිතම ${c.count}` : `${c.count} items`,
        pct: c.pct,
        amount: c.amount,
      }))
    );

    cursorY += boxH + 24;
  } else {
    // Summary-only mode: single clean category table
    const boxH = summaryHeaderHeight + Math.max(1, categoryRows.length) * summaryRowHeight;
    ctx.save();
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1;
    roundRectPath(ctx, tableX, cursorY, tableW, boxH, 10);
    ctx.stroke();
    roundRectPath(ctx, tableX, cursorY, tableW, boxH, 10);
    ctx.clip();

    ctx.fillStyle = '#0F172A';
    ctx.fillRect(tableX, cursorY, tableW, summaryHeaderHeight);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `600 12px ${fontSans}`;
    ctx.textAlign = 'left';
    ctx.fillText(
      isSi ? 'වර්ග අනුව වියදම් සාරාංශය' : 'Category Summary',
      tableX + 16,
      cursorY + 22
    );
    ctx.textAlign = 'right';
    ctx.fillText(
      isSi ? 'මුළු මුදල' : 'Total',
      tableX + tableW - 16,
      cursorY + 22
    );

    let ry = cursorY + summaryHeaderHeight;
    categoryRows.forEach((c, i) => {
      ctx.fillStyle = i % 2 === 1 ? '#F8FAFC' : '#FFFFFF';
      ctx.fillRect(tableX, ry, tableW, summaryRowHeight);
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(tableX, ry + summaryRowHeight - 1, tableW, 1);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#0F172A';
      ctx.font = `500 13px ${fontSans}`;
      ctx.fillText(c.label, tableX + 16, ry + 22);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#64748B';
      ctx.font = `400 12px ${fontMono}`;
      ctx.fillText(`${c.pct}%`, tableX + tableW - 150, ry + 22);

      ctx.fillStyle = '#0F172A';
      ctx.font = `600 13px ${fontMono}`;
      ctx.fillText(
        formatMoney(c.amount, trip.currency, cents),
        tableX + tableW - 16,
        ry + 22
      );
      ry += summaryRowHeight;
    });
    ctx.restore();
    ctx.textAlign = 'left';
    cursorY += boxH + 24;
  }

  // Full Itemized Table
  if (config.detailLevel === 'itemized') {
    ctx.fillStyle = '#0F172A';
    ctx.font = `600 13px ${fontSans}`;
    ctx.fillText(
      isSi ? 'සම්පූර්ණ වියදම් ලැයිස්තුව' : 'Itemized Expenses',
      tableX,
      cursorY + 14
    );
    cursorY += 24;

    const itemTableH =
      itemHeaderHeight + Math.max(1, itemizedRows.length) * itemRowHeight;

    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1;
    roundRectPath(ctx, tableX, cursorY, tableW, itemTableH, 10);
    ctx.stroke();

    ctx.save();
    roundRectPath(ctx, tableX, cursorY, tableW, itemTableH, 10);
    ctx.clip();

    ctx.fillStyle = '#0F172A';
    ctx.fillRect(tableX, cursorY, tableW, itemHeaderHeight);

    ctx.fillStyle = '#F8FAFC';
    ctx.font = `600 13px ${fontSans}`;

    const itemHeaders = isSi
      ? ['දිනය', 'විස්තරය හා වර්ගය', 'මිල ක්‍රමය', 'මුළු මුදල', 'තත්ත්වය']
      : ['Day', 'Item & Type', 'Rate / Mode', 'Total', 'Status'];

    const cols = [
      {x: tableX + 16, w: 105, align: 'left' as const},
      {x: tableX + 125, w: 350, align: 'left' as const},
      {x: tableX + 485, w: 165, align: 'right' as const},
      {x: tableX + 660, w: 170, align: 'right' as const},
      {x: tableX + 840, w: 100, align: 'right' as const},
    ];
    itemHeaders.forEach((hdr, i) => {
      const c = cols[i];
      ctx.textAlign = c.align;
      const drawX = c.align === 'right' ? c.x + c.w : c.x;
      ctx.fillText(hdr, drawX, cursorY + 25);
    });

    let rowY = cursorY + itemHeaderHeight;
    if (itemizedRows.length === 0) {
      ctx.textAlign = 'center';
      ctx.fillStyle = '#64748B';
      ctx.font = `400 14px ${fontSans}`;
      ctx.fillText(
        isSi ? 'වියදම් ඇතුළත් කර නොමැත' : 'No expenses recorded yet',
        tableX + tableW / 2,
        rowY + 26
      );
    } else {
      itemizedRows.forEach((row, idx) => {
        ctx.fillStyle = idx % 2 === 1 ? '#F8FAFC' : '#FFFFFF';
        ctx.fillRect(tableX, rowY, tableW, itemRowHeight);

        ctx.fillStyle = '#E2E8F0';
        ctx.fillRect(tableX, rowY + itemRowHeight - 1, tableW, 1);

        ctx.textAlign = 'left';
        ctx.fillStyle = '#475569';
        ctx.font = `500 13px ${fontSans}`;
        ctx.fillText(fitText(ctx, row.col1, 100), tableX + 16, rowY + 26);

        ctx.fillStyle = '#0F172A';
        ctx.font = `500 13px ${fontSans}`;
        ctx.fillText(fitText(ctx, row.col2, 345), tableX + 125, rowY + 26);

        ctx.textAlign = 'right';
        ctx.fillStyle = '#64748B';
        ctx.font = `400 13px ${fontMono}`;
        ctx.fillText(fitText(ctx, row.col3, 165), tableX + 650, rowY + 26);

        ctx.fillStyle = '#0F172A';
        ctx.font = `600 13px ${fontMono}`;
        ctx.fillText(fitText(ctx, row.col4, 170), tableX + 830, rowY + 26);

        ctx.fillStyle = row.isPaid ? '#047857' : '#64748B';
        ctx.font = `600 12px ${fontSans}`;
        ctx.fillText(row.col5, tableX + 940, rowY + 26);

        rowY += itemRowHeight;
      });
    }

    ctx.restore();
    ctx.textAlign = 'left';
    cursorY += itemTableH + 20;
  }

  if (splitHeight > 0) {
    ctx.fillStyle = '#F0FDFA';
    roundRectPath(ctx, tableX, cursorY, tableW, 50, 8);
    ctx.fill();
    ctx.strokeStyle = '#CCFBF1';
    ctx.stroke();

    ctx.fillStyle = '#115E59';
    ctx.font = `600 13px ${fontSans}`;
    const splitLine = isSi
      ? `සාමාජිකයින් (${travelerCount}): ${trip.travelers
          .map((t) => t.name)
          .join(', ')}  —  එක් අයෙකුට ${formatMoney(
          perPerson,
          trip.currency,
          cents
        )}`
      : `Travelers (${travelerCount}): ${trip.travelers
          .map((t) => t.name)
          .join(', ')}  —  ${formatMoney(perPerson, trip.currency, cents)} per person`;
    ctx.fillText(
      fitText(ctx, splitLine, tableW - 32),
      tableX + 16,
      cursorY + 30
    );
    cursorY += splitHeight;
  }

  if (notesHeight > 0) {
    ctx.fillStyle = '#F8FAFC';
    roundRectPath(ctx, tableX, cursorY, tableW, 50, 8);
    ctx.fill();
    ctx.strokeStyle = '#E2E8F0';
    ctx.stroke();

    ctx.fillStyle = '#475569';
    ctx.font = `400 13px ${fontSans}`;
    const noteLine = `${isSi ? 'සටහන්: ' : 'Notes: '}${trip.notes.trim()}`;
    ctx.fillText(
      fitText(ctx, noteLine, tableW - 32),
      tableX + 16,
      cursorY + 30
    );
    cursorY += notesHeight;
  }

  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(tableX, cursorY + 4, tableW, 1);

  ctx.fillStyle = '#64748B';
  ctx.font = `500 12px ${fontSans}`;
  ctx.fillText(
    isSi
      ? `ගෙවා ඇති මුදල: ${formatMoney(totalPaid, trip.currency, cents)}`
      : `Already Paid: ${formatMoney(totalPaid, trip.currency, cents)}`,
    tableX,
    cursorY + 30
  );

  ctx.textAlign = 'right';
  ctx.fillStyle = '#0F766E';
  ctx.font = `600 12px ${fontSans}`;
  ctx.fillText('Wayfare Ledger', tableX + tableW, cursorY + 30);
  ctx.textAlign = 'left';

  ctx.restore();

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Failed to generate PNG image'));
    }, 'image/png');
  });
}
