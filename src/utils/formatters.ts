import {CATEGORIES, CURRENCIES, FOOD_VARIANTS, TRIP_TYPES} from '../data/presets';
import {
  CurrencyCode,
  ExpenseCategory,
  ExpenseItem,
  Language,
  ShareConfig,
  Trip,
  TripType,
} from '../types/budget';

export function getCurrencyConfig(code: CurrencyCode) {
  return CURRENCIES.find((c) => c.code === code) ?? CURRENCIES[0];
}

export function formatMoney(
  amount: number,
  currency: CurrencyCode,
  forceCents?: boolean
): string {
  const cfg = getCurrencyConfig(currency);
  const safe = Number.isFinite(amount) ? amount : 0;
  const hasFraction = Math.abs(safe - Math.round(safe)) > 0.001;
  const decimals = forceCents ? 2 : hasFraction ? 2 : cfg.decimals;
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(Math.abs(safe));
  const prefix = safe < 0 ? '-' : '';
  return `${prefix}${cfg.symbol} ${formatted}`;
}

export function getTripDaysCount(startDate: string, endDate: string): number {
  if (!startDate || !endDate) return 1;
  const start = new Date(startDate);
  const end = new Date(endDate);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 1;
  const diff = Math.round((end.getTime() - start.getTime()) / 86400000) + 1;
  return Math.max(1, Math.min(60, diff));
}

export function formatDateRange(
  startDate: string,
  endDate: string,
  lang: Language = 'en'
): string {
  if (!startDate && !endDate) {
    return lang === 'si' ? 'දින නියම කර නැත' : 'Dates not set';
  }
  const fmt = (iso: string) => {
    const d = new Date(`${iso}T00:00:00`);
    if (Number.isNaN(d.getTime())) return iso;
    if (lang === 'si') {
      const siMonths = [
        'ජනවාරි',
        'පෙබරවාරි',
        'මාර්තු',
        'අප්‍රේල්',
        'මැයි',
        'ජූනි',
        'ජූලි',
        'අගෝස්තු',
        'සැප්තැම්බර්',
        'ඔක්තෝබර්',
        'නොවැම්බර්',
        'දෙසැම්බර්',
      ];
      return `${d.getFullYear()} ${siMonths[d.getMonth()]} ${d.getDate()}`;
    }
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };
  if (startDate === endDate) return fmt(startDate);
  return `${fmt(startDate)} – ${fmt(endDate)}`;
}

export function getExpenseTotal(item: ExpenseItem): number {
  return (item.quantity || 0) * (item.unitCost || 0);
}

export function getTripTypeLabel(
  tripType: TripType | undefined,
  lang: Language
): string {
  const found =
    TRIP_TYPES.find((t) => t.id === (tripType ?? 'family')) ?? TRIP_TYPES[0];
  return lang === 'si' ? found.labelSi : found.labelEn;
}

export function getCategoryLabel(
  category: ExpenseCategory,
  lang: Language
): string {
  const found = CATEGORIES.find((c) => c.id === category);
  if (!found) return category;
  return lang === 'si' ? found.labelSi : found.labelEn;
}

export function getSubCategoryLabel(
  category: ExpenseCategory,
  subCategory: string | undefined,
  lang: Language
): string {
  if (!subCategory) return '';
  const cat = CATEGORIES.find((c) => c.id === category);
  const found = cat?.subCategories.find((s) => s.id === subCategory);
  if (!found) return subCategory;
  return lang === 'si' ? found.labelSi : found.labelEn;
}

export function getFoodVariantLabel(
  variant: string | undefined,
  lang: Language
): string {
  if (!variant) return '';
  const found = FOOD_VARIANTS.find((v) => v.id === variant);
  if (!found) return variant;
  return lang === 'si' ? found.labelSi : found.labelEn;
}

export interface DaySummaryRow {
  dayNum: number;
  label: string;
  count: number;
  amount: number;
  pct: number;
}

