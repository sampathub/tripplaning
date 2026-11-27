import {
  CoverPresetId,
  CurrencyCode,
  ExpenseCategory,
  Language,
  Trip,
  TripType,
} from '../types/budget';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  label: string;
  decimals: number;
}

export const CURRENCIES: CurrencyConfig[] = [
  {code: 'LKR', symbol: 'Rs.', label: 'Sri Lankan Rupee (LKR)', decimals: 0},
  {code: 'USD', symbol: '$', label: 'US Dollar (USD)', decimals: 2},
  {code: 'EUR', symbol: '€', label: 'Euro (EUR)', decimals: 2},
  {code: 'GBP', symbol: '£', label: 'British Pound (GBP)', decimals: 2},
  {code: 'INR', symbol: '₹', label: 'Indian Rupee (INR)', decimals: 0},
  {code: 'THB', symbol: '฿', label: 'Thai Baht (THB)', decimals: 0},
  {code: 'SGD', symbol: 'S$', label: 'Singapore Dollar (SGD)', decimals: 2},
  {code: 'AUD', symbol: 'A$', label: 'Australian Dollar (AUD)', decimals: 2},
  {code: 'JPY', symbol: '¥', label: 'Japanese Yen (JPY)', decimals: 0},
];

export const TRIP_TYPES: {
  id: TripType;
  labelEn: string;
  labelSi: string;
  descEn: string;
  descSi: string;
}[] = [
  {
    id: 'family',
    labelEn: 'Family Trip',
    labelSi: 'පවුලේ සංචාරය',
    descEn: 'For family holidays, weekend getaways & private stays',
    descSi: 'පවුලේ නිවාඩු, විනෝද ගමන් සහ පෞද්ගලික සංචාර සඳහා',
  },
  {
    id: 'office',
    labelEn: 'Office Trip',
    labelSi: 'කාර්යාල සංචාරය',
    descEn: 'For company outings, team retreats & staff trips',
    descSi: 'ආයතනික ගමන්, කණ්ඩායම් සහ කාර්ය මණ්ඩල සංචාර සඳහා',
  },
];

export interface SubCategoryMeta {
  id: string;
  labelEn: string;
  labelSi: string;
}

export interface FoodVariantMeta {
  id: string;
  labelEn: string;
  labelSi: string;
}

export const FOOD_VARIANTS: FoodVariantMeta[] = [
  {id: 'chicken', labelEn: 'Chicken', labelSi: 'චිකන්'},
  {id: 'pork', labelEn: 'Pork', labelSi: 'පෝක්'},
  {id: 'seafood', labelEn: 'Fish & Seafood', labelSi: 'මාළු / මුහුදු ආහාර'},
  {id: 'beef', labelEn: 'Beef / Mutton', labelSi: 'බීෆ් / මට්න්'},
  {id: 'veg', labelEn: 'Vegetarian', labelSi: 'එළවළු / නිර්මාංශ'},
  {id: 'mixed', labelEn: 'Mixed Platter', labelSi: 'මිශ්‍ර'},
];

