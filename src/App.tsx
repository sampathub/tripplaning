import {useEffect, useMemo, useState} from 'react';
import {
  Briefcase,
  CheckCircle2,
  Home,
  MapPin,
  Menu,
  Settings2,
  Share2,
  X,
} from 'lucide-react';
import {BreakdownView} from './components/BreakdownView';
import {ExpenseLedgerTable} from './components/ExpenseLedgerTable';
import {PrintSheet} from './components/PrintSheet';
import {QuickAddExpense} from './components/QuickAddExpense';
import {ShareStudio} from './components/ShareStudio';
import {Sidebar} from './components/Sidebar';
import {TripSetupModal} from './components/TripSetupModal';
import {
  COVER_PRESETS,
  createBlankTrip,
  createStarterTrips,
  CURRENCIES,
  UI_COPY,
} from './data/presets';
import {
  CurrencyCode,
  ExpenseItem,
  Language,
  Trip,
  TripType,
  WorkspaceTab,
} from './types/budget';
import {
  formatDateRange,
  formatMoney,
  getExpenseTotal,
  getTripDaysCount,
} from './utils/formatters';

const STORAGE_TRIPS_KEY = 'wayfare_ledger_trips_v1';
const STORAGE_ACTIVE_KEY = 'wayfare_ledger_active_trip_v1';
const STORAGE_LANG_KEY = 'wayfare_ledger_lang_v1';

