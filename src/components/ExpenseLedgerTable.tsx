import {useMemo, useState} from 'react';
import {Check, Pencil, Search, Trash2, X} from 'lucide-react';
import {CATEGORIES, FOOD_VARIANTS, UI_COPY} from '../data/presets';
import {
  CurrencyCode,
  ExpenseCategory,
  ExpenseEntryMode,
  ExpenseItem,
  ExpenseStatus,
  Language,
} from '../types/budget';
import {
  formatMoney,
  getCategoryLabel,
  getExpenseTotal,
  getFoodVariantLabel,
  getSubCategoryLabel,
} from '../utils/formatters';

interface ExpenseLedgerTableProps {
  expenses: ExpenseItem[];
  currency: CurrencyCode;
  showCents?: boolean;
  daysCount: number;
  lang: Language;
  onUpdateExpense: (id: string, patch: Partial<ExpenseItem>) => void;
  onDeleteExpense: (id: string) => void;
}

export function ExpenseLedgerTable({
  expenses,
  currency,
  showCents,
  daysCount,
  lang,
  onUpdateExpense,
  onDeleteExpense,
}: ExpenseLedgerTableProps) {
  const t = UI_COPY[lang];
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<ExpenseCategory | 'all'>('all');
  const [subFilter, setSubFilter] = useState<string>('all');
  const [dayFilter, setDayFilter] = useState<number | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<ExpenseStatus | 'all'>('all');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<{
    title: string;
    category: ExpenseCategory;
    subCategory: string;
    variant: string;
    entryMode: ExpenseEntryMode;
    day: number;
    quantity: string;
    unitCost: string;
    notes: string;
  } | null>(null);

  const availableSubOptions = useMemo(() => {
    if (catFilter !== 'all') {
      const meta = CATEGORIES.find((c) => c.id === catFilter);
      return (meta?.subCategories ?? []).map((s) => ({
        id: s.id,
        label: lang === 'si' ? s.labelSi : s.labelEn,
      }));
    }
    const seen = new Map<string, string>();
    for (const exp of expenses) {
      if (exp.subCategory && !seen.has(exp.subCategory)) {
        seen.set(
          exp.subCategory,
          getSubCategoryLabel(exp.category, exp.subCategory, lang)
        );
      }
    }
    return Array.from(seen.entries()).map(([id, label]) => ({id, label}));
  }, [catFilter, expenses, lang]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...expenses]
      .filter((item) => {
        if (catFilter !== 'all' && item.category !== catFilter) return false;
        if (subFilter !== 'all' && item.subCategory !== subFilter) return false;
        if (dayFilter !== 'all' && item.day !== dayFilter) return false;
        if (statusFilter !== 'all' && item.status !== statusFilter) return false;
        if (q) {
          const subLbl = getSubCategoryLabel(
            item.category,
            item.subCategory,
            lang
          );
          const varLbl = getFoodVariantLabel(item.variant, lang);
          const hay =
            `${item.title} ${subLbl} ${varLbl} ${item.notes ?? ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => a.day - b.day || b.createdAt - a.createdAt);
  }, [expenses, search, catFilter, subFilter, dayFilter, statusFilter, lang]);

  const filteredTotal = useMemo(
    () => filtered.reduce((s, e) => s + getExpenseTotal(e), 0),
    [filtered]
  );

  const hasActiveFilters =
    search.trim() !== '' ||
    catFilter !== 'all' ||
    subFilter !== 'all' ||
    dayFilter !== 'all' ||
    statusFilter !== 'all';

  const startEdit = (item: ExpenseItem) => {
    setEditingId(item.id);
    setEditDraft({
      title: item.title,
      category: item.category,
      subCategory: item.subCategory ?? '',
      variant: item.variant ?? '',
      entryMode: item.entryMode ?? 'unit',
      day: item.day,
      quantity: String(item.quantity),
      unitCost: String(item.unitCost),
      notes: item.notes ?? '',
    });
  };

  const commitEdit = (id: string) => {
    if (!editDraft) return;
    const trimmed = editDraft.title.trim();
    const cost = Number(editDraft.unitCost);
    if (!trimmed || !Number.isFinite(cost) || cost <= 0) return;

    onUpdateExpense(id, {
      title: trimmed,
      category: editDraft.category,
      subCategory: editDraft.subCategory.trim() || undefined,
      variant:
        editDraft.category === 'food'
          ? editDraft.variant.trim() || undefined
          : undefined,
      entryMode: editDraft.entryMode,
      day: editDraft.day,
      quantity:
        editDraft.entryMode === 'lump'
          ? 1
          : Math.max(1, Number(editDraft.quantity) || 1),
      unitCost: cost,
      notes: editDraft.notes.trim() || undefined,
    });
    setEditingId(null);
    setEditDraft(null);
  };

  return (
    <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[260px]">
          <div className="relative flex-1 min-w-[180px] max-w-xs">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full h-9 pl-9 pr-3 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
            />
          </div>

          <select
            value={catFilter}
            onChange={(e) => {
              setCatFilter(e.target.value as ExpenseCategory | 'all');
              setSubFilter('all');
            }}
            aria-label={t.categoryLabel}
            className="h-9 px-2.5 text-xs font-medium bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:border-teal-700"
          >
            <option value="all">{t.allCategories}</option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {lang === 'si' ? c.labelSi : c.labelEn}
              </option>
            ))}
          </select>

          {availableSubOptions.length > 0 && (
            <select
              value={subFilter}
              onChange={(e) => setSubFilter(e.target.value)}
              aria-label={t.subCategoryLabel}
              className="h-9 px-2.5 text-xs font-medium bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:border-teal-700"
            >
              <option value="all">{t.allSubCategories}</option>
              {availableSubOptions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          )}

          <select
            value={dayFilter}
            onChange={(e) =>
              setDayFilter(
                e.target.value === 'all' ? 'all' : Number(e.target.value)
              )
            }
            aria-label={t.dayLabel}
            className="h-9 px-2.5 text-xs font-medium bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:border-teal-700"
          >
            <option value="all">{t.allDays}</option>
            <option value={0}>{t.dayGeneral}</option>
            {Array.from({length: daysCount}, (_, idx) => idx + 1).map((d) => (
              <option key={d} value={d}>
                {t.dayPrefix} {d}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3">
          <div className="inline-flex items-center gap-1 p-0.5 bg-slate-100 rounded-lg">
            {(['all', 'planned', 'paid'] as const).map((st) => {
              const active = statusFilter === st;
              const label =
                st === 'all'
                  ? t.allStatuses
                  : st === 'planned'
                    ? t.statusPlanned
                    : t.statusPaid;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="text-xs text-slate-500 font-mono tabular-nums whitespace-nowrap">
            {filtered.length}{' '}
            {lang === 'si' ? 'අයිතම' : filtered.length === 1 ? 'item' : 'items'}{' '}
            <span aria-hidden="true">·</span>{' '}
            <span className="font-semibold text-slate-900">
              {formatMoney(filteredTotal, currency, showCents)}
            </span>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <p className="font-display text-sm font-semibold text-slate-900">
            {t.noExpensesTitle}
          </p>
          <p className="mt-1 text-xs text-slate-500 max-w-md mx-auto">
            {t.noExpensesBody}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCatFilter('all');
                setSubFilter('all');
                setDayFilter('all');
                setStatusFilter('all');
              }}
              className="mt-4 px-3.5 py-1.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              {t.clearFilters}
            </button>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="py-2.5 pl-5 pr-3 whitespace-nowrap">
                  {t.dayLabel}
                </th>
                <th className="py-2.5 px-3">
                  {lang === 'si' ? 'විස්තරය හා වර්ගීකරණය' : 'Item & Classification'}
                </th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap">
                  {lang === 'si' ? 'මිල ක්‍රමය' : 'Rate / Mode'}
                </th>
                <th className="py-2.5 px-3 text-right whitespace-nowrap">
                  {t.totalLabel}
                </th>
                <th className="py-2.5 px-3 whitespace-nowrap">
                  {t.statusLabel}
                </th>
                <th className="py-2.5 pl-3 pr-5 text-right whitespace-nowrap">
                  {lang === 'si' ? 'ක්‍රියා' : 'Actions'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.map((item) => {
                const isEditing = editingId === item.id && editDraft !== null;
                const total = getExpenseTotal(item);
                const dayText =
                  item.day === 0
                    ? t.dayGeneral
                    : `${t.dayPrefix} ${item.day}`;
                const subLabel = getSubCategoryLabel(
                  item.category,
                  item.subCategory,
                  lang
                );
                const variantLabel = getFoodVariantLabel(item.variant, lang);

                if (isEditing && editDraft) {
                  const editCatMeta = CATEGORIES.find(
                    (c) => c.id === editDraft.category
                  );
                  return (
                    <tr key={item.id} className="bg-slate-50">
                      <td className="py-2.5 pl-5 pr-2">
                        <select
                          value={editDraft.day}
                          onChange={(e) =>
                            setEditDraft({
                              ...editDraft,
                              day: Number(e.target.value),
                            })
                          }
                          className="h-8 px-2 text-xs bg-white border border-slate-300 rounded-md"
                        >
                          <option value={0}>{t.dayGeneral}</option>
                          {Array.from(
                            {length: daysCount},
                            (_, idx) => idx + 1
                          ).map((d) => (
                            <option key={d} value={d}>
                              {t.dayPrefix} {d}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-2.5 px-2 space-y-1.5">
                        <input
                          type="text"
                          value={editDraft.title}
                          onChange={(e) =>
                            setEditDraft({...editDraft, title: e.target.value})
                          }
                          className="w-full h-8 px-2.5 text-sm bg-white border border-slate-300 rounded-md"
                        />
                        <div className="flex flex-wrap gap-1.5">
                          <select
                            value={editDraft.category}
                            onChange={(e) => {
                              const nextCat = e.target.value as ExpenseCategory;
                              const meta = CATEGORIES.find(
                                (c) => c.id === nextCat
                              );
                              setEditDraft({
                                ...editDraft,
                                category: nextCat,
                                subCategory: meta?.subCategories[0]?.id ?? '',
                                variant:
                                  nextCat === 'food' ? editDraft.variant : '',
                              });
                            }}
                            className="h-7 px-2 text-xs bg-white border border-slate-300 rounded-md"
                          >
                            {CATEGORIES.map((c) => (
                              <option key={c.id} value={c.id}>
                                {lang === 'si' ? c.labelSi : c.labelEn}
                              </option>
                            ))}
                          </select>

                          <select
                            value={editDraft.subCategory}
                            onChange={(e) =>
                              setEditDraft({
                                ...editDraft,
                                subCategory: e.target.value,
                              })
                            }
                            className="h-7 px-2 text-xs bg-white border border-slate-300 rounded-md"
                          >
                            <option value="">{t.subCategoryLabel}</option>
                            {(editCatMeta?.subCategories ?? []).map((s) => (
                              <option key={s.id} value={s.id}>
                                {lang === 'si' ? s.labelSi : s.labelEn}
                              </option>
                            ))}
                            {editDraft.subCategory &&
                              !(editCatMeta?.subCategories ?? []).some(
                                (s) => s.id === editDraft.subCategory
                              ) && (
                                <option value={editDraft.subCategory}>
                                  {editDraft.subCategory}
                                </option>
                              )}
                          </select>

                          {editDraft.category === 'food' && (
                            <select
                              value={editDraft.variant}
                              onChange={(e) =>
                                setEditDraft({
                                  ...editDraft,
                                  variant: e.target.value,
                                })
                              }
                              className="h-7 px-2 text-xs bg-white border border-slate-300 rounded-md"
                            >
                              <option value="">{t.variantAny}</option>
                              {FOOD_VARIANTS.map((v) => (
                                <option key={v.id} value={v.id}>
                                  {lang === 'si' ? v.labelSi : v.labelEn}
                                </option>
                              ))}
                              {editDraft.variant &&
                                !FOOD_VARIANTS.some(
                                  (v) => v.id === editDraft.variant
                                ) && (
                                  <option value={editDraft.variant}>
                                    {editDraft.variant}
                                  </option>
                                )}
                            </select>
                          )}

                          <input
                            type="text"
                            value={editDraft.notes}
                            onChange={(e) =>
                              setEditDraft({...editDraft, notes: e.target.value})
                            }
                            placeholder={t.notesPlaceholder}
                            className="flex-1 min-w-[120px] h-7 px-2 text-xs bg-white border border-slate-300 rounded-md"
                          />
                        </div>
                      </td>
                      <td className="py-2.5 px-2 text-right">
                        <div className="inline-flex flex-col items-end gap-1">
                          <select
                            value={editDraft.entryMode}
                            onChange={(e) =>
                              setEditDraft({
                                ...editDraft,
                                entryMode: e.target.value as ExpenseEntryMode,
                                quantity:
                                  e.target.value === 'lump'
                                    ? '1'
                                    : editDraft.quantity,
                              })
                            }
                            className="h-7 px-1.5 text-xs bg-white border border-slate-300 rounded-md"
                          >
                            <option value="unit">{t.unitCostLabel}</option>
                            <option value="lump">{t.lumpSumBadge}</option>
                          </select>

                          <div className="inline-flex items-center gap-1">
                            {editDraft.entryMode === 'unit' && (
                              <>
                                <input
                                  type="number"
                                  min={1}
                                  value={editDraft.quantity}
                                  onChange={(e) =>
                                    setEditDraft({
                                      ...editDraft,
                                      quantity: e.target.value,
                                    })
                                  }
                                  className="w-14 h-8 px-2 text-xs font-mono tabular-nums bg-white border border-slate-300 rounded-md text-right"
                                />
                                <span className="text-slate-400 text-xs">×</span>
                              </>
                            )}
                            <input
                              type="number"
                              min={0.01}
                              step="0.01"
                              value={editDraft.unitCost}
                              onChange={(e) =>
                                setEditDraft({
                                  ...editDraft,
                                  unitCost: e.target.value,
                                })
                              }
                              className="w-24 h-8 px-2 text-xs font-mono tabular-nums bg-white border border-slate-300 rounded-md text-right"
                            />
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono tabular-nums text-xs font-semibold text-slate-900">
                        {formatMoney(
                          (editDraft.entryMode === 'lump'
                            ? 1
                            : Math.max(1, Number(editDraft.quantity) || 1) || 1) *
                            (Number(editDraft.unitCost) || 0),
                          currency,
                          showCents
                        )}
                      </td>
                      <td className="py-2.5 px-2 text-xs text-slate-500">
                        {item.status === 'paid' ? t.statusPaid : t.statusPlanned}
                      </td>
                      <td className="py-2.5 pl-2 pr-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => commitEdit(item.id)}
                            className="p-1.5 rounded-md bg-teal-700 text-white hover:bg-teal-800"
                            aria-label="Save changes"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(null);
                              setEditDraft(null);
                            }}
                            className="p-1.5 rounded-md border border-slate-300 bg-white text-slate-600 hover:text-slate-900"
                            aria-label="Cancel editing"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                }

                return (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-3 pl-5 pr-3 text-xs font-medium text-slate-600 whitespace-nowrap">
                      {dayText}
                    </td>
                    <td className="py-3 px-3 min-w-[220px]">
                      <div className="font-medium text-slate-900">
                        {item.title}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                        <span>{getCategoryLabel(item.category, lang)}</span>
                        {subLabel && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-slate-700">
                              {subLabel}
                            </span>
                          </>
                        )}
                        {variantLabel && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-amber-700">
                              {variantLabel}
                            </span>
                          </>
                        )}
                        {item.notes && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="truncate max-w-xs">
                              {item.notes}
                            </span>
                          </>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-xs text-slate-500 whitespace-nowrap">
                      {item.entryMode === 'lump'
                        ? t.lumpSumBadge
                        : `${item.quantity} × ${formatMoney(
                            item.unitCost,
                            currency,
                            showCents
                          )}`}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                      {formatMoney(total, currency, showCents)}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateExpense(item.id, {
                            status:
                              item.status === 'paid' ? 'planned' : 'paid',
                          })
                        }
                        className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors whitespace-nowrap ${
                          item.status === 'paid'
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {item.status === 'paid' ? t.statusPaid : t.statusPlanned}
                      </button>
                    </td>
                    <td className="py-3 pl-3 pr-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => startEdit(item)}
                          className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                          aria-label={`Edit ${item.title}`}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteExpense(item.id)}
                          className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          aria-label={`Delete ${item.title}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {expenses.length > 0 && (
        <div className="border-t border-slate-200 bg-slate-50/70 px-5 py-3.5 grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <span className="font-semibold text-slate-700">
              {lang === 'si' ? 'දින අනුව:' : 'By Day:'}
            </span>
            {[0, ...Array.from({length: daysCount}, (_, i) => i + 1)]
              .map((d) => ({
                dayNum: d,
                label: d === 0 ? t.dayGeneral : `${t.dayPrefix} ${d}`,
                total: expenses
                  .filter((e) => e.day === d)
                  .reduce((s, e) => s + getExpenseTotal(e), 0),
              }))
              .filter((b) => b.dayNum > 0 || b.total > 0)
              .map((b) => (
                <span key={b.dayNum} className="text-slate-600">
                  {b.label}:{' '}
                  <strong className="font-mono tabular-nums text-slate-900">
                    {formatMoney(b.total, currency, showCents)}
                  </strong>
                </span>
              ))}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 lg:justify-end">
            <span className="font-semibold text-slate-700">
              {lang === 'si' ? 'වර්ග අනුව:' : 'By Category:'}
            </span>
            {CATEGORIES.map((c) => {
              const catTotal = expenses
                .filter((e) => e.category === c.id)
                .reduce((s, e) => s + getExpenseTotal(e), 0);
              if (catTotal === 0) return null;
              return (
                <span key={c.id} className="text-slate-600">
                  {lang === 'si' ? c.labelSi : c.labelEn}:{' '}
                  <strong className="font-mono tabular-nums text-slate-900">
                    {formatMoney(catTotal, currency, showCents)}
                  </strong>
                </span>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