export interface CategoryMeta {
  id: ExpenseCategory;
  labelEn: string;
  labelSi: string;
  barColor: string;
  dotColor: string;
  subCategories: SubCategoryMeta[];
  quickExamples: string[];
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'accommodation',
    labelEn: 'Accommodation',
    labelSi: 'නවාතැන් පහසුකම්',
    barColor: 'bg-teal-700',
    dotColor: 'bg-teal-700',
    subCategories: [
      {id: 'hotel', labelEn: 'Hotel / Resort', labelSi: 'හෝටල් / රිසෝට්'},
      {id: 'villa', labelEn: 'Villa / Bungalow', labelSi: 'විලා / බංගලාව'},
      {id: 'homestay', labelEn: 'Cabana / Homestay', labelSi: 'කබානා / හෝම්ස්ටේ'},
      {id: 'camping', labelEn: 'Camping / Tent', labelSi: 'කෑම්පින්'},
    ],
    quickExamples: ['Boutique Villa', 'Resort Stay', 'Homestay', 'Camping'],
  },
  {
    id: 'transport',
    labelEn: 'Transport & Fuel',
    labelSi: 'ගමන් වියදම් / ඉන්ධන',
    barColor: 'bg-sky-700',
    dotColor: 'bg-sky-700',
    subCategories: [
      {id: 'van_hire', labelEn: 'Van / Bus Hire', labelSi: 'වෑන් / බස් කුලිය'},
      {id: 'fuel', labelEn: 'Fuel / Diesel', labelSi: 'ඉන්ධන'},
      {id: 'train_bus', labelEn: 'Train / Bus', labelSi: 'දුම්රිය / බස්'},
      {id: 'cab_tuktuk', labelEn: 'Tuk-Tuk / Cab', labelSi: 'ත්‍රීරෝද / කැබ්'},
      {id: 'tolls', labelEn: 'Tolls & Parking', labelSi: 'අධිවේගී ගාස්තු'},
    ],
    quickExamples: ['Van / Bus Hire', 'Fuel / Diesel', 'Train Tickets', 'Highway Toll'],
  },
  {
    id: 'food',
    labelEn: 'Food & Dining',
    labelSi: 'ආහාර පාන',
    barColor: 'bg-amber-600',
    dotColor: 'bg-amber-600',
    subCategories: [
      {id: 'breakfast', labelEn: 'Breakfast', labelSi: 'උදෑසන ආහාරය'},
      {id: 'lunch', labelEn: 'Lunch', labelSi: 'දිවා ආහාරය'},
      {id: 'dinner', labelEn: 'Dinner', labelSi: 'රාත්‍රී ආහාරය'},
      {id: 'bites', labelEn: 'Bites & BBQ', labelSi: 'බයිට් වර්ග / BBQ'},
      {id: 'snacks', labelEn: 'Tea & Snacks', labelSi: 'තේ හා කෙටි ආහාර'},
      {id: 'beverages', labelEn: 'Drinks & Beverages', labelSi: 'බීම වර්ග'},
    ],
    quickExamples: [
      'Rice & Curry Lunch',
      'Night BBQ Platter',
      'Devilled Bites',
      'Tea & Short Eats',
    ],
  },
  {
    id: 'activities',
    labelEn: 'Activities & Tickets',
    labelSi: 'ක්‍රියාකාරකම් හා ප්‍රවේශපත්',
    barColor: 'bg-indigo-600',
    dotColor: 'bg-indigo-600',
    subCategories: [
      {id: 'safari', labelEn: 'Safari / Jeep', labelSi: 'සෆාරි / ජීප්'},
      {id: 'tickets', labelEn: 'Tickets & Entry', labelSi: 'ප්‍රවේශපත්'},
      {id: 'water_boat', labelEn: 'Boat / Water', labelSi: 'බෝට්ටු / ජල ක්‍රීඩා'},
      {id: 'adventure', labelEn: 'Team / Adventure', labelSi: 'කණ්ඩායම් / ත්‍රාසජනක'},
    ],
    quickExamples: ['Safari Jeep', 'Park Entry', 'Boat Ride', 'Team Games'],
  },
  {
    id: 'shopping',
    labelEn: 'Gear & Shopping',
    labelSi: 'සාප්පු හා උපකරණ',
    barColor: 'bg-slate-600',
    dotColor: 'bg-slate-600',
    subCategories: [
      {id: 'groceries', labelEn: 'Groceries & Ice', labelSi: 'බඩු භාණ්ඩ / අයිස්'},
      {id: 'gear', labelEn: 'Travel Gear', labelSi: 'ගමන් උපකරණ'},
      {id: 'souvenirs', labelEn: 'Souvenirs', labelSi: 'සිහිවටන'},
      {id: 'medical', labelEn: 'Meds & Care', labelSi: 'ඖෂධ'},
    ],
    quickExamples: ['Ice & Coolers', 'Travel Gear', 'Sunscreen / Meds', 'Water Cases'],
  },
  {
    id: 'buffer',
    labelEn: 'Emergency & Buffer',
    labelSi: 'හදිසි අවශ්‍යතා',
    barColor: 'bg-rose-600',
    dotColor: 'bg-rose-600',
    subCategories: [
      {id: 'tips', labelEn: 'Tips & Service', labelSi: 'ටිප්ස් / සේවා ගාස්තු'},
      {id: 'emergency', labelEn: 'Medical / Emergency', labelSi: 'හදිසි ප්‍රතිකාර'},
      {id: 'contingency', labelEn: 'Contingency Fund', labelSi: 'අමතර අරමුදල'},
    ],
    quickExamples: ['Driver Tip', 'Medical Buffer', 'Contingency Fund'],
  },
];

