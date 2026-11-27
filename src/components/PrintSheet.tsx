import {CATEGORIES} from '../data/presets';
import {Language, Trip} from '../types/budget';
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
} from '../utils/formatters';

interface PrintSheetProps {
  trip: Trip;
  lang: Language;
}

export function PrintSheet({trip, lang}: PrintSheetProps) {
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
  const perPerson = totalPlanned / travelerCount;
  const tripTypeLabel = getTripTypeLabel(trip.tripType, lang);
  const dayRows = getDaySummaryRows(trip, lang);

  const sortedExpenses = [...trip.expenses].sort((a, b) => a.day - b.day);

  return (
    <div className="print-only p-4 text-slate-900 bg-white">
      <div className="border-b border-slate-300 pb-4 mb-5 flex items-end justify-between">
        <div>
          <div className="text-xs text-slate-500">
            Wayfare Ledger · {tripTypeLabel}
          </div>
          <h1 className="text-2xl font-bold mt-1">{trip.title}</h1>
          <div className="text-sm text-slate-600 mt-1">
            {trip.destination} · {formatDateRange(trip.startDate, trip.endDate, lang)} (
            {isSi ? `දින ${daysCount}` : `${daysCount} days`}) ·{' '}
            {isSi ? `සාමාජිකයින් ${travelerCount}` : `${travelerCount} travelers`}
          </div>
        </div>
        <div className="text-right font-mono tabular-nums">
          <div className="text-xs text-slate-500">
            {isSi ? 'මුළු ඇස්තමේන්තුව' : 'Total Planned'}
          </div>
          <div className="text-xl font-bold">
            {formatMoney(totalPlanned, trip.currency, cents)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4 border border-slate-200 rounded-lg p-3 mb-6 text-xs">
        <div>
          <div className="text-slate-500">
            {isSi ? 'ඉලක්කගත අයවැය' : 'Target Budget'}
          </div>
          <div className="font-mono tabular-nums font-semibold text-sm mt-0.5">
            {formatMoney(trip.targetBudget, trip.currency, cents)}
          </div>
        </div>
        <div>
          <div className="text-slate-500">
            {isSi ? 'ගෙවා ඇති මුදල' : 'Already Paid'}
          </div>
          <div className="font-mono tabular-nums font-semibold text-sm mt-0.5">
            {formatMoney(totalPaid, trip.currency, cents)}
          </div>
        </div>
        <div>
          <div className="text-slate-500">
            {isSi ? 'ගෙවීමට ඉතිරි' : 'Remaining Pending'}
          </div>
          <div className="font-mono tabular-nums font-semibold text-sm mt-0.5">
            {formatMoney(Math.max(0, totalPlanned - totalPaid), trip.currency, cents)}
          </div>
        </div>
        <div>
          <div className="text-slate-500">
            {isSi ? 'එක් අයෙකුට' : 'Per Traveler'}
          </div>
          <div className="font-mono tabular-nums font-semibold text-sm mt-0.5">
            {formatMoney(perPerson, trip.currency, cents)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6 mb-6">
        <div>
          <h2 className="text-sm font-bold mb-2">
            {isSi ? 'දින අනුව වියදම් සාරාංශය' : 'Day-by-Day Summary'}
          </h2>
          <div className="space-y-1.5 text-xs">
            {dayRows.map((d) => (
              <div
                key={d.dayNum}
                className="flex justify-between border border-slate-200 rounded px-2.5 py-1.5"
              >
                <span>
                  {d.label} ({d.pct}%)
                </span>
                <span className="font-mono tabular-nums font-semibold">
                  {formatMoney(d.amount, trip.currency, cents)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-sm font-bold mb-2">
            {isSi ? 'වර්ග අනුව වියදම් සාරාංශය' : 'Category Summary'}
          </h2>
          <div className="space-y-1.5 text-xs">
            {CATEGORIES.map((cat) => {
              const catSum = trip.expenses
                .filter((e) => e.category === cat.id)
                .reduce((s, e) => s + getExpenseTotal(e), 0);
              if (catSum === 0) return null;
              const pct =
                totalPlanned > 0 ? Math.round((catSum / totalPlanned) * 100) : 0;
              return (
                <div
                  key={cat.id}
                  className="flex justify-between border border-slate-200 rounded px-2.5 py-1.5"
                >
                  <span>
                    {getCategoryLabel(cat.id, lang)} ({pct}%)
                  </span>
                  <span className="font-mono tabular-nums font-semibold">
                    {formatMoney(catSum, trip.currency, cents)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mb-6">
        <h2 className="text-sm font-bold mb-2">
          {isSi ? 'සම්පූර්ණ වියදම් ලැයිස්තුව' : 'Itemized Expenses'}
        </h2>
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-300 text-slate-600">
              <th className="py-1.5 pr-2">{isSi ? 'දිනය' : 'Day'}</th>
              <th className="py-1.5 px-2">{isSi ? 'විස්තරය' : 'Item'}</th>
              <th className="py-1.5 px-2">
                {isSi ? 'වර්ගය හා අනු වර්ගය' : 'Category & Type'}
              </th>
              <th className="py-1.5 px-2 text-right">
                {isSi ? 'මිල ක්‍රමය' : 'Qty × Unit'}
              </th>
              <th className="py-1.5 px-2 text-right">
                {isSi ? 'මුළු මුදල' : 'Total'}
              </th>
              <th className="py-1.5 pl-2">{isSi ? 'තත්ත්වය' : 'Status'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {sortedExpenses.map((e) => {
              const subLbl = getSubCategoryLabel(e.category, e.subCategory, lang);
              const varLbl = getFoodVariantLabel(e.variant, lang);
              const metaParts = [
                getCategoryLabel(e.category, lang),
                subLbl,
                varLbl,
              ].filter(Boolean);
              return (
                <tr key={e.id}>
                  <td className="py-1.5 pr-2">
                    {isSi
                      ? e.day === 0
                        ? 'පෙර සූදානම්'
                        : `දිනය ${e.day}`
                      : e.day === 0
                        ? 'Pre-Trip'
                        : `Day ${e.day}`}
                  </td>
                  <td className="py-1.5 px-2 font-medium">{e.title}</td>
                  <td className="py-1.5 px-2">{metaParts.join(' · ')}</td>
                  <td className="py-1.5 px-2 text-right font-mono tabular-nums">
                    {e.entryMode === 'lump'
                      ? isSi
                        ? 'පොදු මුදල'
                        : 'Lump Sum'
                      : `${e.quantity} × ${formatMoney(e.unitCost, trip.currency, cents)}`}
                  </td>
                  <td className="py-1.5 px-2 text-right font-mono tabular-nums font-semibold">
                    {formatMoney(getExpenseTotal(e), trip.currency, cents)}
                  </td>
                  <td className="py-1.5 pl-2">
                    {isSi
                      ? e.status === 'paid'
                        ? 'ගෙවා ඇත'
                        : 'සැලසුම් කළ'
                      : e.status === 'paid'
                        ? 'Paid'
                        : 'Planned'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {trip.travelers.length > 1 && (
        <div className="mb-4 text-xs">
          <span className="font-bold">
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

      {trip.notes && (
        <div className="border-t border-slate-200 pt-3 text-xs text-slate-600">
          <span className="font-semibold text-slate-800">
            {isSi ? 'සටහන්: ' : 'Notes: '}
          </span>
          {trip.notes}
        </div>
      )}
    </div>
  );
}