export function getDaySummaryRows(trip: Trip, lang: Language): DaySummaryRow[] {
  const isSi = lang === 'si';
  const daysCount = getTripDaysCount(trip.startDate, trip.endDate);
  const totalPlanned = trip.expenses.reduce(
    (sum, e) => sum + getExpenseTotal(e),
    0
  );

  return [0, ...Array.from({length: daysCount}, (_, i) => i + 1)]
    .map((dayNum) => {
      const items = trip.expenses.filter((e) => e.day === dayNum);
      const amount = items.reduce((sum, e) => sum + getExpenseTotal(e), 0);
      const pct = totalPlanned > 0 ? Math.round((amount / totalPlanned) * 100) : 0;
      const label = isSi
        ? dayNum === 0
          ? 'පෙර සූදානම් / පොදු'
          : `දිනය ${dayNum}`
        : dayNum === 0
          ? 'Pre-Trip / General'
          : `Day ${dayNum}`;
      return {
        dayNum,
        label,
        count: items.length,
        amount,
        pct,
      };
    })
    .filter((b) => b.dayNum > 0 || b.count > 0);
}

export function buildFormattedShareText(
  trip: Trip,
  config: ShareConfig,
  lang: Language,
  forWhatsApp: boolean
): string {
  const b = (text: string) => (forWhatsApp ? `*${text}*` : text);
  const isSi = lang === 'si';
  const cents = trip.showCents;
  const daysCount = getTripDaysCount(trip.startDate, trip.endDate);
  const travelerCount = Math.max(1, trip.travelers.length);
  const totalPlanned = trip.expenses.reduce(
    (sum, e) => sum + getExpenseTotal(e),
    0
  );
  const totalPaid = trip.expenses
    .filter((e) => e.status === 'paid')
    .reduce((sum, e) => sum + getExpenseTotal(e), 0);
  const totalPending = Math.max(0, totalPlanned - totalPaid);
  const remaining = trip.targetBudget - totalPlanned;
  const perPerson = totalPlanned / travelerCount;
  const tripTypeName = getTripTypeLabel(trip.tripType, lang);

  const lines: string[] = [];

  if (config.customMessage.trim()) {
    lines.push(config.customMessage.trim());
    lines.push('');
  }

  lines.push(b(trip.title));
  lines.push(`${tripTypeName} · ${trip.destination}`);
  lines.push(
    isSi
      ? `${formatDateRange(trip.startDate, trip.endDate, 'si')} (දින ${daysCount}) · සාමාජිකයින් ${travelerCount}`
      : `${formatDateRange(trip.startDate, trip.endDate, 'en')} (${daysCount} ${
          daysCount === 1 ? 'day' : 'days'
        }) · ${travelerCount} ${travelerCount === 1 ? 'traveler' : 'travelers'}`
  );
  lines.push('━━━━━━━━━━━━━━━━━━━━━━');

  if (isSi) {
    lines.push(
      `• ${b('මුළු ඇස්තමේන්තුව')}: ${formatMoney(totalPlanned, trip.currency, cents)}`
    );
    if (trip.targetBudget > 0) {
      lines.push(
        `• ${b('ඉලක්කගත අයවැය')}: ${formatMoney(trip.targetBudget, trip.currency, cents)}`
      );
      lines.push(
        `• ${b(remaining >= 0 ? 'ඉතිරි මුදල' : 'අයවැය ඉක්මවූ මුදල')}: ${formatMoney(
          Math.abs(remaining),
          trip.currency,
          cents
        )}`
      );
    }
    lines.push(
      `• ${b('එක් අයෙකුගේ කොටස')}: ${formatMoney(perPerson, trip.currency, cents)}`
    );
    lines.push(
      `• ${b('ගෙවා ඇති මුදල')}: ${formatMoney(totalPaid, trip.currency, cents)} | ${b(
        'සැලසුම් කළ'
      )}: ${formatMoney(totalPending, trip.currency, cents)}`
    );
  } else {
    lines.push(
      `• ${b('Total Planned')}: ${formatMoney(totalPlanned, trip.currency, cents)}`
    );
    if (trip.targetBudget > 0) {
      lines.push(
        `• ${b('Target Budget')}: ${formatMoney(trip.targetBudget, trip.currency, cents)}`
      );
      lines.push(
        `• ${b(remaining >= 0 ? 'Remaining Buffer' : 'Over Budget')}: ${formatMoney(
          Math.abs(remaining),
          trip.currency,
          cents
        )}`
      );
    }
    lines.push(
      `• ${b('Per Person')}: ${formatMoney(perPerson, trip.currency, cents)}`
    );
    lines.push(
      `• ${b('Already Paid')}: ${formatMoney(totalPaid, trip.currency, cents)} | ${b(
        'Pending'
      )}: ${formatMoney(totalPending, trip.currency, cents)}`
    );
  }

  if (config.detailLevel === 'category' || config.detailLevel === 'itemized') {
    const dayRows = getDaySummaryRows(trip, lang);
    if (dayRows.length > 0) {
      lines.push('');
      lines.push(
        b(isSi ? 'දින අනුව වියදම් සාරාංශය' : 'DAY-BY-DAY SUMMARY')
      );
      for (const d of dayRows) {
        const countStr = isSi
          ? `අයිතම ${d.count}`
          : `${d.count} ${d.count === 1 ? 'item' : 'items'}`;
        lines.push(
          `• ${d.label} (${countStr}): ${formatMoney(
            d.amount,
            trip.currency,
            cents
          )} (${d.pct}%)`
        );
      }
    }

    lines.push('');
    lines.push(b(isSi ? 'වර්ග අනුව වියදම් සාරාංශය' : 'CATEGORY BREAKDOWN'));
    for (const cat of CATEGORIES) {
      const catItems = trip.expenses.filter((e) => e.category === cat.id);
      const catTotal = catItems.reduce((sum, e) => sum + getExpenseTotal(e), 0);
      if (catTotal > 0) {
        const pct =
          totalPlanned > 0 ? Math.round((catTotal / totalPlanned) * 100) : 0;
        const label = isSi ? cat.labelSi : cat.labelEn;
        lines.push(
          `• ${label}: ${formatMoney(catTotal, trip.currency, cents)} (${pct}%)`
        );

        const subMap = new Map<string, number>();
        for (const it of catItems) {
          if (it.subCategory) {
            const subName = getSubCategoryLabel(cat.id, it.subCategory, lang);
            const varName = it.variant
              ? ` (${getFoodVariantLabel(it.variant, lang)})`
              : '';
            const key = `${subName}${varName}`;
            subMap.set(key, (subMap.get(key) ?? 0) + getExpenseTotal(it));
          }
        }
        if (subMap.size > 0) {
          for (const [subKey, subVal] of subMap.entries()) {
            lines.push(
              `   - ${subKey}: ${formatMoney(subVal, trip.currency, cents)}`
            );
          }
        }
      }
    }
  }

  if (config.detailLevel === 'itemized' && trip.expenses.length > 0) {
    lines.push('');
    lines.push(b(isSi ? 'සම්පූර්ණ වියදම් ලැයිස්තුව' : 'ITEMIZED EXPENSES'));
    const sorted = [...trip.expenses].sort((a, bItem) => a.day - bItem.day);
    for (const item of sorted) {
      const dayLabel = isSi
        ? item.day === 0
          ? 'පෙර සූදානම්'
          : `දිනය ${item.day}`
        : item.day === 0
          ? 'Pre-Trip'
          : `Day ${item.day}`;
      const statusTag = isSi
        ? item.status === 'paid'
          ? '[ගෙවා ඇත]'
          : '[සැලසුම් කළ]'
        : item.status === 'paid'
          ? '[Paid]'
          : '[Planned]';
      const subLbl = getSubCategoryLabel(item.category, item.subCategory, lang);
      const varLbl = getFoodVariantLabel(item.variant, lang);
      const tagParts = [subLbl, varLbl].filter(Boolean);
      const tagText = tagParts.length > 0 ? ` [${tagParts.join(' · ')}]` : '';

      let qtyPart = '';
      if (item.entryMode === 'lump') {
        qtyPart = isSi ? ' (පොදු මුදල)' : ' (Lump Sum)';
      } else if (item.quantity > 1) {
        qtyPart = ` (${item.quantity} × ${formatMoney(item.unitCost, trip.currency, cents)})`;
      }

      lines.push(
        `• ${dayLabel} | ${item.title}${tagText}${qtyPart}: ${formatMoney(
          getExpenseTotal(item),
          trip.currency,
          cents
        )} ${statusTag}`
      );
    }
  }

  if (config.includeSettlements && trip.travelers.length > 1) {
    lines.push('');
    lines.push(b(isSi ? 'සාමාජිකයින් අතර සමාන බෙදීම' : 'PER-PERSON SPLIT'));
    const names = trip.travelers.map((tr) => tr.name).join(', ');
    if (isSi) {
      lines.push(
        `• ${names} (${travelerCount} දෙනා): එක් අයෙකුට ${formatMoney(
          perPerson,
          trip.currency,
          cents
        )}`
      );
    } else {
      lines.push(
        `• ${names} (${travelerCount} travelers): ${formatMoney(
          perPerson,
          trip.currency,
          cents
        )} each`
      );
    }
  }

  if (config.includeNotes && trip.notes.trim()) {
    lines.push('');
    lines.push(b(isSi ? 'සංචාර සටහන්' : 'TRIP NOTES'));
    lines.push(trip.notes.trim());
  }

  return lines.join('\n');
}

