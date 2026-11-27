import {useState} from 'react';
import {Briefcase, Home, Plus, Trash2, X} from 'lucide-react';
import {COVER_PRESETS, CURRENCIES, TRIP_TYPES, UI_COPY} from '../data/presets';
import {
  CoverPresetId,
  CurrencyCode,
  Language,
  Traveler,
  Trip,
  TripType,
} from '../types/budget';

interface TripSetupModalProps {
  trip: Trip;
  isNew?: boolean;
  lang: Language;
  onClose: () => void;
  onSave: (updated: Trip) => void;
}

export function TripSetupModal({
  trip,
  isNew = false,
  lang,
  onClose,
  onSave,
}: TripSetupModalProps) {
  const t = UI_COPY[lang];
  const [tripType, setTripType] = useState<TripType>(trip.tripType ?? 'family');
  const [title, setTitle] = useState(trip.title);
  const [destination, setDestination] = useState(trip.destination);
  const [startDate, setStartDate] = useState(trip.startDate);
  const [endDate, setEndDate] = useState(trip.endDate);
  const [currency, setCurrency] = useState<CurrencyCode>(trip.currency);
  const [showCents, setShowCents] = useState<boolean>(Boolean(trip.showCents));
  const [targetBudget, setTargetBudget] = useState(
    String(trip.targetBudget || 0)
  );
  const [coverPreset, setCoverPreset] = useState<CoverPresetId>(
    trip.coverPreset
  );
  const [travelers, setTravelers] = useState<Traveler[]>(trip.travelers);
  const [newTravelerName, setNewTravelerName] = useState('');
  const [notes, setNotes] = useState(trip.notes);

  const handleAddTraveler = () => {
    const trimmed = newTravelerName.trim();
    if (!trimmed) return;
    setTravelers((prev) => [
      ...prev,
      {
        id: `tr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: trimmed,
      },
    ]);
    setNewTravelerName('');
  };

  const handleRenameTraveler = (id: string, name: string) => {
    setTravelers((prev) =>
      prev.map((tr) => (tr.id === id ? {...tr, name} : tr))
    );
  };

  const handleRemoveTraveler = (id: string) => {
    if (travelers.length <= 1) return;
    setTravelers((prev) => prev.filter((tr) => tr.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedTravelers = travelers
      .map((tr) => ({...tr, name: tr.name.trim() || 'Traveler'}))
      .filter(Boolean);

    onSave({
      ...trip,
      tripType,
      title: title.trim() || 'Untitled Trip',
      destination: destination.trim() || 'Destination',
      startDate,
      endDate: endDate && startDate && endDate < startDate ? startDate : endDate,
      currency,
      showCents,
      targetBudget: Math.max(0, Number(targetBudget) || 0),
      coverPreset,
      travelers:
        cleanedTravelers.length > 0
          ? cleanedTravelers
          : [{id: 'tr-1', name: 'Traveler 1'}],
      notes: notes.trim(),
      updatedAt: Date.now(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 overflow-y-auto no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="trip-modal-heading"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl shadow-lg overflow-hidden my-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2
            id="trip-modal-heading"
            className="font-display text-lg font-semibold text-slate-900"
          >
            {isNew
              ? lang === 'si'
                ? 'නව සංචාර සැලැස්මක් සාදන්න'
                : 'Create New Trip Budget'
              : lang === 'si'
                ? 'සංචාර විස්තර සංස්කරණය කරන්න'
                : 'Edit Trip Details'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-5 max-h-[82vh] overflow-y-auto"
        >
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-2">
              {t.tripTypeLabel}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {TRIP_TYPES.map((typeItem) => {
                const selected = tripType === typeItem.id;
                const Icon = typeItem.id === 'office' ? Briefcase : Home;
                return (
                  <button
                    key={typeItem.id}
                    type="button"
                    onClick={() => setTripType(typeItem.id)}
                    className={`flex items-start gap-3 p-3.5 rounded-lg border text-left transition-all ${
                      selected
                        ? 'border-teal-700 bg-teal-50/50 ring-2 ring-teal-700/20'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-md flex items-center justify-center shrink-0 ${
                        selected
                          ? 'bg-teal-700 text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900">
                        {lang === 'si' ? typeItem.labelSi : typeItem.labelEn}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5 leading-snug">
                        {lang === 'si' ? typeItem.descSi : typeItem.descEn}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                {lang === 'si' ? 'සංචාරයේ නම' : 'Trip Title'}
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Ella & Mirissa Trip"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                {lang === 'si' ? 'ගමනාන්තය' : 'Destination'}
              </label>
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="e.g., Ella, Sri Lanka"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                {lang === 'si' ? 'ආරම්භක දිනය' : 'Start Date'}
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                {lang === 'si' ? 'අවසන් දිනය' : 'End Date'}
              </label>
              <input
                type="date"
                value={endDate}
                min={startDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                {lang === 'si' ? 'මුදල් ඒකකය' : 'Currency'}
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} ({c.symbol})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                {lang === 'si' ? 'ඉලක්කගත අයවැය' : 'Target Budget'}
              </label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={targetBudget}
                onChange={(e) => setTargetBudget(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={showCents}
              onChange={(e) => setShowCents(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-teal-700 focus:ring-teal-700"
            />
            <span>
              {lang === 'si'
                ? 'සත / දශම ස්ථාන (.00) පෙන්වන්න'
                : 'Show cents / two decimal places (.00)'}
            </span>
          </label>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-2">
              {lang === 'si' ? 'පසුබිම් ඡායාරූපය' : 'Cover Theme'}
            </label>
            <div className="grid grid-cols-3 gap-3">
              {COVER_PRESETS.map((preset) => {
                const selected = coverPreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setCoverPreset(preset.id)}
                    className={`group relative overflow-hidden rounded-lg border text-left transition-all ${
                      selected
                        ? 'border-teal-700 ring-2 ring-teal-700/25'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div
                      className={`h-16 w-full bg-gradient-to-br ${preset.fallbackGradient}`}
                    >
                      <img
                        src={preset.imageUrl}
                        alt={preset.labelEn}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="px-2.5 py-1.5 bg-white text-xs font-medium text-slate-800 truncate">
                      {lang === 'si' ? preset.labelSi : preset.labelEn}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-medium text-slate-700">
                {lang === 'si'
                  ? `සාමාජිකයින් (${travelers.length})`
                  : `Travelers (${travelers.length})`}
              </label>
              <span className="text-xs text-slate-500">
                {lang === 'si'
                  ? 'එක් අයෙකුගේ කොටස ගණනය කිරීමට භාවිතා වේ'
                  : 'Used for per-person equal split calculations'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-2.5">
              {travelers.map((tr) => (
                <div
                  key={tr.id}
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50"
                >
                  <input
                    type="text"
                    value={tr.name}
                    onChange={(e) =>
                      handleRenameTraveler(tr.id, e.target.value)
                    }
                    className="flex-1 min-w-0 bg-transparent text-sm text-slate-900 focus:outline-none"
                    aria-label="Traveler name"
                  />
                  {travelers.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveTraveler(tr.id)}
                      className="p-1 rounded text-slate-400 hover:text-rose-600 transition-colors"
                      aria-label={`Remove ${tr.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={newTravelerName}
                onChange={(e) => setNewTravelerName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTraveler();
                  }
                }}
                placeholder={
                  lang === 'si'
                    ? 'නව සාමාජිකයෙකුගේ නම...'
                    : 'Add traveler name...'
                }
                className="flex-1 px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
              />
              <button
                type="button"
                onClick={handleAddTraveler}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{lang === 'si' ? 'එක් කරන්න' : 'Add Person'}</span>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              {lang === 'si' ? 'සංචාර සටහන් (විකල්ප)' : 'Trip Notes (Optional)'}
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={
                lang === 'si'
                  ? 'පිටත්වන වේලාව, වැදගත් උපදෙස් ආදිය...'
                  : 'Departure time, packing reminders, or booking contacts...'
              }
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-700/20 focus:border-teal-700"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              {lang === 'si' ? 'අවලංගු කරන්න' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-teal-700 text-sm font-medium text-white hover:bg-teal-800 transition-colors whitespace-nowrap"
            >
              {isNew
                ? lang === 'si'
                  ? 'සැලැස්ම සාදන්න'
                  : 'Create Trip'
                : lang === 'si'
                  ? 'වෙනස්කම් සුරකින්න'
                  : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