export interface CoverPreset {
  id: CoverPresetId;
  labelEn: string;
  labelSi: string;
  imageUrl: string;
  fallbackGradient: string;
}

export const COVER_PRESETS: CoverPreset[] = [
  {
    id: 'highlands',
    labelEn: 'Hill Country',
    labelSi: 'කඳුකරය',
    imageUrl: '/src/assets/images/trip_cover_highlands_1795688247862.jpg',
    fallbackGradient: 'from-emerald-900 via-teal-800 to-slate-900',
  },
  {
    id: 'coast',
    labelEn: 'Coastal Escape',
    labelSi: 'වෙරළ තීරය',
    imageUrl: '/src/assets/images/trip_cover_coast_1795688247116.jpg',
    fallbackGradient: 'from-cyan-900 via-sky-800 to-slate-900',
  },
  {
    id: 'city',
    labelEn: 'City & Culture',
    labelSi: 'නගර සංචාරය',
    imageUrl: '/src/assets/images/trip_cover_city_1795688248670.jpg',
    fallbackGradient: 'from-slate-800 via-slate-700 to-zinc-900',
  },
];

export const UI_COPY: Record<
  Language,
  {
    appName: string;
    tripsSection: string;
    newTrip: string;
    newOfficeTrip: string;
    newFamilyTrip: string;
    tripTypeLabel: string;
    officeTrip: string;
    familyTrip: string;
    resetDemo: string;
    shareBudget: string;
    editTrip: string;
    duplicateTrip: string;
    deleteTrip: string;
    totalBudgeted: string;
    targetLimit: string;
    remaining: string;
    overBy: string;
    perPerson: string;
    dailyAverage: string;
    withinBudget: string;
    nearLimit: string;
    overBudget: string;
    tabLedger: string;
    tabBreakdown: string;
    tabShare: string;
    quickAddTitle: string;
    itemPlaceholder: string;
    categoryLabel: string;
    subCategoryLabel: string;
    variantLabel: string;
    variantAny: string;
    customOption: string;
    customSubPlaceholder: string;
    customVariantPlaceholder: string;
    entryModeLabel: string;
    entryModeUnit: string;
    entryModeLump: string;
    lumpSumAmountLabel: string;
    lumpSumBadge: string;
    dayLabel: string;
    qtyLabel: string;
    unitCostLabel: string;
    totalLabel: string;
    statusLabel: string;
    statusPlanned: string;
    statusPaid: string;
    notesPlaceholder: string;
    addItemBtn: string;
    searchPlaceholder: string;
    allCategories: string;
    allSubCategories: string;
    allDays: string;
    allStatuses: string;
    dayGeneral: string;
    dayPrefix: string;
    noExpensesTitle: string;
    noExpensesBody: string;
    clearFilters: string;
    categoryBreakdownTitle: string;
    foodVariantBreakdownTitle: string;
    dayBreakdownTitle: string;
    shareTitle: string;
    shareSubtitle: string;
    shareLanguageLabel: string;
    detailLevelLabel: string;
    detailSummary: string;
    detailCategory: string;
    detailItemized: string;
    includeSplits: string;
    includeNotes: string;
    customIntroLabel: string;
    customIntroPlaceholder: string;
    whatsappPhoneLabel: string;
    whatsappPhonePlaceholder: string;
    emailRecipientLabel: string;
    emailRecipientPlaceholder: string;
    sendWhatsapp: string;
    sendEmail: string;
    copyText: string;
    copied: string;
    downloadCsv: string;
    printPdf: string;
    previewLabel: string;
    travelersLabel: string;
    daysCountLabel: string;
    paidSummaryLabel: string;
    plannedSummaryLabel: string;
  }
