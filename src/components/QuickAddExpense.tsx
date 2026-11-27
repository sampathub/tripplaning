import {useRef, useState} from 'react';
import {Plus} from 'lucide-react';
import {CATEGORIES, FOOD_VARIANTS, UI_COPY} from '../data/presets';
import {
  CurrencyCode,
  ExpenseCategory,
  ExpenseEntryMode,
  ExpenseItem,
  ExpenseStatus,
  Language,
} from '../types/budget';
import {formatMoney, getCurrencyConfig} from '../utils/formatters';

interface QuickAddExpenseProps {
  currency: CurrencyCode;
  showCents?: boolean;
  daysCount: number;
  lang: Language;
  onAddExpense: (item: Omit<ExpenseItem, 'id' | 'createdAt'>) => void;
}

export function QuickAddExpense({
  currency,
  showCents,
  daysCount,
  lang,
  onAddExpense,
}: QuickAddExpenseProps) {
  const t = UI_COPY[lang];
  const titleInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('food');
  const [subCategory, setSubCategory] = useState<string>('lunch');
  const [customSub, setCustomSub] = useState<string>('');
  const [isCustomSub, setIsCustomSub] = useState(false);

  const [variant, setVariant] = useState<string>('');
  const [customVariant, setCustomVariant] = useState<string>('');
  const [isCustomVariant, setIsCustomVariant] = useState(false);

  const [entryMode, setEntryMode] = useState<ExpenseEntryMode>('unit');
  const [day, setDay] = useState<number>(1);
  const [quantity, setQuantity] = useState<string>('1');
  const [unitCost, setUnitCost] = useState<string>('');
  const [lumpAmount, setLumpAmount] = useState<string>('');
  const [status, setStatus] = useState<ExpenseStatus>('planned');
  const [notes, setNotes] = useState('');
  const [showNotes, setShowNotes] = useState(false);

  const currMeta = getCurrencyConfig(currency);
  const activeCatMeta =
    CATEGORIES.find((c) => c.id === category) ?? CATEGORIES[0];

  const computedTotal =
    entryMode === 'lump'
      ? Number(lumpAmount) || 0
      : (Math.max(1, Number(quantity) || 1) || 1) * (Number(unitCost) || 0);

  const handleCategorySelect = (nextCat: ExpenseCategory) => {
    setCategory(nextCat);
    const meta = CATEGORIES.find((c) => c.id === nextCat);
    setIsCustomSub(false);
    setCustomSub('');
    setSubCategory(meta?.subCategories[0]?.id ?? '');
    if (nextCat !== 'food') {
      setVariant('');
      setCustomVariant('');
      setIsCustomVariant(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const numericCost =
      entryMode === 'lump' ? Number(lumpAmount) : Number(unitCost);
    const resolvedSub = isCustomSub ? customSub.trim() : subCategory;
    const resolvedVariant =
      category === 'food'
        ? isCustomVariant
          ? customVariant.trim()
          : variant
        : '';

    const fallbackTitle =
      trimmedTitle ||
      [
        activeCatMeta.subCategories.find((s) => s.id === resolvedSub)?.[
          lang === 'si' ? 'labelSi' : 'labelEn'
        ] ?? resolvedSub,
        FOOD_VARIANTS.find((v) => v.id === resolvedVariant)?.[
          lang === 'si' ? 'labelSi' : 'labelEn'
        ] ?? resolvedVariant,
      ]
        .filter(Boolean)
        .join(' · ');

    if (!fallbackTitle || !Number.isFinite(numericCost) || numericCost <= 0) {
      return;
    }

    onAddExpense({
      title: fallbackTitle,
      category,
      subCategory: resolvedSub || undefined,
      variant: resolvedVariant || undefined,
      entryMode,
      day,
      quantity: entryMode === 'lump' ? 1 : Math.max(1, Number(quantity) || 1),
      unitCost: numericCost,
      status,
      notes: notes.trim() || undefined,
    });

    setTitle('');
    setUnitCost('');
    setLumpAmount('');
    setQuantity('1');
    setNotes('');
    setShowNotes(false);
    titleInputRef.current?.focus();
  };

  return (
    <section
      aria-label={t.quickAddTitle}
      className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-sm font-semibold text-slate-900">
          {t.quickAddTitle}
        </h2>
        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategorySelect(cat.id)}
                className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                }`}
              >
                {lang === 'si' ? cat.labelSi : cat.labelEn}
              </button>
            );
          })}
        </div>
      </div>

      <div className="pt-2 border-t border-slate-100 space-y-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 mr-1 whitespace-nowrap">
            {t.subCategoryLabel}:
          </span>
          {activeCatMeta.subCategories.map((sub) => {
            const active = !isCustomSub && subCategory === sub.id;
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => {
                  setIsCustomSub(false);
                  setSubCategory(sub.id);
                }}
                className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-teal-700 border-teal-700 text-white'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                {lang === 'si' ? sub.labelSi : sub.labelEn}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setIsCustomSub(true);
              setSubCategory('');
            }}
            className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
              isCustomSub
                ? 'bg-teal-700 border-teal-700 text-white'
                : 'bg-white border-dashed border-slate-300 text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.customOption}
          </button>
          {isCustomSub && (
            <input
              type="text"
              value={customSub}
              onChange={(e) => setCustomSub(e.target.value)}
              placeholder={t.customSubPlaceholder}
              className="h-7 px-2.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-teal-700"
            />
          )}
        </div>

        {category === 'food' && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-500 mr-1 whitespace-nowrap">
              {t.variantLabel}:
            </span>
            <button
              type="button"
              onClick={() => {
                setIsCustomVariant(false);
                setVariant('');
              }}
              className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                !isCustomVariant && variant === ''
                  ? 'bg-slate-800 border-slate-800 text-white'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {t.variantAny}
            </button>
            {FOOD_VARIANTS.map((v) => {
              const active = !isCustomVariant && variant === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => {
                    setIsCustomVariant(false);
                    setVariant(v.id);
                  }}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-amber-600 border-amber-600 text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {lang === 'si' ? v.labelSi : v.labelEn}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setIsCustomVariant(true);
                setVariant('');
              }}
              className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                isCustomVariant
                  ? 'bg-amber-600 border-amber-600 text-white'
                  : 'bg-white border-dashed border-slate-300 text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.customOption}
            </button>
            {isCustomVariant && (
              <input
                type="text"
                value={customVariant}
                onChange={(e) => setCustomVariant(e.target.value)}
                placeholder={t.customVariantPlaceholder}
                className="h-7 px-2.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-amber-600"
              />
            )}
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-3 pt-1">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500">
              {t.entryModeLabel}:
            </span>
            <div className="inline-flex items-center gap-1 p-0.5 bg-slate-100 rounded-md">
              <button
                type="button"
                onClick={() => setEntryMode('unit')}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap ${
                  entryMode === 'unit'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.entryModeUnit}
              </button>
              <button
                type="button"
                onClick={() => setEntryMode('lump')}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap ${
                  entryMode === 'lump'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.entryModeLump}
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-5">
            <label
              htmlFor="expense-title-input"
              className="block text-xs font-medium text-slate-600 mb-1"
            >
              {lang === 'si' ? 'විස්තරය' : 'Expense Description'}
            </label>
            <input
              ref={titleInputRef}
              id="expense-title-input"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t.itemPlaceholder}
              className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
            />
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="expense-day-select"
              className="block text-xs font-medium text-slate-600 mb-1"
            >
              {t.dayLabel}
            </label>
            <select
              id="expense-day-select"
              value={day}
              onChange={(e) => setDay(Number(e.target.value))}
              className="w-full h-10 px-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
            >
              <option value={0}>{t.dayGeneral}</option>
              {Array.from({length: daysCount}, (_, idx) => idx + 1).map((d) => (
                <option key={d} value={d}>
                  {t.dayPrefix} {d}
                </option>
              ))}
            </select>
          </div>

          {entryMode === 'unit' ? (
            <div className="grid grid-cols-2 gap-2 md:col-span-3">
              <div>
                <label
                  htmlFor="expense-qty-input"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  {t.qtyLabel}
                </label>
                <input
                  id="expense-qty-input"
                  type="number"
                  min={1}
                  step="1"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full h-10 px-2.5 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
                />
              </div>

              <div>
                <label
                  htmlFor="expense-cost-input"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  {t.unitCostLabel} ({currMeta.symbol})
                </label>
                <input
                  id="expense-cost-input"
                  type="number"
                  required
                  min={0.01}
                  step="0.01"
                  value={unitCost}
                  onChange={(e) => setUnitCost(e.target.value)}
                  placeholder={showCents ? '0.00' : '0'}
                  className="w-full h-10 px-2.5 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
                />
              </div>
            </div>
          ) : (
            <div className="md:col-span-3">
              <label
                htmlFor="expense-lump-input"
                className="block text-xs font-medium text-slate-600 mb-1"
              >
                {t.lumpSumAmountLabel} ({currMeta.symbol})
              </label>
              <input
                id="expense-lump-input"
                type="number"
                required
                min={0.01}
                step="0.01"
                value={lumpAmount}
                onChange={(e) => setLumpAmount(e.target.value)}
                placeholder={showCents ? '0.00' : '0'}
                className="w-full h-10 px-3 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
              />
            </div>
          )}

          <div className="md:col-span-2 flex items-end">
            <button
              type="submit"
              className="w-full h-10 px-4 rounded-lg bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.addItemBtn}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-1 p-0.5 bg-slate-100 rounded-md">
              <button
                type="button"
                onClick={() => setStatus('planned')}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap ${
                  status === 'planned'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.statusPlanned}
              </button>
              <button
                type="button"
                onClick={() => setStatus('paid')}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap ${
                  status === 'paid'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.statusPaid}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowNotes((v) => !v)}
              className="text-slate-500 hover:text-slate-900 underline underline-offset-2"
            >
              {showNotes
                ? lang === 'si'
                  ? 'සටහන සඟවන්න'
                  : 'Hide note'
                : lang === 'si'
                  ? '+ සටහනක් එක් කරන්න'
                  : '+ Add note'}
            </button>

            {activeCatMeta && (
              <div className="hidden xl:flex items-center gap-1.5 text-slate-400">
                <span>{lang === 'si' ? 'උදා:' : 'Quick fill:'}</span>
                {activeCatMeta.quickExamples.map((ex, i) => (
                  <span key={ex} className="inline-flex items-center gap-1.5">
                    {i > 0 && <span aria-hidden="true">·</span>}
                    <button
                      type="button"
                      onClick={() => {
                        setTitle(ex);
                        titleInputRef.current?.focus();
                      }}
                      className="text-slate-500 hover:text-teal-700 transition-colors"
                    >
                      {ex}
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 text-slate-600">
            <span>{t.totalLabel}:</span>
            <span className="font-mono tabular-nums font-semibold text-slate-900">
              {formatMoney(computedTotal, currency, showCents)}
            </span>
          </div>
        </div>

        {showNotes && (
          <div className="pt-1">
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.notesPlaceholder}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
            />
          </div>
        )}
      </form>
    </section>
  );
}
