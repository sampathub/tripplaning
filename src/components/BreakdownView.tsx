import {CATEGORIES, UI_COPY} from '../data/presets';
import {Language, Trip} from '../types/budget';
import {
  formatMoney,
  getExpenseTotal,
  getFoodVariantLabel,
  getSubCategoryLabel,
  getTripDaysCount,
} from '../utils/formatters';

interface BreakdownViewProps {
  trip: Trip;
  lang: Language;
}

export function BreakdownView({trip, lang}: BreakdownViewProps) {
  const t = UI_COPY[lang];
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
  const perPersonPlanned = totalPlanned / travelerCount;
  const perPersonPaid = totalPaid / travelerCount;
  const perPersonPending = Math.max(0, perPersonPlanned - perPersonPaid);

  const categoryTotals = CATEGORIES.map((cat) => {
    const items = trip.expenses.filter((e) => e.category === cat.id);
    const amount = items.reduce((sum, e) => sum + getExpenseTotal(e), 0);
    const pct = totalPlanned > 0 ? (amount / totalPlanned) * 100 : 0;

    const subMap = new Map<
      string,
      {label: string; amount: number; count: number}
    >();
    for (const item of items) {
      if (item.subCategory) {
        const label = getSubCategoryLabel(cat.id, item.subCategory, lang);
        const curr = subMap.get(item.subCategory) ?? {
          label,
          amount: 0,
          count: 0,
        };
        curr.amount += getExpenseTotal(item);
        curr.count += 1;
        subMap.set(item.subCategory, curr);
      }
    }

    return {
      ...cat,
      count: items.length,
      amount,
      pct,
      subTotals: Array.from(subMap.values()).sort((a, b) => b.amount - a.amount),
    };
  });

  const foodItems = trip.expenses.filter((e) => e.category === 'food');
  const foodTotal = foodItems.reduce((s, e) => s + getExpenseTotal(e), 0);
  const variantMap = new Map<
    string,
    {label: string; amount: number; count: number}
  >();
  for (const item of foodItems) {
    const key = item.variant || '_general';
    const label = item.variant
      ? getFoodVariantLabel(item.variant, lang)
      : t.variantAny;
    const curr = variantMap.get(key) ?? {label, amount: 0, count: 0};
    curr.amount += getExpenseTotal(item);
    curr.count += 1;
    variantMap.set(key, curr);
  }
  const foodVariantTotals = Array.from(variantMap.values()).sort(
    (a, b) => b.amount - a.amount
  );

  const dayBuckets = [0, ...Array.from({length: daysCount}, (_, i) => i + 1)]
    .map((dayNum) => {
      const items = trip.expenses.filter((e) => e.day === dayNum);
      const amount = items.reduce((sum, e) => sum + getExpenseTotal(e), 0);
      return {
        dayNum,
        label: dayNum === 0 ? t.dayGeneral : `${t.dayPrefix} ${dayNum}`,
        count: items.length,
        amount,
      };
    })
    .filter((b) => b.dayNum > 0 || b.count > 0);

  const maxDayAmount = Math.max(1, ...dayBuckets.map((d) => d.amount));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-baseline justify-between gap-4 mb-5">
            <h2 className="font-display text-base font-semibold text-slate-900">
              {t.categoryBreakdownTitle}
            </h2>
            <span className="text-xs font-mono tabular-nums text-slate-500">
              {formatMoney(totalPlanned, trip.currency, cents)}
            </span>
          </div>

          <div className="space-y-5">
            {categoryTotals.map((cat) => (
              <div key={cat.id}>
                <div className="flex items-baseline justify-between gap-2 text-sm mb-1.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-medium text-slate-800 truncate">
                      {lang === 'si' ? cat.labelSi : cat.labelEn}
                    </span>
                    <span className="text-xs text-slate-400">
                      <span aria-hidden="true">·</span> {cat.count}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2.5 shrink-0 font-mono tabular-nums">
                    <span className="text-xs text-slate-500">
                      {cat.pct.toFixed(0)}%
                    </span>
                    <span className="font-semibold text-slate-900">
                      {formatMoney(cat.amount, trip.currency, cents)}
                    </span>
                  </div>
                </div>
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${cat.barColor} transition-all duration-300`}
                    style={{width: `${Math.min(100, cat.pct)}%`}}
                  />
                </div>

                {cat.subTotals.length > 0 && (
                  <div className="mt-2 pl-3 border-l border-slate-200 space-y-1">
                    {cat.subTotals.map((sub) => (
                      <div
                        key={sub.label}
                        className="flex items-center justify-between text-xs text-slate-600"
                      >
                        <span>
                          {sub.label}{' '}
                          <span className="text-slate-400">· {sub.count}</span>
                        </span>
                        <span className="font-mono tabular-nums text-slate-800">
                          {formatMoney(sub.amount, trip.currency, cents)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        <div className="space-y-6">
          {foodItems.length > 0 && (
            <section className="bg-white border border-slate-200 rounded-xl p-6">
              <div className="flex items-baseline justify-between gap-4 mb-4">
                <h2 className="font-display text-base font-semibold text-slate-900">
                  {t.foodVariantBreakdownTitle}
                </h2>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {formatMoney(foodTotal, trip.currency, cents)}
                </span>
              </div>

              <div className="space-y-3">
                {foodVariantTotals.map((v) => {
                  const pct = foodTotal > 0 ? (v.amount / foodTotal) * 100 : 0;
                  return (
                    <div key={v.label}>
                      <div className="flex items-baseline justify-between gap-2 text-xs mb-1">
                        <span className="font-medium text-slate-700">
                          {v.label}{' '}
                          <span className="text-slate-400">· {v.count}</span>
                        </span>
                        <span className="font-mono tabular-nums font-semibold text-slate-900">
                          {formatMoney(v.amount, trip.currency, cents)} (
                          {pct.toFixed(0)}%)
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-amber-600 transition-all duration-300"
                          style={{width: `${pct}%`}}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-baseline justify-between gap-4 mb-5">
              <h2 className="font-display text-base font-semibold text-slate-900">
                {t.dayBreakdownTitle}
              </h2>
              <span className="text-xs text-slate-500">
                {daysCount} {t.daysCountLabel}
              </span>
            </div>

            <div className="space-y-4">
              {dayBuckets.map((bucket) => {
                const barPct =
                  bucket.amount > 0 ? (bucket.amount / maxDayAmount) * 100 : 0;
                return (
                  <div key={bucket.dayNum}>
                    <div className="flex items-baseline justify-between gap-2 text-sm mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-slate-800">
                          {bucket.label}
                        </span>
                        <span className="text-xs text-slate-400">
                          <span aria-hidden="true">·</span> {bucket.count}{' '}
                          {lang === 'si'
                            ? 'අයිතම'
                            : bucket.count === 1
                              ? 'item'
                              : 'items'}
                        </span>
                      </div>
                      <span className="font-mono tabular-nums font-semibold text-slate-900">
                        {formatMoney(bucket.amount, trip.currency, cents)}
                      </span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-teal-700 transition-all duration-300"
                        style={{width: `${barPct}%`}}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-3 mb-4 pb-3 border-b border-slate-100">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              {lang === 'si'
                ? 'සාමාජිකයින් අතර සමාන බෙදීම'
                : 'Per-Person Equal Split'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {lang === 'si'
                ? `මුළු සැලසුම සාමාජිකයින් ${travelerCount} දෙනා අතර සමානව බෙදෙන ආකාරය`
                : `Total planned budget divided evenly across ${travelerCount} ${
                    travelerCount === 1 ? 'traveler' : 'travelers'
                  }`}
            </p>
          </div>
          <div className="font-mono tabular-nums text-sm font-semibold text-slate-900">
            {formatMoney(perPersonPlanned, trip.currency, cents)} /{' '}
            {lang === 'si' ? 'අයෙකුට' : 'person'}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                <th className="py-2 pr-3">
                  {lang === 'si' ? 'සාමාජිකයා' : 'Traveler'}
                </th>
                <th className="py-2 px-3 text-right">
                  {lang === 'si' ? 'මුළු කොටස' : 'Total Share'}
                </th>
                <th className="py-2 px-3 text-right">
                  {t.paidSummaryLabel}
                </th>
                <th className="py-2 pl-3 text-right">
                  {t.plannedSummaryLabel}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {trip.travelers.map((tr) => (
                <tr key={tr.id}>
                  <td className="py-2.5 pr-3 font-medium text-slate-900">
                    {tr.name}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold text-slate-900">
                    {formatMoney(perPersonPlanned, trip.currency, cents)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-emerald-700">
                    {formatMoney(perPersonPaid, trip.currency, cents)}
                  </td>
                  <td className="py-2.5 pl-3 text-right font-mono tabular-nums text-slate-600">
                    {formatMoney(perPersonPending, trip.currency, cents)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