> = {
  en: {
    appName: 'Wayfare Ledger',
    tripsSection: 'Saved Trips',
    newTrip: 'New Trip',
    newOfficeTrip: '+ Office Trip',
    newFamilyTrip: '+ Family Trip',
    tripTypeLabel: 'Trip Category',
    officeTrip: 'Office Trip',
    familyTrip: 'Family Trip',
    resetDemo: 'Restore Sample Trips',
    shareBudget: 'Share Budget',
    editTrip: 'Trip Settings',
    duplicateTrip: 'Duplicate',
    deleteTrip: 'Delete',
    totalBudgeted: 'Total Planned',
    targetLimit: 'Target Budget',
    remaining: 'remaining',
    overBy: 'over budget',
    perPerson: 'Per Traveler',
    dailyAverage: 'Daily Average',
    withinBudget: 'Within Budget',
    nearLimit: 'Near Limit',
    overBudget: 'Over Budget',
    tabLedger: 'Expenses & Entry',
    tabBreakdown: 'Breakdown & Splits',
    tabShare: 'Share & Export',
    quickAddTitle: 'Add Expense Item',
    itemPlaceholder: 'e.g., Devilled Pork Bites or Van Hire (Lump Sum)',
    categoryLabel: 'Category',
    subCategoryLabel: 'Sub-Type',
    variantLabel: 'Dish / Meat Type',
    variantAny: 'General / Any',
    customOption: '+ Custom',
    customSubPlaceholder: 'Enter custom type...',
    customVariantPlaceholder: 'e.g., Mutton / Prawns...',
    entryModeLabel: 'Pricing Mode',
    entryModeUnit: 'Unit Price (Qty × Unit)',
    entryModeLump: 'Common Total (Lump Sum)',
    lumpSumAmountLabel: 'Total Amount',
    lumpSumBadge: 'Lump Sum',
    dayLabel: 'Trip Day',
    qtyLabel: 'Qty',
    unitCostLabel: 'Unit Cost',
    totalLabel: 'Total',
    statusLabel: 'Status',
    statusPlanned: 'Planned',
    statusPaid: 'Paid',
    notesPlaceholder: 'Optional note (vendor, portion size, booking ref...)',
    addItemBtn: 'Add to Budget',
    searchPlaceholder: 'Search items, bites, or notes...',
    allCategories: 'All Categories',
    allSubCategories: 'All Sub-Types',
    allDays: 'All Days',
    allStatuses: 'All Statuses',
    dayGeneral: 'Pre-Trip / General',
    dayPrefix: 'Day',
    noExpensesTitle: 'No matching budget items',
    noExpensesBody: 'Add your first trip expense above or clear active filters to view your ledger.',
    clearFilters: 'Clear Filters',
    categoryBreakdownTitle: 'Allocation by Category & Type',
    foodVariantBreakdownTitle: 'Meals & Bites Breakdown',
    dayBreakdownTitle: 'Day-by-Day Spend',
    shareTitle: 'Share Trip Budget',
    shareSubtitle: 'Review the formatted Sinhala or English summary and share via WhatsApp, email, or print.',
    shareLanguageLabel: 'Share Language',
    detailLevelLabel: 'Format Detail',
    detailSummary: 'Executive Summary',
    detailCategory: 'Categories & Totals',
    detailItemized: 'Full Itemized List',
    includeSplits: 'Include per-person split',
    includeNotes: 'Include trip notes',
    customIntroLabel: 'Opening Note (Optional)',
    customIntroPlaceholder: 'මෙන්න අපේ සංචාරය සඳහා සැලසුම් කළ බජට් විස්තරය...',
    whatsappPhoneLabel: 'WhatsApp Number (Optional)',
    whatsappPhonePlaceholder: 'e.g., 94771234567 (leave blank to pick chat)',
    emailRecipientLabel: 'Recipient Email (Optional)',
    emailRecipientPlaceholder: 'e.g., team@company.com',
    sendWhatsapp: 'Send via WhatsApp',
    sendEmail: 'Send via Email',
    copyText: 'Copy Formatted Text',
    copied: 'Copied to Clipboard',
    downloadCsv: 'Export CSV',
    printPdf: 'Print / Save PDF',
    previewLabel: 'Message Preview',
    travelersLabel: 'Travelers',
    daysCountLabel: 'days',
    paidSummaryLabel: 'Paid',
    plannedSummaryLabel: 'Planned',
  },
  si: {
    appName: 'Wayfare Ledger',
    tripsSection: 'සංචාර සැලසුම්',
    newTrip: 'නව සංචාරයක්',
    newOfficeTrip: '+ කාර්යාල සංචාරයක්',
    newFamilyTrip: '+ පවුලේ සංචාරයක්',
    tripTypeLabel: 'සංචාර වර්ගය',
    officeTrip: 'කාර්යාල සංචාරය',
    familyTrip: 'පවුලේ සංචාරය',
    resetDemo: 'නිදර්ශන නැවත ගන්න',
    shareBudget: 'බජට් එක Share කරන්න',
    editTrip: 'සැකසුම්',
    duplicateTrip: 'පිටපතක් සාදන්න',
    deleteTrip: 'මකන්න',
    totalBudgeted: 'මුළු ඇස්තමේන්තුව',
    targetLimit: 'ඉලක්කගත අයවැය',
    remaining: 'ඉතිරිව ඇත',
    overBy: 'අයවැය ඉක්මවා ඇත',
    perPerson: 'එක් අයෙකුට',
    dailyAverage: 'දෛනික සාමාන්‍යය',
    withinBudget: 'සීමාව තුළ',
    nearLimit: 'සීමාවට ආසන්නයි',
    overBudget: 'සීමාව ඉක්මවා ඇත',
    tabLedger: 'වියදම් ඇතුළත් කිරීම',
    tabBreakdown: 'විශ්ලේෂණය හා බෙදීම',
    tabShare: 'Share හා Export',
    quickAddTitle: 'නව වියදමක් එක් කරන්න',
    itemPlaceholder: 'උදා: ඩෙවල් පෝක් බයිට් / පොදු වෑන් කුලිය',
    categoryLabel: 'ප්‍රධාන වර්ගය',
    subCategoryLabel: 'අනු වර්ගය',
    variantLabel: 'මස් / ආහාර වර්ගය',
    variantAny: 'පොදු / ඕනෑම',
    customOption: '+ වෙනත්',
    customSubPlaceholder: 'නව අනු වර්ගය ලියන්න...',
    customVariantPlaceholder: 'උදා: මට්න් / ඉස්සන්...',
    entryModeLabel: 'මිල ඇතුළත් කිරීම',
    entryModeUnit: 'ඒකක මිල (ප්‍රමාණය × මිල)',
    entryModeLump: 'පොදු මුළු මුදල',
    lumpSumAmountLabel: 'පොදු මුළු මුදල',
    lumpSumBadge: 'පොදු මුදල',
    dayLabel: 'දිනය',
    qtyLabel: 'ප්‍රමාණය',
    unitCostLabel: 'ඒකක මිල',
    totalLabel: 'මුළු මුදල',
    statusLabel: 'තත්ත්වය',
    statusPlanned: 'සැලසුම් කළ',
    statusPaid: 'ගෙවා ඇත',
    notesPlaceholder: 'විශේෂ සටහන් (විකල්ප)...',
    addItemBtn: 'එක් කරන්න',
    searchPlaceholder: 'වියදම්, බයිට් හෝ සටහන් සොයන්න...',
    allCategories: 'සියලුම වර්ග',
    allSubCategories: 'සියලුම අනු වර්ග',
    allDays: 'සියලුම දින',
    allStatuses: 'සියලුම තත්ත්වයන්',
    dayGeneral: 'පෙර සූදානම් / පොදු',
    dayPrefix: 'දිනය',
    noExpensesTitle: 'වියදම් ඇතුළත් කර නොමැත',
    noExpensesBody: 'ඉහත පෝරමයෙන් පළමු වියදම එක් කරන්න හෝ පෙරහන් ඉවත් කරන්න.',
    clearFilters: 'පෙරහන් ඉවත් කරන්න',
    categoryBreakdownTitle: 'වර්ග හා අනු වර්ග අනුව වියදම්',
    foodVariantBreakdownTitle: 'ආහාර හා බයිට් වර්ග විශ්ලේෂණය',
    dayBreakdownTitle: 'දින අනුව වියදම්',
    shareTitle: 'බජට් එක Share කරන්න',
    shareSubtitle: 'සිංහලෙන් හෝ ඉංග්‍රීසියෙන් ලස්සනට සැකසූ බජට් පණිවිඩය WhatsApp, Email හෝ Print මගින් යවන්න.',
    shareLanguageLabel: 'බෙදාගන්නා භාෂාව',
    detailLevelLabel: 'විස්තර මට්ටම',
    detailSummary: 'සාරාංශය පමණක්',
    detailCategory: 'වර්ග අනුව සාරාංශය',
    detailItemized: 'සම්පූර්ණ වියදම් ලැයිස්තුව',
    includeSplits: 'එක් අයෙකුගේ කොටස ඇතුළත් කරන්න',
    includeNotes: 'සංචාර සටහන් ඇතුළත් කරන්න',
    customIntroLabel: 'ආරම්භක පණිවිඩය (විකල්ප)',
    customIntroPlaceholder: 'මෙන්න අපේ සංචාරය සඳහා සැලසුම් කළ බජට් එක...',
    whatsappPhoneLabel: 'WhatsApp අංකය (විකල්ප)',
    whatsappPhonePlaceholder: 'උදා: 94771234567 (හිස්ව තැබුවහොත් Chat තෝරාගත හැක)',
    emailRecipientLabel: 'ලබන්නාගේ Email ලිපිනය (විකල්ප)',
    emailRecipientPlaceholder: 'උදා: friends@example.com',
    sendWhatsapp: 'WhatsApp හරහා යවන්න',
    sendEmail: 'Email හරහා යවන්න',
    copyText: 'පණිවිඩය Copy කරන්න',
    copied: 'Copy විය',
    downloadCsv: 'CSV බාගත කරන්න',
    printPdf: 'Print / PDF සුරකින්න',
    previewLabel: 'පණිවිඩයේ පෙරදසුන',
    travelersLabel: 'සාමාජිකයින්',
    daysCountLabel: 'දින',
    paidSummaryLabel: 'ගෙවූ',
    plannedSummaryLabel: 'සැලසුම්',
  },
};