export function buildWhatsAppUrl(phone: string, text: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  const encoded = encodeURIComponent(text);
  if (digits.length >= 7) {
    return `https://wa.me/${digits}?text=${encoded}`;
  }
  return `https://wa.me/?text=${encoded}`;
}

export function buildMailtoUrl(
  recipientEmail: string,
  trip: Trip,
  bodyText: string,
  lang: Language = 'si'
): string {
  const total = trip.expenses.reduce((s, e) => s + getExpenseTotal(e), 0);
  const formattedTotal = formatMoney(total, trip.currency, trip.showCents);
  const subjectText =
    lang === 'si'
      ? `සංචාර අයවැය: ${trip.title} (${formattedTotal})`
      : `Trip Budget: ${trip.title} (${formattedTotal})`;
  const subject = encodeURIComponent(subjectText);
  const body = encodeURIComponent(bodyText);
  const to = encodeURIComponent(recipientEmail.trim());
  return `mailto:${to}?subject=${subject}&body=${body}`;
}

export function buildCsvContent(trip: Trip, lang: Language): string {
  const isSi = lang === 'si';
  const headers = isSi
    ? [
        'දිනය',
        'විස්තරය',
        'ප්‍රධාන වර්ගය',
        'අනු වර්ගය',
        'ආහාර / මස් වර්ගය',
        'මිල ක්‍රමය',
        'ප්‍රමාණය',
        'ඒකක මිල',
        'මුළු මුදල',
        'මුදල් ඒකකය',
        'තත්ත්වය',
        'සටහන්',
      ]
    : [
        'Day',
        'Item',
        'Category',
        'Sub-Type',
        'Dish / Meat Type',
        'Pricing Mode',
        'Quantity',
        'Unit Cost',
        'Total',
        'Currency',
        'Status',
        'Notes',
      ];
  const escape = (val: string | number) => {
    const s = String(val ?? '');
    return `"${s.replace(/"/g, '""')}"`;
  };

  const rows = [...trip.expenses]
    .sort((a, b) => a.day - b.day)
    .map((e) => [
      isSi
        ? e.day === 0
          ? 'පෙර සූදානම්'
          : `දිනය ${e.day}`
        : e.day === 0
          ? 'Pre-Trip'
          : `Day ${e.day}`,
      e.title,
      getCategoryLabel(e.category, lang),
      getSubCategoryLabel(e.category, e.subCategory, lang),
      getFoodVariantLabel(e.variant, lang),
      e.entryMode === 'lump'
        ? isSi
          ? 'පොදු මුදල'
          : 'Lump Sum'
        : isSi
          ? 'ඒකක මිල'
          : 'Unit Price',
      e.quantity,
      e.unitCost,
      getExpenseTotal(e),
      trip.currency,
      isSi
        ? e.status === 'paid'
          ? 'ගෙවා ඇත'
          : 'සැලසුම් කළ'
        : e.status === 'paid'
          ? 'Paid'
          : 'Planned',
      e.notes ?? '',
    ]);

  return [headers, ...rows]
    .map((row) => row.map(escape).join(','))
    .join('\n');
}
