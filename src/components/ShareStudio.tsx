import {useMemo, useState} from 'react';
import {
  Check,
  Copy,
  Download,
  Image as ImageIcon,
  Mail,
  MessageCircle,
  Printer,
  Share2,
} from 'lucide-react';
import {CATEGORIES, COVER_PRESETS, UI_COPY} from '../data/presets';
import {
  Language,
  ShareConfig,
  ShareDetailLevel,
  Trip,
} from '../types/budget';
import {renderBudgetCardBlob} from '../utils/budgetCardImage';
import {
  buildCsvContent,
  buildFormattedShareText,
  buildMailtoUrl,
  buildWhatsAppUrl,
  formatDateRange,
  formatMoney,
  getCategoryLabel,
  getDaySummaryRows,
  getExpenseTotal,
  getFoodVariantLabel,
  getSubCategoryLabel,
  getTripDaysCount,
  getTripTypeLabel,
} from '../utils/formatters';

interface ShareStudioProps {
  trip: Trip;
  lang: Language;
  onNotify: (msg: string) => void;
}

export function ShareStudio({trip, lang, onNotify}: ShareStudioProps) {
  const t = UI_COPY[lang];
  const [shareLang, setShareLang] = useState<Language>('si');
  const [previewMode, setPreviewMode] = useState<'card' | 'text'>('card');
  const [config, setConfig] = useState<ShareConfig>({
    detailLevel: 'itemized',
    includeSettlements: true,
    includeNotes: true,
    customMessage: '',
    whatsappPhone: '',
    recipientEmail: '',
  });
  const [copiedText, setCopiedText] = useState(false);
  const [copiedImage, setCopiedImage] = useState(false);
  const [busyImage, setBusyImage] = useState(false);

  const isSi = shareLang === 'si';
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
  const remaining = trip.targetBudget - totalPlanned;
  const perPerson = totalPlanned / travelerCount;
  const tripTypeLabel = getTripTypeLabel(trip.tripType, shareLang);
  const coverPreset =
    COVER_PRESETS.find((p) => p.id === trip.coverPreset) ?? COVER_PRESETS[0];

  const sortedExpenses = useMemo(
    () => [...trip.expenses].sort((a, b) => a.day - b.day),
    [trip.expenses]
  );

  const dayRows = useMemo(
    () => getDaySummaryRows(trip, shareLang),
    [trip, shareLang]
  );

  const categoryRows = useMemo(() => {
    return CATEGORIES.map((cat) => {
      const items = trip.expenses.filter((e) => e.category === cat.id);
      const amount = items.reduce((s, e) => s + getExpenseTotal(e), 0);
      const pct = totalPlanned > 0 ? Math.round((amount / totalPlanned) * 100) : 0;
      const subNames = Array.from(
        new Set(
          items
            .map((i) => getSubCategoryLabel(cat.id, i.subCategory, shareLang))
            .filter(Boolean)
        )
      );
      return {
        id: cat.id,
        label: getCategoryLabel(cat.id, shareLang),
        subNames,
        count: items.length,
        pct,
        amount,
      };
    }).filter((r) => r.amount > 0);
  }, [trip.expenses, totalPlanned, shareLang]);

  const whatsappPreviewText = useMemo(
    () => buildFormattedShareText(trip, config, shareLang, true),
    [trip, config, shareLang]
  );

  const plainEmailText = useMemo(
    () => buildFormattedShareText(trip, config, shareLang, false),
    [trip, config, shareLang]
  );

  const whatsappUrl = useMemo(
    () => buildWhatsAppUrl(config.whatsappPhone, whatsappPreviewText),
    [config.whatsappPhone, whatsappPreviewText]
  );

  const mailtoUrl = useMemo(
    () =>
      buildMailtoUrl(config.recipientEmail, trip, plainEmailText, shareLang),
    [config.recipientEmail, trip, plainEmailText, shareLang]
  );

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(whatsappPreviewText);
      setCopiedText(true);
      onNotify(t.copied);
      setTimeout(() => setCopiedText(false), 2000);
    } catch {
      onNotify('Copy failed — please select and copy the text.');
    }
  };

  const handleDownloadCardImage = async () => {
    setBusyImage(true);
    try {
      const blob = await renderBudgetCardBlob(trip, config, shareLang);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const safeName = trip.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      link.href = url;
      link.download = `${safeName || 'trip-budget'}-table.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      onNotify(
        isSi ? 'වගු පින්තූරය (PNG) බාගත විය' : 'Budget table image downloaded'
      );
    } catch {
      onNotify('Could not generate image.');
    } finally {
      setBusyImage(false);
    }
  };

  const handleCopyCardImage = async () => {
    setBusyImage(true);
    try {
      const blob = await renderBudgetCardBlob(trip, config, shareLang);
      if (
        typeof ClipboardItem !== 'undefined' &&
        navigator.clipboard &&
        navigator.clipboard.write
      ) {
        await navigator.clipboard.write([
          new ClipboardItem({'image/png': blob}),
        ]);
        setCopiedImage(true);
        onNotify(
          isSi
            ? 'වගු පින්තූරය Copy විය — WhatsApp හෝ Email වෙත Paste කරන්න'
            : 'Table image copied — paste directly into WhatsApp or Email'
        );
        setTimeout(() => setCopiedImage(false), 2400);
      } else {
        await handleDownloadCardImage();
      }
    } catch {
      await handleDownloadCardImage();
    } finally {
      setBusyImage(false);
    }
  };

  const handleNativeShareImage = async () => {
    setBusyImage(true);
    try {
      const blob = await renderBudgetCardBlob(trip, config, shareLang);
      const file = new File([blob], 'trip-budget.png', {type: 'image/png'});
      if (
        navigator.share &&
        navigator.canShare &&
        navigator.canShare({files: [file]})
      ) {
        await navigator.share({
          title: trip.title,
          text: plainEmailText,
          files: [file],
        });
      } else {
        await handleDownloadCardImage();
      }
    } catch {
      // User cancelled share or unsupported
    } finally {
      setBusyImage(false);
    }
  };

  const handleDownloadCsv = () => {
    const csv = buildCsvContent(trip, shareLang);
    const blob = new Blob([`\uFEFF${csv}`], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeName = trip.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    link.href = url;
    link.download = `${safeName || 'trip-budget'}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onNotify(isSi ? 'CSV ගොනුව බාගත විය' : 'CSV exported');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-5 space-y-5 bg-white border border-slate-200 rounded-xl p-6">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900">
            {t.shareTitle}
          </h2>
          <p className="text-xs text-slate-500 mt-1">{t.shareSubtitle}</p>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-2">
            {t.shareLanguageLabel}
          </label>
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setShareLang('si')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                shareLang === 'si'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              සිංහල (Sinhala)
            </button>
            <button
              type="button"
              onClick={() => setShareLang('en')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                shareLang === 'en'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              English
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-2">
            {t.detailLevelLabel}
          </label>
          <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-lg">
            {(
              [
                ['summary', t.detailSummary],
                ['category', t.detailCategory],
                ['itemized', t.detailItemized],
              ] as [ShareDetailLevel, string][]
            ).map(([level, label]) => (
              <button
                key={level}
                type="button"
                onClick={() => setConfig({...config, detailLevel: level})}
                className={`px-2 py-1.5 rounded-md text-xs font-medium transition-colors truncate ${
                  config.detailLevel === level
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2.5">
          <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={config.includeSettlements}
              onChange={(e) =>
                setConfig({...config, includeSettlements: e.target.checked})
              }
              className="w-4 h-4 rounded border-slate-300 text-teal-700 focus:ring-teal-700"
            />
            <span>{t.includeSplits}</span>
          </label>

          <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={config.includeNotes}
              onChange={(e) =>
                setConfig({...config, includeNotes: e.target.checked})
              }
              className="w-4 h-4 rounded border-slate-300 text-teal-700 focus:ring-teal-700"
            />
            <span>{t.includeNotes}</span>
          </label>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">
            {t.customIntroLabel}
          </label>
          <textarea
            rows={2}
            value={config.customMessage}
            onChange={(e) =>
              setConfig({...config, customMessage: e.target.value})
            }
            placeholder={t.customIntroPlaceholder}
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
          />
        </div>

        <div className="pt-2 border-t border-slate-100 space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              {t.whatsappPhoneLabel}
            </label>
            <input
              type="tel"
              value={config.whatsappPhone}
              onChange={(e) =>
                setConfig({...config, whatsappPhone: e.target.value})
              }
              placeholder={t.whatsappPhonePlaceholder}
              className="w-full h-9 px-3 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              {t.emailRecipientLabel}
            </label>
            <input
              type="email"
              value={config.recipientEmail}
              onChange={(e) =>
                setConfig({...config, recipientEmail: e.target.value})
              }
              placeholder={t.emailRecipientPlaceholder}
              className="w-full h-9 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
            />
          </div>
        </div>

        <div className="pt-3 border-t border-slate-200 space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={busyImage}
              onClick={handleCopyCardImage}
              className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-lg bg-slate-900 text-white text-xs sm:text-sm font-medium hover:bg-slate-800 disabled:opacity-60 transition-colors whitespace-nowrap"
            >
              {copiedImage ? (
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <ImageIcon className="w-4 h-4 shrink-0" />
              )}
              <span>
                {copiedImage
                  ? isSi
                    ? 'පින්තූරය Copy විය'
                    : 'Image Copied'
                  : isSi
                    ? 'වගු පින්තූරය Copy'
                    : 'Copy Table Image'}
              </span>
            </button>

            <button
              type="button"
              disabled={busyImage}
              onClick={handleDownloadCardImage}
              className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-60 transition-colors whitespace-nowrap"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {isSi ? 'පින්තූරය බාගන්න (PNG)' : 'Download PNG Card'}
              </span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-700 text-white text-sm font-medium hover:bg-emerald-800 transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.sendWhatsapp}</span>
            </a>

            <a
              href={mailtoUrl}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 transition-colors whitespace-nowrap"
            >
              <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.sendEmail}</span>
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button
              type="button"
              onClick={handleCopyText}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              {copiedText ? (
                <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              ) : (
                <Copy className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>{copiedText ? t.copied : t.copyText}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadCsv}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t.downloadCsv}</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t.printPdf}</span>
            </button>
          </div>

          {typeof navigator !== 'undefined' && 'share' in navigator && (
            <button
              type="button"
              disabled={busyImage}
              onClick={handleNativeShareImage}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-teal-50 border border-teal-200 text-teal-900 text-xs font-medium hover:bg-teal-100 transition-colors whitespace-nowrap"
            >
              <Share2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {isSi
                  ? 'වගු පින්තූරය WhatsApp / Email වෙත කෙලින්ම Share කරන්න'
                  : 'Share Table Image Directly (Mobile / System Share)'}
              </span>
            </button>
          )}
        </div>
      </div>

      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 mb-4">
          <div className="inline-flex items-center gap-1 p-0.5 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setPreviewMode('card')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                previewMode === 'card'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {isSi ? 'වගු කාඩ්පත (Visual Table)' : 'Visual Table Card'}
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode('text')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                previewMode === 'text'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {isSi ? 'පණිවිඩ පෙළ (Text)' : 'Message Text'}
            </button>
          </div>

          <span className="text-xs text-slate-500">
            {shareLang === 'si' ? 'සිංහල' : 'English'}
          </span>
        </div>

        {previewMode === 'card' ? (
          <div className="bg-gradient-to-br from-teal-50/80 via-slate-100 to-slate-200/80 p-4 sm:p-5 rounded-xl border border-slate-200 overflow-auto max-h-[640px]">
            {config.customMessage.trim() && (
              <p className="mb-3 text-xs sm:text-sm text-slate-800 font-medium px-1">
                {config.customMessage.trim()}
              </p>
            )}

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div
                className={`relative p-5 sm:p-6 bg-gradient-to-br ${coverPreset.fallbackGradient}`}
              >
                <img
                  src={coverPreset.imageUrl}
                  alt={trip.destination}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-slate-900/55 via-slate-900/70 to-slate-900/88" />

                <div className="relative z-10 text-white space-y-1.5">
                  <div className="text-xs font-semibold text-teal-300">
                    {tripTypeLabel} · {trip.destination}
                  </div>
                  <h4 className="font-display text-lg sm:text-xl font-bold text-white">
                    {trip.title}
                  </h4>
                  <div className="text-xs text-slate-200">
                    {formatDateRange(trip.startDate, trip.endDate, shareLang)} ·{' '}
                    {isSi ? `දින ${daysCount}` : `${daysCount} days`} ·{' '}
                    {isSi
                      ? `සාමාජිකයින් ${travelerCount}`
                      : `${travelerCount} travelers`}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 bg-slate-50 border-b border-slate-200 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
                <div className="p-3.5">
                  <div className="text-[11px] text-slate-500">
                    {isSi ? 'මුළු ඇස්තමේන්තුව' : 'Total Planned'}
                  </div>
                  <div className="mt-0.5 font-mono tabular-nums text-sm font-bold text-slate-900">
                    {formatMoney(totalPlanned, trip.currency, cents)}
                  </div>
                </div>
                <div className="p-3.5">
                  <div className="text-[11px] text-slate-500">
                    {isSi ? 'ඉලක්කගත අයවැය' : 'Target Budget'}
                  </div>
                  <div className="mt-0.5 font-mono tabular-nums text-sm font-bold text-slate-900">
                    {formatMoney(trip.targetBudget, trip.currency, cents)}
                  </div>
                </div>
                <div className="p-3.5">
                  <div className="text-[11px] text-slate-500">
                    {remaining >= 0
                      ? isSi
                        ? 'ඉතිරි මුදල'
                        : 'Remaining'
                      : isSi
                        ? 'අයවැය ඉක්මවා'
                        : 'Over Budget'}
                  </div>
                  <div
                    className={`mt-0.5 font-mono tabular-nums text-sm font-bold ${
                      remaining >= 0 ? 'text-emerald-700' : 'text-rose-600'
                    }`}
                  >
                    {formatMoney(Math.abs(remaining), trip.currency, cents)}
                  </div>
                </div>
                <div className="p-3.5">
                  <div className="text-[11px] text-slate-500">
                    {isSi ? 'එක් අයෙකුට' : 'Per Person'}
                  </div>
                  <div className="mt-0.5 font-mono tabular-nums text-sm font-bold text-teal-800">
                    {formatMoney(perPerson, trip.currency, cents)}
                  </div>
                </div>
              </div>

              <div className="p-4 sm:p-5 space-y-4">
                {config.detailLevel !== 'summary' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="overflow-x-auto border border-slate-200 rounded-lg">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-teal-800 text-white">
                            <th className="py-2 px-3">
                              {isSi ? 'දින අනුව වියදම්' : 'Day-by-Day Summary'}
                            </th>
                            <th className="py-2 px-2 text-right">
                              {isSi ? '%' : '%'}
                            </th>
                            <th className="py-2 px-3 text-right">
                              {isSi ? 'මුළු මුදල' : 'Total'}
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {dayRows.map((d, idx) => (
                            <tr
                              key={d.dayNum}
                              className={
                                idx % 2 === 1 ? 'bg-slate-50/80' : 'bg-white'
                              }
                            >
                              <td className="py-2 px-3">
                                <span className="font-medium text-slate-900">
                                  {d.label}
                                </span>
                                <span className="text-[11px] text-slate-500 ml-1.5">
                                  · {d.count}
                                </span>
                              </td>
                              <td className="py-2 px-2 text-right font-mono tabular-nums text-slate-500">
                                {d.pct}%
                              </td>
                              <td className="py-2 px-3 text-right font-mono tabular-nums font-semibold text-slate-900">
                                {formatMoney(d.amount, trip.currency, cents)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="overflow-x-auto border border-slate-200 rounded-lg">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-800 text-white">
                            <th className="py-2 px-3">
                              {isSi ? 'වර්ග අනුව වියදම්' : 'Category Summary'}
                            </th>
                            <th className="py-2 px-2 text-right">%</th>
                            <th className="py-2 px-3 text-right">
                              {isSi ? 'මුළු මුදල' : 'Total'}
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {categoryRows.map((row, idx) => (
                            <tr
                              key={row.id}
                              className={
                                idx % 2 === 1 ? 'bg-slate-50/80' : 'bg-white'
                              }
                            >
                              <td className="py-2 px-3">
                                <span className="font-medium text-slate-900">
                                  {row.label}
                                </span>
                                <span className="text-[11px] text-slate-500 ml-1.5">
                                  · {row.count}
                                </span>
                              </td>
                              <td className="py-2 px-2 text-right font-mono tabular-nums text-slate-500">
                                {row.pct}%
                              </td>
                              <td className="py-2 px-3 text-right font-mono tabular-nums font-semibold text-slate-900">
                                {formatMoney(row.amount, trip.currency, cents)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {config.detailLevel === 'summary' && (
                  <div className="overflow-x-auto border border-slate-200 rounded-lg">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-900 text-white">
                          <th className="py-2 px-3">
                            {isSi ? 'වර්ග අනුව වියදම්' : 'Category Summary'}
                          </th>
                          <th className="py-2 px-3 text-right">
                            {isSi ? 'අයිතම' : 'Items'}
                          </th>
                          <th className="py-2 px-3 text-right">
                            {isSi ? 'ප්‍රතිශතය' : 'Share'}
                          </th>
                          <th className="py-2 px-3 text-right">
                            {isSi ? 'මුළු මුදල' : 'Total'}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {categoryRows.map((row, idx) => (
                          <tr
                            key={row.id}
                            className={
                              idx % 2 === 1 ? 'bg-slate-50/80' : 'bg-white'
                            }
                          >
                            <td className="py-2 px-3 font-medium text-slate-900">
                              {row.label}
                            </td>
                            <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-600">
                              {row.count}
                            </td>
                            <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-600">
                              {row.pct}%
                            </td>
                            <td className="py-2 px-3 text-right font-mono tabular-nums font-semibold text-slate-900">
                              {formatMoney(row.amount, trip.currency, cents)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {config.detailLevel === 'itemized' && (
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-slate-800">
                      {isSi ? 'සම්පූර්ණ වියදම් ලැයිස්තුව' : 'Itemized Expenses'}
                    </div>
                    <div className="overflow-x-auto border border-slate-200 rounded-lg">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-900 text-white">
                            <th className="py-2 px-3 whitespace-nowrap">
                              {isSi ? 'දිනය' : 'Day'}
                            </th>
                            <th className="py-2 px-3">
                              {isSi ? 'විස්තරය හා වර්ගය' : 'Item & Type'}
                            </th>
                            <th className="py-2 px-3 text-right whitespace-nowrap">
                              {isSi ? 'මිල ක්‍රමය' : 'Rate'}
                            </th>
                            <th className="py-2 px-3 text-right whitespace-nowrap">
                              {isSi ? 'මුළු මුදල' : 'Total'}
                            </th>
                            <th className="py-2 px-3 text-right whitespace-nowrap">
                              {isSi ? 'තත්ත්වය' : 'Status'}
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {sortedExpenses.length === 0 ? (
                            <tr>
                              <td
                                colSpan={5}
                                className="py-6 text-center text-slate-500"
                              >
                                {isSi
                                  ? 'වියදම් ඇතුළත් කර නොමැත'
                                  : 'No expenses recorded'}
                              </td>
                            </tr>
                          ) : (
                            sortedExpenses.map((item, idx) => {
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
                                shareLang
                              );
                              const varLbl = getFoodVariantLabel(
                                item.variant,
                                shareLang
                              );
                              const meta = [
                                getCategoryLabel(item.category, shareLang),
                                subLbl,
                                varLbl,
                              ]
                                .filter(Boolean)
                                .join(' · ');

                              return (
                                <tr
                                  key={item.id}
                                  className={
                                    idx % 2 === 1 ? 'bg-slate-50/80' : 'bg-white'
                                  }
                                >
                                  <td className="py-2 px-3 text-slate-600 whitespace-nowrap">
                                    {dayLbl}
                                  </td>
                                  <td className="py-2 px-3">
                                    <div className="font-medium text-slate-900">
                                      {item.title}
                                    </div>
                                    <div className="text-[11px] text-slate-500">
                                      {meta}
                                    </div>
                                  </td>
                                  <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-500 whitespace-nowrap">
                                    {item.entryMode === 'lump'
                                      ? isSi
                                        ? 'පොදු මුදල'
                                        : 'Lump Sum'
                                      : `${item.quantity} × ${formatMoney(
                                          item.unitCost,
                                          trip.currency,
                                          cents
                                        )}`}
                                  </td>
                                  <td className="py-2 px-3 text-right font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                                    {formatMoney(
                                      getExpenseTotal(item),
                                      trip.currency,
                                      cents
                                    )}
                                  </td>
                                  <td
                                    className={`py-2 px-3 text-right font-medium whitespace-nowrap ${
                                      item.status === 'paid'
                                        ? 'text-emerald-700'
                                        : 'text-slate-500'
                                    }`}
                                  >
                                    {isSi
                                      ? item.status === 'paid'
                                        ? 'ගෙවා ඇත'
                                        : 'සැලසුම්'
                                      : item.status === 'paid'
                                        ? 'Paid'
                                        : 'Planned'}
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {config.includeSettlements && trip.travelers.length > 1 && (
                  <div className="px-3.5 py-2.5 rounded-lg bg-teal-50/70 border border-teal-100 text-xs text-teal-900">
                    <span className="font-semibold">
                      {isSi
                        ? `සාමාජිකයින් (${travelerCount}): `
                        : `Travelers (${travelerCount}): `}
                    </span>
                    <span>
                      {trip.travelers.map((tr) => tr.name).join(' · ')} —{' '}
                      <strong className="font-mono tabular-nums">
                        {formatMoney(perPerson, trip.currency, cents)}
                      </strong>{' '}
                      {isSi ? 'එක් අයෙකුට' : 'per person'}
                    </span>
                  </div>
                )}

                {config.includeNotes && trip.notes.trim() && (
                  <div className="px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600">
                    <span className="font-semibold text-slate-800">
                      {isSi ? 'සටහන්: ' : 'Notes: '}
                    </span>
                    {trip.notes.trim()}
                  </div>
                )}

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                  <span className="font-mono tabular-nums">
                    {isSi
                      ? `ගෙවා ඇති මුදල: ${formatMoney(
                          totalPaid,
                          trip.currency,
                          cents
                        )}`
                      : `Already Paid: ${formatMoney(
                          totalPaid,
                          trip.currency,
                          cents
                        )}`}
                  </span>
                  <span className="font-semibold text-teal-800">
                    Wayfare Ledger
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <pre className="flex-1 whitespace-pre-wrap font-sans text-xs sm:text-sm leading-relaxed text-slate-800 bg-slate-50 border border-slate-200 rounded-lg p-5 overflow-auto max-h-[600px]">
            {whatsappPreviewText}
          </pre>
        )}
      </div>
    </div>
  );
}