export function createStarterTrips(): Trip[] {
  const now = Date.now();
  return [
    {
      id: 'trip-ella-family',
      title: 'Ella & Mirissa Family Holiday',
      destination: 'Ella, Udawalawe & Mirissa, Sri Lanka',
      tripType: 'family',
      startDate: '2026-12-18',
      endDate: '2026-12-21',
      currency: 'LKR',
      showCents: false,
      targetBudget: 235000,
      coverPreset: 'highlands',
      travelers: [
        {id: 'tr-1', name: 'Kasun'},
        {id: 'tr-2', name: 'Nethmi'},
        {id: 'tr-3', name: 'Dilshan'},
        {id: 'tr-4', name: 'Sithumi'},
      ],
      notes: 'උදෑසන 5:30ට කොළඹින් පිටත් වීම. Nine Arch උදෑසන ආහාරය සහ Mirissa බෝට්ටු ටිකට්පත් දින දෙකකට පෙර තහවුරු කරගන්න.',
      updatedAt: now,
      expenses: [
        {
          id: 'exp-1',
          title: 'AC KDH වෑන් රථ කුලිය (දින 4)',
          category: 'transport',
          subCategory: 'van_hire',
          entryMode: 'lump',
          day: 0,
          quantity: 1,
          unitCost: 58000,
          status: 'paid',
          notes: 'රියදුරු ගාස්තු ඇතුළත්ව පොදු ගාස්තුව',
          createdAt: now - 500000,
        },
        {
          id: 'exp-2',
          title: 'Ella Hillside Cabins (පවුල් කාමර 2)',
          category: 'accommodation',
          subCategory: 'homestay',
          entryMode: 'unit',
          day: 1,
          quantity: 2,
          unitCost: 18500,
          status: 'paid',
          notes: 'උදෑසන ආහාරය සමඟ',
          createdAt: now - 400000,
        },
        {
          id: 'exp-3',
          title: 'අධිවේගී ගාස්තු සහ ඉන්ධන (පොදු)',
          category: 'transport',
          subCategory: 'fuel',
          entryMode: 'lump',
          day: 1,
          quantity: 1,
          unitCost: 12000,
          status: 'planned',
          createdAt: now - 350000,
        },
        {
          id: 'exp-4',
          title: 'දිවා ආහාර පැකට් (බත් සහ මාළුපිනි)',
          category: 'food',
          subCategory: 'lunch',
          variant: 'chicken',
          entryMode: 'unit',
          day: 1,
          quantity: 4,
          unitCost: 1800,
          status: 'planned',
          createdAt: now - 300000,
        },
        {
          id: 'exp-4b',
          title: 'ඩෙවල් පෝක් බයිට් (කොටස් 2)',
          category: 'food',
          subCategory: 'bites',
          variant: 'pork',
          entryMode: 'unit',
          day: 1,
          quantity: 2,
          unitCost: 3200,
          status: 'planned',
          notes: 'සන්ධ්‍යා BBQ සඳහා',
          createdAt: now - 280000,
        },
        {
          id: 'exp-4c',
          title: 'ග්‍රිල්ඩ් චිකන් බයිට්',
          category: 'food',
          subCategory: 'bites',
          variant: 'chicken',
          entryMode: 'unit',
          day: 1,
          quantity: 2,
          unitCost: 2600,
          status: 'planned',
          createdAt: now - 270000,
        },
        {
          id: 'exp-6',
          title: 'උඩවලව සෆාරි ජීප් සහ ටිකට් (පොදු)',
          category: 'activities',
          subCategory: 'safari',
          entryMode: 'lump',
          day: 2,
          quantity: 1,
          unitCost: 24000,
          status: 'planned',
          notes: 'උදෑසන 6:00 සෆාරි',
          createdAt: now - 200000,
        },
        {
          id: 'exp-7',
          title: 'Mirissa Beachfront Villa',
          category: 'accommodation',
          subCategory: 'villa',
          entryMode: 'unit',
          day: 3,
          quantity: 2,
          unitCost: 16000,
          status: 'paid',
          createdAt: now - 150000,
        },
        {
          id: 'exp-8',
          title: 'Mirissa Seafood BBQ රාත්‍රී ආහාරය',
          category: 'food',
          subCategory: 'dinner',
          variant: 'seafood',
          entryMode: 'unit',
          day: 3,
          quantity: 4,
          unitCost: 3800,
          status: 'planned',
          createdAt: now - 100000,
        },
        {
          id: 'exp-9',
          title: 'හදිසි අමතර වියදම් අරමුදල',
          category: 'buffer',
          subCategory: 'contingency',
          entryMode: 'lump',
          day: 0,
          quantity: 1,
          unitCost: 15000,
          status: 'planned',
          createdAt: now - 50000,
        },
      ],
    },
    {
      id: 'trip-office-outing',
      title: 'Nuwara Eliya Office Team Outing',
      destination: 'Nuwara Eliya, Sri Lanka',
      tripType: 'office',
      startDate: '2027-01-22',
      endDate: '2027-01-24',
      currency: 'LKR',
      showCents: false,
      targetBudget: 480000,
      coverPreset: 'highlands',
      travelers: [
        {id: 'tr-o1', name: 'Member 1'},
        {id: 'tr-o2', name: 'Member 2'},
        {id: 'tr-o3', name: 'Member 3'},
        {id: 'tr-o4', name: 'Member 4'},
        {id: 'tr-o5', name: 'Member 5'},
        {id: 'tr-o6', name: 'Member 6'},
        {id: 'tr-o7', name: 'Member 7'},
        {id: 'tr-o8', name: 'Member 8'},
        {id: 'tr-o9', name: 'Member 9'},
        {id: 'tr-o10', name: 'Member 10'},
      ],
      notes: 'කාර්යාලයෙන් උදෑසන 6:00ට බස් රථය පිටත් වේ. HR අනුමැතිය ලබාගත් පසු හෝටල් අත්තිකාරම් ගෙවන්න.',
      updatedAt: now - 900000,
      expenses: [
        {
          id: 'exp-o1',
          title: 'AC Coaster බස් කුලිය (දින 3 පොදු)',
          category: 'transport',
          subCategory: 'van_hire',
          entryMode: 'lump',
          day: 0,
          quantity: 1,
          unitCost: 95000,
          status: 'paid',
          createdAt: now - 850000,
        },
        {
          id: 'exp-o2',
          title: 'Hill Club Resort කාමර 5 (රාත්‍රී 2)',
          category: 'accommodation',
          subCategory: 'hotel',
          entryMode: 'unit',
          day: 1,
          quantity: 10,
          unitCost: 16500,
          status: 'planned',
          createdAt: now - 800000,
        },
        {
          id: 'exp-o3',
          title: 'කණ්ඩායම් දිවා ආහාර බුෆේ',
          category: 'food',
          subCategory: 'lunch',
          variant: 'mixed',
          entryMode: 'unit',
          day: 1,
          quantity: 10,
          unitCost: 3200,
          status: 'planned',
          createdAt: now - 750000,
        },
        {
          id: 'exp-o4',
          title: 'රාත්‍රී BBQ සහ බයිට් වර්ග (Pork & Chicken)',
          category: 'food',
          subCategory: 'bites',
          variant: 'pork',
          entryMode: 'lump',
          day: 2,
          quantity: 1,
          unitCost: 38000,
          status: 'planned',
          createdAt: now - 700000,
        },
        {
          id: 'exp-o5',
          title: 'බීම වර්ග සහ අයිස් (පොදු)',
          category: 'food',
          subCategory: 'beverages',
          entryMode: 'lump',
          day: 2,
          quantity: 1,
          unitCost: 24000,
          status: 'planned',
          createdAt: now - 650000,
        },
        {
          id: 'exp-o6',
          title: 'Team Building ක්‍රියාකාරකම් සහ ත්‍යාග',
          category: 'activities',
          subCategory: 'adventure',
          entryMode: 'lump',
          day: 2,
          quantity: 1,
          unitCost: 30000,
          status: 'planned',
          createdAt: now - 600000,
        },
      ],
    },
  ];
}

