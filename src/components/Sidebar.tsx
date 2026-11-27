import {
  Briefcase,
  Compass,
  Copy,
  Home,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import {UI_COPY} from '../data/presets';
import {Language, Trip, TripType} from '../types/budget';
import {
  formatMoney,
  getExpenseTotal,
  getTripTypeLabel,
} from '../utils/formatters';

interface SidebarProps {
  trips: Trip[];
  activeTripId: string;
  lang: Language;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectTrip: (id: string) => void;
  onCreateTrip: (tripType: TripType) => void;
  onDuplicateTrip: (id: string) => void;
  onDeleteTrip: (id: string) => void;
  onResetDemo: () => void;
}

export function Sidebar({
  trips,
  activeTripId,
  lang,
  mobileOpen,
  onCloseMobile,
  onSelectTrip,
  onCreateTrip,
  onDuplicateTrip,
  onDeleteTrip,
  onResetDemo,
}: SidebarProps) {
  const t = UI_COPY[lang];

  const content = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200 w-72 shrink-0">
      <div className="flex items-center justify-between px-5 h-16 border-b border-slate-200">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-teal-700 text-white flex items-center justify-center shrink-0">
            <Compass className="w-4 h-4" aria-hidden="true" />
          </div>
          <span className="font-display font-bold text-base tracking-tight text-slate-900 whitespace-nowrap truncate">
            {t.appName}
          </span>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-2 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-teal-700"
          aria-label="Close sidebar"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 border-b border-slate-100 space-y-2">
        <div className="text-xs font-medium text-slate-500">
          {t.newTrip}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              onCreateTrip('family');
              onCloseMobile();
            }}
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-teal-700 text-white text-xs font-medium hover:bg-teal-800 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          >
            <Home className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{t.familyTrip}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onCreateTrip('office');
              onCloseMobile();
            }}
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
          >
            <Briefcase className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{t.officeTrip}</span>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4">
        <div className="px-2 pb-2 text-xs font-medium text-slate-500">
          {t.tripsSection}
        </div>
        <ul className="space-y-1">
          {trips.map((trip) => {
            const isActive = trip.id === activeTripId;
            const total = trip.expenses.reduce(
              (s, e) => s + getExpenseTotal(e),
              0
            );
            const typeLabel = getTripTypeLabel(trip.tripType, lang);

            return (
              <li key={trip.id} className="group relative">
                <button
                  type="button"
                  onClick={() => {
                    onSelectTrip(trip.id);
                    onCloseMobile();
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-teal-700 ${
                    isActive
                      ? 'bg-slate-100 text-slate-900'
                      : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-sm truncate ${
                        isActive ? 'font-semibold text-slate-900' : 'font-medium'
                      }`}
                    >
                      {trip.title}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                    <span className="shrink-0 text-teal-800 font-medium">
                      {typeLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums text-slate-700 shrink-0">
                      {formatMoney(total, trip.currency, trip.showCents)}
                    </span>
                  </div>
                </button>

                <div className="mt-1 px-2 flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDuplicateTrip(trip.id);
                    }}
                    title={t.duplicateTrip}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                  >
                    <Copy className="w-3 h-3" aria-hidden="true" />
                    <span>{t.duplicateTrip}</span>
                  </button>
                  {trips.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteTrip(trip.id);
                      }}
                      title={t.deleteTrip}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 transition-colors"
                    >
                      <Trash2 className="w-3 h-3" aria-hidden="true" />
                      <span>{t.deleteTrip}</span>
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="p-4 border-t border-slate-200">
        <button
          type="button"
          onClick={onResetDemo}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{t.resetDemo}</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block h-screen sticky top-0 no-print">
        {content}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{content}</div>
        </div>
      )}
    </>
  );
}