function loadInitialTrips(): Trip[] {
  try {
    const raw = localStorage.getItem(STORAGE_TRIPS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback to starter trips
  }
  return createStarterTrips();
}

function loadInitialLang(): Language {
  try {
    const raw = localStorage.getItem(STORAGE_LANG_KEY);
    if (raw === 'en' || raw === 'si') return raw;
  } catch {
    // Ignore storage error
  }
  return 'si';
}

export default function App() {
  const [trips, setTrips] = useState<Trip[]>(loadInitialTrips);
  const [activeTripId, setActiveTripId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_ACTIVE_KEY);
      if (saved) return saved;
    } catch {
      // Ignore
    }
    return '';
  });
  const [lang, setLang] = useState<Language>(loadInitialLang);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('ledger');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [editingTrip, setEditingTrip] = useState<{
    trip: Trip;
    isNew: boolean;
  } | null>(null);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const activeTrip = useMemo(() => {
    return trips.find((tr) => tr.id === activeTripId) ?? trips[0];
  }, [trips, activeTripId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_TRIPS_KEY, JSON.stringify(trips));
    } catch {
      // Ignore quota errors
    }
  }, [trips]);

  useEffect(() => {
    if (activeTrip) {
      try {
        localStorage.setItem(STORAGE_ACTIVE_KEY, activeTrip.id);
      } catch {
        // Ignore
      }
    }
  }, [activeTrip]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LANG_KEY, lang);
    } catch {
      // Ignore
    }
  }, [lang]);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 2600);
  };

  const t = UI_COPY[lang];

  const updateActiveTrip = (updater: (prev: Trip) => Trip) => {
    setTrips((prevTrips) =>
      prevTrips.map((tr) =>
        tr.id === activeTrip.id ? updater(tr) : tr
      )
    );
  };

  const handleAddExpense = (
    itemData: Omit<ExpenseItem, 'id' | 'createdAt'>
  ) => {
    const newItem: ExpenseItem = {
      ...itemData,
      id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: Date.now(),
    };
    updateActiveTrip((tr) => ({
      ...tr,
      expenses: [newItem, ...tr.expenses],
      updatedAt: Date.now(),
    }));
    showToast(
      lang === 'si' ? 'වියදම එක් කරන ලදී' : `Added "${newItem.title}"`
    );
  };

  const handleUpdateExpense = (id: string, patch: Partial<ExpenseItem>) => {
    updateActiveTrip((tr) => ({
      ...tr,
      expenses: tr.expenses.map((e) => (e.id === id ? {...e, ...patch} : e)),
      updatedAt: Date.now(),
    }));
  };

  const handleDeleteExpense = (id: string) => {
    updateActiveTrip((tr) => ({
      ...tr,
      expenses: tr.expenses.filter((e) => e.id !== id),
      updatedAt: Date.now(),
    }));
  };

  const handleCreateTripClick = (tripType: TripType) => {
    const blank = createBlankTrip(tripType);
    setEditingTrip({trip: blank, isNew: true});
  };

  const handleSaveTripModal = (savedTrip: Trip) => {
    if (editingTrip?.isNew) {
      setTrips((prev) => [savedTrip, ...prev]);
      setActiveTripId(savedTrip.id);
      setActiveTab('ledger');
      showToast(
        lang === 'si' ? 'නව සංචාරය සාදන ලදී' : `Created "${savedTrip.title}"`
      );
    } else {
      setTrips((prev) =>
        prev.map((tr) => (tr.id === savedTrip.id ? savedTrip : tr))
      );
      showToast(lang === 'si' ? 'වෙනස්කම් සුරකින ලදී' : 'Trip details updated');
    }
    setEditingTrip(null);
  };

  const handleDuplicateTrip = (id: string) => {
    const source = trips.find((tr) => tr.id === id);
    if (!source) return;
    const copyId = `trip-${Date.now()}`;
    const copy: Trip = {
      ...source,
      id: copyId,
      title: `${source.title} (Copy)`,
      expenses: source.expenses.map((e, idx) => ({
        ...e,
        id: `exp-${Date.now()}-${idx}`,
      })),
      updatedAt: Date.now(),
    };
    setTrips((prev) => [copy, ...prev]);
    setActiveTripId(copyId);
    showToast(lang === 'si' ? 'පිටපතක් සාදන ලදී' : 'Trip duplicated');
  };

  const handleDeleteTrip = (id: string) => {
    if (trips.length <= 1) return;
    const remaining = trips.filter((tr) => tr.id !== id);
    setTrips(remaining);
    if (activeTrip.id === id) {
      setActiveTripId(remaining[0].id);
    }
    showToast(lang === 'si' ? 'සංචාරය මකා දමන ලදී' : 'Trip deleted');
  };

  const handleResetDemo = () => {
    const starters = createStarterTrips();
    setTrips(starters);
    setActiveTripId(starters[0].id);
    setActiveTab('ledger');
    showToast(
      lang === 'si' ? 'නිදර්ශන සංචාර නැවත පූරණය විය' : 'Sample trips restored'
    );
  };

  const daysCount = getTripDaysCount(activeTrip.startDate, activeTrip.endDate);
  const travelerCount = Math.max(1, activeTrip.travelers.length);
  const totalPlanned = activeTrip.expenses.reduce(
    (sum, e) => sum + getExpenseTotal(e),
    0
  );
  const totalPaid = activeTrip.expenses
    .filter((e) => e.status === 'paid')
    .reduce((sum, e) => sum + getExpenseTotal(e), 0);
  const totalPending = Math.max(0, totalPlanned - totalPaid);
  const remaining = activeTrip.targetBudget - totalPlanned;
  const utilizationPct =
    activeTrip.targetBudget > 0
      ? (totalPlanned / activeTrip.targetBudget) * 100
      : 0;
  const perPerson = totalPlanned / travelerCount;
  const dailyAvg = totalPlanned / daysCount;

  const budgetState: 'within' | 'near' | 'over' =
    activeTrip.targetBudget <= 0
      ? 'within'
      : remaining < 0
        ? 'over'
        : utilizationPct >= 85
          ? 'near'
          : 'within';

  const coverPreset =
    COVER_PRESETS.find((p) => p.id === activeTrip.coverPreset) ??
    COVER_PRESETS[0];

  const activeTripType: TripType = activeTrip.tripType ?? 'family';

  return (
    <>
      <div className="min-h-screen flex bg-slate-50 text-slate-900 no-print">
        <Sidebar
          trips={trips}
          activeTripId={activeTrip.id}
          lang={lang}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
          onSelectTrip={(id) => setActiveTripId(id)}
          onCreateTrip={handleCreateTripClick}
          onDuplicateTrip={handleDuplicateTrip}
          onDeleteTrip={handleDeleteTrip}
          onResetDemo={handleResetDemo}
        />

        <div className="flex-1 min-w-0 flex flex-col">
          <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                aria-label="Open trips menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <nav
                aria-label="Breadcrumb"
                className="flex items-center gap-2 text-sm min-w-0"
              >
                <span className="text-slate-500 whitespace-nowrap">
                  {lang === 'si' ? 'සංචාර' : 'Trips'}
                </span>
                <span className="text-slate-300" aria-hidden="true">
                  /
                </span>
                <span className="font-display font-semibold text-slate-900 truncate">
                  {activeTrip.title}
                </span>
              </nav>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() =>
                  setEditingTrip({trip: activeTrip, isNew: false})
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
              >
                <Settings2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">{t.editTrip}</span>
              </button>

              <button
                type="button"
                onClick={() => setShareModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-700 text-white text-xs font-medium hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
              >
                <Share2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{t.shareBudget}</span>
              </button>
            </div>
          </header>

          <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl px-4 py-3">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs font-medium text-slate-500">
                  {t.tripTypeLabel}:
                </span>
                <div
                  className="inline-flex items-center gap-1 p-0.5 bg-slate-100 rounded-lg"
                  role="group"
                  aria-label={t.tripTypeLabel}
                >
                  <button
                    type="button"
                    onClick={() =>
                      updateActiveTrip((tr) => ({
                        ...tr,
                        tripType: 'family',
                        updatedAt: Date.now(),
                      }))
                    }
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                      activeTripType === 'family'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Home className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{t.familyTrip}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateActiveTrip((tr) => ({
                        ...tr,
                        tripType: 'office',
                        updatedAt: Date.now(),
                      }))
                    }
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                      activeTripType === 'office'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Briefcase
                      className="w-3.5 h-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{t.officeTrip}</span>
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCreateTripClick('family')}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                >
                  {t.newFamilyTrip}
                </button>
                <button
                  type="button"
                  onClick={() => handleCreateTripClick('office')}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                >
                  {t.newOfficeTrip}
                </button>
              </div>
            </div>

            <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                <div className="lg:col-span-8 p-6 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <MapPin
                          className="w-3.5 h-3.5 text-teal-700 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{activeTrip.destination}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {formatDateRange(
                            activeTrip.startDate,
                            activeTrip.endDate,
                            lang
                          )}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {daysCount} {t.daysCountLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {travelerCount} {t.travelersLabel.toLowerCase()}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            updateActiveTrip((tr) => ({
                              ...tr,
                              showCents: !tr.showCents,
                              updatedAt: Date.now(),
                            }))
                          }
                          title={
                            lang === 'si'
                              ? 'සත / දශම (.00) පෙන්වීම මාරු කරන්න'
                              : 'Toggle cents (.00)'
                          }
                          className={`h-7 px-2 text-xs font-mono rounded-md border transition-colors whitespace-nowrap ${
                            activeTrip.showCents
                              ? 'bg-teal-700 border-teal-700 text-white'
                              : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          .00
                        </button>

                        <select
                          aria-label="Currency"
                          value={activeTrip.currency}
                          onChange={(e) =>
                            updateActiveTrip((tr) => ({
                              ...tr,
                              currency: e.target.value as CurrencyCode,
                              updatedAt: Date.now(),
                            }))
                          }
                          className="h-7 px-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-md text-slate-700 focus:outline-none focus:border-teal-700"
                        >
                          {CURRENCIES.map((c) => (
                            <option key={c.code} value={c.code}>
                              {c.code}
                            </option>
                          ))}
                        </select>

                        <div
                          className="inline-flex items-center p-0.5 bg-slate-100 rounded-md"
                          role="group"
                          aria-label="Language switch"
                        >
                          <button
                            type="button"
                            onClick={() => setLang('si')}
                            className={`px-2 py-0.5 rounded text-xs font-medium transition-colors whitespace-nowrap ${
                              lang === 'si'
                                ? 'bg-white text-slate-900 shadow-xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            සිං
                          </button>
                          <button
                            type="button"
                            onClick={() => setLang('en')}
                            className={`px-2 py-0.5 rounded text-xs font-medium transition-colors whitespace-nowrap ${
                              lang === 'en'
                                ? 'bg-white text-slate-900 shadow-xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            EN
                          </button>
                        </div>
                      </div>
                    </div>

                    <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
                      {activeTrip.title}
                    </h1>

                    {activeTrip.notes && (
                      <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
                        {activeTrip.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                    <span className="font-medium text-slate-700">
                      {t.travelersLabel}:
                    </span>
                    <span>
                      {activeTrip.travelers.map((tr) => tr.name).join(' · ')}
                    </span>
                  </div>
                </div>

                <div
                  className={`lg:col-span-4 min-h-[160px] lg:min-h-full relative bg-gradient-to-br ${coverPreset.fallbackGradient}`}
                >
                  <img
                    src={coverPreset.imageUrl}
                    alt={activeTrip.destination}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover lg:h-full"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 via-transparent to-transparent pointer-events-none" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-slate-200 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
                <div className="p-5">
                  <div className="text-xs font-medium text-slate-500">
                    {t.totalBudgeted}
                  </div>
                  <div className="mt-1.5 font-mono tabular-nums text-2xl font-semibold text-slate-900">
                    {formatMoney(
                      totalPlanned,
                      activeTrip.currency,
                      activeTrip.showCents
                    )}
                  </div>
                  <div className="mt-1.5 flex items-center gap-2 text-xs text-slate-500 font-mono tabular-nums">
                    <span>
                      {t.paidSummaryLabel}:{' '}
                      <strong className="font-medium text-emerald-700">
                        {formatMoney(
                          totalPaid,
                          activeTrip.currency,
                          activeTrip.showCents
                        )}
                      </strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {t.plannedSummaryLabel}:{' '}
                      {formatMoney(
                        totalPending,
                        activeTrip.currency,
                        activeTrip.showCents
                      )}
                    </span>
                  </div>
                </div>

                <div className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-500">
                      {t.targetLimit}
                    </span>
                    <span
                      className={`text-xs font-medium ${
                        budgetState === 'over'
                          ? 'text-rose-600'
                          : budgetState === 'near'
                            ? 'text-amber-600'
                            : 'text-emerald-700'
                      }`}
                    >
                      {budgetState === 'over'
                        ? t.overBudget
                        : budgetState === 'near'
                          ? t.nearLimit
                          : t.withinBudget}
                    </span>
                  </div>
                  <div className="mt-1.5 font-mono tabular-nums text-2xl font-semibold text-slate-900">
                    {formatMoney(
                      activeTrip.targetBudget,
                      activeTrip.currency,
                      activeTrip.showCents
                    )}
                  </div>
                  <div className="mt-2">
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          budgetState === 'over'
                            ? 'bg-rose-600'
                            : budgetState === 'near'
                              ? 'bg-amber-500'
                              : 'bg-teal-700'
                        }`}
                        style={{width: `${Math.min(100, utilizationPct)}%`}}
                      />
                    </div>
                    <div className="mt-1 text-xs font-mono tabular-nums text-slate-500">
                      {remaining >= 0
                        ? `${formatMoney(
                            remaining,
                            activeTrip.currency,
                            activeTrip.showCents
                          )} ${t.remaining}`
                        : `${formatMoney(
                            Math.abs(remaining),
                            activeTrip.currency,
                            activeTrip.showCents
                          )} ${t.overBy}`}
                    </div>
                  </div>
                </div>

                <div className="p-5">
                  <div className="text-xs font-medium text-slate-500">
                    {t.perPerson}
                  </div>
                  <div className="mt-1.5 font-mono tabular-nums text-2xl font-semibold text-slate-900">
                    {formatMoney(
                      perPerson,
                      activeTrip.currency,
                      activeTrip.showCents
                    )}
                  </div>
                  <div className="mt-1.5 text-xs text-slate-500">
                    {travelerCount}{' '}
                    {lang === 'si'
                      ? 'දෙනෙකු අතර සමානව'
                      : travelerCount === 1
                        ? 'traveler'
                        : 'travelers equal split'}
                  </div>
                </div>

                <div className="p-5">
                  <div className="text-xs font-medium text-slate-500">
                    {t.dailyAverage}
                  </div>
                  <div className="mt-1.5 font-mono tabular-nums text-2xl font-semibold text-slate-900">
                    {formatMoney(
                      dailyAvg,
                      activeTrip.currency,
                      activeTrip.showCents
                    )}
                  </div>
                  <div className="mt-1.5 text-xs text-slate-500">
                    {daysCount} {t.daysCountLabel} ·{' '}
                    <span className="font-mono tabular-nums">
                      {activeTrip.expenses.length}
                    </span>{' '}
                    {lang === 'si' ? 'වියදම්' : 'entries'}
                  </div>
                </div>
              </div>
            </section>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div
                className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg"
                role="tablist"
                aria-label="Budget views"
              >
                {(
                  [
                    ['ledger', t.tabLedger],
                    ['breakdown', t.tabBreakdown],
                    ['share', t.tabShare],
                  ] as [WorkspaceTab, string][]
                ).map(([tabId, label]) => {
                  const active = activeTab === tabId;
                  return (
                    <button
                      key={tabId}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveTab(tabId)}
                      className={`px-4 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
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
            </div>

            {activeTab === 'ledger' && (
              <div className="space-y-5">
                <QuickAddExpense
                  currency={activeTrip.currency}
                  showCents={activeTrip.showCents}
                  daysCount={daysCount}
                  lang={lang}
                  onAddExpense={handleAddExpense}
                />

                <ExpenseLedgerTable
                  expenses={activeTrip.expenses}
                  currency={activeTrip.currency}
                  showCents={activeTrip.showCents}
                  daysCount={daysCount}
                  lang={lang}
                  onUpdateExpense={handleUpdateExpense}
                  onDeleteExpense={handleDeleteExpense}
                />
              </div>
            )}

            {activeTab === 'breakdown' && (
              <BreakdownView trip={activeTrip} lang={lang} />
            )}

            {activeTab === 'share' && (
              <ShareStudio
                trip={activeTrip}
                lang={lang}
                onNotify={showToast}
              />
            )}
          </main>
        </div>
      </div>

      {editingTrip && (
        <TripSetupModal
          trip={editingTrip.trip}
          isNew={editingTrip.isNew}
          lang={lang}
          onClose={() => setEditingTrip(null)}
          onSave={handleSaveTripModal}
        />
      )}

      {shareModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto no-print"
          role="dialog"
          aria-modal="true"
          aria-label={t.shareTitle}
        >
          <div className="bg-slate-50 border border-slate-200 rounded-xl w-full max-w-5xl shadow-xl overflow-hidden my-auto max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-slate-200 shrink-0">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                {t.shareTitle} — {activeTrip.title}
              </h2>
              <button
                type="button"
                onClick={() => setShareModalOpen(false)}
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                aria-label="Close share dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              <ShareStudio
                trip={activeTrip}
                lang={lang}
                onNotify={showToast}
              />
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 text-white text-xs font-medium shadow-lg no-print"
        >
          <CheckCircle2
            className="w-4 h-4 text-emerald-400 shrink-0"
            aria-hidden="true"
          />
          <span>{toast}</span>
        </div>
      )}

      <PrintSheet trip={activeTrip} lang={lang} />
    </>
  );
}