export function createBlankTrip(tripType: TripType = 'family'): Trip {
  const id = `trip-${Date.now()}`;
  const today = new Date();
  const end = new Date(today.getTime() + 2 * 86400000);
  const toIso = (d: Date) => d.toISOString().slice(0, 10);

  return {
    id,
    title:
      tripType === 'office' ? 'New Office Team Trip' : 'New Family Holiday',
    destination: 'Sri Lanka',
    tripType,
    startDate: toIso(today),
    endDate: toIso(end),
    currency: 'LKR',
    showCents: false,
    targetBudget: tripType === 'office' ? 300000 : 120000,
    coverPreset: tripType === 'office' ? 'city' : 'highlands',
    travelers:
      tripType === 'office'
        ? [
            {id: `${id}-t1`, name: 'Team Member 1'},
            {id: `${id}-t2`, name: 'Team Member 2'},
            {id: `${id}-t3`, name: 'Team Member 3'},
            {id: `${id}-t4`, name: 'Team Member 4'},
            {id: `${id}-t5`, name: 'Team Member 5'},
          ]
        : [
            {id: `${id}-t1`, name: 'Member 1'},
            {id: `${id}-t2`, name: 'Member 2'},
            {id: `${id}-t3`, name: 'Member 3'},
            {id: `${id}-t4`, name: 'Member 4'},
          ],
    expenses: [],
    notes: '',
    updatedAt: Date.now(),
  };
}
