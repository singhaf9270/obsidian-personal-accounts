"use strict";
const {
	Plugin,
	ItemView,
	Modal,
	Notice,
	PluginSettingTab,
	Setting,
	TFile,
	TFolder,
	normalizePath,
	setIcon,
	requestUrl,
	MarkdownRenderer
} = require("obsidian");
const VIEW_TYPE_PERSONAL_ACCOUNTS = "personal-accounts-view";
const DATA_VERSION = 5;
const DEFAULT_FILE_PATH = "Personal Accounts.md";
const DEFAULT_DATA_FOLDER = "Personal Accounts";
const EPS = 1e-6;
const CURRENCIES = [{
	code: "usd",
	label: "USD",
	labelFa: "دلار",
	symbol: "$"
}, {
	code: "toman",
	label: "Toman",
	labelFa: "تومان",
	symbol: "ت"
}, {
	code: "rial",
	label: "Rial",
	labelFa: "ریال",
	symbol: "ر"
}, {
	code: "eur",
	label: "EUR",
	labelFa: "یورو",
	symbol: "€"
}, {
	code: "gbp",
	label: "GBP",
	labelFa: "پوند",
	symbol: "£"
}, {
	code: "aed",
	label: "AED",
	labelFa: "درهم",
	symbol: "د.إ"
}, {
	code: "try",
	label: "TRY",
	labelFa: "لیر",
	symbol: "₺"
}, {
	code: "cny",
	label: "CNY",
	labelFa: "یوان",
	symbol: "¥"
}, {
	code: "jpy",
	label: "JPY",
	labelFa: "ین",
	symbol: "¥"
}, {
	code: "cad",
	label: "CAD",
	labelFa: "دلار کانادا",
	symbol: "C$"
}, {
	code: "aud",
	label: "AUD",
	labelFa: "دلار استرالیا",
	symbol: "A$"
}, {
	code: "chf",
	label: "CHF",
	labelFa: "فرانک",
	symbol: "Fr"
}, {
	code: "sek",
	label: "SEK",
	labelFa: "کرون سوئد",
	symbol: "kr"
}, {
	code: "rub",
	label: "RUB",
	labelFa: "روبل",
	symbol: "₽"
}, {
	code: "inr",
	label: "INR",
	labelFa: "روپیه",
	symbol: "₹"
}];
const DEFAULT_CATEGORIES_FA = ["وام", "خرید", "خدمات", "کار", "خانواده", "دوستان", "سایر"];
const DEFAULT_CATEGORIES_EN = ["Loan", "Purchase", "Service", "Work", "Family", "Friends", "Other"];
const DEFAULT_EXPENSE_CATEGORIES_FA = ["خوراک", "حمل‌ونقل", "قبوض و شارژ", "مسکن و اجاره", "خرید", "سلامت", "تفریح", "آموزش", "سایر"];
const DEFAULT_EXPENSE_CATEGORIES_EN = ["Food", "Transport", "Bills & Utilities", "Housing", "Shopping", "Health", "Entertainment", "Education", "Other"];
const DEFAULT_INCOME_CATEGORIES_FA = ["حقوق", "پروژه و فریلنس", "سرمایه‌گذاری", "فروش", "هدیه", "سایر"];
const DEFAULT_INCOME_CATEGORIES_EN = ["Salary", "Freelance", "Investment", "Sales", "Gift", "Other"];
const FINANCE_TYPES = ["expense", "income", "transfer"];
const DEBT_TYPES = ["receivable", "debt", "payment_received", "payment_made"];
const VALID_TYPES = [...FINANCE_TYPES, ...DEBT_TYPES];
const ACCOUNT_TYPES = ["bank", "cash", "savings", "card", "other"];
const isFinanceType = ty => FINANCE_TYPES.includes(ty);
const isDebtType = ty => DEBT_TYPES.includes(ty);
const ISO_RE = /^\d{4}-\d{2}-\d{2}$/;
const STRINGS = {
	fa: {
		appTitle: "حساب‌های شخصی",
		tabDashboard: "داشبورد",
		tabPeople: "افراد",
		tabTransactions: "تراکنش‌ها",
		tabAnalytics: "تحلیل",
		addTx: "+ تراکنش",
		reload: "بازخوانی از فایل",
		statTotalRec: "مطالبات کل",
		statTotalDebt: "بدهی‌های کل",
		statNet: "مانده خالص",
		statPeople: "افراد",
		statUnsettled: "حساب‌های باز",
		statSettled: "تسویه‌شده",
		statOverdue: "سررسید گذشته",
		statDueSoon: "نزدیک سررسید",
		upcoming: "سررسیدها و عقب‌افتاده‌ها",
		nothingDue: "چیزی برای پیگیری نیست — همه‌چیز مرتب است.",
		getStarted: "برای شروع، با دکمهٔ «+ تراکنش» اولین طلب یا بدهی را ثبت کنید.",
		peopleCard: "افراد",
		viewAll: "مشاهدهٔ همه",
		searchPeople: "جستجوی افراد…",
		addPersonBtn: "افزودن شخص",
		noPeople: "شخصی یافت نشد.",
		settled: "تسویه‌شده",
		noBalance: "—",
		receivable: "طلب",
		debt: "بدهی",
		back: "→ بازگشت",
		recRemaining: "مانده مطالبات",
		debtRemaining: "مانده بدهی‌ها",
		net: "خالص",
		addRec: "+ طلب",
		addDebt: "+ بدهی",
		recordPayment: "ثبت پرداخت",
		settleAccount: "تسویهٔ حساب",
		deletePersonBtn: "حذف شخص",
		history: "تاریخچهٔ تراکنش‌ها",
		noTx: "هنوز تراکنشی ثبت نشده است.",
		remainingLabel: "باقیمانده:",
		addPersonTitle: "افزودن شخص",
		editPersonTitle: "ویرایش شخص",
		fName: "نام *",
		phName: "نام کامل",
		fPhone: "تلفن",
		phPhone: "مثلاً ۰۹۱۲۳۴۵۶۷۸۹",
		fEmail: "ایمیل",
		phEmail: "name@example.com",
		fTags: "برچسب‌ها",
		phTags: "خانواده، همکار، دوست",
		fTagsHint: "با کاما یا ، از هم جدا کنید.",
		fNote: "یادداشت",
		phNote: "یادداشت کامل دربارهٔ این شخص…",
		personInfoTitle: "اطلاعات تماس",
		noExtraInfo: "اطلاعاتی ثبت نشده است.",
		nameRequired: "نام الزامی است.",
		personSaved: "شخص ذخیره شد",
		save: "ذخیره",
		cancel: "انصراف",
		addTxTitle: "افزودن تراکنش",
		editTxTitle: "ویرایش تراکنش",
		fType: "نوع",
		typeReceivable: "طلب",
		typeDebt: "بدهی",
		typePaymentReceived: "دریافت شد",
		typePaymentMade: "پرداخت شد",
		fPerson: "شخص *",
		phPerson: "نام را بنویسید — نام تازه خودکار ساخته می‌شود",
		personRequired: "نام شخص الزامی است.",
		fAmount: "مبلغ *",
		phAmount: "مثلاً ۵٬۰۰۰٬۰۰۰",
		amountInvalid: "یک مبلغ معتبر و بزرگ‌تر از صفر وارد کنید.",
		fDate: "تاریخ",
		fDue: "سررسید (اختیاری)",
		fCategory: "دسته",
		noCategory: "— بدون دسته —",
		fDesc: "شرح / دلیل",
		phDesc: "دلیل / شرح",
		txAdded: "تراکنش ثبت شد",
		txUpdated: "تراکنش به‌روزرسانی شد",
		pickDate: "انتخاب تاریخ…",
		todayBtn: "امروز",
		clearBtn: "پاک کردن",
		statusOpen: "باز",
		statusPartial: "بخشی پرداخت شد — {amt} باقیمانده",
		dPerson: "شخص",
		dAmount: "مبلغ",
		dDate: "تاریخ",
		dStatus: "وضعیت",
		dDue: "سررسید",
		dCategory: "دسته",
		dDesc: "شرح",
		dLinked: "پیوند با",
		edit: "ویرایش",
		delete: "حذف",
		settleRemaining: "تسویهٔ باقی‌مانده",
		settleTxTitle: "تسویهٔ تراکنش",
		settleRecLine: "ثبت «دریافت شد» به مبلغ {amt} از {name}؟",
		settleDebtLine: "ثبت «پرداخت شد» به مبلغ {amt} به {name}؟",
		settleNote: "تسویه به‌صورت یک تراکنش پرداخت جدید ثبت می‌شود و رکورد اصلی دست‌نخورده می‌ماند.",
		settle: "تسویه",
		deleteTxTitle: "حذف تراکنش؟",
		deleteTxNote: "این عمل قابل بازگشت نیست.",
		txDeleted: "تراکنش حذف شد",
		confirm: "تأیید",
		deletePersonTitle: "حذف شخص؟",
		deletePersonLine: "«{name}» و همهٔ تراکنش‌های او حذف شود؟",
		settleFor: "تسویهٔ {id}",
		accountSettlement: "تسویهٔ حساب",
		dueOverdue1: "سررسید گذشته (۱ روز)",
		dueOverdueN: "سررسید گذشته ({n} روز)",
		dueToday: "سررسید امروز",
		dueTomorrow: "سررسید فردا",
		dueInN: "سررسید تا {n} روز دیگر",
		filterAll: "همه",
		filterRec: "مطالبات",
		filterDebt: "بدهی‌ها",
		filterSettled: "تسویه‌شده",
		filterUnsettled: "تسویه‌نشده",
		filterOverdue: "سررسید گذشته",
		filterDueSoon: "نزدیک سررسید",
		filterCategory: "همهٔ دسته‌ها",
		sortNewest: "جدیدترین",
		sortOldest: "قدیمی‌ترین",
		sortHighest: "بیشترین مبلغ",
		sortLowest: "کمترین مبلغ",
		sortDue: "نزدیک‌ترین سررسید",
		searchTx: "جستجو: نام، شرح، مبلغ… (مثال: type:receivable category:وام)",
		noTxMatch: "تراکنشی یافت نشد.",
		dataProblem: "مشکل در فایل داده",
		unknownError: "خطای نامشخص.",
		retry: "تلاش دوباره",
		setStorage: "ذخیره‌سازی",
		setCentralFile: "فایل یادداشت اصلی",
		setCentralFileDesc: "فایل مارک‌داونی که داده‌ها در آن ذخیره می‌شوند. این فایل را پاک نکنید.",
		openFile: "باز کردن فایل",
		setCurrency: "واحد پول",
		setCurrencyDesc: "مبالغ به‌صورت عدد ذخیره می‌شوند؛ واحد پول فقط برای نمایش است.",
		setLang: "زبان / ارقام",
		setCalendar: "تقویم",
		setCalendarDesc: "برای نمایش تعطیلات و رویدادها، در صورت نصب بودن پلاگین «Persian Calendar» به‌صورت خودکار از آن استفاده می‌شود.",
		calJalali: "شمسی (جلالی)",
		calGregorian: "میلادی",
		setDateFormat: "قالب تاریخ میلادی",
		setDateFormatDesc: "الگوها: YYYY، MMM، MM، DD",
		setCompact: "نمایش فشرده",
		setDueSoon: "بازهٔ «نزدیک سررسید» (روز)",
		setConfirmDel: "تأیید قبل از حذف",
		setOpenAfterAdd: "باز کردن داشبورد پس از افزودن سریع",
		setCategories: "دسته‌بندی‌های تراکنش",
		setCategoriesDesc: "هر دسته در یک خط. این دسته‌ها در فرم تراکنش نمایش داده می‌شوند.",
		setBackup: "پشتیبان‌گیری و خروجی",
		setExportJSON: "پشتیبان کامل (JSON)",
		setExportJSONDesc: "پشتیبان کامل شامل حساب‌ها و موجودی‌ها، بودجه‌ها، الگوهای تکراری، افراد، تراکنش‌ها و تنظیمات.",
		setExportCSV: "خروجی CSV تراکنش‌ها (اکسل)",
		setExportCSVDesc: "خروجی جدول تراکنش‌ها برای اکسل (برای پشتیبان کامل از JSON استفاده کنید).",
		setImportJSON: "ورود از JSON",
		setImportJSONDesc: "یک فایل JSON پشتیبان را بارگذاری کنید (جایگزین داده‌های فعلی می‌شود).",
		exportBtn: "دانلود",
		importBtn: "انتخاب فایل",
		exportDone: "فایل دانلود شد",
		importDone: "داده‌ها وارد شد",
		importError: "خطا در خواندن فایل",
		cmdOpen: "باز کردن داشبورد حساب‌ها",
		cmdAddTx: "افزودن تراکنش",
		cmdAddPerson: "افزودن شخص",
		cmdSearch: "جستجوی تراکنش‌ها",
		ribDashboard: "حساب‌های شخصی — داشبورد",
		ribQuickAdd: "حساب‌های شخصی — ثبت سریع تراکنش",
		openNote: "فایل اصلی",
		ledgerPeopleH: "افراد و مانده‌ها",
		ledgerTxH: "تراکنش‌ها",
		ledgerPeopleDetailsH: "افراد",
		thPerson: "شخص",
		thRec: "طلب",
		thDebt: "بدهی",
		thNet: "خالص",
		thId: "شناسه",
		thDate: "تاریخ",
		thType: "نوع",
		thAmount: "مبلغ",
		thDesc: "شرح",
		anaCharts: "نمودارها",
		anaReport: "گزارش ماهانه",
		anaCashflow: "جریان نقدی",
		chartTrend: "روند مطالبات و بدهی‌ها (تجمعی)",
		chartPie: "توزیع بر اساس دسته",
		chartBar: "مانده بر اساس شخص",
		repGot: "دریافت‌شده",
		repPaid: "پرداخت‌شده",
		repCount: "تعداد تراکنش",
		repTxList: "تراکنش‌های این ماه",
		repMonth: "ماه",
		cfWeek: "هفتهٔ آینده",
		cfMonth: "ماه آینده",
		cfQuarter: "سه ماه آینده",
		cfDetail: "جزئیات ۳۰ روز آینده",
		savedViews: "نمای ذخیره‌شده",
		saveView: "ذخیرهٔ نما",
		viewName: "نام نما:",
		viewSaved: "نما ذخیره شد",
		recurringDue: "قالب تکراری «{name}» امروز باید ثبت شود",
		reminderTitle: "⏰ یادآوری حساب‌ها",
		fileMissingWarn: "⚠️ فایل حساب‌های شخصی پیدا نشد! اگر آن را پاک کرده‌اید، داده‌ها از دست رفته‌اند.",
		tipDashboard: "نمای کلی موجودی، سررسیدها و افراد",
		tipPeople: "لیست همه افراد با اطلاعات تماس و مانده حساب",
		tipTransactions: "همه تراکنش‌ها با فیلتر، جستجو و مرتب‌سازی",
		tipAnalytics: "نمودارها، گزارش ماهانه و جریان نقدی",
		tipAddTx: "ثبت سریع یک طلب، بدهی یا پرداخت جدید",
		tipReload: "خواندن دوباره داده‌ها از فایل MD",
		tipOpenNote: "باز کردن فایل MD در ویرایشگر",
		tipSearchPeople: "جستجو بر اساس نام، تلفن، ایمیل، برچسب یا یادداشت",
		tipAddPerson: "افزودن شخص جدید با اطلاعات تماس",
		tipEditPerson: "ویرایش اطلاعات این شخص",
		tipDeletePerson: "حذف شخص و همه تراکنش‌های او",
		tipOpenPerson: "مشاهده پروفایل کامل و تراکنش‌ها",
		tipSettle: "تسویه کامل باقی‌مانده به‌صورت یک تراکنش جدید",
		tipRecordPayment: "ثبت دریافت یا پرداخت جزئی",
		tipAddRec: "ثبت طلب جدید از این شخص",
		tipAddDebt: "ثبت بدهی جدید به این شخص",
		tipTxRow: "کلیک برای مشاهده جزئیات، ویرایش یا حذف",
		tipStatRec: "مجموع پول‌هایی که دیگران به شما بدهکارند",
		tipStatDebt: "مجموع پول‌هایی که شما به دیگران بدهکارید",
		tipStatNet: "مطالبات منهای بدهی‌ها",
		tipStatPeople: "تعداد افرادی که تراکنش دارند",
		tipStatUnsettled: "افرادی که هنوز مانده حساب دارند",
		tipStatSettled: "افرادی که تسویه کامل شده‌اند",
		tipStatOverdue: "تراکنش‌هایی که سررسیدشان گذشته",
		tipStatDueSoon: "تراکنش‌هایی که نزدیک سررسید هستند",
		tipFilter: "فیلتر تراکنش‌ها بر اساس وضعیت",
		tipCategoryFilter: "فیلتر بر اساس دسته‌بندی",
		tipSort: "تغییر ترتیب نمایش",
		tipSaveView: "ذخیره فیلترها و جستجوی فعلی به‌عنوان یک نما",
		tipChartTrend: "مقایسه تجمعی مطالبات و بدهی‌ها در طول زمان",
		tipChartPie: "نسبت هر دسته از کل مبالغ",
		tipChartBar: "۱۰ شخص با بیشترین مانده خالص",
		tipDueChip: "وضعیت سررسید این تراکنش",
		tipSettleRemaining: "ثبت یک تراکنش پرداخت به اندازه باقی‌مانده",
		tipDatePicker: "انتخاب تاریخ از تقویم",
		tipAmount: "می‌توانید از جمع و تفریق هم استفاده کنید (مثلاً 1000+500)",
		tipAddButton: "ثبت تراکنش جدید",
		anaOverview: "نمای کلی",
		anaTrends: "روندها",
		anaBreakdown: "تحلیل تفصیلی",
		chartKpiRec: "نرخ وصول",
		chartKpiSettle: "نرخ تسویه",
		chartKpiAvg: "میانگین معامله",
		chartKpiGrowth: "رشد ماهانه",
		chartTrendCum: "روند تجمعی مطالبات و بدهی‌ها",
		chartTrendNet: "روند خالص (ماهانه)",
		chartAge: "سن مطالبات",
		chartTopDebtors: "بزرگ‌ترین بدهکاران",
		chartTopCreditors: "بزرگ‌ترین طلبکاران",
		chartHeatmap: "نقشه حرارتی فعالیت",
		chartRadial: "توزیع دسته‌ها (رادار)",
		chartWaterfall: "جریان نقدی تجمعی",
		chartPaymentSpeed: "سرعت پرداخت (روز)",
		chartCatCompare: "مقایسه طلب/بدهی بر اساس دسته",
		noData: "داده‌ای برای نمایش نیست",
		vsLastMonth: "نسبت به ماه قبل",
		days: "روز",
		count: "تعداد",
		ageFresh: "تازه (۰-۳۰)",
		ageMild: "ملایم (۳۱-۹۰)",
		ageOld: "قدیمی (۹۱-۱۸۰)",
		ageStale: "کهنه (۱۸۰+)",
		helpTitle: "راهنما",
		close: "بستن",
		helpKpiRec: "نرخ وصول: چه درصدی از مطالبات کل، دریافت شده است.",
		helpKpiSettle: "نرخ تسویه: چه درصدی از تراکنش‌ها کاملاً تسویه شده‌اند.",
		helpKpiAvg: "میانگین معامله: مبلغ متوسط همه تراکنش‌ها.",
		helpKpiGrowth: "رشد ماهانه: مقایسه حجم این ماه با ماه قبل.",
		helpTrendCum: "مجموع مطالبات و بدهی‌ها از ابتدا تا کنون، ماه به ماه.",
		helpTrendNet: "تفاضل مطالبات منهای بدهی‌ها در هر ماه. سبز یعنی طلبکار.",
		helpHeatmap: "هر خانه یک روز است. رنگ پررنگ‌تر یعنی تراکنش بیشتر در آن روز.",
		helpAge: "چه مدت است که پول‌ها دست مردم مانده. تازه خوب است، کهنه هشدار.",
		helpTopDebtors: "افرادی که بیشترین پول را به شما بدهکارند.",
		helpTopCreditors: "افرادی که شما بیشترین پول را به آن‌ها بدهکارید.",
		helpRadar: "مقایسه بصری حجم پول در دسته‌های مختلف.",
		helpWaterfall: "تجمع دریافت‌ها منهای پرداخت‌ها در طول زمان.",
		helpPaymentSpeed: "به طور میانگین چند روز طول می‌کشد تا یک طلب تسویه شود.",
		helpCatCompare: "در هر دسته چه مقدار طلب و چه مقدار بدهی دارید.",
		helpBarPerson: "خالص حساب هر فرد. سبز یعنی به شما بدهکار.",
		helpPie: "سهم هر دسته از کل مبالغ.",
		helpCashflowPeriods: "چه مقدار پول در هفته/ماه/فصل آینده باید دریافت یا پرداخت کنید.",
		helpCashflowDetail: "لیست همه سررسیدهای ۳۰ روز آینده.",
		helpMonthly: "خلاصه کامل یک ماه خاص با جمع دریافت/پرداخت."
	},
	en: {
		appTitle: "Personal Accounts",
		tabDashboard: "Dashboard",
		tabPeople: "People",
		tabTransactions: "Transactions",
		tabAnalytics: "Analytics",
		addTx: "+ Transaction",
		reload: "Reload from file",
		statTotalRec: "Total Receivables",
		statTotalDebt: "Total Debts",
		statNet: "Net Balance",
		statPeople: "People",
		statUnsettled: "Unsettled accounts",
		statSettled: "Settled",
		statOverdue: "Overdue",
		statDueSoon: "Due soon",
		upcoming: "Upcoming & overdue",
		nothingDue: "Nothing due — all clear.",
		getStarted: 'Get started: press "+ Transaction" to record your first receivable or debt.',
		peopleCard: "People",
		viewAll: "View all",
		searchPeople: "Search people…",
		addPersonBtn: "Add person",
		noPeople: "No people found.",
		settled: "Settled",
		noBalance: "—",
		receivable: "Receivable",
		debt: "Debt",
		back: "← Back",
		recRemaining: "Receivables remaining",
		debtRemaining: "Debts remaining",
		net: "Net",
		addRec: "+ Receivable",
		addDebt: "+ Debt",
		recordPayment: "Record payment",
		settleAccount: "Settle account",
		deletePersonBtn: "Delete person",
		history: "Transaction history",
		noTx: "No transactions yet.",
		remainingLabel: "Remaining:",
		addPersonTitle: "Add person",
		editPersonTitle: "Edit person",
		fName: "Name *",
		phName: "Full name",
		fPhone: "Phone",
		phPhone: "e.g. +1 555 0100",
		fEmail: "Email",
		phEmail: "name@example.com",
		fTags: "Tags",
		phTags: "family, work, friend",
		fTagsHint: "Separate with commas.",
		fNote: "Note",
		phNote: "Full note about this person…",
		personInfoTitle: "Contact info",
		noExtraInfo: "No extra info recorded.",
		nameRequired: "Name is required.",
		personSaved: "Person saved",
		save: "Save",
		cancel: "Cancel",
		addTxTitle: "Add transaction",
		editTxTitle: "Edit transaction",
		fType: "Type",
		typeReceivable: "Receivable",
		typeDebt: "Debt",
		typePaymentReceived: "Payment received",
		typePaymentMade: "Payment made",
		fPerson: "Person *",
		phPerson: "Type a name — new names create a person automatically",
		personRequired: "Person name is required.",
		fAmount: "Amount *",
		phAmount: "e.g. 5,000,000",
		amountInvalid: "Enter a valid positive amount.",
		fDate: "Date",
		fDue: "Due date (optional)",
		fCategory: "Category",
		noCategory: "— no category —",
		fDesc: "Description",
		phDesc: "Reason / description",
		txAdded: "Transaction added",
		txUpdated: "Transaction updated",
		pickDate: "Pick a date…",
		todayBtn: "Today",
		clearBtn: "Clear",
		statusOpen: "Open",
		statusPartial: "Partial — {amt} remaining",
		dPerson: "Person",
		dAmount: "Amount",
		dDate: "Date",
		dStatus: "Status",
		dDue: "Due date",
		dCategory: "Category",
		dDesc: "Description",
		dLinked: "Linked to",
		edit: "Edit",
		delete: "Delete",
		settleRemaining: "Settle remaining",
		settleTxTitle: "Settle transaction",
		settleRecLine: "Record a payment received of {amt} from {name}?",
		settleDebtLine: "Record a payment made of {amt} to {name}?",
		settleNote: "The settlement is recorded as a new payment transaction; the original record stays intact.",
		settle: "Settle",
		deleteTxTitle: "Delete transaction?",
		deleteTxNote: "This cannot be undone.",
		txDeleted: "Transaction deleted",
		confirm: "Confirm",
		deletePersonTitle: "Delete person?",
		deletePersonLine: 'Delete "{name}" and all of their transactions?',
		settleFor: "Settlement for {id}",
		accountSettlement: "Account settlement",
		dueOverdue1: "Overdue (1 day)",
		dueOverdueN: "Overdue ({n} days)",
		dueToday: "Due today",
		dueTomorrow: "Due tomorrow",
		dueInN: "Due in {n} days",
		filterAll: "All",
		filterRec: "Receivables",
		filterDebt: "Debts",
		filterSettled: "Settled",
		filterUnsettled: "Unsettled",
		filterOverdue: "Overdue",
		filterDueSoon: "Due soon",
		filterCategory: "All categories",
		sortNewest: "Newest",
		sortOldest: "Oldest",
		sortHighest: "Highest amount",
		sortLowest: "Lowest amount",
		sortDue: "Nearest due date",
		searchTx: "Search: name, description, amount… (e.g. type:receivable category:Loan)",
		noTxMatch: "No transactions match.",
		dataProblem: "Data file problem",
		unknownError: "Unknown error.",
		retry: "Retry",
		setStorage: "Storage",
		setCentralFile: "Main note file",
		setCentralFileDesc: "The Markdown file where data is stored. Do not delete this file.",
		openFile: "Open file",
		setCurrency: "Currency",
		setCurrencyDesc: "Amounts are stored as plain numbers; the currency is a display unit.",
		setLang: "Language / digits",
		setCalendar: "Calendar",
		setCalendarDesc: 'If the "Persian Calendar" plugin is installed, it is used automatically for holidays and events.',
		calJalali: "Jalali (Solar Hijri)",
		calGregorian: "Gregorian",
		setDateFormat: "Gregorian date format",
		setDateFormatDesc: "Tokens: YYYY, MMM, MM, DD",
		setCompact: "Compact view",
		setDueSoon: '"Due soon" window (days)',
		setConfirmDel: "Confirm before deletion",
		setOpenAfterAdd: "Open dashboard after quick add",
		setCategories: "Transaction categories",
		setCategoriesDesc: "One category per line. These appear in the transaction form.",
		setBackup: "Backup & Export",
		setExportJSON: "Full Backup (JSON)",
		setExportJSONDesc: "Complete backup including accounts & balances, budgets, recurring templates, people, transactions, and settings.",
		setExportCSV: "Export Transactions CSV (Excel)",
		setExportCSVDesc: "Excel-friendly transactions table (use JSON for a full backup).",
		setImportJSON: "Import JSON",
		setImportJSONDesc: "Load a JSON backup file (replaces current data).",
		exportBtn: "Download",
		importBtn: "Choose file",
		exportDone: "File downloaded",
		importDone: "Data imported",
		importError: "Error reading file",
		cmdOpen: "Open dashboard",
		cmdAddTx: "Add transaction",
		cmdAddPerson: "Add person",
		cmdSearch: "Search transactions",
		ribDashboard: "Personal Accounts — dashboard",
		ribQuickAdd: "Personal Accounts — quick add",
		openNote: "Main file",
		ledgerPeopleH: "People & balances",
		ledgerTxH: "Transactions",
		ledgerPeopleDetailsH: "People",
		thPerson: "Person",
		thRec: "Receivable",
		thDebt: "Debt",
		thNet: "Net",
		thId: "ID",
		thDate: "Date",
		thType: "Type",
		thAmount: "Amount",
		thDesc: "Description",
		anaCharts: "Charts",
		anaReport: "Monthly report",
		anaCashflow: "Cash flow",
		chartTrend: "Receivables vs debts (cumulative)",
		chartPie: "Distribution by category",
		chartBar: "Balance by person",
		repGot: "Received",
		repPaid: "Paid",
		repCount: "Transactions",
		repTxList: "Transactions this month",
		repMonth: "Month",
		cfWeek: "Next week",
		cfMonth: "Next month",
		cfQuarter: "Next quarter",
		cfDetail: "Detail for next 30 days",
		savedViews: "Saved view",
		saveView: "Save view",
		viewName: "View name:",
		viewSaved: "View saved",
		recurringDue: 'Recurring template "{name}" is due today',
		reminderTitle: "⏰ Accounts reminder",
		fileMissingWarn: "⚠️ Personal Accounts file not found! If you deleted it, your data is gone.",
		tipDashboard: "Overview of balances, due items, and people",
		tipPeople: "All people with contact info and account balances",
		tipTransactions: "All transactions with filters, search, and sorting",
		tipAnalytics: "Charts, monthly report, and cash flow",
		tipAddTx: "Quickly record a new receivable, debt, or payment",
		tipReload: "Reload data from the MD file",
		tipOpenNote: "Open the MD file in the editor",
		tipSearchPeople: "Search by name, phone, email, tag, or note",
		tipAddPerson: "Add a new person with contact info",
		tipEditPerson: "Edit this person’s info",
		tipDeletePerson: "Delete this person and all their transactions",
		tipOpenPerson: "View full profile and transactions",
		tipSettle: "Settle the full remaining balance as a new transaction",
		tipRecordPayment: "Record a partial payment or receipt",
		tipAddRec: "Record a new receivable from this person",
		tipAddDebt: "Record a new debt to this person",
		tipTxRow: "Click for details, edit, or delete",
		tipStatRec: "Total money others owe you",
		tipStatDebt: "Total money you owe others",
		tipStatNet: "Receivables minus debts",
		tipStatPeople: "Number of people with transactions",
		tipStatUnsettled: "People who still have a balance",
		tipStatSettled: "People fully settled",
		tipStatOverdue: "Transactions past their due date",
		tipStatDueSoon: "Transactions approaching their due date",
		tipFilter: "Filter transactions by status",
		tipCategoryFilter: "Filter by category",
		tipSort: "Change sort order",
		tipSaveView: "Save current filters and search as a view",
		tipChartTrend: "Cumulative comparison of receivables and debts over time",
		tipChartPie: "Share of each category in total amounts",
		tipChartBar: "Top 10 people by net balance",
		tipDueChip: "Due status of this transaction",
		tipSettleRemaining: "Record a payment for the exact remaining amount",
		tipDatePicker: "Pick a date from the calendar",
		tipAmount: "You can use arithmetic (e.g. 1000+500)",
		tipAddButton: "Add a new transaction",
		anaOverview: "Overview",
		anaTrends: "Trends",
		anaBreakdown: "Breakdown",
		chartKpiRec: "Collection rate",
		chartKpiSettle: "Settlement rate",
		chartKpiAvg: "Avg transaction",
		chartKpiGrowth: "Monthly growth",
		chartTrendCum: "Cumulative receivables & debts",
		chartTrendNet: "Net trend (monthly)",
		chartAge: "Receivables aging",
		chartTopDebtors: "Top debtors",
		chartTopCreditors: "Top creditors",
		chartHeatmap: "Monthly activity heatmap",
		chartRadial: "Category distribution (radar)",
		chartWaterfall: "Cash flow waterfall",
		chartPaymentSpeed: "Payment speed (days)",
		chartCatCompare: "Receivable vs debt by category",
		noData: "No data to display",
		vsLastMonth: "vs last month",
		days: "days",
		count: "count",
		ageFresh: "Fresh (0-30)",
		ageMild: "Mild (31-90)",
		ageOld: "Old (91-180)",
		ageStale: "Stale (180+)",
		helpTitle: "Help",
		close: "Close",
		helpKpiRec: "Collection rate: % of total receivables that has been collected.",
		helpKpiSettle: "Settlement rate: % of transactions that are fully settled.",
		helpKpiAvg: "Average transaction amount.",
		helpKpiGrowth: "Compare this month volume with last month.",
		helpTrendCum: "Running total of receivables and debts over time.",
		helpTrendNet: "Receivables minus debts per month. Green = you are a creditor.",
		helpHeatmap: "Each cell is a day. Darker = more transactions that day.",
		helpAge: "How long money has been outstanding. Fresh is good, stale is warning.",
		helpTopDebtors: "People who owe you the most.",
		helpTopCreditors: "People you owe the most.",
		helpRadar: "Visual comparison of volume across categories.",
		helpWaterfall: "Cumulative receipts minus payments over time.",
		helpPaymentSpeed: "Average days to settle a receivable or debt.",
		helpCatCompare: "How much receivable vs debt in each category.",
		helpBarPerson: "Net balance per person. Green = they owe you.",
		helpPie: "Share of each category in total amounts.",
		helpCashflowPeriods: "Money to receive or pay in the next week/month/quarter.",
		helpCashflowDetail: "All upcoming due dates in the next 30 days.",
		helpMonthly: "Full summary of a specific month."
	}
};
const CURRENT = {
	locale: "en"
};

function t(key, vars) {
	const dict = STRINGS[CURRENT.locale] || STRINGS.en;
	let s = dict[key] != null ? dict[key] : STRINGS.en[key] != null ? STRINGS.en[key] : key;
	if (vars)
		for (const k in vars) s = s.split("{" + k + "}").join(String(vars[k]));
	return s
}

Object.assign(STRINGS.fa, {
	tabAccounts: "حساب‌ها و بودجه",
	tipAccounts: "مدیریت حساب‌ها، کیف‌پول‌ها، بودجهٔ ماهانه و تراکنش‌های تکراری",
	typeExpense: "هزینه",
	typeIncome: "درآمد / واریز",
	typeTransfer: "انتقال داخلی",
	accTypeBank: "حساب بانکی",
	accTypeCash: "پول نقد",
	accTypeSavings: "پس‌انداز",
	accTypeCard: "کارت بانکی",
	accTypeOther: "سایر",
	fAccount: "حساب / کیف‌پول",
	fFromAccount: "از حساب *",
	fToAccount: "به حساب *",
	noAccount: "— بدون حساب —",
	accountRequired: "انتخاب حساب الزامی است.",
	transferSameAccount: "حساب مبدأ و مقصد نمی‌توانند یکسان باشند.",
	fAccountType: "نوع حساب",
	fInitialBalance: "موجودی اولیه",
	addAccountTitle: "افزودن حساب / کیف‌پول",
	editAccountTitle: "ویرایش حساب",
	addAccountBtn: "+ حساب جدید",
	noAccounts: "هنوز حسابی تعریف نشده است. اولین حساب بانکی یا کیف‌پول خود را بسازید.",
	accountSaved: "حساب ذخیره شد",
	deleteAccountTitle: "حذف حساب؟",
	deleteAccountLine: "حساب «{name}» حذف شود؟ تراکنش‌های آن حفظ می‌شوند.",
	accountsCard: "حساب‌ها و کیف‌پول‌ها",
	budgetsTitle: "بودجه‌های ماهانه",
	addBudgetBtn: "+ بودجه جدید",
	addBudgetTitle: "تعیین بودجه ماهانه",
	editBudgetTitle: "ویرایش بودجه",
	fBudgetLimit: "سقف ماهانه *",
	noBudgets: "هنوز بودجه‌ای تعریف نشده است.",
	budgetSaved: "بودجه ذخیره شد",
	deleteBudgetTitle: "حذف بودجه؟",
	deleteBudgetLine: "بودجهٔ دسته «{name}» حذف شود؟",
	spentOf: "{spent} از {limit}",
	overBudget: "عبور از سقف!",
	recurringTitle: "تراکنش‌های تکراری",
	addRecurringBtn: "+ الگوی تکراری",
	addRecurringTitle: "افزودن الگوی تکراری",
	editRecurringTitle: "ویرایش الگوی تکراری",
	fDayOfMonth: "روز ماه (۱ تا ۳۱)",
	recordNow: "ثبت برای این ماه",
	recordedThisMonth: "این ماه ثبت شد",
	noRecurring: "هنوز تراکنش تکراری تعریف نشده است.",
	recurringSaved: "الگوی تکراری ذخیره شد",
	deleteRecurringTitle: "حذف الگوی تکراری؟",
	deleteRecurringLine: "الگوی «{name}» حذف شود؟",
	statNetWorth: "دارایی خالص",
	statTotalBalance: "موجودی کل حساب‌ها",
	statMonthIncome: "درآمد این ماه",
	statMonthExpense: "هزینه این ماه",
	statMonthNet: "تراز این ماه",
	statSavingsRate: "نرخ پس‌انداز",
	statDailyAvg: "میانگین هزینه روزانه",
	statAccountsCount: "حساب‌ها",
	statMonthTxCount: "تراکنش‌های ماه",
	setModules: "حالت کاری پلاگین (ماژول‌ها)",
	setEnableDebts: "ماژول طلب و بدهی",
	setEnableDebtsDesc: "مدیریت افراد، مطالبات، بدهی‌ها، تسویه‌ها و سررسیدها.",
	setEnableFinance: "ماژول مدیریت مالی شخصی",
	setEnableFinanceDesc: "مدیریت حساب‌ها و کیف‌پول‌ها، درآمد، هزینه، انتقال وجه، بودجه و تراکنش‌های تکراری.",
	moduleAtLeastOne: "حداقل یکی از دو ماژول باید فعال بماند.",
	setChangeMode: "انتخاب سریع حالت کاری",
	setChangeModeDesc: "بین حالت «فقط طلب و بدهی»، «فقط مدیریت مالی» یا «جامع» جابه‌جا شوید. هیچ داده‌ای پاک نمی‌شود.",
	changeModeBtn: "تغییر حالت",
	setDataFolder: "پوشهٔ ذخیره‌سازی ماهانه",
	setDataFolderDesc: "فایل Master.md و فایل‌های ماهانه (Transactions/YYYY-MM.md) در این پوشه ذخیره می‌شوند.",
	openMasterFile: "باز کردن Master.md",
	reorganizeFiles: "بازسازی فایل‌های ماهانه",
	reorganizeFilesDesc: "تراکنش‌ها را بر اساس تقویم فعلی در فایل‌های ماهانه مرتب و بازنویسی می‌کند.",
	reorganizeDone: "فایل‌های ماهانه بازسازی شدند",
	setExpenseCats: "دسته‌بندی‌های هزینه",
	setIncomeCats: "دسته‌بندی‌های درآمد",
	setDebtCats: "دسته‌بندی‌های طلب و بدهی",
	modeSetupTitle: "چطور می‌خواهید از این پلاگین استفاده کنید؟",
	modeSetupIntro: "هر زمان بعداً در تنظیمات می‌توانید این انتخاب را بدون از دست رفتن داده‌ها تغییر دهید.",
	modeDebtsOnly: "فقط طلب و بدهی",
	modeDebtsOnlyDesc: "ثبت و پیگیری مطالبات، بدهی‌ها، تسویه‌حساب با افراد و سررسیدها.",
	modeFinanceOnly: "فقط مدیریت مالی شخصی",
	modeFinanceOnlyDesc: "ثبت درآمد و هزینه روزانه، مدیریت حساب‌های بانکی/کیف‌پول، بودجه‌بندی و تراکنش‌های تکراری.",
	modeBoth: "هر دو (مدیریت جامع)",
	modeBothDesc: "همهٔ امکانات مدیریت مالی شخصی و طلب و بدهی در یکجا؛ تسویه‌ها مستقیماً روی موجودی حساب اثر می‌گذارند.",
	modeStartBtn: "ذخیره و شروع",
	filterExpense: "هزینه‌ها",
	filterIncome: "درآمدها",
	filterTransfer: "انتقال‌ها",
	filterAccount: "همهٔ حساب‌ها",
	chartIncomeExpense: "درآمد در برابر هزینه (ماهانه)",
	chartExpensePie: "توزیع هزینه‌ها بر اساس دسته",
	helpIncomeExpense: "مقایسهٔ کل درآمد (سبز) و کل هزینه (قرمز) در هر ماه.",
	helpExpensePie: "سهم هر دسته‌بندی از کل هزینه‌های ثبت‌شده.",
	anaFinance: "مالی و بودجه",
	thAccount: "حساب",
	thToAccount: "حساب مقصد",
	thTypeAcc: "نوع حساب",
	thInitial: "موجودی اولیه",
	thCurrent: "موجودی فعلی",
	thLimit: "سقف ماهانه",
	thDay: "روز ماه",
	masterAccountsH: "حساب‌ها و کیف‌پول‌ها",
	masterBudgetsH: "بودجه‌های ماهانه",
	masterRecurringH: "تراکنش‌های تکراری",
	dAccount: "حساب",
	dToAccount: "حساب مقصد",
	defaultAccountName: "حساب اصلی",
	migrateOldFileTitle: "انتقال به ساختار ماهانه",
	migrateOldFileDesc: "داده‌های قبلی شما در فایل قدیمی خوانده شد و در پوشهٔ ماهانه ذخیره می‌شود (فایل قدیمی به‌عنوان پشتیبان باقی می‌ماند).",
	grpFinance: "مدیریت مالی",
	grpDebts: "طلب و بدهی",
	defaultAccBadge: "حساب اصلی",
	setAsDefaultAcc: "تنظیم به‌عنوان حساب اصلی (پیش‌فرض)",
	defaultAccSaved: "به‌عنوان حساب اصلی تنظیم شد",
	thDefault: "پیش‌فرض",
	setExportAccountsCSV: "خروجی CSV حساب‌ها و مانده‌ها (اکسل)",
	setExportAccountsCSVDesc: "جدول همهٔ حساب‌ها و کیف‌پول‌ها همراه با موجودی اولیه و موجودی فعلی.",
	fFrequency: "دورهٔ تکرار",
	freqDaily: "روزانه",
	freqWeekly: "هفتگی",
	freqMonthly: "ماهانه",
	freqYearly: "سالانه",
	fDayOfWeek: "روز هفته",
	fMonthOfYear: "ماه سال",
	thFreq: "دوره",
	recordNowPeriod: "ثبت این دوره",
	recordedThisPeriod: "این دوره ثبت شد",
	rangeAll: "همهٔ زمان‌ها",
	rangeWeek: "این هفته",
	rangeMonth: "این ماه",
	rangeCustom: "بازهٔ دلخواه",
	rangeFrom: "از تاریخ",
	rangeTo: "تا تاریخ",
	applyRange: "اعمال",
});

Object.assign(STRINGS.en, {
	tabAccounts: "Accounts & Budgets",
	tipAccounts: "Manage wallets, bank accounts, monthly budgets, and recurring transactions",
	typeExpense: "Expense",
	typeIncome: "Income",
	typeTransfer: "Internal Transfer",
	accTypeBank: "Bank Account",
	accTypeCash: "Cash",
	accTypeSavings: "Savings",
	accTypeCard: "Debit/Credit Card",
	accTypeOther: "Other",
	fAccount: "Account / Wallet",
	fFromAccount: "From Account *",
	fToAccount: "To Account *",
	noAccount: "— no account —",
	accountRequired: "Please select an account.",
	transferSameAccount: "Source and destination accounts cannot be the same.",
	fAccountType: "Account type",
	fInitialBalance: "Initial balance",
	addAccountTitle: "Add Account / Wallet",
	editAccountTitle: "Edit Account",
	addAccountBtn: "+ New Account",
	noAccounts: "No accounts yet. Create your first bank account or cash wallet.",
	accountSaved: "Account saved",
	deleteAccountTitle: "Delete account?",
	deleteAccountLine: 'Delete account "{name}"? Its transactions will be kept.',
	accountsCard: "Accounts & Wallets",
	budgetsTitle: "Monthly Budgets",
	addBudgetBtn: "+ New Budget",
	addBudgetTitle: "Set Monthly Budget",
	editBudgetTitle: "Edit Budget",
	fBudgetLimit: "Monthly limit *",
	noBudgets: "No monthly budgets set yet.",
	budgetSaved: "Budget saved",
	deleteBudgetTitle: "Delete budget?",
	deleteBudgetLine: 'Delete budget for "{name}"?',
	spentOf: "{spent} of {limit}",
	overBudget: "Over budget!",
	recurringTitle: "Recurring Transactions",
	addRecurringBtn: "+ New Recurring",
	addRecurringTitle: "Add Recurring Template",
	editRecurringTitle: "Edit Recurring Template",
	fDayOfMonth: "Day of month (1-31)",
	recordNow: "Record for this month",
	recordedThisMonth: "Recorded this month",
	noRecurring: "No recurring templates yet.",
	recurringSaved: "Recurring template saved",
	deleteRecurringTitle: "Delete recurring template?",
	deleteRecurringLine: 'Delete template "{name}"?',
	statNetWorth: "Net Worth",
	statTotalBalance: "Total Accounts",
	statMonthIncome: "This Month Income",
	statMonthExpense: "This Month Expense",
	statMonthNet: "This Month Net",
	statSavingsRate: "Savings Rate",
	statDailyAvg: "Daily Avg Expense",
	statAccountsCount: "Accounts",
	statMonthTxCount: "Month Txs",
	setModules: "Plugin Mode (Modules)",
	setEnableDebts: "Debts & Receivables Module",
	setEnableDebtsDesc: "Track people, receivables, debts, settlements, and due dates.",
	setEnableFinance: "Personal Finance Module",
	setEnableFinanceDesc: "Track bank accounts/wallets, daily income & expenses, transfers, budgets, and recurring items.",
	moduleAtLeastOne: "At least one module must remain enabled.",
	setChangeMode: "Quick Mode Switcher",
	setChangeModeDesc: "Switch between Debts Only, Finance Only, or All-in-One mode. No data is ever deleted.",
	changeModeBtn: "Switch Mode",
	setDataFolder: "Monthly Data Folder",
	setDataFolderDesc: "Stores Master.md and monthly files (Transactions/YYYY-MM.md) inside this folder.",
	openMasterFile: "Open Master.md",
	reorganizeFiles: "Reorganize Monthly Files",
	reorganizeFilesDesc: "Rewrites all monthly files according to your current calendar setting.",
	reorganizeDone: "Monthly files reorganized",
	setExpenseCats: "Expense Categories",
	setIncomeCats: "Income Categories",
	setDebtCats: "Debt & Receivable Categories",
	modeSetupTitle: "How would you like to use this plugin?",
	modeSetupIntro: "You can change this anytime in Settings without losing any data.",
	modeDebtsOnly: "Debts & Receivables Only",
	modeDebtsOnlyDesc: "Track who owes you, who you owe, partial settlements, and due dates.",
	modeFinanceOnly: "Personal Finance Only",
	modeFinanceOnlyDesc: "Track daily income & expenses, wallets/bank accounts, monthly budgets, and recurring bills.",
	modeBoth: "Both (All-in-One)",
	modeBothDesc: "Full personal finance + debts & receivables together; debt payments update your account balances.",
	modeStartBtn: "Save & Continue",
	filterExpense: "Expenses",
	filterIncome: "Income",
	filterTransfer: "Transfers",
	filterAccount: "All accounts",
	chartIncomeExpense: "Income vs Expense (Monthly)",
	chartExpensePie: "Expenses by Category",
	helpIncomeExpense: "Compares total income (green) vs total expenses (red) for each month.",
	helpExpensePie: "Share of each category in total recorded expenses.",
	anaFinance: "Finance & Budgets",
	thAccount: "Account",
	thToAccount: "To Account",
	thTypeAcc: "Account Type",
	thInitial: "Initial Balance",
	thCurrent: "Current Balance",
	thLimit: "Monthly Limit",
	thDay: "Day",
	masterAccountsH: "Accounts & Wallets",
	masterBudgetsH: "Monthly Budgets",
	masterRecurringH: "Recurring Transactions",
	dAccount: "Account",
	dToAccount: "To Account",
	defaultAccountName: "Main Account",
	migrateOldFileTitle: "Migrating to Monthly Files",
	migrateOldFileDesc: "Your previous data was loaded and saved into the new monthly folder structure (your old file remains untouched as a backup).",
	grpFinance: "Personal Finance",
	grpDebts: "Debts & Receivables",
	defaultAccBadge: "Default",
	setAsDefaultAcc: "Set as default (primary) account",
	defaultAccSaved: "Set as default account",
	thDefault: "Default",
	setExportAccountsCSV: "Export Accounts & Balances CSV (Excel)",
	setExportAccountsCSVDesc: "Spreadsheet of all accounts and wallets with initial and current balances.",
	fFrequency: "Frequency",
	freqDaily: "Daily",
	freqWeekly: "Weekly",
	freqMonthly: "Monthly",
	freqYearly: "Yearly",
	fDayOfWeek: "Day of week",
	fMonthOfYear: "Month",
	thFreq: "Frequency",
	recordNowPeriod: "Record now",
	recordedThisPeriod: "Recorded",
	rangeAll: "All time",
	rangeWeek: "This week",
	rangeMonth: "This month",
	rangeCustom: "Custom range",
	rangeFrom: "From",
	rangeTo: "To",
	applyRange: "Apply",
});

function typeLabel(type) {
	const map = {
		expense: "typeExpense",
		income: "typeIncome",
		transfer: "typeTransfer",
		receivable: "typeReceivable",
		debt: "typeDebt",
		payment_received: "typePaymentReceived",
		payment_made: "typePaymentMade"
	};
	return t(map[type] || type)
}

function accountTypeLabel(type) {
	const map = {
		bank: "accTypeBank",
		cash: "accTypeCash",
		savings: "accTypeSavings",
		card: "accTypeCard",
		other: "accTypeOther"
	};
	return t(map[type] || "accTypeOther")
}

function labelToAccountType(label) {
	const s = String(label || "").trim().toLowerCase();
	const map = {
		bank: "bank", "bank account": "bank", "حساب بانکی": "bank",
		cash: "cash", "پول نقد": "cash",		savings: "savings", "پس‌انداز": "savings", "پس انداز": "savings",
		card: "card", "debit/credit card": "card", "کارت بانکی": "card",
		other: "other", "سایر": "other"
	};
	return map[s] || "bank"
}
function el(tag, cls, text) {
	const e = document.createElement(tag);
	if (cls) e.className = cls;
	if (text !== undefined) e.textContent = text;
	return e
}

function pad2(n) {
	return n < 10 ? "0" + n : String(n)
}

function toISO(d) {
	return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate())
}

function todayISO() {
	return toISO(new Date)
}

function parseISO(iso) {
	const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
	if (!m) return null;
	const v = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
	return Number.isNaN(v) ? null : v
}

function diffDays(fromISOStr, toISOStr) {
	const a = parseISO(fromISOStr),
		b = parseISO(toISOStr);
	if (a === null || b === null) return 0;
	return Math.round((b - a) / 864e5)
}

function isoWeekday(iso) {
	const ms = parseISO(iso);
	return ms === null ? null : new Date(ms).getUTCDay()
}
const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";

function normalizeDigits(s) {
	return String(s).replace(/[۰-۹٠-٩]/g, ch => {
		const i = FA_DIGITS.indexOf(ch);
		return String(i >= 0 ? i : AR_DIGITS.indexOf(ch))
	})
}

function localizeDigits(s, fa) {
	if (!fa) return String(s);
	return Cal.toFa(s)
}

function parseAmount(input) {
	const cleaned = normalizeDigits(input).replace(/[,٬\s]/g, "").replace(/[٫]/g, ".");
	if (!/^\d+(\.\d+)?$/.test(cleaned)) return null;
	const n = Number(cleaned);
	return Number.isFinite(n) ? n : null
}

function evalAmountExpr(expr) {
	const cleaned = normalizeDigits(expr).replace(/[,٬\s]/g, "").replace(/[٫]/g, ".");
	if (!cleaned) return null;
	if (!/^[\d+\-*/().]+$/.test(cleaned)) return null;
	try {
		const result = Function('"use strict"; return (' + cleaned + ")")();
		return Number.isFinite(result) && result > 0 ? result : null
	} catch (e) {
		return null
	}
}

function attachAmountInput(input, isFa) {
	const format = () => {
		const raw = input.value;
		if (!raw) return;
		const caret = input.selectionStart == null ? raw.length : input.selectionStart;
		const norm = normalizeDigits(raw);
		const digitsBefore = norm.slice(0, caret).replace(/[^0-9]/g, "").length;
		let cleaned = norm.replace(/[^0-9.]/g, "");
		const segs = cleaned.split(".");
		if (segs.length > 2) cleaned = segs[0] + "." + segs.slice(1).join("");
		if (cleaned === "" || cleaned === ".") {
			input.value = cleaned;
			return
		}
		const parts = cleaned.split(".");
		const ip = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
		let out = localizeDigits(ip, isFa());
		if (parts.length > 1) out += (isFa() ? "٫" : ".") + localizeDigits(parts[1], isFa());
		input.value = out;
		let count = 0,
			i = 0;
		while (i < out.length && count < digitsBefore) {
			if (/[0-9]/.test(normalizeDigits(out.charAt(i)))) count++;
			i++
		}
		try {
			input.setSelectionRange(i, i)
		} catch (e) {}
	};
	input.addEventListener("input", format);
	return {
		refresh: format
	}
}

function randomId(prefix) {
	return prefix + "_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

/* ✅ FIX #2: پایدارسازی createdAt بر اساس محتوا (برای پارسر) */
function stableTime(str) {
	let h = 0;
	const s = String(str || "");
	for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
	return Math.abs(h) || 1
}

function jDiv(a, b) {
	return ~~(a / b)
}

function jMod(a, b) {
	return a - ~~(a / b) * b
}
const J_BREAKS = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178];

function jalCal(jy) {
	const bl = J_BREAKS.length;
	const gy = jy + 621;
	let leapJ = -14,
		jp = J_BREAKS[0],
		jm, jump = 0,
		n, i;
	if (jy < jp || jy >= J_BREAKS[bl - 1]) throw new Error("Invalid Jalali year " + jy);
	for (i = 1; i < bl; i++) {
		jm = J_BREAKS[i];
		jump = jm - jp;
		if (jy < jm) break;
		leapJ = leapJ + jDiv(jump, 33) * 8 + jDiv(jMod(jump, 33), 4);
		jp = jm
	}
	n = jy - jp;
	leapJ = leapJ + jDiv(n, 33) * 8 + jDiv(jMod(n, 33) + 3, 4);
	if (jMod(jump, 33) === 4 && jump - n === 4) leapJ += 1;
	const leapG = jDiv(gy, 4) - jDiv((jDiv(gy, 100) + 1) * 3, 4) - 150;
	const march = 20 + leapJ - leapG;
	if (jump - n < 6) n = n - jump + jDiv(jump + 4, 33) * 33;
	let leap = jMod(jMod(n + 1, 33) - 1, 4);
	if (leap === -1) leap = 4;
	return {
		leap,
		gy,
		march
	}
}

function g2d(gy, gm, gd) {
	let d = jDiv((gy + jDiv(gm - 8, 6) + 100100) * 1461, 4) + jDiv(153 * jMod(gm + 9, 12) + 2, 5) + gd - 34840408;
	d = d - jDiv(jDiv(gy + 100100 + jDiv(gm - 8, 6), 100) * 3, 4) + 752;
	return d
}

function d2g(jdn) {
	let j = 4 * jdn + 139361631;
	j = j + jDiv(jDiv(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
	const i = jDiv(jMod(j, 1461), 4) * 5 + 308;
	const gd = jDiv(jMod(i, 153), 5) + 1;
	const gm = jMod(jDiv(i, 153), 12) + 1;
	const gy = jDiv(j, 1461) - 100100 + jDiv(8 - gm, 6);
	return {
		gy,
		gm,
		gd
	}
}

function j2d(jy, jm, jd) {
	const r = jalCal(jy);
	return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - jDiv(jm, 7) * (jm - 7) + jd - 1
}

function d2j(jdn) {
	const gy = d2g(jdn).gy;
	let jy = gy - 621;
	const r = jalCal(jy);
	const jdn1f = g2d(gy, 3, r.march);
	let k = jdn - jdn1f,
		jm, jd;
	if (k >= 0) {
		if (k <= 185) {
			jm = 1 + jDiv(k, 31);
			jd = jMod(k, 31) + 1;
			return {
				jy,
				jm,
				jd
			}
		}
		k -= 186
	} else {
		jy -= 1;
		k += 179;
		if (r.leap === 1) k += 1
	}
	jm = 7 + jDiv(k, 30);
	jd = jMod(k, 30) + 1;
	return {
		jy,
		jm,
		jd
	}
}

function toJalaali(gy, gm, gd) {
	return d2j(g2d(gy, gm, gd))
}

function toGregorian(jy, jm, jd) {
	return d2g(j2d(jy, jm, jd))
}

function isLeapJalaaliYear(jy) {
	return jalCal(jy).leap === 0
}

function jalaaliMonthLength(jy, jm) {
	if (jm <= 6) return 31;
	if (jm <= 11) return 30;
	return isLeapJalaaliYear(jy) ? 30 : 29
}
const JALALI_MONTHS_FA = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"];
const JALALI_MONTHS_EN = ["Farvardin", "Ordibehesht", "Khordad", "Tir", "Mordad", "Shahrivar", "Mehr", "Aban", "Azar", "Dey", "Bahman", "Esfand"];
const GREG_MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const GREG_MONTHS_FA = ["ژانویه", "فوریه", "مارس", "آوریل", "مه", "ژوئن", "ژوئیه", "اوت", "سپتامبر", "اکتبر", "نوامبر", "دسامبر"];
const WEEKDAY_FA = ["یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه", "شنبه"];
const WEEKDAY_FA_SHORT = ["ی", "د", "س", "چ", "پ", "ج", "ش"];
const WEEKDAY_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const WEEKDAY_EN_SHORT = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function gregParts(iso) {
	const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
	return m ? {
		y: +m[1],
		m: +m[2],
		d: +m[3]
	} : null
}

function gregMonthName(m, lang) {
	const l = lang || CURRENT.locale;
	return (l === "fa" ? GREG_MONTHS_FA : GREG_MONTHS_EN)[m - 1] || String(m)
}

function calDateFromISO(iso, calendar) {
	if (calendar === "jalali") {
		const j = Cal.isoToJ(iso);
		if (!j) return null;
		const g = Cal.jToG(j.jy, j.jm, j.jd);
		return Cal.dateAtNoon(g.gy, g.gm, g.gd)
	}
	const p = gregParts(iso);
	return p ? Cal.dateAtNoon(p.y, p.m, p.d) : null
}
const Cal = {
	api: null,
	appRef: null,
	refresh(app) {
		this.api = null;
		try {
			let plug = null;
			try {
				plug = app.plugins.getPlugin("persian-calendar")
			} catch (e) {}
			if (!plug && app.plugins && app.plugins.plugins) plug = app.plugins.plugins["persian-calendar"];
			const cand = plug && typeof plug === "object" ? plug.api || plug : null;
			if (cand && typeof cand.jalaliToGregorian === "function" && typeof cand.gregorianToJalali === "function") {
				this.api = cand
			}
		} catch (e) {
			this.api = null
		}
		return !!this.api
	},
	ensure(app) {
		if (this.api) return true;
		const a = app || this.appRef;
		return a ? this.refresh(a) : false
	},
	hasApi() {
		return !!this.api
	},
	toFa(s) {
		if (this.api && typeof this.api.toFaNumber === "function") {
			try {
				return this.api.toFaNumber(String(s))
			} catch (e) {}
		}
		return String(s).replace(/\d/g, d => FA_DIGITS[Number(d)])
	},
	jToG(jy, jm, jd) {
		if (this.api) {
			try {
				const g = this.api.jalaliToGregorian(jy, jm, jd);
				if (g && [g.gy, g.gm, g.gd].every(v => Number.isFinite(v))) {
					return {
						gy: g.gy,
						gm: g.gm,
						gd: g.gd
					}
				}
			} catch (e) {}
		}
		return toGregorian(jy, jm, jd)
	},
	gToJ(gy, gm, gd) {
		if (this.api) {
			try {
				const j = this.api.gregorianToJalali(gy, gm, gd);
				if (j && [j.jy, j.jm, j.jd].every(v => Number.isFinite(v))) {
					return {
						jy: j.jy,
						jm: j.jm,
						jd: j.jd
					}
				}
			} catch (e) {}
		}
		return toJalaali(gy, gm, gd)
	},
	isoToJ(iso) {
		const ms = parseISO(iso);
		if (ms === null) return null;
		const d = new Date(ms);
		try {
			return this.gToJ(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate())
		} catch (e) {
			return null
		}
	},
	jToISO(jy, jm, jd) {
		const g = this.jToG(jy, jm, jd);
		return g.gy + "-" + pad2(g.gm) + "-" + pad2(g.gd)
	},
	monthLen(jy, jm) {
		const ny = jm === 12 ? jy + 1 : jy;
		const nm = jm === 12 ? 1 : jm + 1;
		try {
			const a = this.jToG(jy, jm, 1);
			const b = this.jToG(ny, nm, 1);
			const len = Math.round((Date.UTC(b.gy, b.gm - 1, b.gd) - Date.UTC(a.gy, a.gm - 1, a.gd)) / 864e5);
			if (len >= 29 && len <= 31) return len
		} catch (e) {}
		return jalaaliMonthLength(jy, jm)
	},
	monthName(jm, lang) {
		const l = lang || CURRENT.locale;
		if (this.api && typeof this.api.jalaliMonthName === "function") {
			try {
				const s = this.api.jalaliMonthName(jm, l === "en" ? "en" : undefined);
				if (typeof s === "string" && s) return s
			} catch (e) {}
		}
		return (l === "en" ? JALALI_MONTHS_EN : JALALI_MONTHS_FA)[jm - 1] || String(jm)
	},
	weekdayName(jsDay, lang, short) {
		const l = lang || CURRENT.locale;
		const idx = (jsDay % 7 + 7) % 7;
		if (l === "en") return (short ? WEEKDAY_EN_SHORT : WEEKDAY_EN)[idx];
		return (short ? WEEKDAY_FA_SHORT : WEEKDAY_FA)[idx]
	},
	dateAtNoon(gy, gm, gd) {
		return new Date(Date.UTC(gy, gm - 1, gd, 12))
	},
	isHoliday(dateObj) {
		if (!this.api || typeof this.api.checkHoliday !== "function") return false;
		try {
			return this.api.checkHoliday(dateObj) === true
		} catch (e) {
			return false
		}
	},
	eventsOf(dateObj) {
		if (!this.api || typeof this.api.dateToEvents !== "function") return [];
		try {
			const evs = this.api.dateToEvents(dateObj);
			if (!Array.isArray(evs)) return [];
			return evs.map(ev => {
				if (!ev) return "";
				const ti = ev.title;
				if (typeof ti === "string") return ti;
				if (ti && typeof ti === "object") {
					return (CURRENT.locale === "fa" ? ti.fa || ti.en : ti.en || ti.fa) || ""
				}
				return ""
			}).filter(Boolean)
		} catch (e) {
			return []
		}
	}
};
class Fmt {
	constructor(getSettings) {
		this.get = getSettings
	}
	get s() {
		return this.get()
	}
	get fa() {
		return this.s.locale === "fa"
	}
	num(n) {
		try {
			return n.toLocaleString(this.fa ? "fa-IR" : "en-US", {
				maximumFractionDigits: 2
			})
		} catch (e) {
			return localizeDigits(n.toLocaleString("en-US"), this.fa)
		}
	}
	currencyLabel() {
		const c = CURRENCIES.find(x => x.code === this.s.currency);
		if (!c) return this.s.currency;
		return this.fa ? c.labelFa : c.label
	}
	currencySymbol() {
		const c = CURRENCIES.find(x => x.code === this.s.currency);
		return c && c.symbol ? c.symbol : ""
	}
	amount(n, withCurrency) {
		if (withCurrency === undefined) withCurrency = true;
		const body = this.num(Math.abs(n));
		const sign = n < 0 ? "−" : "";
		return sign + body + (withCurrency ? " " + this.currencyLabel() : "")
	}
	date(iso) {
		if (!iso) return "—";
		if (this.s.calendar === "jalali") {
			const j = Cal.isoToJ(iso);
			if (j) {
				return localizeDigits(String(j.jd), this.fa) + " " + Cal.monthName(j.jm) + " " + localizeDigits(String(j.jy), this.fa)
			}
			return iso
		}
		const ms = parseISO(iso);
		if (ms === null) return iso;
		const d = new Date(ms);
		const fmt = this.s.dateFormat || "YYYY-MM-DD";
		const out = fmt.replace("YYYY", String(d.getUTCFullYear())).replace("MMM", d.toLocaleDateString("en-US", {
			month: "short",
			timeZone: "UTC"
		})).replace("MM", pad2(d.getUTCMonth() + 1)).replace("DD", pad2(d.getUTCDate()));
		return localizeDigits(out, this.fa)
	}
	dateForNote(iso) {
		if (!iso) return "";
		const p = this.s.calendar === "jalali" ? jalaliAdapter.fromISO(iso) : gregorianAdapter.fromISO(iso);
		return p ? localizeDigits(p.y + "/" + pad2(p.m) + "/" + pad2(p.d), this.fa) : iso;
	}
}
const isOrigin = tx => tx.type === "receivable" || tx.type === "debt";
const chronological = (a, b) => a.date.localeCompare(b.date) || a.createdAt - b.createdAt;

function monthKeyForISO(iso, calendar) {
	if (!iso || !ISO_RE.test(iso)) return "unknown";
	if (calendar === "jalali") {
		const j = Cal.isoToJ(iso);
		if (j) return String(j.jy) + "-" + pad2(j.jm)
	}
	return iso.slice(0, 7)
}

function currentMonthKey(calendar) {
	return monthKeyForISO(todayISO(), calendar)
}
function getDateRangeBounds(range, customFrom, customTo, calendar) {
	if (!range || range === "all") return { from: null, to: null };
	const today = todayISO();
	if (range === "week") {
		const d = new Date();
		const weekStart = calendar === "jalali" || CURRENT.locale === "fa" ? 6 : 0;
		const diff = (d.getDay() - weekStart + 7) % 7;
		const start = new Date(d);
		start.setDate(d.getDate() - diff);
		const end = new Date(start);
		end.setDate(start.getDate() + 6);
		return { from: toISO(start), to: toISO(end) };
	}
	if (range === "month") {
		if (calendar === "jalali") {
			const j = Cal.isoToJ(today);
			if (j) {
				const len = Cal.monthLen(j.jy, j.jm);
				return { from: Cal.jToISO(j.jy, j.jm, 1), to: Cal.jToISO(j.jy, j.jm, len) };
			}
		}
		const now = new Date();
		const y = now.getFullYear(), m = now.getMonth() + 1;
		const lastDay = new Date(y, m, 0).getDate();
		return { from: `${y}-${pad2(m)}-01`, to: `${y}-${pad2(m)}-${pad2(lastDay)}` };
	}
	if (range === "custom") {
		return { from: customFrom || null, to: customTo || null };
	}
	return { from: null, to: null };
}

function inDateRange(iso, bounds) {
	if (!iso || !bounds) return true;
	if (bounds.from && iso < bounds.from) return false;
	if (bounds.to && iso > bounds.to) return false;
	return true;
}
const RECURRING_FREQS = ["daily", "weekly", "monthly", "yearly"];

function freqLabel(freq) {
	const map = { daily: "freqDaily", weekly: "freqWeekly", monthly: "freqMonthly", yearly: "freqYearly" };
	return t(map[freq] || "freqMonthly");
}

function labelToFreq(label) {
	const s = String(label || "").trim().toLowerCase();
	const map = {
		daily: "daily", "روزانه": "daily",
		weekly: "weekly", "هفتگی": "weekly",
		monthly: "monthly", "ماهانه": "monthly",
		yearly: "yearly", "سالانه": "yearly"
	};
	return map[s] || "monthly";
}

function recurringPeriodKey(freq, calendar) {
	const iso = todayISO();
	if (freq === "daily") return iso;
	if (freq === "weekly") {
		const d = new Date();
		const weekStart = calendar === "jalali" || CURRENT.locale === "fa" ? 6 : 0;
		const diff = (d.getDay() - weekStart + 7) % 7;
		d.setDate(d.getDate() - diff);
		return "W-" + toISO(d);
	}
	if (freq === "yearly") {
		if (calendar === "jalali") {
			const j = Cal.isoToJ(iso);
			return j ? String(j.jy) : iso.slice(0, 4);
		}
		return iso.slice(0, 4);
	}
	return currentMonthKey(calendar);
}

function isRecurringDueToday(r, calendar) {
	const freq = RECURRING_FREQS.includes(r.frequency) ? r.frequency : "monthly";
	if (r.lastRunMonth === recurringPeriodKey(freq, calendar)) return false;
	const now = new Date();
	if (freq === "daily") return true;
	if (freq === "weekly") return now.getDay() === (Number(r.dayOfWeek) || 0);
	const j = calendar === "jalali" ? Cal.isoToJ(todayISO()) : null;
	const curDay = j ? j.jd : now.getDate();
	const curMonth = j ? j.jm : (now.getMonth() + 1);
	if (freq === "monthly") return curDay === (Number(r.dayOfMonth) || 1);
	if (freq === "yearly") return curMonth === (Number(r.monthOfYear) || 1) && curDay === (Number(r.dayOfMonth) || 1);
	return false;
}

function recurringScheduleLabel(r, calendar) {
	const fa = CURRENT.locale === "fa";
	const freq = RECURRING_FREQS.includes(r.frequency) ? r.frequency : "monthly";
	if (freq === "daily") return freqLabel("daily");
	if (freq === "weekly") return freqLabel("weekly") + " · " + Cal.weekdayName(Number(r.dayOfWeek) || 0);
	if (freq === "yearly") {
		const mName = calendar === "jalali" ? Cal.monthName(Number(r.monthOfYear) || 1) : gregMonthName(Number(r.monthOfYear) || 1);
		return freqLabel("yearly") + " · " + localizeDigits(String(r.dayOfMonth || 1), fa) + " " + mName;
	}
	return freqLabel("monthly") + " · " + (fa ? "روز " : "Day ") + localizeDigits(String(r.dayOfMonth || 1), fa);
}
function formatMonthKey(mKey, calendar) {
	if (!mKey || mKey === "unknown") return "—";
	const m = /^(\d{4})-(\d{2})$/.exec(mKey);
	if (!m) return mKey;
	const y = Number(m[1]), mo = Number(m[2]);
	const fa = CURRENT.locale === "fa";
	if (calendar === "jalali" || y < 1700) {
		return Cal.monthName(mo) + " " + localizeDigits(String(y), fa)
	}
	return gregMonthName(mo) + " " + localizeDigits(String(y), fa)
}

function computeAccountBalances(data) {
	const map = new Map;
	for (const a of data.accounts || []) {
		map.set(a.id, {
			account: a,
			balance: Number(a.initialBalance) || 0,
			inflow: 0,
			outflow: 0,
			txCount: 0
		})
	}
	for (const tx of data.transactions || []) {
		if (tx.type === "income") {
			const ab = map.get(tx.accountId);
			if (ab) {
				ab.balance += tx.amount;
				ab.inflow += tx.amount;
				ab.txCount += 1
			}
		} else if (tx.type === "expense") {
			const ab = map.get(tx.accountId);
			if (ab) {
				ab.balance -= tx.amount;
				ab.outflow += tx.amount;
				ab.txCount += 1
			}
		} else if (tx.type === "transfer") {
			const fromB = map.get(tx.accountId);
			const toB = map.get(tx.toAccountId);
			if (fromB) {
				fromB.balance -= tx.amount;
				fromB.outflow += tx.amount;
				fromB.txCount += 1
			}
			if (toB) {
				toB.balance += tx.amount;
				toB.inflow += tx.amount;
				toB.txCount += 1
			}
		} else if (tx.type === "payment_received" && tx.accountId) {
			const ab = map.get(tx.accountId);
			if (ab) {
				ab.balance += tx.amount;
				ab.inflow += tx.amount;
				ab.txCount += 1
			}
		} else if (tx.type === "payment_made" && tx.accountId) {
			const ab = map.get(tx.accountId);
			if (ab) {
				ab.balance -= tx.amount;
				ab.outflow += tx.amount;
				ab.txCount += 1
			}
		} else if (tx.type === "receivable" && tx.accountId) {
			const ab = map.get(tx.accountId);
			if (ab) {
				ab.balance -= tx.amount;
				ab.outflow += tx.amount;
				ab.txCount += 1
			}
		} else if (tx.type === "debt" && tx.accountId) {
			const ab = map.get(tx.accountId);
			if (ab) {
				ab.balance += tx.amount;
				ab.inflow += tx.amount;
				ab.txCount += 1
			}
		}
	}
	return map
}

function computeFinanceStats(data, calendar, accountBalances) {
	const curMonth = currentMonthKey(calendar);
	let totalBalance = 0;
	for (const ab of accountBalances.values()) totalBalance += ab.balance;
	let monthIncome = 0, monthExpense = 0, monthTxCount = 0;
	const spentByCat = new Map;
	for (const tx of data.transactions || []) {
		if (!isFinanceType(tx.type)) continue;
		if (monthKeyForISO(tx.date, calendar) !== curMonth) continue;
		monthTxCount += 1;
		if (tx.type === "income") monthIncome += tx.amount;
		else if (tx.type === "expense") {
			monthExpense += tx.amount;
			const cat = tx.category || "";
			if (cat) spentByCat.set(cat, (spentByCat.get(cat) || 0) + tx.amount)
		}
	}
	const monthNet = monthIncome - monthExpense;
	const savingsRate = monthIncome > 0 ? Math.max(-100, Math.min(100, (monthIncome - monthExpense) / monthIncome * 100)) : 0;
	let dayOfMonth = 1;
	if (calendar === "jalali") {
		const j = Cal.isoToJ(todayISO());
		dayOfMonth = j ? Math.max(1, j.jd) : 1
	} else {
		dayOfMonth = Math.max(1, new Date().getDate())
	}
	const dailyAvgExpense = monthExpense / dayOfMonth;
	const budgetUsage = [];
	for (const b of data.budgets || []) {
		const spent = spentByCat.get(b.category) || 0;
		const pct = b.limit > 0 ? spent / b.limit * 100 : 0;
		budgetUsage.push({
			budget: b,
			spent,
			remaining: b.limit - spent,
			pct
		})
	}
	budgetUsage.sort((a, b) => b.pct - a.pct);
	return {
		curMonth,
		totalBalance,
		monthIncome,
		monthExpense,
		monthNet,
		savingsRate,
		dailyAvgExpense,
		monthTxCount,
		accountsCount: (data.accounts || []).length,
		budgetUsage
	}
}

function computeBalances(data) {
	const map = new Map;
	for (const p of data.people) {
		map.set(p.id, {
			person: p,
			totalReceivable: 0,
			totalDebt: 0,
			totalReceived: 0,
			totalPaid: 0,
			remainingReceivable: 0,
			remainingDebt: 0,
			net: 0,
			txCount: 0,
			lastActivity: 0
		})
	}
	for (const tx of data.transactions) {
		if (!tx.personId) continue;
		const b = map.get(tx.personId);
		if (!b) continue;
		if (!isDebtType(tx.type)) continue;
		b.txCount += 1;
		b.lastActivity = Math.max(b.lastActivity, tx.createdAt);
		switch (tx.type) {
			case "receivable":
				b.totalReceivable += tx.amount;
				break;
			case "debt":
				b.totalDebt += tx.amount;
				break;
			case "payment_received":
				b.totalReceived += tx.amount;
				break;
			case "payment_made":
				b.totalPaid += tx.amount;
				break
		}
	}
	for (const b of map.values()) {
		b.remainingReceivable = b.totalReceivable - b.totalReceived;
		b.remainingDebt = b.totalDebt - b.totalPaid;
		b.net = b.remainingReceivable - b.remainingDebt
	}
	return map
}

function allocate(originList, paymentList) {
	const origins = [...originList].sort(chronological);
	const payments = [...paymentList].sort(chronological);
	const open = new Map(origins.map(o => [o.id, o.amount]));
	const allocated = new Map;
	const give = (id, v) => allocated.set(id, (allocated.get(id) || 0) + v);
	const queue = [];
	for (const p of payments) {
		let rest = p.amount;
		if (p.linkedTo && open.has(p.linkedTo)) {
			const take = Math.min(open.get(p.linkedTo), rest);
			if (take > 0) {
				open.set(p.linkedTo, open.get(p.linkedTo) - take);
				give(p.linkedTo, take);
				rest -= take
			}
		}
		if (rest > EPS) queue.push(rest)
	}
	let qi = 0;
	for (const o of origins) {
		let need = open.get(o.id);
		while (need > EPS && qi < queue.length) {
			const take = Math.min(queue[qi], need);
			queue[qi] -= take;
			need -= take;
			give(o.id, take);
			if (queue[qi] <= EPS) qi += 1
		}
		open.set(o.id, need)
	}
	return allocated
}

function dueInfoFor(dueDate, today, soonDays) {
	if (!dueDate) return null;
	const days = diffDays(today, dueDate);
	const nStr = n => localizeDigits(String(n), CURRENT.locale === "fa");
	if (days < 0) return {
		kind: "overdue",
		days,
		label: days === -1 ? t("dueOverdue1") : t("dueOverdueN", {
			n: nStr(-days)
		})
	};
	if (days === 0) return {
		kind: "today",
		days,
		label: t("dueToday")
	};
	if (days === 1) return {
		kind: "soon",
		days,
		label: t("dueTomorrow")
	};
	if (days <= soonDays) return {
		kind: "soon",
		days,
		label: t("dueInN", {
			n: nStr(days)
		})
	};
	return {
		kind: "future",
		days,
		label: ""
	}
}

function computeTxStates(data, today, soonDays) {
	const states = new Map;
	const groups = new Map;
	const groupOf = key => {
		let g = groups.get(key);
		if (!g) {
			g = {
				origins: [],
				payments: []
			};
			groups.set(key, g)
		}
		return g
	};
	for (const tx of data.transactions)
		if (isOrigin(tx)) groupOf(tx.personId + "|" + tx.type).origins.push(tx);
	for (const tx of data.transactions) {
		if (tx.type === "payment_received") groupOf(tx.personId + "|receivable").payments.push(tx);
		else if (tx.type === "payment_made") groupOf(tx.personId + "|debt").payments.push(tx)
	}
	for (const g of groups.values()) {
		const alloc = allocate(g.origins, g.payments);
		for (const o of g.origins) {
			const allocAmt = alloc.get(o.id) || 0;
			const remaining = Math.round((o.amount - allocAmt) * 100) / 100;
			const status = remaining <= EPS ? "settled" : allocAmt > EPS ? "partial" : "open";
			const due = status === "settled" ? null : dueInfoFor(o.dueDate, today, soonDays);
			states.set(o.id, {
				allocated: allocAmt,
				remaining,
				status,
				due
			})
		}
	}
	return states
}

function computeLedger(data, today, dueSoonDays, calendar) {
	const balances = computeBalances(data);
	const states = computeTxStates(data, today, dueSoonDays);
	const accountBalances = computeAccountBalances(data);
	const finance = computeFinanceStats(data, calendar || "gregorian", accountBalances);
	const stats = {
		totalReceivables: 0,
		totalDebts: 0,
		net: 0,
		netWorth: 0,
		peopleCount: 0,
		unpaidCount: 0,
		settledCount: 0,
		overdueCount: 0,
		dueSoonCount: 0
	};
	for (const b of balances.values()) {
		if (b.txCount > 0) stats.peopleCount += 1;
		stats.totalReceivables += b.remainingReceivable;
		stats.totalDebts += b.remainingDebt;
		if (b.remainingReceivable > EPS || b.remainingDebt > EPS) stats.unpaidCount += 1;
		else if (b.txCount > 0) stats.settledCount += 1
	}
	stats.net = stats.totalReceivables - stats.totalDebts;
	stats.netWorth = finance.totalBalance + stats.net;
	const names = new Map(data.people.map(p => [p.id, p.name]));
	const attention = [];
	for (const tx of data.transactions) {
		const st = states.get(tx.id);
		if (!st || !st.due) continue;
		const k = st.due.kind;
		if (k === "overdue") stats.overdueCount += 1;
		else if (k === "today" || k === "soon") stats.dueSoonCount += 1;
		if (k !== "future") attention.push({
			tx,
			personName: names.get(tx.personId) || "?",
			due: st.due,
			remaining: st.remaining
		})
	}
	attention.sort((a, b) => a.due.days - b.due.days || a.tx.date.localeCompare(b.tx.date));
	return {
		balances,
		accountBalances,
		finance,
		states,
		stats,
		attention
	}
}

function emptyData() {
	return {
		version: DATA_VERSION,
		accounts: [],
		budgets: [],
		recurring: [],
		people: [],
		transactions: []
	}
}

function optString(v) {
	const s = typeof v === "string" ? v.trim() : "";
	return s || undefined
}

function toNum(v, fallback) {
	const n = typeof v === "number" ? v : Number(v);
	return Number.isFinite(n) ? n : fallback
}

function sanitizeData(raw) {
	const src = raw && typeof raw === "object" ? raw : {};
	const data = emptyData();
	const seenAcc = new Set;
	for (const a of Array.isArray(src.accounts) ? src.accounts : []) {
		if (!a || typeof a !== "object") continue;
		const id = optString(a.id) || randomId("a");
		if (seenAcc.has(id)) continue;
		seenAcc.add(id);
		data.accounts.push({
			id,
			name: optString(a.name) || "?",
			type: ACCOUNT_TYPES.includes(a.type) ? a.type : "bank",
			initialBalance: toNum(a.initialBalance, 0),
			isDefault: Boolean(a.isDefault),
			note: optString(a.note),
			createdAt: toNum(a.createdAt, Date.now()),
			updatedAt: toNum(a.updatedAt, Date.now())
		})
	}
	const seenBud = new Set;
	for (const b of Array.isArray(src.budgets) ? src.budgets : []) {
		if (!b || typeof b !== "object") continue;
		const category = optString(b.category);
		const limit = toNum(b.limit, NaN);
		if (!category || !Number.isFinite(limit) || limit <= 0) continue;
		const id = optString(b.id) || randomId("b");
		if (seenBud.has(id)) continue;
		seenBud.add(id);
		data.budgets.push({
			id,
			category,
			limit: Math.abs(limit)
		})
	}
	const seenRec = new Set;
	for (const r of Array.isArray(src.recurring) ? src.recurring : []) {
		if (!r || typeof r !== "object") continue;
		const name = optString(r.name);
		const type = VALID_TYPES.includes(r.type) ? r.type : "expense";
		const amount = toNum(r.amount, NaN);
		if (!name || !Number.isFinite(amount) || amount <= 0) continue;
		const id = optString(r.id) || randomId("r");
		if (seenRec.has(id)) continue;
		seenRec.add(id);
		const day = Math.max(1, Math.min(31, Math.round(toNum(r.dayOfMonth, 1))));
		data.recurring.push({
			id,
			name,
			type,
			amount: Math.abs(amount),
			dayOfMonth: day,
			accountId: optString(r.accountId),
			toAccountId: optString(r.toAccountId),
			personId: optString(r.personId),
			category: optString(r.category),			description: optString(r.description),
			lastRunMonth: optString(r.lastRunMonth)
		})
	}
	const seen = new Set;
	for (const p of Array.isArray(src.people) ? src.people : []) {
		if (!p || typeof p !== "object") continue;
		const id = optString(p.id) || randomId("p");
		if (seen.has(id)) continue;
		seen.add(id);
		data.people.push({
			id,
			name: optString(p.name) || "?",
			phone: optString(p.phone),
			email: optString(p.email),
			tags: Array.isArray(p.tags) ? p.tags.map(x => String(x).trim()).filter(Boolean) : typeof p.tags === "string" ? p.tags.split(/[,،\n]+/).map(x => x.trim()).filter(Boolean) : [],
			note: optString(p.note),
			createdAt: toNum(p.createdAt, Date.now()),
			updatedAt: toNum(p.updatedAt, Date.now())
		})
	}
	for (const tx of Array.isArray(src.transactions) ? src.transactions : []) {
		if (!tx || typeof tx !== "object") continue;
		const type = VALID_TYPES.includes(tx.type) ? tx.type : null;
		const amount = toNum(tx.amount, NaN);
		if (!type || !Number.isFinite(amount) || amount < 0) continue;
		const origin = type === "receivable" || type === "debt";
		data.transactions.push({
			id: optString(tx.id) || randomId("t"),
			personId: optString(tx.personId) || "",
			accountId: optString(tx.accountId),
			toAccountId: type === "transfer" ? optString(tx.toAccountId) : undefined,
			type,
			amount: Math.abs(amount),
			date: ISO_RE.test(tx.date || "") ? tx.date : todayISO(),
			description: optString(tx.description),
			category: optString(tx.category),
			dueDate: origin && ISO_RE.test(tx.dueDate || "") ? tx.dueDate : undefined,
			linkedTo: origin ? undefined : optString(tx.linkedTo),
			createdAt: toNum(tx.createdAt, Date.now()),
			updatedAt: toNum(tx.updatedAt, Date.now())
		})
	}
	return data
}

function cleanNumber(s) {
	const n = normalizeDigits(String(s || "")).replace(/[,٬\s]/g, "").replace(/٫/g, ".").replace(/−/g, "-");
	const v = Number(n);
	return Number.isFinite(v) ? v : 0
}

function parseTable(lines, startIdx) {
	let i = startIdx;
	while (i < lines.length && !lines[i].trim().startsWith("|")) {
		if (/^##\s+/.test(lines[i])) return { rows: [], endIdx: i };
		i++
	}
	if (i >= lines.length) return {
		rows: [],
		endIdx: startIdx
	};
	const headers = lines[i].trim().split(/(?<!\\)\|/).slice(1, -1).map(h => h.trim());
	i++;
	if (i < lines.length && /^\|[\s\-:|]+\|$/.test(lines[i].trim())) i++;
	const rows = [];
	while (i < lines.length && lines[i].trim().startsWith("|")) {
		const cells = lines[i].trim().split(/(?<!\\)\|/).slice(1, -1).map(c => c.replace(/\\\|/g, "|").trim());
		const obj = {};
		headers.forEach((h, idx) => {
			obj[h] = cells[idx] || ""
		});
		rows.push(obj);
		i++
	}
	return {
		rows,
		endIdx: i
	}
}

function labelToType(label) {
	const s = String(label || "").trim().toLowerCase();
	const map = {
		"هزینه": "expense",
		expense: "expense",
		"درآمد": "income",
		"درآمد / واریز": "income",
		"واریز": "income",
		income: "income",
		"انتقال وجه": "transfer",
		"انتقال داخلی": "transfer",
		"انتقال بین حساب‌ها": "transfer",
		"انتقال": "transfer",
		"internal transfer": "transfer",
		transfer: "transfer",
		"طلب": "receivable",
		receivable: "receivable",
		"بدهی": "debt",
		debt: "debt",
		"دریافت": "payment_received",
		"دریافت شد": "payment_received",
		"payment received": "payment_received",
		payment_received: "payment_received",
		"پرداخت": "payment_made",
		"پرداخت شد": "payment_made",
		"payment made": "payment_made",
		payment_made: "payment_made"
	};
	return map[s] || null
}
function parseDateString(s, calendar) {
	if (!s || s === "—") return null;
	const raw = normalizeDigits(String(s).trim()).replace(/[\u200e\u200f\u061c]/g, "");
	// Prefer the canonical Gregorian date embedded in notes created by this plugin.
	// This keeps the exact day stable when the display calendar is changed.
	const canonical = /<!--\s*PA-ISO:(\d{4}-\d{2}-\d{2})\s*-->/.exec(raw);
	if (canonical) {
		const iso = canonical[1];
		const p = gregParts(iso);
		if (p && gregorianAdapter.monthLen(p.y, p.m) >= p.d) return iso;
		return null;
	}
	const cleaned = raw.replace(/<!--.*?-->/g, "").trim();
	let y, m, d, kind = calendar;
	const numeric = /^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/.exec(cleaned);
	if (numeric) {
		[y, m, d] = numeric.slice(1).map(Number);
		// The year identifies stored Gregorian vs Jalali numeric dates after calendar changes.
		kind = y >= 1700 ? "gregorian" : "jalali";
	} else {
		const named = /^(\d{1,2})\s+(.+?)\s+(\d{4})$/.exec(cleaned);
		if (!named) return null;
		d = Number(named[1]); y = Number(named[3]);
		const name = named[2].toLowerCase();
		const groups = [[JALALI_MONTHS_FA, "jalali"], [JALALI_MONTHS_EN, "jalali"],
			[GREG_MONTHS_FA, "gregorian"], [GREG_MONTHS_EN, "gregorian"]];
		for (const [names, type] of groups) {
			const index = names.findIndex(n => n.toLowerCase() === name || (type === "gregorian" && n.slice(0, 3).toLowerCase() === name));
			if (index >= 0) { m = index + 1; kind = type; break; }
		}
		if (!m) return null;
	}
	try {
		const A = kind === "jalali" ? jalaliAdapter : gregorianAdapter;
		if (y < 1 || m < 1 || m > 12 || d < 1 || d > A.monthLen(y, m)) return null;
		const iso = A.toISO({y, m, d});
		const back = A.fromISO(iso);
		return back && back.y === y && back.m === m && back.d === d ? iso : null;
	} catch (_) { return null; }
}

function parsePeopleDetails(lines, startIdx, endIdx) {
	const people = [];
	const byName = new Map;
	let i = startIdx + 1;
	while (i < endIdx && !lines[i].trim().startsWith("|")) {
		if (/^##\s+/.test(lines[i])) return {
			people,
			byName
		};
		i++
	}
	if (i >= endIdx) return {
		people,
		byName
	};
	const headerCells = lines[i].trim().split(/(?<!\\)\|/).slice(1, -1).map(h => h.trim());
	i++;
	if (i < endIdx && /^\|[\s\-:|]+\|$/.test(lines[i].trim())) i++;
	const idxOf = candidates => {
		for (let k = 0; k < headerCells.length; k++) {
			const h = headerCells[k].trim().toLowerCase();
			for (const c of candidates) {
				if (h === c.toLowerCase()) return k
			}
		}
		return -1
	};
	const iName = idxOf(["نام", "name", "نام *", "name *"]);
	const iPhone = idxOf(["تلفن", "phone"]);
	const iEmail = idxOf(["ایمیل", "email"]);
	const iTags = idxOf(["برچسب‌ها", "tags", "برچسبها"]);
	const iNote = idxOf(["یادداشت", "note"]);
	if (iName < 0) {
		return parsePeopleDetailsLegacy(lines, startIdx, endIdx)
	}
	while (i < endIdx && lines[i].trim().startsWith("|")) {
		const raw = lines[i].trim();
		if (/^\|[\s\-:|]+\|$/.test(raw)) {
			i++;
			continue
		}
		const cells = raw.split("|").slice(1, -1).map(c => c.trim());
		const get = idx => idx >= 0 ? (cells[idx] || "").replace(/\\\|/g, "|").trim() : "";
		const name = get(iName);
		if (name) {
			const tagsRaw = get(iTags);
			const tags = [...tagsRaw.matchAll(/`([^`]+)`/g)].map(m => m[1].trim()).filter(Boolean);
			const noteRaw = get(iNote).replace(/<br\s*\/?>/gi, "\n");
			/* ✅ FIX #2: استفاده از stableTime به‌جای Date.now() برای پایداری بین reloadها */
			const st = stableTime(name);
			const person = {
				id: randomId("p"),
				name,
				phone: get(iPhone) || undefined,
				email: get(iEmail) || undefined,
				tags,
				note: noteRaw || undefined,
				createdAt: st,
				updatedAt: st
			};
			people.push(person);
			byName.set(name, person)
		}
		i++
	}
	return {
		people,
		byName
	}
}

function parsePeopleDetailsLegacy(lines, startIdx, endIdx) {
	const people = [];
	const byName = new Map;
	let i = startIdx + 1;
	let current = null;
	while (i < endIdx) {
		const line = lines[i];
		const h = /^###\s+(.+?)\s*$/.exec(line);
		if (h) {
			const name = h[1].trim();
			if (name) {
				const st = stableTime(name);
				current = {
					id: randomId("p"),
					name,
					phone: undefined,
					email: undefined,
					tags: [],
					note: undefined,
					createdAt: st,
					updatedAt: st
				};
				people.push(current);
				byName.set(name, current)
			}
			i++;
			continue
		}
		if (current) {
			const phoneRe = /^\*\*(?:تلفن|Phone):\*\*\s*(.*)$/i;
			const emailRe = /^\*\*(?:ایمیل|Email):\*\*\s*(.*)$/i;
			const tagsRe = /^\*\*(?:برچسب‌ها|Tags):\*\*\s*(.*)$/i;
			const noteRe = /^\*\*(?:یادداشت|Note):\*\*\s*$/i;
			const mPhone = phoneRe.exec(line);
			if (mPhone) {
				current.phone = mPhone[1].trim() || undefined;
				i++;
				continue
			}
			const mEmail = emailRe.exec(line);
			if (mEmail) {
				current.email = mEmail[1].trim() || undefined;
				i++;
				continue
			}
			const mTags = tagsRe.exec(line);
			if (mTags) {
				current.tags = [...mTags[1].matchAll(/`([^`]+)`/g)].map(m => m[1].trim()).filter(Boolean);
				i++;
				continue
			}
			if (noteRe.test(line)) {
				const buf = [];
				i++;
				while (i < endIdx && /^>\s?/.test(lines[i])) {
					buf.push(lines[i].replace(/^>\s?/, ""));
					i++
				}
				current.note = buf.join("\n").trim() || undefined;
				continue
			}
		}
		i++
	}
	return {
		people,
		byName
	}
}

function escCell(s) {
	return String(s == null ? "" : s).replace(/\|/g, "\\|").replace(/\r?\n/g, "<br>")
}

function ensureByName(list, byName, name, prefix, extra) {
	const n = (name || "").trim();
	if (!n) return null;
	let item = byName.get(n);
	if (!item) {
		item = list.find(x => x.name === n);
		if (!item) {
			const st = stableTime(n);
			item = Object.assign({
				id: randomId(prefix),
				name: n,
				createdAt: st,
				updatedAt: st
			}, extra || {});
			list.push(item)
		}
		byName.set(n, item)
	}
	return item
}

function parseMasterMarkdown(content) {
	const data = emptyData();
	const lines = content.split("\n");
	const sectionBounds = re => {
		const start = lines.findIndex(l => re.test(l));
		if (start < 0) return null;
		let end = lines.length;
		for (let i = start + 1; i < lines.length; i++) {
			if (/^##\s+/.test(lines[i])) {
				end = i;
				break
			}
		}
		return { start, end }
	};
	const accountByName = new Map;
	const personByName = new Map;

	const accB = sectionBounds(/^##\s+حساب‌ها|^##\s+Accounts/i);
	if (accB) {
		const { rows } = parseTable(lines.slice(0, accB.end), accB.start + 1);
		for (const row of rows) {
			const name = (row["نام"] || row["Name"] || row["حساب"] || row["Account"] || "").trim();
			if (!name) continue;
			const type = labelToAccountType(row["نوع حساب"] || row["Account Type"] || row["نوع"] || row["Type"]);
			const initialBalance = cleanNumber(row["موجودی اولیه"] || row["Initial Balance"] || "0");
			const defRaw = (row["پیش‌فرض"] || row["حساب اصلی"] || row["Default"] || "").trim().toLowerCase();
			const isDefault = Boolean(defRaw && defRaw !== "—" && defRaw !== "-" && defRaw !== "false" && defRaw !== "no" && defRaw !== "خیر");
			const note = (row["یادداشت"] || row["Note"] || "").replace(/<br\s*\/?>/gi, "\n").trim() || undefined;
			const st = stableTime("acc:" + name);
			const acc = {
				id: randomId("a"),
				name,
				type,
				initialBalance,
				isDefault,
				note,
				createdAt: st,
				updatedAt: st
			};
			data.accounts.push(acc);
			accountByName.set(name, acc)
		}
	}

	const budB = sectionBounds(/^##\s+بودجه|^##\s+Monthly Budgets|^##\s+Budgets/i);
	if (budB) {
		const { rows } = parseTable(lines.slice(0, budB.end), budB.start + 1);
		for (const row of rows) {
			const cat = (row["دسته"] || row["Category"] || "").trim();
			const limit = cleanNumber(row["سقف ماهانه"] || row["Monthly Limit"] || row["مبلغ"] || row["Limit"]);
			if (!cat || limit <= 0) continue;
			data.budgets.push({
				id: randomId("b"),
				category: cat,
				limit
			})
		}
	}

	const peopleB = sectionBounds(/^##\s+افراد\s*$|^##\s+People\s*$/i);
	if (peopleB) {
		const parsed = parsePeopleDetails(lines, peopleB.start, peopleB.end);
		for (const p of parsed.people) {
			data.people.push(p);
			personByName.set(p.name, p)
		}
	}

	const recB = sectionBounds(/^##\s+تراکنش‌های تکراری|^##\s+Recurring/i);
	if (recB) {
		const { rows } = parseTable(lines.slice(0, recB.end), recB.start + 1);
		for (const row of rows) {
			const name = (row["نام"] || row["Name"] || "").trim();
			const type = labelToType(row["نوع"] || row["Type"]) || "expense";
			const amount = cleanNumber(row["مبلغ"] || row["Amount"]);
			const day = Math.max(1, Math.min(31, Math.round(cleanNumber(row["روز ماه"] || row["Day"] || "1"))));
			if (!name || amount <= 0) continue;
			const accName = (row["حساب"] || row["Account"] || "").trim();
			const toAccName = (row["حساب مقصد"] || row["To Account"] || "").trim();
			const personName = (row["شخص"] || row["Person"] || "").trim();
			const acc = accName ? ensureByName(data.accounts, accountByName, accName, "a", { type: "bank", initialBalance: 0 }) : null;
			const toAcc = toAccName ? ensureByName(data.accounts, accountByName, toAccName, "a", { type: "bank", initialBalance: 0 }) : null;
			const person = personName ? ensureByName(data.people, personByName, personName, "p", { tags: [] }) : null;
			data.recurring.push({
				id: randomId("r"),
				name,
				type,
				amount,
				dayOfMonth: day,
				accountId: acc ? acc.id : undefined,
				toAccountId: toAcc ? toAcc.id : undefined,
				personId: person ? person.id : undefined,
				category: (row["دسته"] || row["Category"] || "").trim() || undefined,
				description: (row["شرح"] || row["Description"] || "").trim() || undefined,
				lastRunMonth: (row["آخرین ثبت"] || row["Last Run"] || "").trim() || undefined
			})
		}
	}

	return { data, accountByName, personByName }
}

function parseMonthTransactions(content, data, personByName, accountByName, calendar) {
	const lines = content.split("\n");
	const txHeader = lines.findIndex(l => /^##\s+تراکنش|^##\s+Transactions/i.test(l));
	const startIdx = txHeader >= 0 ? txHeader + 1 : 0;
	const { rows } = parseTable(lines, startIdx);
	for (const row of rows) {
		const dateRaw = row["تاریخ"] || row["Date"];
		const typeRaw = row["نوع"] || row["Type"];
		const amountRaw = row["مبلغ"] || row["Amount"];
		const personName = (row["شخص"] || row["Person"] || "").trim();
		const accName = (row["حساب"] || row["Account"] || "").trim();
		const toAccName = (row["حساب مقصد"] || row["To Account"] || "").trim();
		const categoryRaw = (row["دسته"] || row["Category"] || "").trim();
		const descRaw = row["شرح"] || row["Description"] || "";
		const dueRaw = row["سررسید"] || row["Due"] || "";
		if (!typeRaw || !amountRaw) continue;
		const type = labelToType(typeRaw);
		if (!type) continue;
		const amount = cleanNumber(amountRaw);
		if (!amount || amount <= 0) continue;
		const dateIso = parseDateString(dateRaw, calendar);
		if (!dateIso) throw new Error((CURRENT.locale === "fa" ? "تاریخ تراکنش نامعتبر است: " : "Invalid transaction date: ") + String(dateRaw || ""));
		if (isDebtType(type) && !personName) continue;
		const person = personName ? ensureByName(data.people, personByName, personName, "p", { tags: [] }) : null;
		const account = accName ? ensureByName(data.accounts, accountByName, accName, "a", { type: "bank", initialBalance: 0 }) : null;
		const toAccount = type === "transfer" && toAccName ? ensureByName(data.accounts, accountByName, toAccName, "a", { type: "bank", initialBalance: 0 }) : null;
		const origin = type === "receivable" || type === "debt";
		const dueIso = origin ? parseDateString(dueRaw, calendar) : null;
		if (origin && dueRaw.trim() && dueRaw.trim() !== "—" && !dueIso) throw new Error("Invalid due date: " + dueRaw);
		const idx = data.transactions.length + 1;
		data.transactions.push({
			id: randomId("t"),
			personId: person ? person.id : "",
			accountId: account ? account.id : undefined,
			toAccountId: toAccount ? toAccount.id : undefined,
			type,
			amount,
			date: dateIso,
			description: descRaw.trim() || undefined,
			category: categoryRaw || undefined,
			dueDate: dueIso || undefined,
			createdAt: idx,
			updatedAt: idx
		})
	}
}

function parseMarkdownData(content, calendar) {
	const { data, accountByName, personByName } = parseMasterMarkdown(content);
	parseMonthTransactions(content, data, personByName, accountByName, calendar);
	return sanitizeData(data)
}

function renderMasterMarkdown(data, fmt) {
	const lines = [];
	const fa = CURRENT.locale === "fa";
	lines.push("> " + (fa ? "⚠️ **این فایل را پاک نکنید!**" : "⚠️ **Do not delete this file!**"));
	lines.push("> " + (fa ? "اطلاعات پایهٔ حساب‌ها، بودجه‌ها، افراد و الگوهای تکراری در این فایل ذخیره می‌شود. تراکنش‌ها به تفکیک ماه در پوشهٔ Transactions قرار دارند." : "Accounts, budgets, people, and recurring templates are stored here. Monthly transactions are saved inside the Transactions folder."));
	lines.push("");
	lines.push("# " + t("appTitle") + " — Master", "");

	const accBalances = computeAccountBalances(data);
	lines.push("## " + t("masterAccountsH"), "");
	if (data.accounts.length) {
		lines.push("| " + [t("fName").replace(" *", ""), t("thTypeAcc"), t("thInitial"), t("thCurrent"), t("thDefault"), t("fNote")].join(" | ") + " |");
		lines.push("|---|---|---:|---:|:---:|---|");
		for (const a of data.accounts) {
			const ab = accBalances.get(a.id);
			const cur = ab ? ab.balance : a.initialBalance;
			lines.push("| " + [escCell(a.name), accountTypeLabel(a.type), fmt.num(a.initialBalance || 0), fmt.num(cur), a.isDefault ? "★" : "", escCell(a.note || "")].join(" | ") + " |")
		}
		lines.push("")
	} else {
		lines.push("> " + t("noAccounts"), "")
	}

	lines.push("## " + t("masterBudgetsH"), "");
	if (data.budgets.length) {
		lines.push("| " + [t("dCategory"), t("thLimit")].join(" | ") + " |");
		lines.push("|---|---:|");
		for (const b of data.budgets) {
			lines.push("| " + [escCell(b.category), fmt.num(b.limit)].join(" | ") + " |")
		}
		lines.push("")
	} else {
		lines.push("> " + t("noBudgets"), "")
	}

	lines.push("## " + t("ledgerPeopleDetailsH"), "");
	if (data.people.length) {
		const hName = t("fName").replace(" *", "") || (fa ? "نام" : "Name");
		lines.push("| " + [hName, t("fPhone"), t("fEmail"), t("fTags"), t("fNote")].join(" | ") + " |");
		lines.push("|---|---|---|---|---|");
		const sorted = [...data.people].sort((a, b) => a.name.localeCompare(b.name));
		for (const p of sorted) {
			const tags = p.tags && p.tags.length ? p.tags.map(x => "`" + x + "`").join(" ") : "";
			lines.push("| " + [escCell(p.name), escCell(p.phone || ""), escCell(p.email || ""), tags, escCell(p.note || "")].join(" | ") + " |")
		}
		lines.push("")
	} else {
		lines.push("> " + (fa ? "هنوز شخصی ثبت نشده است." : "No people recorded yet."), "")
	}

	lines.push("## " + t("masterRecurringH"), "");
	if (data.recurring.length) {
		const accMap = new Map(data.accounts.map(a => [a.id, a.name]));
		const pMap = new Map(data.people.map(p => [p.id, p.name]));
		const hLast = fa ? "آخرین ثبت" : "Last Run";
		lines.push("| " + [t("fName").replace(" *", ""), t("thType"), t("thAmount"), t("thDay"), t("thAccount"), t("thToAccount"), t("thPerson"), t("dCategory"), t("dDesc"), hLast].join(" | ") + " |");
		lines.push("|---|---|---:|---:|---|---|---|---|---|---|");
		for (const r of data.recurring) {
			lines.push("| " + [
				escCell(r.name),
				typeLabel(r.type),
				fmt.num(r.amount),
				String(r.dayOfMonth),
				escCell(accMap.get(r.accountId) || ""),
				escCell(accMap.get(r.toAccountId) || ""),
				escCell(pMap.get(r.personId) || ""),
				escCell(r.category || ""),
				escCell(r.description || ""),
				escCell(r.lastRunMonth || "")
			].join(" | ") + " |")
		}
		lines.push("")
	} else {
		lines.push("> " + t("noRecurring"), "")
	}

	return lines.join("\n")
}

function renderMonthMarkdown(mKey, txs, data, fmt, calendar) {
	const lines = [];
	const fa = CURRENT.locale === "fa";
	let income = 0, expense = 0, receivable = 0, debt = 0;
	for (const tx of txs) {
		if (tx.type === "income") income += tx.amount;
		else if (tx.type === "expense") expense += tx.amount;
		else if (tx.type === "receivable") receivable += tx.amount;
		else if (tx.type === "debt") debt += tx.amount
	}
	lines.push("---");
	lines.push("month: \"" + mKey + "\"");
	lines.push("income: " + income);
	lines.push("expense: " + expense);
	lines.push("receivable: " + receivable);
	lines.push("debt: " + debt);
	lines.push("tx_count: " + txs.length);
	lines.push("---");
	lines.push("");
	lines.push("# " + t("appTitle") + " — " + formatMonthKey(mKey, calendar), "");
	const summaryParts = [];
	if (income > 0 || expense > 0) {
		summaryParts.push((fa ? "درآمد: " : "Income: ") + fmt.amount(income));
		summaryParts.push((fa ? "هزینه: " : "Expense: ") + fmt.amount(expense))
	}
	if (receivable > 0 || debt > 0) {
		summaryParts.push((fa ? "طلب: " : "Receivable: ") + fmt.amount(receivable));
		summaryParts.push((fa ? "بدهی: " : "Debt: ") + fmt.amount(debt))
	}
	if (summaryParts.length) lines.push("> " + summaryParts.join("  •  "), "");

	lines.push("## " + t("ledgerTxH"), "");
	lines.push("| " + [t("thDate"), t("thType"), t("thAmount"), t("thAccount"), t("thToAccount"), t("thPerson"), t("dCategory"), t("dDesc"), t("dDue")].join(" | ") + " |");
	lines.push("|---|---|---:|---|---|---|---|---|---|");
	const sorted = [...txs].sort((a, b) => a.date.localeCompare(b.date) || a.createdAt - b.createdAt);
	const nameOf = new Map(data.people.map(p => [p.id, p.name]));
	const accOf = new Map(data.accounts.map(a => [a.id, a.name]));
	for (const tx of sorted) {
		const dateStr = fmt.dateForNote(tx.date) + "<!--PA-ISO:" + tx.date + "-->";
		const dueStr = tx.dueDate ? fmt.dateForNote(tx.dueDate) + "<!--PA-ISO:" + tx.dueDate + "-->" : "";
		const desc = (tx.description || "").replace(/\|/g, "\\|").replace(/\n/g, " ");
		const cat = (tx.category || "").replace(/\|/g, "\\|").replace(/\n/g, " ");
		lines.push("| " + [
			dateStr,
			typeLabel(tx.type),
			fmt.num(tx.amount),
			escCell(accOf.get(tx.accountId) || ""),
			escCell(accOf.get(tx.toAccountId) || ""),
			escCell(nameOf.get(tx.personId) || ""),
			cat,
			desc,
			dueStr
		].join(" | ") + " |")
	}
	lines.push("");
	return lines.join("\n")
}

class PluginDataStore {
	constructor(app, getSettings, fmt, plugin) {
		this.app = app;
		this.getSettings = getSettings;
		this.fmt = fmt;
		this.plugin = plugin;
		this._migratedFromLegacy = false
	}
	get settings() {
		return this.getSettings()
	}
	get calendar() {
		return this.settings.calendar || "gregorian"
	}
	folderPath() {
		return normalizePath((this.settings.dataFolder || "").trim() || DEFAULT_DATA_FOLDER)
	}
	masterPath() {
		return normalizePath(this.folderPath() + "/Master.md")
	}
	txFolderPath() {
		return normalizePath(this.folderPath() + "/Transactions")
	}
	monthFilePath(mKey) {
		return normalizePath(this.txFolderPath() + "/" + mKey + ".md")
	}
	filePath() {
		return this.masterPath()
	}
	legacyFilePath() {
		return normalizePath((this.settings.filePath || "").trim() || DEFAULT_FILE_PATH)
	}
	async ensureFolder(path) {
		const norm = normalizePath(path);
		const parts = norm.split("/").filter(Boolean);
		let cur = "";
		for (const part of parts) {
			cur = cur ? cur + "/" + part : part;
			const existing = this.app.vault.getAbstractFileByPath(cur);
			if (!existing) {
				try {
					await this.app.vault.createFolder(cur)
				} catch (e) {}
			}
		}
	}
	async writeFile(path, content) {
		const file = this.app.vault.getAbstractFileByPath(path);
		if (file instanceof TFile) {
			await this.app.vault.modify(file, content)
		} else if (!file) {
			await this.app.vault.create(path, content)
		}
	}
	async load() {
		const masterFile = this.app.vault.getAbstractFileByPath(this.masterPath());
		const txFolder = this.app.vault.getAbstractFileByPath(this.txFolderPath());
		const hasNewStructure = (masterFile instanceof TFile) || (txFolder instanceof TFolder);

		if (!hasNewStructure) {
			const legacy = this.app.vault.getAbstractFileByPath(this.legacyFilePath());
			if (legacy instanceof TFile) {
				const content = await this.app.vault.read(legacy);
				const data = parseMarkdownData(content, this.calendar);
				if (data.people.length || data.transactions.length) {
					await this.save(data, { full: true });
					if (!this._migratedFromLegacy) {
						this._migratedFromLegacy = true;
						new Notice(t("migrateOldFileDesc"), 8000)
					}
				}
				return data
			}
			return emptyData()
		}

		let parsed = { data: emptyData(), accountByName: new Map, personByName: new Map };
		if (masterFile instanceof TFile) {
			const content = await this.app.vault.read(masterFile);
			parsed = parseMasterMarkdown(content)
		}
		const { data, accountByName, personByName } = parsed;
		if (txFolder instanceof TFolder) {
			const mdFiles = txFolder.children
				.filter(f => f instanceof TFile && f.extension === "md")
				.sort((a, b) => a.name.localeCompare(b.name));
			for (const mf of mdFiles) {
				const content = await this.app.vault.read(mf);
				parseMonthTransactions(content, data, personByName, accountByName, this.calendar)
			}
		}
		return sanitizeData(data)
	}
	async save(data, opts) {
		const o = opts || {};
		await this.ensureFolder(this.folderPath());
		await this.ensureFolder(this.txFolderPath());
		if (o.saveMaster !== false) {
			const masterBody = renderMasterMarkdown(data, this.fmt);
			await this.writeFile(this.masterPath(), masterBody)
		}
		const byMonth = new Map;
		for (const tx of data.transactions) {
			const mk = monthKeyForISO(tx.date, this.calendar);
			if (!byMonth.has(mk)) byMonth.set(mk, []);
			byMonth.get(mk).push(tx)
		}
		if (o.dirtyMonths && o.dirtyMonths.size && !o.full) {
			for (const mk of o.dirtyMonths) {
				const list = byMonth.get(mk) || [];
				const path = this.monthFilePath(mk);
				if (list.length === 0) {
					const existing = this.app.vault.getAbstractFileByPath(path);
					if (existing instanceof TFile) await this.app.vault.delete(existing)
				} else {
					const body = renderMonthMarkdown(mk, list, data, this.fmt, this.calendar);
					await this.writeFile(path, body)
				}
			}
		} else {
			for (const [mk, list] of byMonth.entries()) {
				const body = renderMonthMarkdown(mk, list, data, this.fmt, this.calendar);
				await this.writeFile(this.monthFilePath(mk), body)
			}
			const txFolder = this.app.vault.getAbstractFileByPath(this.txFolderPath());
			if (txFolder instanceof TFolder) {
				for (const f of [...txFolder.children]) {
					if (!(f instanceof TFile) || f.extension !== "md") continue;
					if (!byMonth.has(f.basename)) {
						await this.app.vault.delete(f)
					}
				}
			}
		}
	}
	async writeReadableNote(data) {
		await this.save(data, { full: true })
	}
}

function getDefaultAccount(data) {
	const list = data && data.accounts || [];
	return list.find(a => a.isDefault) || list[0] || null
}

function sortedAccounts(list) {
	return [...(list || [])].sort((a, b) => (b.isDefault ? 1 : 0) - (a.isDefault ? 1 : 0))
}

function setDefaultAccount(data, id) {
	for (const a of data.accounts || []) a.isDefault = (a.id === id)
}

function addAccount(data, input) {
	const now = Date.now();
	const makeDef = Boolean(input.isDefault) || (data.accounts || []).length === 0;
	if (makeDef) {
		for (const x of data.accounts || []) x.isDefault = false
	}
	const acc = {
		id: randomId("a"),
		name: input.name.trim(),
		type: ACCOUNT_TYPES.includes(input.type) ? input.type : "bank",
		initialBalance: Number(input.initialBalance) || 0,
		isDefault: makeDef,
		note: (input.note || "").trim() || undefined,
		createdAt: now,
		updatedAt: now
	};
	data.accounts.push(acc);
	return acc
}

function updateAccount(data, id, patch) {
	const a = data.accounts.find(x => x.id === id);
	if (!a) return;
	if (patch.name !== undefined && patch.name.trim()) a.name = patch.name.trim();
	if (patch.type !== undefined && ACCOUNT_TYPES.includes(patch.type)) a.type = patch.type;
	if (patch.initialBalance !== undefined && Number.isFinite(Number(patch.initialBalance))) a.initialBalance = Number(patch.initialBalance);
	if (patch.isDefault === true) {
		for (const x of data.accounts || []) x.isDefault = (x.id === id)
	} else if (patch.isDefault === false) {
		a.isDefault = false
	}
	if (patch.note !== undefined) a.note = (patch.note || "").trim() || undefined;
	a.updatedAt = Date.now()
}

function deleteAccount(data, id) {
	data.accounts = data.accounts.filter(a => a.id !== id);
	for (const tx of data.transactions) {
		if (tx.accountId === id) tx.accountId = undefined;
		if (tx.toAccountId === id) tx.toAccountId = undefined
	}
}

function addBudget(data, input) {
	const existing = data.budgets.find(b => b.category === input.category);
	if (existing) {
		existing.limit = Math.abs(Number(input.limit));
		return existing
	}
	const b = {
		id: randomId("b"),
		category: input.category.trim(),
		limit: Math.abs(Number(input.limit))
	};
	data.budgets.push(b);
	return b
}

function updateBudget(data, id, patch) {
	const b = data.budgets.find(x => x.id === id);
	if (!b) return;
	if (patch.category) b.category = patch.category.trim();
	if (patch.limit !== undefined && Number.isFinite(Number(patch.limit)) && Number(patch.limit) > 0) b.limit = Math.abs(Number(patch.limit))
}

function deleteBudget(data, id) {
	data.budgets = data.budgets.filter(b => b.id !== id)
}

function addRecurring(data, input) {
	const r = {
		id: randomId("r"),
		name: input.name.trim(),
		type: VALID_TYPES.includes(input.type) ? input.type : "expense",
		amount: Math.abs(Number(input.amount)),
		dayOfMonth: Math.max(1, Math.min(31, Math.round(Number(input.dayOfMonth) || 1))),
		accountId: input.accountId || undefined,
		toAccountId: input.type === "transfer" ? input.toAccountId || undefined : undefined,
		personId: input.personId || undefined,
		category: (input.category || "").trim() || undefined,
		description: (input.description || "").trim() || undefined,
		lastRunMonth: input.lastRunMonth || undefined
	};
	data.recurring.push(r);
	return r
}

function updateRecurring(data, id, patch) {
	const r = data.recurring.find(x => x.id === id);
	if (!r) return;
	if (patch.name !== undefined && patch.name.trim()) r.name = patch.name.trim();
	if (patch.type && VALID_TYPES.includes(patch.type)) r.type = patch.type;
	if (patch.amount !== undefined && Number.isFinite(Number(patch.amount))) r.amount = Math.abs(Number(patch.amount));
	if (patch.dayOfMonth !== undefined) r.dayOfMonth = Math.max(1, Math.min(31, Math.round(Number(patch.dayOfMonth) || 1)));
	if (patch.accountId !== undefined) r.accountId = patch.accountId || undefined;
	if (patch.toAccountId !== undefined) r.toAccountId = r.type === "transfer" ? patch.toAccountId || undefined : undefined;
	if (patch.personId !== undefined) r.personId = patch.personId || undefined;
	if (patch.category !== undefined) r.category = (patch.category || "").trim() || undefined;
	if (patch.description !== undefined) r.description = (patch.description || "").trim() || undefined;
	if (patch.lastRunMonth !== undefined) r.lastRunMonth = patch.lastRunMonth || undefined
}

function deleteRecurring(data, id) {
	data.recurring = data.recurring.filter(r => r.id !== id)
}

function addPerson(data, input) {
	const now = Date.now();
	const person = {
		id: randomId("p"),
		name: input.name.trim(),
		phone: (input.phone || "").trim() || undefined,
		email: (input.email || "").trim() || undefined,
		tags: Array.isArray(input.tags) ? input.tags.map(x => String(x).trim()).filter(Boolean) : [],
		note: (input.note || "").trim() || undefined,
		createdAt: now,
		updatedAt: now
	};
	data.people.push(person);
	return person
}

function findPersonByName(data, name) {
	const q = name.trim().toLowerCase();
	return data.people.find(p => p.name.trim().toLowerCase() === q)
}

function updatePerson(data, id, patch) {
	const p = data.people.find(x => x.id === id);
	if (!p) return;
	if (patch.name !== undefined && patch.name.trim()) p.name = patch.name.trim();
	if (patch.phone !== undefined) p.phone = (patch.phone || "").trim() || undefined;
	if (patch.email !== undefined) p.email = (patch.email || "").trim() || undefined;
	if (patch.tags !== undefined) {
		p.tags = Array.isArray(patch.tags) ? patch.tags.map(x => String(x).trim()).filter(Boolean) : []
	}
	if (patch.note !== undefined) p.note = (patch.note || "").trim() || undefined;
	p.updatedAt = Date.now()
}

function deletePerson(data, id) {
	data.people = data.people.filter(p => p.id !== id);
	data.transactions = data.transactions.filter(tx => tx.personId !== id)
}

function addTransaction(data, input) {
	const origin = input.type === "receivable" || input.type === "debt";
	const tx = {
		id: randomId("t"),
		personId: input.personId || "",
		accountId: input.accountId || undefined,
		toAccountId: input.type === "transfer" ? input.toAccountId || undefined : undefined,
		type: input.type,
		amount: Math.abs(input.amount),
		date: ISO_RE.test(input.date || "") ? input.date : todayISO(),
		description: (input.description || "").trim() || undefined,
		category: (input.category || "").trim() || undefined,
		dueDate: origin && ISO_RE.test(input.dueDate || "") ? input.dueDate : undefined,
		linkedTo: origin ? undefined : input.linkedTo || undefined,
		createdAt: Date.now(),
		updatedAt: Date.now()
	};
	data.transactions.push(tx);
	return tx
}

function updateTransaction(data, id, patch) {
	const tx = data.transactions.find(x => x.id === id);
	if (!tx) return;
	if (patch.type) tx.type = patch.type;
	if (patch.amount !== undefined && Number.isFinite(patch.amount)) tx.amount = Math.abs(patch.amount);
	if (patch.date && ISO_RE.test(patch.date)) tx.date = patch.date;
	if (patch.description !== undefined) tx.description = (patch.description || "").trim() || undefined;
	if (patch.category !== undefined) tx.category = (patch.category || "").trim() || undefined;
	if (patch.personId !== undefined) tx.personId = patch.personId || "";
	if (patch.accountId !== undefined) tx.accountId = patch.accountId || undefined;
	if (patch.toAccountId !== undefined) tx.toAccountId = tx.type === "transfer" ? patch.toAccountId || undefined : undefined;
	const origin = tx.type === "receivable" || tx.type === "debt";
	if (!origin) {
		tx.dueDate = undefined;
		if (patch.linkedTo !== undefined) tx.linkedTo = patch.linkedTo || undefined
	} else {
		tx.linkedTo = undefined;
		if (patch.dueDate !== undefined) {
			tx.dueDate = patch.dueDate && ISO_RE.test(patch.dueDate) ? patch.dueDate : undefined
		}
	}
	tx.updatedAt = Date.now()
}

function deleteTransaction(data, id) {
	data.transactions = data.transactions.filter(tx => tx.id !== id);
	for (const tx of data.transactions)
		if (tx.linkedTo === id) tx.linkedTo = undefined
}

function exportToJSON(data, settings) {
	const accBalances = computeAccountBalances(data);
	const accountsWithBal = (data.accounts || []).map(a => {
		const ab = accBalances.get(a.id);
		return Object.assign({}, a, {
			currentBalance: ab ? ab.balance : (Number(a.initialBalance) || 0)
		})
	});
	const payload = {
		version: DATA_VERSION,
		exportedAt: (new Date).toISOString(),
		accounts: accountsWithBal,
		budgets: data.budgets || [],
		recurring: data.recurring || [],
		people: data.people || [],
		transactions: data.transactions || []
	};
	if (settings) {
		payload.settings = {
			enableDebts: !!settings.enableDebts,
			enableFinance: !!settings.enableFinance,
			currency: settings.currency,
			locale: settings.locale,
			calendar: settings.calendar,
			dateFormat: settings.dateFormat,
			dueSoonDays: settings.dueSoonDays,
			categories: settings.categories || [],
			expenseCategories: settings.expenseCategories || [],
			incomeCategories: settings.incomeCategories || [],
			savedViews: settings.savedViews || []
		}
	}
	return JSON.stringify(payload, null, 2)
}

function exportAccountsToCSV(data, fmt) {
	const accBalances = computeAccountBalances(data);
	const esc = s => {
		if (s === undefined || s === null) return "";
		const str = String(s);		if (str.includes(",") || str.includes('"') || str.includes("\n")) return '"' + str.replace(/"/g, '""') + '"';
		return str
	};
	const headers = [t("fName").replace(" *", ""), t("thTypeAcc"), t("thInitial"), t("thCurrent"), t("thDefault"), t("fNote")];
	const rows = [headers.map(esc).join(",")];
	for (const a of sortedAccounts(data.accounts)) {
		const ab = accBalances.get(a.id);
		const cur = ab ? ab.balance : (Number(a.initialBalance) || 0);
		rows.push([
			esc(a.name),
			esc(accountTypeLabel(a.type)),
			esc(a.initialBalance || 0),
			esc(cur),
			esc(a.isDefault ? "★" : ""),
			esc(a.note || "")
		].join(","))
	}
	return "\ufeff" + rows.join("\r\n")
}

function parseCSVRows(text) {
	const s = String(text).replace(/^\uFEFF/, "");
	const first = s.split(/\r?\n/, 1)[0];
	const delimiter = [",", ";", "\t"].sort((a, b) => first.split(b).length - first.split(a).length)[0];
	const rows = [];
	let row = [], cell = "", quoted = false, ended = false;
	for (let i = 0; i < s.length; i++) {
		const ch = s[i];
		if (quoted) {
			if (ch === '"') {
				if (s[i + 1] === '"') { cell += '"'; i++ } else { quoted = false; ended = true }
			} else cell += ch;
			continue
		}
		if (ch === '"') {
			if (cell || ended) throw new Error("Invalid CSV quote");
			quoted = true
		} else if (ch === delimiter) {
			row.push(cell); cell = ""; ended = false
		} else if (ch === "\r" || ch === "\n") {
			if (ch === "\r" && s[i + 1] === "\n") i++;
			row.push(cell);
			if (row.some(x => x.trim())) rows.push(row);
			row = []; cell = ""; ended = false
		} else {
			if (ended && ch.trim()) throw new Error("Invalid CSV cell");
			cell += ch
		}
	}
	if (quoted) throw new Error("Unclosed CSV quote");
	row.push(cell);
	if (row.some(x => x.trim())) rows.push(row);
	return rows
}

function parseCSVTransactions(text, calendar) {
	const rows = parseCSVRows(text);
	if (rows.length < 2) throw new Error(CURRENT.locale === "fa" ? "فایل باید شامل عنوان ستون‌ها و حداقل یک تراکنش باشد." : "Headers and at least one transaction are required.");
	const aliases = {
		date: ["date", "تاریخ", "تاریخ تراکنش"],
		person: ["person", "name", "شخص", "نام", "نام شخص"],
		account: ["account", "حساب", "کیف‌پول", "wallet"],
		toAccount: ["to account", "toaccount", "حساب مقصد"],
		type: ["type", "نوع"],
		amount: ["amount", "مبلغ"],
		category: ["category", "دسته", "دسته‌بندی"],
		description: ["description", "شرح", "توضیحات"],
		due: ["due", "due date", "duedate", "سررسید"]
	};
	const heads = rows[0].map(x => x.trim().toLowerCase());
	const columns = {};
	for (const [key, names] of Object.entries(aliases)) {
		columns[key] = heads.findIndex(h => names.includes(h))
	}
	for (const key of ["date", "type", "amount"]) {
		if (columns[key] < 0) throw new Error((CURRENT.locale === "fa" ? "ستون ضروری پیدا نشد: " : "Missing column: ") + aliases[key].join(" / "))
	}
	const result = [];
	for (let i = 1; i < rows.length; i++) {
		const row = rows[i];
		const get = k => columns[k] < 0 ? "" : (row[columns[k]] || "").trim();
		const date = parseDateString(get("date"), calendar);
		const type = labelToType(get("type"));
		const amount = cleanNumber(get("amount"));
		const person = get("person");
		const account = get("account");
		const toAccount = get("toAccount");
		const dueRaw = get("due");
		const due = dueRaw && dueRaw !== "—" ? parseDateString(dueRaw, calendar) : null;
		if (row.length !== heads.length || !date || !type || amount <= 0 || (isDebtType(type) && !person) || (dueRaw && dueRaw !== "—" && !due)) {
			throw new Error((CURRENT.locale === "fa" ? "اطلاعات نامعتبر در ردیف " : "Invalid data on row ") + (i + 1))
		}
		result.push({
			date,
			type,
			amount,
			person,
			account: account || undefined,
			toAccount: type === "transfer" ? toAccount || undefined : undefined,
			category: get("category") || undefined,
			description: get("description") || undefined,
			dueDate: isOrigin({ type }) ? due || undefined : undefined
		})
	}
	return result
}

function mergeCSVTransactions(existing, incoming) {
	const data = JSON.parse(JSON.stringify(existing));
	const names = new Map(data.people.map(p => [p.id, p.name]));
	const accNames = new Map((data.accounts || []).map(a => [a.id, a.name]));
	const key = (tx, pName, aName) => JSON.stringify([pName || "", aName || "", tx.date, tx.type, tx.amount, tx.category || "", tx.description || "", tx.dueDate || ""]);
	const seen = new Set(data.transactions.map(tx => key(tx, names.get(tx.personId), accNames.get(tx.accountId))));
	let added = 0, skipped = 0;
	for (const item of incoming) {
		const fingerprint = key(item, item.person, item.account);
		if (seen.has(fingerprint)) { skipped++; continue }
		let personId = "";
		if (item.person) {
			let person = data.people.find(p => p.name === item.person);
			if (!person) {
				person = { id: randomId("p"), name: item.person, tags: [], createdAt: Date.now(), updatedAt: Date.now() };
				data.people.push(person)
			}
			personId = person.id
		}
		let accountId = undefined;
		if (item.account) {
			let acc = data.accounts.find(a => a.name === item.account);
			if (!acc) {
				acc = { id: randomId("a"), name: item.account, type: "bank", initialBalance: 0, createdAt: Date.now(), updatedAt: Date.now() };
				data.accounts.push(acc)
			}
			accountId = acc.id
		}
		let toAccountId = undefined;
		if (item.type === "transfer" && item.toAccount) {
			let acc = data.accounts.find(a => a.name === item.toAccount);
			if (!acc) {
				acc = { id: randomId("a"), name: item.toAccount, type: "bank", initialBalance: 0, createdAt: Date.now(), updatedAt: Date.now() };
				data.accounts.push(acc)
			}
			toAccountId = acc.id
		}
		data.transactions.push({
			id: randomId("t"),
			date: item.date,
			type: item.type,
			amount: item.amount,
			personId,
			accountId,
			toAccountId,
			category: item.category,
			description: item.description,
			dueDate: item.dueDate,
			createdAt: Date.now(),
			updatedAt: Date.now()
		});
		seen.add(fingerprint);
		added++
	}
	return { data, added, skipped }
}

class CSVImportModal extends Modal {
	constructor(app, plugin, incoming, onDone) {
		super(app);
		this.plugin = plugin;
		this.incoming = incoming;
		this.onDone = onDone
	}
	onOpen() {
		modalRtl(this);
		const fa = CURRENT.locale === "fa";
		this.titleEl.setText(fa ? "پیش‌نمایش ورود CSV" : "CSV import preview");
		const preview = mergeCSVTransactions(this.plugin.accounts.data, this.incoming);
		this.contentEl.createDiv("pa-muted").setText(fa ? `${preview.added} تراکنش جدید · ${preview.skipped} مورد تکراری کنار گذاشته شد` : `${preview.added} new transactions · ${preview.skipped} duplicates skipped`);
		this.contentEl.createDiv("pa-hint").setText(fa ? "اطلاعات به داده‌های فعلی اضافه می‌شود. پیش از ثبت، نسخهٔ پشتیبان خودکار ساخته می‌شود." : "Appends to current data. An automatic backup is saved before importing.");
		const scroll = this.contentEl.createDiv("pa-csv-preview");
		const table = scroll.createEl("table");
		const header = table.createEl("tr");
		for (const title of [t("thDate"), t("thType"), t("thAmount"), t("thAccount"), t("thPerson")]) header.createEl("th", { text: title });
		for (const tx of this.incoming.slice(0, 30)) {
			const row = table.createEl("tr");
			for (const value of [this.plugin.fmt.date(tx.date), typeLabel(tx.type), this.plugin.fmt.amount(tx.amount), tx.account || "—", tx.person || "—"]) row.createEl("td", { text: value })
		}
		if (this.incoming.length > 30) this.contentEl.createDiv("pa-hint").setText(fa ? "نمایش ۳۰ ردیف اول؛ همهٔ ردیف‌ها وارد می‌شوند." : "First 30 rows shown; all rows will be imported.");
		const actions = this.contentEl.createDiv("pa-actions");
		const cancel = actions.createEl("button", { text: t("cancel") });
		cancel.onclick = () => this.close();
		const button = actions.createEl("button", { cls: "mod-cta", text: fa ? "تأیید و افزودن" : "Confirm and append" });
		button.disabled = !preview.added;
		button.onclick = async () => {
			button.disabled = true;
			try {
				await this.plugin.accounts.reload();
				if (this.plugin.accounts.error) throw new Error(this.plugin.accounts.error);
				const next = mergeCSVTransactions(this.plugin.accounts.data, this.incoming);
				if (!next.added) {
					new Notice(fa ? "همهٔ موارد قبلاً ثبت شده‌اند." : "All records already exist.");
					this.close();
					return
				}
				const backup = normalizePath(this.plugin.repo.folderPath() + "/csv-backup-" + Date.now() + ".json");
				await this.plugin.repo.ensureFolder(this.plugin.repo.folderPath());
				await this.app.vault.create(backup, JSON.stringify(this.plugin.accounts.data, null, 2));
				await this.plugin.repo.save(next.data, { full: true });
				this.plugin.accounts.data = next.data;
				this.plugin.accounts.recompute();
				this.plugin.accounts.emit();
				new Notice((fa ? "تراکنش‌های افزوده‌شده: " : "Transactions added: ") + next.added);
				this.close();
				if (this.onDone) this.onDone()
			} catch (e) {
				new Notice(String(e.message || e));
				button.disabled = false
			}
		}
	}
	onClose() {
		this.contentEl.empty()
	}
}

function exportToCSV(data, fmt) {
	const nameOf = new Map(data.people.map(p => [p.id, p.name]));
	const accOf = new Map((data.accounts || []).map(a => [a.id, a.name]));
	const esc = s => {
		if (s === undefined || s === null) return "";
		const str = String(s);
		if (str.includes(",") || str.includes('"') || str.includes("\n")) return '"' + str.replace(/"/g, '""') + '"';
		return str
	};
	const headers = [t("thDate"), t("thType"), t("thAmount"), t("thAccount"), t("thToAccount"), t("thPerson"), t("dCategory"), t("dDesc"), t("dDue")];
	const rows = [headers.map(esc).join(",")];
	const txs = [...data.transactions].sort((a, b) => a.date.localeCompare(b.date));
	for (const tx of txs) {
		rows.push([
			esc(fmt.date(tx.date)),
			esc(typeLabel(tx.type)),
			esc(tx.amount),
			esc(accOf.get(tx.accountId) || ""),
			esc(accOf.get(tx.toAccountId) || ""),
			esc(nameOf.get(tx.personId) || ""),
			esc(tx.category || ""),
			esc(tx.description || ""),
			esc(tx.dueDate ? fmt.date(tx.dueDate) : "")
		].join(","))
	}
	return "\ufeff" + rows.join("\r\n")
}
function downloadFile(filename, content, mime) {
	const blob = new Blob([content], {
		type: mime
	});
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = filename;
	document.body.appendChild(a);
	a.click();
	document.body.removeChild(a);
	setTimeout(() => URL.revokeObjectURL(url), 1e3)
}
let _tooltipEl = null;
let _tooltipTimer = null;
let _tooltipTarget = null;

function showTooltip(target, title, sub) {
	hideTooltip();
	_tooltipEl = el("div", "pa-tooltip");
	_tooltipEl.setAttribute("dir", CURRENT.locale === "fa" ? "rtl" : "ltr");
	if (title) _tooltipEl.createDiv("pa-tooltip-title").setText(title);
	if (sub) _tooltipEl.createDiv("pa-tooltip-sub").setText(sub);
	document.body.appendChild(_tooltipEl);
	positionTooltip(target);
	requestAnimationFrame(() => {
		if (_tooltipEl) _tooltipEl.addClass("pa-tooltip-visible")
	})
}

function positionTooltip(target) {
	if (!_tooltipEl || !target) return;
	const r = target.getBoundingClientRect();
	const tw = _tooltipEl.offsetWidth || 200;
	const th = _tooltipEl.offsetHeight || 40;
	let left = r.left + r.width / 2;
	let top = r.top - 10;
	if (top - th < 8) top = r.bottom + th + 10;
	left = Math.max(tw / 2 + 8, Math.min(window.innerWidth - tw / 2 - 8, left));
	_tooltipEl.style.left = Math.round(left) + "px";
	_tooltipEl.style.top = Math.round(top) + "px"
}

function hideTooltip() {
	if (_tooltipTimer) {
		clearTimeout(_tooltipTimer);
		_tooltipTimer = null
	}
	_tooltipTarget = null;
	if (_tooltipEl) {
		_tooltipEl.remove();
		_tooltipEl = null
	}
}

function attachTooltip(element, title, sub, opts) {
	const o = opts || {};
	const delay = o.delay == null ? 350 : o.delay;
	let finalTitle = title;
	let finalSub = sub;
	if (o.both) {
		const otherLocale = CURRENT.locale === "fa" ? "en" : "fa";
		const otherDict = STRINGS[otherLocale] || {};
		const other = otherDict[title] || null;
		if (other) finalSub = (sub ? sub + "  •  " : "") + other
	}
	const enter = () => {
		if (_tooltipTimer) clearTimeout(_tooltipTimer);
		_tooltipTimer = setTimeout(() => {
			_tooltipTarget = element;
			showTooltip(element, finalTitle, finalSub)
		}, delay)
	};
	const leave = () => hideTooltip();
	const click = () => hideTooltip();
	element.addEventListener("mouseenter", enter);
	element.addEventListener("mouseleave", leave);
	element.addEventListener("focus", enter);
	element.addEventListener("blur", leave);
	element.addEventListener("click", click);
	element.addEventListener("scroll", () => hideTooltip(), {
		passive: true
	})
}

function parseQuery(q) {
	const tokens = q.match(/(\w+):("[^"]+"|\S+)|"[^"]+"|\S+/g) || [];
	const filters = {
		text: [],
		type: [],
		amount: [],
		person: [],
		category: []
	};
	for (const tok of tokens) {
		const m = /^(\w+):("([^"]+)"|(.+))$/.exec(tok);
		if (m) {
			const key = m[1].toLowerCase();
			const val = (m[3] || m[4] || "").trim();
			if (filters[key]) filters[key].push(val);
			else filters.text.push(val)
		} else {
			filters.text.push(tok.replace(/^"|"$/g, ""))
		}
	}
	return filters
}

function matchesQuery(tx, filters, store) {
	const name = store.personName(tx.personId).toLowerCase();
	for (const v of filters.type) {
		if (tx.type !== v.toLowerCase()) return false
	}
	for (const v of filters.person) {
		if (!name.includes(v.toLowerCase())) return false
	}
	for (const v of filters.category) {
		if ((tx.category || "").toLowerCase() !== v.toLowerCase()) return false
	}
	for (const v of filters.amount) {
		const m = /^(>=|<=|>|<|=)?(\d+(?:\.\d+)?)$/.exec(v.replace(/[,٬،]/g, ""));
		if (!m) continue;
		const n = Number(m[2]);
		const op = m[1] || "=";
		if (op === ">" && !(tx.amount > n)) return false;
		if (op === "<" && !(tx.amount < n)) return false;
		if (op === ">=" && !(tx.amount >= n)) return false;
		if (op === "<=" && !(tx.amount <= n)) return false;
		if (op === "=" && tx.amount !== n) return false
	}
	if (filters.text.length) {
		const hay = [name, tx.description || "", tx.category || "", tx.id, String(tx.amount)].join(" ").toLowerCase();
		for (const tok of filters.text) {
			if (!hay.includes(tok.toLowerCase())) return false
		}
	}
	return true
}
class AccountsStore {
	constructor(plugin) {
		this.plugin = plugin;
		this.data = emptyData();
		this.ledger = null;
		this.error = null;
		this.loaded = false;
		this.listeners = new Set
	}
	get fmt() {
		return this.plugin.fmt
	}
	get confirmDelete() {
		return this.plugin.settings.confirmDelete
	}
	get calendar() {
		return this.plugin.settings.calendar || "gregorian"
	}
	personName(id) {
		const p = this.data.people.find(x => x.id === id);
		return p ? p.name : ""
	}
	person(id) {
		return this.data.people.find(x => x.id === id)
	}
	accountName(id) {
		const a = (this.data.accounts || []).find(x => x.id === id);
		return a ? a.name : ""
	}
	account(id) {
		return (this.data.accounts || []).find(x => x.id === id)
	}
	visibleTransactions() {
		const s = this.plugin.settings;
		return this.data.transactions.filter(tx => {
			if (isFinanceType(tx.type)) return !!s.enableFinance;
			if (isDebtType(tx.type)) return !!s.enableDebts;
			return true
		})
	}
	subscribe(fn) {
		this.listeners.add(fn);
		return () => {
			this.listeners.delete(fn)
		}
	}
	emit() {
		for (const fn of [...this.listeners]) fn()
	}
	recompute() {
		this.ledger = computeLedger(this.data, todayISO(), this.plugin.settings.dueSoonDays, this.calendar)
	}
	async reload() {
		this.error = null;
		try {
			this.data = await this.plugin.repo.load()
		} catch (e) {
			this.error = e instanceof Error ? e.message : String(e)
		}
		this.loaded = true;
		this.recompute();
		this.emit()
	}
	async ready() {
		if (!this.loaded) await this.reload()
	}
	async persist(opts) {
		if (this.error) throw new Error(this.error);
		try {
			await this.plugin.repo.save(this.data, opts);
			this.error = null
		} catch (e) {
			this.error = e instanceof Error ? e.message : String(e);
			new Notice("⚠ " + this.error)
		}
		this.recompute();
		this.emit()
	}
	async ensureDefaultAccount() {
		await this.ready();
		if (this.plugin.settings.enableFinance && (!this.data.accounts || this.data.accounts.length === 0)) {
			addAccount(this.data, {
				name: t("defaultAccountName"),
				type: "bank",
				initialBalance: 0
			});
			await this.persist({ dirtyMonths: new Set, saveMaster: true })
		}
	}
	async addAccount(input) {
		await this.ready();
		const a = addAccount(this.data, input);
		await this.persist({ dirtyMonths: new Set, saveMaster: true });
		return a
	}
	async updateAccount(id, patch) {
		await this.ready();
		updateAccount(this.data, id, patch);
		await this.persist({ full: true });
	}
	async deleteAccount(id) {
		await this.ready();
		deleteAccount(this.data, id);
		await this.persist({ full: true })
	}
	async setDefaultAccount(id) {
		await this.ready();
		setDefaultAccount(this.data, id);
		await this.persist({ dirtyMonths: new Set, saveMaster: true })
	}
	async addBudget(input) {
		await this.ready();
		const b = addBudget(this.data, input);
		await this.persist({ dirtyMonths: new Set, saveMaster: true });
		return b
	}
	async updateBudget(id, patch) {
		await this.ready();
		updateBudget(this.data, id, patch);
		await this.persist({ dirtyMonths: new Set, saveMaster: true })
	}
	async deleteBudget(id) {
		await this.ready();
		deleteBudget(this.data, id);
		await this.persist({ dirtyMonths: new Set, saveMaster: true })
	}
	async addRecurring(input) {
		await this.ready();
		const r = addRecurring(this.data, input);
		await this.persist({ dirtyMonths: new Set, saveMaster: true });
		return r
	}
	async updateRecurring(id, patch) {
		await this.ready();
		updateRecurring(this.data, id, patch);
		await this.persist({ dirtyMonths: new Set, saveMaster: true })
	}
	async deleteRecurring(id) {
		await this.ready();
		deleteRecurring(this.data, id);
		await this.persist({ dirtyMonths: new Set, saveMaster: true })
	}
	async runRecurring(id) {
		await this.ready();
		const r = this.data.recurring.find(x => x.id === id);
		if (!r) return null;
		const today = todayISO();
		const mKey = recurringPeriodKey(r.frequency || "monthly", this.calendar);
		const tx = addTransaction(this.data, {
			type: r.type,
			amount: r.amount,
			date: today,
			accountId: r.accountId,
			toAccountId: r.toAccountId,
			personId: r.personId || "",
			category: r.category,
			description: r.description || r.name
		});
		r.lastRunMonth = mKey;
		await this.persist({ dirtyMonths: new Set([monthKeyForISO(tx.date, this.calendar)]), saveMaster: true });
		return tx
	}
	async ensurePerson(name) {
		await this.ready();
		return findPersonByName(this.data, name) || addPerson(this.data, {
			name
		})
	}
	async addPerson(input) {
		await this.ready();
		const p = addPerson(this.data, input);
		await this.persist({ dirtyMonths: new Set, saveMaster: true });
		return p
	}
	async updatePerson(id, patch) {
		await this.ready();
		updatePerson(this.data, id, patch);
		await this.persist({ full: true })
	}
	async deletePerson(id) {
		await this.ready();
		deletePerson(this.data, id);
		await this.persist({ full: true })
	}
	async addTransaction(input) {
		await this.ready();
		const tx = addTransaction(this.data, input);
		const dirty = new Set([monthKeyForISO(tx.date, this.calendar)]);
		await this.persist({ dirtyMonths: dirty, saveMaster: true });
		return tx
	}
	async updateTransaction(id, patch) {
		await this.ready();
		const old = this.data.transactions.find(x => x.id === id);
		const dirty = new Set;
		if (old) dirty.add(monthKeyForISO(old.date, this.calendar));
		updateTransaction(this.data, id, patch);
		const updated = this.data.transactions.find(x => x.id === id);
		if (updated) dirty.add(monthKeyForISO(updated.date, this.calendar));
		await this.persist({ dirtyMonths: dirty, saveMaster: true })
	}
	async deleteTransaction(id) {
		await this.ready();
		const old = this.data.transactions.find(x => x.id === id);
		const dirty = new Set;
		if (old) dirty.add(monthKeyForISO(old.date, this.calendar));
		deleteTransaction(this.data, id);
		await this.persist({ dirtyMonths: dirty, saveMaster: true })
	}
	async settleTransaction(txId) {
		await this.ready();
		const tx = this.data.transactions.find(x => x.id === txId);
		const st = this.ledger ? this.ledger.states.get(txId) : null;
		if (!tx || !st || st.remaining <= EPS) return;
		await this.addTransaction({
			personId: tx.personId,
			type: tx.type === "receivable" ? "payment_received" : "payment_made",
			amount: st.remaining,
			date: todayISO(),
			description: t("settleFor", {
				id: tx.id
			}) + (tx.description ? " (" + tx.description + ")" : ""),
			category: tx.category,
			linkedTo: tx.id
		})
	}
	async settlePerson(personId) {
		await this.ready();
		const b = this.ledger ? this.ledger.balances.get(personId) : null;
		if (!b) return;
		const snapshot = JSON.parse(JSON.stringify(this.data));
		const dirty = new Set([currentMonthKey(this.calendar)]);
		try {
			if (b.remainingReceivable > EPS) {
				addTransaction(this.data, {
					personId,
					type: "payment_received",
					amount: b.remainingReceivable,
					date: todayISO(),
					description: t("accountSettlement")
				})
			}
			if (b.remainingDebt > EPS) {
				addTransaction(this.data, {
					personId,
					type: "payment_made",
					amount: b.remainingDebt,
					date: todayISO(),
					description: t("accountSettlement")
				})
			}
			await this.persist({ dirtyMonths: dirty, saveMaster: true })
		} catch (e) {
			this.data = snapshot;
			this.recompute();
			this.emit();
			throw e
		}
	}
	async resetEmpty() {
		this.data = emptyData();
		await this.persist({ full: true })
	}
}

const DEFAULT_SETTINGS = {
	lastSeenChangelogVersion: "",
	hasChosenMode: false,
	enableDebts: true,
	enableFinance: false,
	dataFolder: DEFAULT_DATA_FOLDER,
	filePath: DEFAULT_FILE_PATH,
	currency: "usd",
	locale: "en",
	calendar: "gregorian",
	dateFormat: "YYYY-MM-DD",
	dueSoonDays: 7,
	compact: false,
	confirmDelete: true,
	openAfterAdd: false,
	categories: [],
	expenseCategories: [],
	incomeCategories: [],
	savedViews: [],
	recurringTemplates: [],
	settingsVersion: 5,
	_migratedToMd: false,
	_hadDataBefore: false
};

class PASettingTab extends PluginSettingTab {
	constructor(app, plugin) {
		super(app, plugin);
		this.plugin = plugin
	}
	display() {
		const { containerEl } = this;
		containerEl.empty();
		containerEl.addClass("pa-settings");
		containerEl.setAttribute("dir", this.plugin.settings.locale === "fa" ? "rtl" : "ltr");
		const s = this.plugin.settings;
		const save = async fn => {
			fn();
			await this.plugin.saveSettings()
		};
const fa = s.locale === "fa";
		const topBar = containerEl.createDiv("pa-settings-topbar");
		const verInfo = topBar.createDiv("pa-settings-ver");
		verInfo.createSpan({ cls: "pa-settings-appname", text: t("appTitle") });
		verInfo.createSpan({ cls: "pa-ver-pill", text: "v" + this.plugin.manifest.version });

		const chBtn = topBar.createEl("button", { cls: "pa-btn small pa-changelog-btn" });
		chBtn.type = "button";
		setIcon(chBtn.createSpan("pa-btn-icon"), "sparkles");
		chBtn.createSpan({ text: fa ? "تغییرات نسخه" : "Changelog" });
		chBtn.onclick = () => this.plugin.openWhatsNew();
		containerEl.createEl("h3", { text: t("setModules") });
		new Setting(containerEl).setName(t("setEnableDebts")).setDesc(t("setEnableDebtsDesc")).addToggle(tg => {
			tg.setValue(!!s.enableDebts).onChange(async v => {
				if (!v && !s.enableFinance) {
					new Notice("⚠ " + t("moduleAtLeastOne"));
					tg.setValue(true);
					return
				}
				await save(() => { s.enableDebts = v; s.hasChosenMode = true });
				this.display()
			})
		});
		new Setting(containerEl).setName(t("setEnableFinance")).setDesc(t("setEnableFinanceDesc")).addToggle(tg => {
			tg.setValue(!!s.enableFinance).onChange(async v => {
				if (!v && !s.enableDebts) {
					new Notice("⚠ " + t("moduleAtLeastOne"));
					tg.setValue(true);
					return
				}
				await save(() => { s.enableFinance = v; s.hasChosenMode = true });
				if (v) await this.plugin.accounts.ensureDefaultAccount();
				this.display()
			})
		});
		new Setting(containerEl).setName(t("setChangeMode")).setDesc(t("setChangeModeDesc")).addButton(b => b.setButtonText(t("changeModeBtn")).onClick(() => {
			new ModeSetupModal(this.app, this.plugin, () => this.display()).open()
		}));

		containerEl.createEl("h3", { text: t("setLang") });
		new Setting(containerEl).setName(t("setLang")).addDropdown(d => {
			d.addOption("fa", "فارسی");
			d.addOption("en", "English");
			d.setValue(s.locale);
			d.onChange(v => {
				save(() => { s.locale = v }).then(() => this.display())
			})
		});
		new Setting(containerEl).setName(t("setCurrency")).setDesc(t("setCurrencyDesc")).addDropdown(d => {
			const fa = CURRENT.locale === "fa";
			for (const c of CURRENCIES) d.addOption(c.code, fa ? c.labelFa : c.label);
			d.setValue(s.currency);
			d.onChange(v => save(() => { s.currency = v }))
		});

		containerEl.createEl("h3", { text: t("setStorage") });
		new Setting(containerEl).setName(t("setDataFolder")).setDesc(t("setDataFolderDesc")).addText(tx => tx.setPlaceholder(DEFAULT_DATA_FOLDER).setValue(s.dataFolder || DEFAULT_DATA_FOLDER).onChange(v => save(() => {
			s.dataFolder = v.trim() || DEFAULT_DATA_FOLDER
		}))).addButton(b => b.setButtonText(t("openMasterFile")).onClick(async () => {
			try {
				const path = this.plugin.repo.masterPath();
				let file = this.app.vault.getAbstractFileByPath(path);
				if (!(file instanceof TFile)) {
					await this.plugin.repo.save(this.plugin.accounts.data, { full: true });
					file = this.app.vault.getAbstractFileByPath(path)
				}
				if (file instanceof TFile) await this.app.workspace.getLeaf("tab").openFile(file)
			} catch (e) {
				new Notice(String(e instanceof Error ? e.message : e))
			}
		}));
		new Setting(containerEl).setName(t("reorganizeFiles")).setDesc(t("reorganizeFilesDesc")).addButton(b => b.setButtonText(t("reorganizeFiles")).onClick(async () => {
			try {
				await this.plugin.accounts.ready();
				await this.plugin.repo.save(this.plugin.accounts.data, { full: true });
				new Notice("✅ " + t("reorganizeDone"))
			} catch (e) {
				new Notice("⚠ " + String(e instanceof Error ? e.message : e))
			}
		}));

		containerEl.createEl("h3", { text: t("setCategories") });
		if (s.enableFinance) {
			new Setting(containerEl).setName(t("setExpenseCats")).setDesc(t("setCategoriesDesc")).addTextArea(tx => {
				tx.setValue((s.expenseCategories || []).join("\n"));
				tx.inputEl.rows = 5;
				tx.onChange(async v => {
					s.expenseCategories = v.split("\n").map(x => x.trim()).filter(Boolean);
					await this.plugin.saveSettings()
				})
			});
			new Setting(containerEl).setName(t("setIncomeCats")).setDesc(t("setCategoriesDesc")).addTextArea(tx => {
				tx.setValue((s.incomeCategories || []).join("\n"));
				tx.inputEl.rows = 4;
				tx.onChange(async v => {
					s.incomeCategories = v.split("\n").map(x => x.trim()).filter(Boolean);
					await this.plugin.saveSettings()
				})
			})
		}
		if (s.enableDebts) {
			new Setting(containerEl).setName(t("setDebtCats")).setDesc(t("setCategoriesDesc")).addTextArea(tx => {
				tx.setValue((s.categories || []).join("\n"));
				tx.inputEl.rows = 5;
				tx.onChange(async v => {
					s.categories = v.split("\n").map(x => x.trim()).filter(Boolean);
					await this.plugin.saveSettings()
				})
			})
		}

		containerEl.createEl("h3", { text: t("setBackup") });
		new Setting(containerEl).setName(t("setExportJSON")).setDesc(t("setExportJSONDesc")).addButton(b => b.setButtonText(t("exportBtn")).onClick(async () => {
			try {
				await this.plugin.accounts.reload();
				const json = exportToJSON(this.plugin.accounts.data, this.plugin.settings);
				downloadFile("personal-accounts-backup-" + (new Date).toISOString().slice(0, 10) + ".json", json, "application/json;charset=utf-8");
				new Notice(t("exportDone"))
			} catch (e) {
				new Notice("⚠ " + (e instanceof Error ? e.message : String(e)))
			}
		}));
		new Setting(containerEl).setName(t("setExportCSV")).setDesc(t("setExportCSVDesc")).addButton(b => b.setButtonText(t("exportBtn")).onClick(async () => {
			try {
				await this.plugin.accounts.reload();
				const csv = exportToCSV(this.plugin.accounts.data, this.plugin.fmt);
				downloadFile("personal-accounts-transactions-" + (new Date).toISOString().slice(0, 10) + ".csv", csv, "text/csv;charset=utf-8");
				new Notice(t("exportDone"))
			} catch (e) {
				new Notice("⚠ " + (e instanceof Error ? e.message : String(e)))
			}
		}));
		if (s.enableFinance) {
			new Setting(containerEl).setName(t("setExportAccountsCSV")).setDesc(t("setExportAccountsCSVDesc")).addButton(b => b.setButtonText(t("exportBtn")).onClick(async () => {
				try {
					await this.plugin.accounts.reload();
					const csv = exportAccountsToCSV(this.plugin.accounts.data, this.plugin.fmt);
					downloadFile("personal-accounts-wallets-" + (new Date).toISOString().slice(0, 10) + ".csv", csv, "text/csv;charset=utf-8");
					new Notice(t("exportDone"))
				} catch (e) {
					new Notice("⚠ " + (e instanceof Error ? e.message : String(e)))
				}
			}))
		}

		const csvFa = s.locale === "fa";
		new Setting(containerEl).setName(csvFa ? "ورود اطلاعات از CSV" : "Import CSV")
			.setDesc(csvFa ? "افزودن تراکنش‌ها با پیش‌نمایش، تشخیص موارد تکراری و پشتیبان خودکار." : "Append transactions with preview, duplicate detection and automatic backup.")
			.addButton(b => b.setButtonText(t("importBtn")).onClick(() => {
				const input = document.createElement("input");
				input.type = "file";
				input.accept = ".csv,text/csv";
				input.onchange = async () => {
					const file = input.files && input.files[0];
					if (!file) return;
					try {
						await this.plugin.accounts.reload();
						if (this.plugin.accounts.error) throw new Error(this.plugin.accounts.error);
						const rows = parseCSVTransactions(await file.text(), s.calendar);
						new CSVImportModal(this.app, this.plugin, rows).open()
					} catch (e) {
						new Notice(t("importError") + ": " + String(e.message || e))
					}
				};
				input.click()
			}));

		new Setting(containerEl).setName(t("setImportJSON")).setDesc(t("setImportJSONDesc")).addButton(b => b.setButtonText(t("importBtn")).onClick(() => {
			const input = document.createElement("input");
			input.type = "file";
			input.accept = ".json,application/json";
			input.onchange = async e => {
				const file = e.target.files && e.target.files[0];
				if (!file) return;
				let parsed;
				try {
					const text = await file.text();
					parsed = JSON.parse(text)
				} catch (err) {
					new Notice("⚠ " + t("importError") + ": " + (err instanceof Error ? err.message : String(err)));
					return
				}
				const clean = sanitizeData(parsed);
				const summaryParts = [
					clean.accounts.length + " " + t("statAccountsCount"),
					clean.budgets.length + " " + t("budgetsTitle"),
					clean.recurring.length + " " + t("recurringTitle"),
					clean.people.length + " " + t("tabPeople"),
					clean.transactions.length + " " + t("tabTransactions")
				];
				new ConfirmModal(this.app, {
					title: t("setImportJSON"),
					lines: [summaryParts.join(" · "), t("setImportJSONDesc")],
					confirmLabel: t("importBtn"),
					danger: true,
					onConfirm: async () => {
						try {
							if (parsed && parsed.settings && typeof parsed.settings === "object") {
								const ps = parsed.settings;
								if (typeof ps.enableDebts === "boolean") this.plugin.settings.enableDebts = ps.enableDebts;
								if (typeof ps.enableFinance === "boolean") this.plugin.settings.enableFinance = ps.enableFinance;
								if (ps.currency) this.plugin.settings.currency = ps.currency;
								if (Array.isArray(ps.categories) && ps.categories.length) this.plugin.settings.categories = ps.categories;
								if (Array.isArray(ps.expenseCategories) && ps.expenseCategories.length) this.plugin.settings.expenseCategories = ps.expenseCategories;
								if (Array.isArray(ps.incomeCategories) && ps.incomeCategories.length) this.plugin.settings.incomeCategories = ps.incomeCategories;
								if (Array.isArray(ps.savedViews)) this.plugin.settings.savedViews = ps.savedViews;
								await this.plugin.saveData({ settings: this.plugin.settings, settingsVersion: this.plugin.settings.settingsVersion })
							}
							this.plugin.accounts.data = clean;
							await this.plugin.accounts.persist({ full: true });
							new Notice(t("importDone"));
							this.display()
						} catch (err) {
							new Notice("⚠ " + t("importError") + ": " + (err instanceof Error ? err.message : String(err)))
						}
					}
				}).open()
			};
			input.click()
		}));

		new Setting(containerEl).setName(t("setCalendar")).setDesc(t("setCalendarDesc")).addDropdown(d => {
			d.addOption("jalali", t("calJalali"));
			d.addOption("gregorian", t("calGregorian"));
			d.setValue(s.calendar);
			d.onChange(v => save(() => { s.calendar = v }))
		});
		new Setting(containerEl).setName(t("setDateFormat")).setDesc(t("setDateFormatDesc")).addText(tx => tx.setValue(s.dateFormat).onChange(v => save(() => {
			s.dateFormat = v
		})));
		new Setting(containerEl).setName(t("setCompact")).addToggle(tg => tg.setValue(s.compact).onChange(v => save(() => {
			s.compact = v
		})));
		new Setting(containerEl).setName(t("setDueSoon")).addText(tx => tx.setValue(String(s.dueSoonDays)).onChange(v => {
			const n = parseInt(v, 10);
			if (!Number.isNaN(n) && n >= 0) save(() => { s.dueSoonDays = n })
		}));
		new Setting(containerEl).setName(t("setConfirmDel")).addToggle(tg => tg.setValue(s.confirmDelete).onChange(v => save(() => {
			s.confirmDelete = v
		})));
		new Setting(containerEl).setName(t("setOpenAfterAdd")).addToggle(tg => tg.setValue(s.openAfterAdd).onChange(v => save(() => {
			s.openAfterAdd = v
		})));
		renderCreatorSupport(containerEl, this.plugin.settings.locale || "fa")
	}
}

function iconButton(name, title, onClick, tipKey) {
	const b = el("button", "pa-btn small icon");
	b.title = title;
	setIcon(b, name);
	b.addEventListener("click", onClick);
	if (tipKey) attachTooltip(b, t(tipKey), title, {
		both: true
	});
	return b
}

function dueChip(due, fallbackLabel) {
	const c = el("span", "pa-chip" + (due.kind === "future" ? "" : " " + due.kind), due.label || fallbackLabel);
	attachTooltip(c, t("tipDueChip"), due.label || fallbackLabel, {
		both: true,
		delay: 500
	});
	return c
}

/* ✅ FIX: modalRtl کلاس pa-plugin-modal را هم اضافه می‌کند تا CSS RTL مودال اعمال شود */
function modalRtl(modal) {
	modal.modalEl.addClass("pa-plugin-modal");
	if (CURRENT.locale === "fa") modal.modalEl.addClass("pa-rtl-modal")
}

function inputText(placeholder) {
	const i = el("input");
	i.type = "text";
	if (placeholder) i.placeholder = placeholder;
	return i
}

function attachAvak(inputEl, opts = {}) {
	const avak = window.AvakAPI;
	if (!avak || typeof avak.attachToInput !== "function" || !inputEl) return null;
	let container = opts.buttonContainer;
	if (!container && inputEl.parentElement) {
		const wrap = el("div", "pa-avak-wrap" + (inputEl.tagName === "TEXTAREA" ? " is-textarea" : ""));
		inputEl.parentElement.insertBefore(wrap, inputEl);
		wrap.appendChild(inputEl);
		container = wrap;
	}
	return avak.attachToInput(inputEl, {
		uiLanguage: CURRENT.locale || "fa",
		mode: opts.mode || "append",
		buttonClass: "pa-avak-mic",
		...opts,
		buttonContainer: container
	});
}

function field(parent, label, input) {
	const w = parent.createDiv("pa-field");
	w.createEl("label").setText(label);
	w.appendChild(input);
	const isText = (input.tagName === "TEXTAREA") || (input.tagName === "INPUT" && input.type === "text" && input.inputMode !== "decimal" && !input.classList.contains("pa-date-input"));
	if (isText) attachAvak(input);
	return w}

function attachMobileKeyboardHandler(modal) {
	if (!modal.app.isMobile) return () => {};
	const modalEl = modal.modalEl;
	const content = modal.contentEl;
	const vv = window.visualViewport;
	if (!vv) return () => {};
	let rafId = null;
	let scrollTimer = null;
	const scrollActiveIntoView = () => {
		const active = document.activeElement;
		if (!active || !content.contains(active)) return;
		if (!/^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName)) return;
		const viewport = window.visualViewport;
		const viewportTop = viewport ? viewport.offsetTop : 0;
		const viewportBottom = viewport ? viewportTop + viewport.height : window.innerHeight;
		const safeTop = viewportTop + 20;
		const safeBottom = viewportBottom - 96;
		const rect = active.getBoundingClientRect();
		let delta = 0;
		if (rect.bottom > safeBottom) delta = rect.bottom - safeBottom;
		else if (rect.top < safeTop) delta = rect.top - safeTop;
		if (delta) content.scrollTop += delta + (delta > 0 ? 20 : -12);
	};
	const scheduleScroll = () => {
		if (scrollTimer) clearTimeout(scrollTimer);
		scrollTimer = setTimeout(() => {
			scrollActiveIntoView();
			requestAnimationFrame(scrollActiveIntoView);
			setTimeout(scrollActiveIntoView, 120);
			setTimeout(scrollActiveIntoView, 300);
		}, 60);
	};
	const updateLayout = () => {
		if (rafId) cancelAnimationFrame(rafId);
		rafId = requestAnimationFrame(() => {
			const viewportHeight = vv.height;
			const viewportTop = vv.offsetTop;
			const keyboardHeight = window.innerHeight - viewportHeight;
			const keyboardOpen = keyboardHeight > 120;
			const modalHeight = Math.max(180, viewportHeight - 16);
			const top = keyboardOpen
				? viewportTop + 8
				: Math.max(12, viewportTop + (viewportHeight - Math.min(window.innerHeight * .88, viewportHeight * .94)) / 2);
			modalEl.style.setProperty("--pa-modal-height", modalHeight + "px");
			modalEl.style.setProperty("--pa-modal-top", top + "px");
			modalEl.toggleClass("pa-keyboard-open", keyboardOpen);
			scheduleScroll();
		});
	};
	const onFocusIn = e => {
		if (/^(TEXTAREA|INPUT|SELECT)$/.test(e.target.tagName)) scheduleScroll();
	};
	const onInput = e => {
		if (/^(TEXTAREA|INPUT|SELECT)$/.test(e.target.tagName)) scheduleScroll();
	};
	const onFocusOut = () => setTimeout(updateLayout, 120);
	content.addEventListener("focusin", onFocusIn);
	content.addEventListener("focusout", onFocusOut);
	content.addEventListener("input", onInput, true);
	vv.addEventListener("resize", updateLayout);
	vv.addEventListener("scroll", updateLayout);
	updateLayout();
	return () => {
		if (rafId) cancelAnimationFrame(rafId);
		if (scrollTimer) clearTimeout(scrollTimer);
		content.removeEventListener("focusin", onFocusIn);
		content.removeEventListener("focusout", onFocusOut);
		content.removeEventListener("input", onInput, true);
		vv.removeEventListener("resize", updateLayout);
		vv.removeEventListener("scroll", updateLayout);
		modalEl.style.removeProperty("--pa-modal-height");
		modalEl.style.removeProperty("--pa-modal-top");
		modalEl.removeClass("pa-keyboard-open");
	};
}
let activePicker = null;

function closeActivePicker() {
	if (activePicker) {
		const p = activePicker;
		activePicker = null;
		try {
			p.close()
		} catch (e) {}
	}
}
const jalaliAdapter = {
	todayParts() {
		const j = Cal.isoToJ(todayISO());
		return j ? {
			y: j.jy,
			m: j.jm,
			d: j.jd
		} : {
			y: 1404,
			m: 1,
			d: 1
		}
	},
	fromISO(iso) {
		const j = Cal.isoToJ(iso);
		return j ? {
			y: j.jy,
			m: j.jm,
			d: j.jd
		} : null
	},
	toISO(p) {
		return Cal.jToISO(p.y, p.m, p.d)
	},
	monthName(m) {
		return Cal.monthName(m)
	},
	monthLen(y, m) {
		return Cal.monthLen(y, m)
	},
	partsToDate(y, m, d) {
		const g = Cal.jToG(y, m, d);
		return Cal.dateAtNoon(g.gy, g.gm, g.gd)
	}
};
const gregorianAdapter = {
	todayParts() {
		return gregParts(todayISO()) || {
			y: 2024,
			m: 1,
			d: 1
		}
	},
	fromISO(iso) {
		return gregParts(iso)
	},
	toISO(p) {
		return p.y + "-" + pad2(p.m) + "-" + pad2(p.d)
	},
	monthName(m) {
		return gregMonthName(m)
	},
	monthLen(y, m) {
		return new Date(Date.UTC(y, m, 0)).getUTCDate()
	},
	partsToDate(y, m, d) {
		return Cal.dateAtNoon(y, m, d)
	}
};

function createDatePicker(calendar, fa, opts = {}) {
	const A = calendar === "jalali" ? jalaliAdapter : gregorianAdapter;
	const weekStart = calendar === "jalali" || fa ? 6 : 0;
	const root = el("div", "pa-datefield");
	const btn = el("button", "pa-date-btn");
	btn.type = "button";
	const icon = el("span", "pa-date-icon");
	setIcon(icon, "calendar");
const label = el("span", "pa-date-label");
	if (opts.compact) {
		btn.addClass("pa-date-btn-compact");
		btn.title = t("pickDate");
		btn.append(icon);
	} else {
		btn.append(icon, label);
	}
	const input = el("input", "pa-date-input");
	input.type = "text";
	input.dir = "ltr";
	input.placeholder = calendar === "jalali" ? "1405/08/03" : "2026/10/25";
	input.setAttribute("aria-label", fa ? "تاریخ (سال/ماه/روز)" : "Date (YYYY/MM/DD)");
	input.autocomplete = "off";
	root.append(input, btn);
	const error = el("div", "pa-date-error");
	error.setAttribute("role", "status");
	root.appendChild(error);
	function validateInput() {
		const raw = normalizeDigits(input.value.trim());
		let valid = !raw;
		let next = "";
		const match = /^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/.exec(raw);
		if (match) {
			const [y, m, d] = match.slice(1).map(Number);
			try {
				if (y >= 1 && m >= 1 && m <= 12 && d >= 1 && d <= A.monthLen(y, m)) {
					next = A.toISO({y, m, d});
					const back = A.fromISO(next);
					valid = !!back && back.y === y && back.m === m && back.d === d;
				}
			} catch (_) { valid = false; }
		}
		input.setAttribute("aria-invalid", String(!valid));
		error.textContent = valid ? "" : (fa ? "تاریخ معتبر به صورت سال/ماه/روز وارد کنید." : "Enter a valid date as YYYY/MM/DD.");
		if (valid) {
			iso = next;
			label.textContent = displayText();
			view = viewFromISO(iso);
			if (isOpen) renderCal();
		}
		return valid;
	}
	input.addEventListener("input", validateInput);
	input.addEventListener("blur", () => { if (validateInput()) syncDisplay(); });
	let iso = "";
	let view = null;
	let pop = null;
	let isOpen = false;

	function viewFromISO(v) {
		if (v) {
			const p = A.fromISO(v);
			if (p) return {
				y: p.y,
				m: p.m
			}
		}
		const tp = A.todayParts();
		return {
			y: tp.y,
			m: tp.m
		}
	}

	function displayText() {
		if (!iso) return t("pickDate");
		let shown = iso;
		if (calendar === "jalali") {
			const j = Cal.isoToJ(iso);
			if (j) shown = localizeDigits(String(j.jd), fa) + " " + Cal.monthName(j.jm) + " " + localizeDigits(String(j.jy), fa)
		} else {
			const p = gregParts(iso);
			if (p) shown = localizeDigits(String(p.d), fa) + " " + gregMonthName(p.m) + " " + localizeDigits(String(p.y), fa)
		}
		const wd = isoWeekday(iso);
		return shown + (wd === null ? "" : " · " + Cal.weekdayName(wd))
	}

	function syncDisplay() {
		label.textContent = displayText();
		const p = iso ? A.fromISO(iso) : null;
		input.value = p ? localizeDigits(p.y + "/" + pad2(p.m) + "/" + pad2(p.d), fa) : "";
		input.setAttribute("aria-invalid", "false");
		error.textContent = "";
		btn.toggleClass("pa-empty-date", !iso)
	}

	function shiftMonths(k) {
		const idx = view.y * 12 + (view.m - 1) + k;
		view = {
			y: Math.floor(idx / 12),
			m: (idx % 12 + 12) % 12 + 1
		};
		renderCal()
	}

	function renderCal() {
		if (!pop) return;
		pop.empty();
		const head = el("div", "pa-cal-head");
		const prevY = el("button", "pa-cal-nav", "«");
		prevY.type = "button";
		const prevM = el("button", "pa-cal-nav", "‹");
		prevM.type = "button";
		const title = el("div", "pa-cal-title", A.monthName(view.m) + " " + localizeDigits(String(view.y), fa));
		const nextM = el("button", "pa-cal-nav", "›");
		nextM.type = "button";
		const nextY = el("button", "pa-cal-nav", "»");
		nextY.type = "button";
		prevY.onclick = e => {
			e.preventDefault();
			e.stopPropagation();
			shiftMonths(-12)
		};
		prevM.onclick = e => {
			e.preventDefault();
			e.stopPropagation();
			shiftMonths(-1)
		};
		nextM.onclick = e => {
			e.preventDefault();
			e.stopPropagation();
			shiftMonths(1)
		};
		nextY.onclick = e => {
			e.preventDefault();
			e.stopPropagation();
			shiftMonths(12)
		};
		head.append(prevY, prevM, title, nextM, nextY);
		pop.appendChild(head);
		const grid = el("div", "pa-cal-grid");
		for (let i = 0; i < 7; i++) {
			grid.appendChild(el("div", "pa-cal-wd", Cal.weekdayName((weekStart + i) % 7, CURRENT.locale, true)))
		}
		const first = A.partsToDate(view.y, view.m, 1);
		const firstCol = (first.getUTCDay() - weekStart + 7) % 7;
		for (let i = 0; i < firstCol; i++) grid.appendChild(el("span"));
		const len = A.monthLen(view.y, view.m);
		const todayIsoVal = todayISO();
		for (let d = 1; d <= len; d++) {
			const pISO = A.toISO({
				y: view.y,
				m: view.m,
				d
			});
			const dateObj = A.partsToDate(view.y, view.m, d);
			const cls = ["pa-cal-day"];
			if (pISO === todayIsoVal) cls.push("today");
			if (iso && pISO === iso) cls.push("selected");
			const holiday = Cal.isHoliday(dateObj) || (calendar === "jalali" || fa) && dateObj.getUTCDay() === 5;
			if (holiday) cls.push("holiday");
			const cell = el("button", cls.join(" "), localizeDigits(String(d), fa));
			cell.type = "button";
			const evs = Cal.eventsOf(dateObj);
			cell.title = Cal.weekdayName(dateObj.getUTCDay()) + " " + localizeDigits(view.y + "/" + view.m + "/" + d, fa) + (evs.length ? "\n" + evs.join(" • ") : "");
			if (evs.length) cell.appendChild(el("span", "pa-cal-dot"));
			cell.onclick = e => {
				e.preventDefault();
				e.stopPropagation();
				iso = pISO;
				syncDisplay();
				closePop()
			};
			grid.appendChild(cell)
		}
		pop.appendChild(grid);
		const foot = el("div", "pa-cal-foot");
		const todayBtn = el("button", "pa-btn small", t("todayBtn"));
		todayBtn.type = "button";
		todayBtn.onclick = e => {
			e.preventDefault();
			e.stopPropagation();
			iso = todayIsoVal;
			view = viewFromISO(iso);
			syncDisplay();
			closePop()
		};
		const clearBtn = el("button", "pa-btn small", t("clearBtn"));
		clearBtn.type = "button";
		clearBtn.onclick = e => {
			e.preventDefault();
			e.stopPropagation();
			iso = "";
			syncDisplay();
			closePop()
		};
		foot.append(todayBtn, clearBtn);
		pop.appendChild(foot)
	}

	function positionPop() {
		if (!pop) return;
		const r = btn.getBoundingClientRect();
		if (!r.width && !r.height || !btn.isConnected) {
			closePop();
			return
		}
		const w = pop.offsetWidth || 268;
		const h = pop.offsetHeight || 320;
		let left = r.left;
		if (left + w > window.innerWidth - 8) left = window.innerWidth - w - 8;
		if (left < 8) left = 8;
		let top = r.bottom + 4;
		if (top + h > window.innerHeight - 8) top = Math.max(8, r.top - h - 4);
		pop.style.left = Math.round(left) + "px";
		pop.style.top = Math.round(top) + "px"
	}
	const onDocPointer = e => {
		if (!isOpen) return;
		if (!btn.isConnected) {
			closePop();
			return
		}
		const target = e.target;
		if (target instanceof Node) {
			if (pop && pop.contains(target)) return;
			if (btn.contains(target)) return
		}
		closePop()
	};
	const onDocKey = e => {
		if (!isOpen) return;
		if (e.key === "Escape") {
			e.preventDefault();
			e.stopPropagation();
			closePop()
		} else if (e.key === "Tab") closePop()
	};
	const onReposition = () => {
		if (isOpen) positionPop()
	};

	function openPop() {
		if (isOpen) {
			closePop();
			return
		}
		closeActivePicker();
		Cal.ensure(Cal.appRef);
		view = viewFromISO(iso);
		pop = el("div", "pa-cal-pop");
		pop.setAttribute("dir", fa ? "rtl" : "ltr");
		renderCal();
		document.body.appendChild(pop);
		pop.style.visibility = "hidden";
		positionPop();
		pop.style.visibility = "";
		isOpen = true;
		btn.addClass("pa-open");
		activePicker = api;
		document.addEventListener("pointerdown", onDocPointer, true);
		document.addEventListener("mousedown", onDocPointer, true);
		document.addEventListener("keydown", onDocKey, true);
		window.addEventListener("resize", onReposition);
		window.addEventListener("scroll", onReposition, true)
	}

	function closePop() {
		if (!isOpen && !pop) return;
		isOpen = false;
		btn.removeClass("pa-open");
		if (pop) {
			pop.remove();
			pop = null
		}
		document.removeEventListener("pointerdown", onDocPointer, true);
		document.removeEventListener("mousedown", onDocPointer, true);
		document.removeEventListener("keydown", onDocKey, true);
		window.removeEventListener("resize", onReposition);
		window.removeEventListener("scroll", onReposition, true);
		if (activePicker === api) activePicker = null
	}
	btn.addEventListener("click", e => {
		e.preventDefault();
		e.stopPropagation();
		if (isOpen) closePop();
		else openPop()
	});
	const api = {
		el: root,
		get: () => iso,
		validate: validateInput,
		set: v => {
			iso = v || "";
			view = viewFromISO(iso);
			syncDisplay()
		},
		close: closePop
	};
	syncDisplay();
	return api
}

/* ✅ FIX #22: TextPromptModal — جایگزین prompt() */
class TextPromptModal extends Modal {
	constructor(app, opts) {
		super(app);
		this.opts = opts
	}
	onOpen() {
		modalRtl(this);
		this.titleEl.setText(this.opts.title || "");
		const form = this.contentEl.createDiv("pa-form");
		if (this.opts.desc) form.createDiv("pa-muted").setText(this.opts.desc);
		const input = inputText(this.opts.placeholder || "");
		input.value = this.opts.value || "";
		field(form, this.opts.label || "", input);
		const err = form.createDiv("pa-form-error");
		const fail = m => {
			err.setText(m);
			err.addClass("show")
		};
		const submit = async () => {
			const v = input.value.trim();
			if (!v) return fail(this.opts.requiredMsg || t("nameRequired"));
			if (this.opts.validate) {
				const msg = this.opts.validate(v);
				if (msg) return fail(msg)
			}
			this.close();
			await this.opts.onSubmit(v)
		};
		const actions = form.createDiv("pa-actions");
		const cancel = el("button", "pa-btn", t("cancel"));
		cancel.onclick = () => this.close();
		const ok = el("button", "pa-btn primary", this.opts.confirmLabel || t("save"));
		ok.onclick = submit;
		actions.append(cancel, ok);
		form.addEventListener("keydown", e => {
			if (e.key === "Enter") {
				e.preventDefault();
				void submit()
			}
		});
		this.modalEl.addClass("pa-mobile-modal");
		this._cleanupKeyboard = attachMobileKeyboardHandler(this);
		input.focus()
	}
	onClose() {
		if (this._cleanupKeyboard) this._cleanupKeyboard();
		this.contentEl.empty()
	}
}

class HelpModal extends Modal {
	constructor(app, title, body) {
		super(app);
		this._title = title;
		this._body = body
	}
	onOpen() {
		modalRtl(this);
		this.titleEl.setText(this._title);
		this.contentEl.createDiv("pa-help-body").setText(this._body);
		const actions = this.contentEl.createDiv("pa-actions");
		const closeBtn = el("button", "pa-btn primary", t("close"));
		closeBtn.onclick = () => this.close();
		actions.appendChild(closeBtn)
	}
	onClose() {
		this.contentEl.empty()
	}
}

function helpIcon(app, tipKey) {
	const btn = el("button", "pa-help-btn");
	btn.type = "button";
	setIcon(btn, "help-circle");
	attachTooltip(btn, t("helpTitle"), t(tipKey), {
		both: true,
		delay: 150
	});
	btn.onclick = e => {
		e.preventDefault();
		e.stopPropagation();
		new HelpModal(app, t("helpTitle"), t(tipKey)).open()
	};
	return btn
}
class ConfirmModal extends Modal {
	constructor(app, opts) {
		super(app);
		this.opts = opts
	}
	onOpen() {
		modalRtl(this);
		this.titleEl.setText(this.opts.title);
		for (const line of this.opts.lines) this.contentEl.createDiv("pa-muted").setText(line);
		const actions = this.contentEl.createDiv("pa-actions");
		const cancel = el("button", "pa-btn", t("cancel"));
		cancel.onclick = () => this.close();
		const ok = el("button", "pa-btn " + (this.opts.danger ? "danger" : "primary"), this.opts.confirmLabel || t("confirm"));
		ok.onclick = async () => {
			this.close();
			await this.opts.onConfirm()
		};
		actions.append(cancel, ok)
	}
	onClose() {
		this.contentEl.empty()
	}
}
class PersonModal extends Modal {
	constructor(app, store, person, opts = {}) {
		super(app);
		this.store = store;
		this.person = person;
		this.opts = opts
	}
	onOpen() {
		modalRtl(this);
		const p = this.person;
		this.titleEl.setText(p ? t("editPersonTitle") : t("addPersonTitle"));
		const form = this.contentEl.createDiv("pa-form");
		const err = form.createDiv("pa-form-error");
		const fail = m => {
			err.setText(m);
			err.addClass("show")
		};
		const name = inputText(t("phName"));
		name.value = p ? p.name : "";
		field(form, t("fName"), name);
		const phone = inputText(t("phPhone"));
		phone.type = "tel";
		phone.value = p && p.phone || "";
		field(form, t("fPhone"), phone);
		const email = inputText(t("phEmail"));
		email.type = "email";
		email.value = p && p.email || "";
		field(form, t("fEmail"), email);
		const tags = inputText(t("phTags"));
		tags.value = p && p.tags && p.tags.length ? p.tags.join("، ") : "";
		const tagsField = field(form, t("fTags"), tags);
		tagsField.createDiv("pa-hint").setText(t("fTagsHint"));
		const note = document.createElement("textarea");
		note.rows = 4;
		note.placeholder = t("phNote");
		note.value = p && p.note || "";
		field(form, t("fNote"), note);
		const submit = async () => {
			const n = name.value.trim();
			if (!n) return fail(t("nameRequired"));
			const parsedTags = tags.value.split(/[,،\n]+/).map(x => x.trim()).filter(Boolean);
			const payload = {
				name: n,
				phone: phone.value.trim(),
				email: email.value.trim(),
				tags: parsedTags,
				note: note.value.trim()
			};
			if (p) await this.store.updatePerson(p.id, payload);
			else await this.store.addPerson(payload);
			new Notice(t("personSaved"));
			if (this.opts.onSaved) this.opts.onSaved();
			this.close()
		};
		const actions = form.createDiv("pa-actions");
		const cancel = el("button", "pa-btn", t("cancel"));
		cancel.onclick = () => this.close();
		const saveBtn = el("button", "pa-btn primary", t("save"));
		saveBtn.onclick = submit;
		actions.append(cancel, saveBtn);
		form.addEventListener("keydown", e => {
			if (e.key === "Enter" && e.target.tagName !== "TEXTAREA") {
				e.preventDefault();
				void submit()
			}
		});
		this.modalEl.addClass("pa-mobile-modal");
		this._cleanupKeyboard = attachMobileKeyboardHandler(this);
		name.focus()
	}
	onClose() {
		if (this._cleanupKeyboard) this._cleanupKeyboard();
		this.contentEl.empty()
	}
}
/* ===== تبدیل عدد به حروف فارسی ===== */
const PA_ONES = ["", "یک", "دو", "سه", "چهار", "پنج", "شش", "هفت", "هشت", "نه"];
const PA_TEENS = ["ده", "یازده", "دوازده", "سیزده", "چهارده", "پانزده", "شانزده", "هفده", "هجده", "نوزده"];
const PA_TENS = ["", "", "بیست", "سی", "چهل", "پنجاه", "شصت", "هفتاد", "هشتاد", "نود"];
const PA_HUNDREDS = ["", "صد", "دویست", "سیصد", "چهارصد", "پانصد", "ششصد", "هفتصد", "هشتصد", "نهصد"];
const PA_SCALES = ["", "هزار", "میلیون", "میلیارد", "تریلیون"];

function threeDigitsToFaWords(num) {
	if (num === 0) return "";
	const h = Math.floor(num / 100);
	const rem = num % 100;
	const parts = [];
	if (h > 0) parts.push(PA_HUNDREDS[h]);
	if (rem >= 10 && rem < 20) {
		parts.push(PA_TEENS[rem - 10]);
	} else {
		const t = Math.floor(rem / 10);
		const o = rem % 10;
		if (t > 0) parts.push(PA_TENS[t]);
		if (o > 0) parts.push(PA_ONES[o]);
	}
	return parts.join(" و ");
}

function numberToPersianWords(n) {
	if (!n || isNaN(n) || n <= 0) return "";
	const intPart = Math.floor(Math.abs(n));
	if (intPart === 0) return "";
	if (intPart >= 1e15) return "";
	const chunks = [];
	let temp = intPart;
	let scaleIdx = 0;
	while (temp > 0) {
		const chunk = temp % 1000;
		if (chunk > 0) {
			const words = threeDigitsToFaWords(chunk);
			const scale = PA_SCALES[scaleIdx] || "";
			chunks.unshift(scale ? words + " " + scale : words);
		}
		temp = Math.floor(temp / 1000);
		scaleIdx++;
	}
	return chunks.join(" و ");
}

class ModeSetupModal extends Modal {
	constructor(app, plugin, onSaved) {
		super(app);
		this.plugin = plugin;
		this.onSaved = onSaved;
		const s = plugin.settings;
		this.selected = s.enableDebts && s.enableFinance ? "both" : s.enableFinance ? "finance" : "debts"
	}
	onOpen() {
		modalRtl(this);
		this.modalEl.addClass("pa-mode-modal");
		this.titleEl.setText(t("modeSetupTitle"));
		this.contentEl.createDiv("pa-muted pa-mode-intro").setText(t("modeSetupIntro"));
		const grid = this.contentEl.createDiv("pa-mode-grid");
		const options = [
			{ id: "debts", icon: "users", title: t("modeDebtsOnly"), desc: t("modeDebtsOnlyDesc") },
			{ id: "finance", icon: "wallet", title: t("modeFinanceOnly"), desc: t("modeFinanceOnlyDesc") },
			{ id: "both", icon: "layers", title: t("modeBoth"), desc: t("modeBothDesc") }
		];
		const cards = new Map;
		const updateActive = () => {
			cards.forEach((c, id) => c.toggleClass("active", id === this.selected))
		};
		for (const opt of options) {
			const card = grid.createDiv("pa-mode-card");
			const ic = card.createDiv("pa-mode-icon");
			setIcon(ic, opt.icon);
			const copy = card.createDiv("pa-mode-copy");
			copy.createDiv("pa-mode-title").setText(opt.title);
			copy.createDiv("pa-mode-desc").setText(opt.desc);
			const radio = card.createDiv("pa-mode-radio");
			card.onclick = () => {
				this.selected = opt.id;
				updateActive()
			};
			cards.set(opt.id, card)
		}
		updateActive();
		const actions = this.contentEl.createDiv("pa-actions pa-modal-footer");
		const saveBtn = el("button", "pa-btn primary pa-btn-submit", t("modeStartBtn"));
		saveBtn.onclick = async () => {
			const s = this.plugin.settings;
			s.enableDebts = this.selected === "debts" || this.selected === "both";
			s.enableFinance = this.selected === "finance" || this.selected === "both";
			s.hasChosenMode = true;
			await this.plugin.saveSettings();
			if (s.enableFinance) await this.plugin.accounts.ensureDefaultAccount();
			if (this.onSaved) this.onSaved();
			this.close()
		};
		actions.appendChild(saveBtn)
	}
	onClose() {
		this.contentEl.empty()
	}
}

class AccountModal extends Modal {
	constructor(app, store, existing, opts = {}) {
		super(app);
		this.store = store;
		this.existing = existing;
		this.opts = opts
	}
	onOpen() {
		modalRtl(this);
		const a = this.existing;
		const fa = CURRENT.locale === "fa";
		this.titleEl.setText(a ? t("editAccountTitle") : t("addAccountTitle"));
		const form = this.contentEl.createDiv("pa-form");
		const err = form.createDiv("pa-form-error");
		const fail = m => { err.setText(m); err.addClass("show") };

		const name = inputText(fa ? "مثلاً کارت ملت، کیف‌پول نقدی" : "e.g. Main Bank, Cash Wallet");
		name.value = a ? a.name : "";
		field(form, t("fName"), name);

		const typeSel = document.createElement("select");
		for (const ty of ACCOUNT_TYPES) typeSel.appendChild(new Option(accountTypeLabel(ty), ty));
		typeSel.value = a ? a.type : "bank";
		field(form, t("fAccountType"), typeSel);

		const initInput = inputText("0");
		initInput.inputMode = "decimal";
		initInput.value = a ? String(a.initialBalance || 0) : "0";
		field(form, t("fInitialBalance"), initInput);
		attachAmountInput(initInput, () => CURRENT.locale === "fa").refresh();

		const note = document.createElement("textarea");
		note.rows = 3;
		note.placeholder = t("phNote");
		note.value = a && a.note || "";
		field(form, t("fNote"), note);

		const defRow = form.createDiv("pa-check-row");
		const defChk = document.createElement("input");
		defChk.type = "checkbox";
		defChk.id = "pa-acc-default-chk";
		defChk.checked = a ? Boolean(a.isDefault) : ((this.store.data.accounts || []).length === 0);
		const defLbl = document.createElement("label");
		defLbl.setAttribute("for", "pa-acc-default-chk");
		defLbl.setText(t("setAsDefaultAcc"));
		defRow.append(defChk, defLbl);

		const submit = async () => {
			const n = name.value.trim();
			if (!n) return fail(t("nameRequired"));
			const bal = cleanNumber(initInput.value);
			const payload = { name: n, type: typeSel.value, initialBalance: bal, isDefault: defChk.checked, note: note.value.trim() };
			if (a) await this.store.updateAccount(a.id, payload);
			else await this.store.addAccount(payload);
			new Notice(t("accountSaved"));
			if (this.opts.onSaved) this.opts.onSaved();
			this.close()
		};
		const actions = form.createDiv("pa-actions pa-modal-footer");
		const cancel = el("button", "pa-btn pa-btn-cancel", t("cancel"));
		cancel.onclick = () => this.close();
		const saveBtn = el("button", "pa-btn primary pa-btn-submit", t("save"));
		saveBtn.onclick = submit;
		actions.append(cancel, saveBtn);
		form.addEventListener("keydown", e => {
			if (e.key === "Enter" && e.target.tagName !== "TEXTAREA") { e.preventDefault(); void submit() }
		});
		this.modalEl.addClass("pa-mobile-modal");
		this._cleanupKeyboard = attachMobileKeyboardHandler(this);
		name.focus()
	}
	onClose() {
		if (this._cleanupKeyboard) this._cleanupKeyboard();
		this.contentEl.empty()
	}
}

class BudgetModal extends Modal {
	constructor(app, store, existing, opts = {}) {
		super(app);
		this.store = store;
		this.existing = existing;
		this.opts = opts
	}
	onOpen() {
		modalRtl(this);
		const b = this.existing;
		this.titleEl.setText(b ? t("editBudgetTitle") : t("addBudgetTitle"));
		const form = this.contentEl.createDiv("pa-form");
		const err = form.createDiv("pa-form-error");
		const fail = m => { err.setText(m); err.addClass("show") };

		const catSel = document.createElement("select");
		const cats = this.store.plugin.settings.expenseCategories || [];
		for (const c of cats) catSel.appendChild(new Option(c, c));
		if (b && !cats.includes(b.category)) catSel.appendChild(new Option(b.category, b.category));
		if (b) catSel.value = b.category;
		field(form, t("fCategory"), catSel);

		const limitInput = inputText(t("phAmount"));
		limitInput.inputMode = "decimal";
		limitInput.value = b ? String(b.limit) : "";
		field(form, t("fBudgetLimit"), limitInput);
		attachAmountInput(limitInput, () => CURRENT.locale === "fa").refresh();

		const submit = async () => {
			const cat = catSel.value;
			const lim = parseAmount(limitInput.value);
			if (!cat) return fail(t("fCategory"));
			if (!lim || lim <= 0) return fail(t("amountInvalid"));
			if (b) await this.store.updateBudget(b.id, { category: cat, limit: lim });
			else await this.store.addBudget({ category: cat, limit: lim });
			new Notice(t("budgetSaved"));
			if (this.opts.onSaved) this.opts.onSaved();
			this.close()
		};
		const actions = form.createDiv("pa-actions pa-modal-footer");
		const cancel = el("button", "pa-btn pa-btn-cancel", t("cancel"));
		cancel.onclick = () => this.close();
		const saveBtn = el("button", "pa-btn primary pa-btn-submit", t("save"));
		saveBtn.onclick = submit;
		actions.append(cancel, saveBtn);
		form.addEventListener("keydown", e => {
			if (e.key === "Enter") { e.preventDefault(); void submit() }
		});
		limitInput.focus()
	}
	onClose() {
		this.contentEl.empty()
	}
}

class RecurringModal extends Modal {
	constructor(app, store, existing, opts = {}) {
		super(app);
		this.store = store;
		this.existing = existing;
		this.opts = opts
	}
	onOpen() {
		modalRtl(this);
		const r = this.existing;
		const s = this.store.plugin.settings;
		this.titleEl.setText(r ? t("editRecurringTitle") : t("addRecurringTitle"));
		const form = this.contentEl.createDiv("pa-form");
		const err = form.createDiv("pa-form-error");
		const fail = m => { err.setText(m); err.addClass("show") };

		const name = inputText(CURRENT.locale === "fa" ? "مثلاً اجاره خانه، اشتراک اینترنت" : "e.g. Monthly Rent, Internet");
		name.value = r ? r.name : "";
		field(form, t("fName"), name);

		const typeSel = document.createElement("select");
		const allowed = [];
		if (s.enableFinance) allowed.push("expense", "income");
		if (s.enableDebts) allowed.push("receivable", "debt");
		for (const ty of allowed) typeSel.appendChild(new Option(typeLabel(ty), ty));
		typeSel.value = r && allowed.includes(r.type) ? r.type : allowed[0];
		field(form, t("fType"), typeSel);

		const amt = inputText(t("phAmount"));
		amt.inputMode = "decimal";
		amt.value = r ? String(r.amount) : "";
		field(form, t("fAmount"), amt);
		attachAmountInput(amt, () => CURRENT.locale === "fa").refresh();

		const freqSel = document.createElement("select");
		for (const fr of RECURRING_FREQS) freqSel.appendChild(new Option(freqLabel(fr), fr));
		freqSel.value = r && RECURRING_FREQS.includes(r.frequency) ? r.frequency : "monthly";
		field(form, t("fFrequency"), freqSel);

		const dowSel = document.createElement("select");
		const weekOrder = s.calendar === "jalali" || CURRENT.locale === "fa" ? [6, 0, 1, 2, 3, 4, 5] : [0, 1, 2, 3, 4, 5, 6];
		for (const wd of weekOrder) dowSel.appendChild(new Option(Cal.weekdayName(wd), String(wd)));
		dowSel.value = r && r.dayOfWeek != null ? String(r.dayOfWeek) : String(weekOrder[0]);
		const dowField = field(form, t("fDayOfWeek"), dowSel);

		const monthSel = document.createElement("select");
		for (let m = 1; m <= 12; m++) {
			const mName = s.calendar === "jalali" ? Cal.monthName(m) : gregMonthName(m);
			monthSel.appendChild(new Option(mName, String(m)));
		}
		monthSel.value = r && r.monthOfYear != null ? String(r.monthOfYear) : "1";
		const monthField = field(form, t("fMonthOfYear"), monthSel);

		const dayInput = inputText("1");
		dayInput.type = "number";
		dayInput.min = "1";
		dayInput.max = "31";
		dayInput.value = r ? String(r.dayOfMonth) : "1";
		const dayField = field(form, t("fDayOfMonth"), dayInput);

		const syncFreqFields = () => {
			const fr = freqSel.value;
			dowField.toggleClass("pa-hidden", fr !== "weekly");
			monthField.toggleClass("pa-hidden", fr !== "yearly");
			dayField.toggleClass("pa-hidden", fr !== "monthly" && fr !== "yearly");
		};
		freqSel.onchange = syncFreqFields;
		syncFreqFields();

		const accSel = document.createElement("select");
		accSel.appendChild(new Option(t("noAccount"), ""));
		for (const a of sortedAccounts(this.store.data.accounts)) accSel.appendChild(new Option((a.isDefault ? "★ " : "") + a.name, a.id));
		const recDefAcc = getDefaultAccount(this.store.data);
		accSel.value = r ? (r.accountId || "") : (recDefAcc ? recDefAcc.id : "");
		const accField = field(form, t("fAccount"), accSel);

		const catSel = document.createElement("select");
		const rebuildCats = () => {
			const prev = catSel.value || (r && r.category) || "";
			catSel.empty();
			catSel.appendChild(new Option(t("noCategory"), ""));
			const ty = typeSel.value;
			const list = ty === "expense" ? s.expenseCategories : ty === "income" ? s.incomeCategories : s.categories;
			for (const c of list || []) catSel.appendChild(new Option(c, c));
			catSel.value = prev
		};
		field(form, t("fCategory"), catSel);
		typeSel.onchange = () => {
			accField.toggleClass("pa-hidden", !s.enableFinance);
			rebuildCats()
		};
		accField.toggleClass("pa-hidden", !s.enableFinance);
		rebuildCats();

		const desc = inputText(t("phDesc"));
		desc.value = r && r.description || "";
		field(form, t("fDesc"), desc);

		const submit = async () => {
			const n = name.value.trim();
			const v = parseAmount(amt.value);
			const d = Math.max(1, Math.min(31, parseInt(dayInput.value, 10) || 1));
			if (!n) return fail(t("nameRequired"));
			if (!v || v <= 0) return fail(t("amountInvalid"));
			const payload = {
				name: n,
				type: typeSel.value,
				amount: v,
				frequency: freqSel.value,
				dayOfWeek: parseInt(dowSel.value, 10) || 0,
				monthOfYear: parseInt(monthSel.value, 10) || 1,
				dayOfMonth: d,
				accountId: accSel.value || undefined,
				category: catSel.value || undefined,
				description: desc.value.trim() || undefined
			};
			if (r) await this.store.updateRecurring(r.id, payload);
			else await this.store.addRecurring(payload);
			new Notice(t("recurringSaved"));
			if (this.opts.onSaved) this.opts.onSaved();
			this.close()
		};
		const actions = form.createDiv("pa-actions pa-modal-footer");
		const cancel = el("button", "pa-btn pa-btn-cancel", t("cancel"));
		cancel.onclick = () => this.close();
		const saveBtn = el("button", "pa-btn primary pa-btn-submit", t("save"));
		saveBtn.onclick = submit;
		actions.append(cancel, saveBtn);
		name.focus()
	}
	onClose() {		this.contentEl.empty()
	}
}

class TransactionFormModal extends Modal {
	constructor(app, store, existing, opts = {}) {
		super(app);
		this.store = store;
		this.existing = existing;
		this.opts = opts;
		const s = store.plugin.settings;
		const defaultType = s.enableFinance ? "expense" : "receivable";
		this.type = existing ? existing.type : opts.preset && opts.preset.type || defaultType;
		this.group = isFinanceType(this.type) ? "finance" : "debts";
		this._lastFinType = isFinanceType(this.type) ? this.type : "expense";
		this._lastDebtType = isDebtType(this.type) ? this.type : "receivable";
		this._calCloses = []
	}
	onOpen() {
		modalRtl(this);
		const preset = this.opts.preset || {};
		const editing = !!this.existing;
		const fa = CURRENT.locale === "fa";
		const s = this.store.plugin.settings;
		const calendar = s.calendar;
		const bothModes = !!(s.enableFinance && s.enableDebts) && !preset.paymentOnly;
		Cal.ensure(this.store.plugin.app);
		this.titleEl.setText(editing ? t("editTxTitle") : t("addTxTitle"));
		this.modalEl.setAttribute("data-tx-type", this.type);
		const form = this.contentEl.createDiv("pa-form pa-modern-tx-form pa-compact-tx-form");

		/* تب اصلی / جزئیات تکمیلی */
		const tabs = form.createDiv("pa-form-tabs");
		const mainTab = el("button", "pa-form-tab active");
		setIcon(mainTab.createSpan("pa-tab-icon"), "info");
		mainTab.createSpan().setText(fa ? "اطلاعات اصلی" : "Main Info");

		const detailsTab = el("button", "pa-form-tab");
		setIcon(detailsTab.createSpan("pa-tab-icon"), "sliders-horizontal");
		detailsTab.createSpan().setText(fa ? "جزئیات تکمیلی" : "Details");
		const detailsBadge = detailsTab.createSpan("pa-tab-badge pa-hidden");
		detailsBadge.setText("•");

		mainTab.type = detailsTab.type = "button";
		tabs.append(mainTab, detailsTab);

		const mainPane = form.createDiv("pa-form-pane active");
		const detailsPane = form.createDiv("pa-form-pane");
		const switchTab = tab => {
			const isMain = tab === "main";
			mainTab.toggleClass("active", isMain);
			detailsTab.toggleClass("active", !isMain);
			mainPane.toggleClass("active", isMain);
			detailsPane.toggleClass("active", !isMain)
		};
		mainTab.onclick = () => switchTab("main");
		detailsTab.onclick = () => switchTab("details");

		const err = form.createDiv("pa-form-error");
		const fail = m => { err.setText(m); err.addClass("show") };

		/* ۱) انتخاب گروه (فقط وقتی هر دو حالت فعال هستند) + دکمه‌های فشردهٔ نوع تراکنش */
		const typeWrap = mainPane.createDiv("pa-field pa-field-type");
		let groupBar = null;
		const groupBtns = new Map;
		if (bothModes) {
			groupBar = typeWrap.createDiv("pa-group-switch");
			const groups = [
				{ id: "finance", icon: "wallet", label: t("grpFinance") },
				{ id: "debts", icon: "users", label: t("grpDebts") }
			];
			for (const g of groups) {
				const gb = el("button", "pa-group-btn" + (this.group === g.id ? " active" : ""));
				gb.type = "button";
				setIcon(gb.createSpan("pa-group-icon"), g.icon);
				gb.createSpan().setText(g.label);
				gb.onclick = () => {
					if (this.group === g.id) return;
					this.group = g.id;
					this.type = g.id === "finance" ? this._lastFinType : this._lastDebtType;
					this.modalEl.setAttribute("data-tx-type", this.type);
					groupBtns.forEach((btn, id) => btn.toggleClass("active", id === g.id));
					renderTypeButtons();
					syncVisibility()
				};
				groupBtns.set(g.id, gb);
				groupBar.appendChild(gb)
			}
		} else {
			typeWrap.createEl("label").setText(t("fType"))
		}

		const seg = typeWrap.createDiv("pa-seg pa-seg-compact");
		const typeIcons = {
			expense: "arrow-up-circle",
			income: "arrow-down-circle",
			transfer: "arrow-left-right",
			receivable: "arrow-down-left",
			debt: "arrow-up-right",
			payment_received: "check-circle-2",
			payment_made: "send"
		};

		const renderTypeButtons = () => {
			seg.empty();
			let opts = [];
			if (preset.paymentOnly) {
				opts = ["payment_received", "payment_made"]
			} else if (bothModes) {
				opts = this.group === "finance"
					? ["expense", "income", "transfer"]
					: ["receivable", "debt", "payment_received", "payment_made"]
			} else if (s.enableFinance) {
				opts = ["expense", "income", "transfer"]
			} else {
				opts = ["receivable", "debt", "payment_received", "payment_made"]
			}
			if (editing && !opts.includes(this.type)) opts.unshift(this.type);
			seg.toggleClass("pa-seg-cols-3", opts.length === 3);
			seg.toggleClass("pa-seg-cols-2", opts.length !== 3);
			for (const ty of opts) {
				const b = el("button", "pa-btn pa-type-pill" + (ty === this.type ? " active" : ""));
				b.type = "button";
				b.setAttribute("data-type", ty);
				setIcon(b.createSpan("pa-type-icon"), typeIcons[ty] || "circle");
				b.createSpan("pa-type-label").setText(typeLabel(ty));
				if (ty === "transfer") {
					attachTooltip(b, fa ? "جابه‌جایی پول بین حساب‌های خودتان" : "Move money between your own accounts", null, { delay: 400 })
				}
				b.onclick = () => {
					this.type = ty;
					if (isFinanceType(ty)) this._lastFinType = ty;
					else this._lastDebtType = ty;
					this.modalEl.setAttribute("data-tx-type", ty);
					seg.querySelectorAll(".pa-type-pill").forEach(btn => {
						btn.toggleClass("active", btn.getAttribute("data-type") === ty)
					});
					syncVisibility()
				};
				seg.appendChild(b)
			}
		};

		/* ۲) مبلغ */
		const amountFieldWrap = mainPane.createDiv("pa-field pa-field-amount");
		const amountHead = amountFieldWrap.createDiv("pa-field-head");
		amountHead.createEl("label").setText(t("fAmount"));
		amountHead.createSpan("pa-currency-pill").setText(this.store.fmt.currencyLabel());

		const amountInputBox = amountFieldWrap.createDiv("pa-input-icon-wrap pa-amount-box");
		setIcon(amountInputBox.createSpan("pa-input-icon"), "coins");
		const amount = inputText(t("phAmount"));
		amount.inputMode = "decimal";
		amount.value = editing ? String(this.existing.amount) : preset.amount != null ? String(preset.amount) : "";
		amountInputBox.appendChild(amount);
		const amtFmt = attachAmountInput(amount, () => CURRENT.locale === "fa");
		amtFmt.refresh();


		const amountWordsEl = amountFieldWrap.createDiv("pa-amount-words");
		const updateAmountWords = () => {
			const v = parseAmount(amount.value);
			if (v && v > 0) {
				if (fa) {
					const w = numberToPersianWords(v);
					amountWordsEl.setText(w ? w + " " + this.store.fmt.currencyLabel() : "");
					amountWordsEl.toggleClass("show", !!w)
				} else {
					amountWordsEl.setText(this.store.fmt.amount(v));
					amountWordsEl.addClass("show")
				}
			} else {
				amountWordsEl.setText("");
				amountWordsEl.removeClass("show")
			}
		};
		amount.addEventListener("input", updateAmountWords);

		const quickChips = amountFieldWrap.createDiv("pa-quick-amounts");
		const curCode = s.currency;
		const isHighDenom = curCode === "toman" || curCode === "rial";
		const presets = isHighDenom ? [
			{ label: fa ? "+۱۰۰ هزار" : "+100K", add: 100000 },
			{ label: fa ? "+۵۰۰ هزار" : "+500K", add: 500000 },
			{ label: fa ? "+۱ میلیون" : "+1M", add: 1000000 },
			{ label: fa ? "+۵ میلیون" : "+5M", add: 5000000 }
		] : [
			{ label: fa ? "+۱۰" : "+10", add: 10 },
			{ label: fa ? "+۵۰" : "+50", add: 50 },
			{ label: fa ? "+۱۰۰" : "+100", add: 100 },
			{ label: fa ? "+۵۰۰" : "+500", add: 500 }
		];
		for (const pr of presets) {
			const chip = el("button", "pa-quick-chip", pr.label);
			chip.type = "button";
			chip.onclick = () => {
				const cur = parseAmount(amount.value) || 0;
				amount.value = String(cur + pr.add);
				amtFmt.refresh();
				updateAmountWords()
			};
			quickChips.appendChild(chip)
		}
		const clearAmtChip = el("button", "pa-quick-chip pa-chip-clear", fa ? "پاک" : "Clear");
		clearAmtChip.type = "button";
		clearAmtChip.onclick = () => { amount.value = ""; updateAmountWords(); amount.focus() };
		quickChips.appendChild(clearAmtChip);
		updateAmountWords();

		/* ۳) حساب مبدأ و مقصد (در حالت انتقال کنار هم در یک ردیف) */
		const accountsList = sortedAccounts(this.store.data.accounts);
		const defAcc = getDefaultAccount(this.store.data);
		const accRowWrap = mainPane.createDiv("pa-acc-row-wrap");

		const accSel = document.createElement("select");
		accSel.appendChild(new Option(t("noAccount"), ""));
		for (const a of accountsList) accSel.appendChild(new Option((a.isDefault ? "★ " : "") + a.name, a.id));
		accSel.value = editing && this.existing.accountId ? this.existing.accountId : preset.accountId || (defAcc ? defAcc.id : "");
		const accFieldWrap = field(accRowWrap, t("fAccount"), accSel);
		const accLabelEl = accFieldWrap.querySelector("label");

		const toAccSel = document.createElement("select");
		toAccSel.appendChild(new Option(t("noAccount"), ""));
		for (const a of accountsList) toAccSel.appendChild(new Option((a.isDefault ? "★ " : "") + a.name, a.id));
		const fallbackTo = accountsList.find(a => a.id !== accSel.value);
		toAccSel.value = editing && this.existing.toAccountId ? this.existing.toAccountId : (fallbackTo ? fallbackTo.id : "");
		const toAccFieldWrap = field(accRowWrap, t("fToAccount"), toAccSel);

		/* ۴) شخص (فقط برای طلب و بدهی) */
		const lockedPersonId = preset.lockPerson ? this.existing ? this.existing.personId : preset.personId || "" : "";
		const personWrap = mainPane.createDiv("pa-field pa-field-person");
		personWrap.createEl("label").setText(t("fPerson"));
		let personInput = null;
		if (lockedPersonId) {
			const lockedBox = personWrap.createDiv("pa-locked-box");
			setIcon(lockedBox.createSpan("pa-input-icon"), "user-check");
			lockedBox.appendChild(el("span", "pa-locked", this.store.personName(lockedPersonId)))
		} else {
			const personInputBox = personWrap.createDiv("pa-input-icon-wrap");
			setIcon(personInputBox.createSpan("pa-input-icon"), "user");
			personInput = inputText(t("phPerson"));
			personInput.setAttribute("list", "pa-person-options");
			personInput.value = this.existing ? this.store.personName(this.existing.personId) : preset.personName || "";
			personInputBox.appendChild(personInput);
			attachAvak(personInput, { buttonContainer: personInputBox });
			const dl = document.createElement("datalist");
			dl.id = "pa-person-options";
			for (const p of this.store.data.people) dl.appendChild(new Option(p.name, p.name));
			personWrap.appendChild(dl);

			const balances = this.store.ledger ? this.store.ledger.balances : computeBalances(this.store.data);
			const unsettledPeople = this.store.data.people.filter(p => {
				const b = balances.get(p.id);
				return b && (b.remainingReceivable > EPS || b.remainingDebt > EPS)
			});
			if (unsettledPeople.length > 0) {
				const recentWrap = personWrap.createDiv("pa-person-chips");
				for (const p of unsettledPeople.slice(0, 5)) {
					const pChip = el("button", "pa-person-chip", p.name);
					pChip.type = "button";
					pChip.onclick = () => { personInput.value = p.name };
					recentWrap.appendChild(pChip)
				}
			}
		}

		/* ۵) تاریخ */
		const dateCtl = createDatePicker(calendar, fa);
		this._calCloses.push(dateCtl.close);
		field(mainPane, t("fDate"), dateCtl.el);
		dateCtl.set(editing ? this.existing.date : todayISO());
		attachTooltip(dateCtl.el, t("tipDatePicker"), null, { delay: 700 });

		/* ===== تب دوم: جزئیات تکمیلی ===== */
		const payAccSel = document.createElement("select");
		payAccSel.appendChild(new Option(t("noAccount"), ""));
		for (const a of accountsList) payAccSel.appendChild(new Option(a.name, a.id));
		payAccSel.value = editing && this.existing.accountId ? this.existing.accountId : "";
		const payAccField = field(detailsPane, t("fAccount"), payAccSel);
		const payAccLabelEl = payAccField.querySelector("label");

		const desc = inputText(t("phDesc"));
		desc.value = this.existing && this.existing.description || "";
		field(detailsPane, t("fDesc"), desc);

		const catSel = document.createElement("select");
		const catField = field(detailsPane, t("fCategory"), catSel);
		const catPillsWrap = catField.createDiv("pa-cat-pills");

		const dueCtl = createDatePicker(calendar, fa);
		this._calCloses.push(dueCtl.close);
		const dueField = field(detailsPane, t("fDue"), dueCtl.el);
		dueCtl.set(editing && this.existing.dueDate ? this.existing.dueDate : "");

		const updateDetailsBadge = () => {
			const isDebt = isDebtType(this.type);
			const hasDetails = Boolean(
				(dueCtl.get() && (this.type === "receivable" || this.type === "debt")) ||
				(isDebt && s.enableFinance && payAccSel.value) ||
				catSel.value ||
				desc.value.trim()
			);
			detailsBadge.toggleClass("pa-hidden", !hasDetails)
		};
		payAccSel.addEventListener("change", updateDetailsBadge);

		const rebuildCategories = () => {
			const currentVal = catSel.value || (editing && this.existing.category) || "";
			const list = this.type === "expense" ? (s.expenseCategories || [])
				: this.type === "income" ? (s.incomeCategories || [])
				: (s.categories || []);
			catSel.empty();
			catSel.appendChild(new Option(t("noCategory"), ""));
			for (const c of list) catSel.appendChild(new Option(c, c));
			if (currentVal && list.includes(currentVal)) catSel.value = currentVal;
			else catSel.value = "";

			catPillsWrap.empty();
			const recentCats = [];
			const sortedTxs = [...this.store.data.transactions].sort((a, b) => b.createdAt - a.createdAt || b.date.localeCompare(a.date));
			for (const tx of sortedTxs) {
				if (tx.category && list.includes(tx.category) && !recentCats.includes(tx.category)) {
					recentCats.push(tx.category);
					if (recentCats.length >= 5) break
				}
			}
			for (const c of list) {
				if (recentCats.length >= 5) break;
				if (!recentCats.includes(c)) recentCats.push(c)
			}
			const syncPills = () => {
				catPillsWrap.querySelectorAll(".pa-cat-pill").forEach(btn => {
					btn.toggleClass("active", btn.getAttribute("data-cat") === catSel.value)
				})
			};
			for (const c of recentCats) {
				const pill = el("button", "pa-cat-pill", c);
				pill.type = "button";
				pill.setAttribute("data-cat", c);
				pill.onclick = () => {
					catSel.value = catSel.value === c ? "" : c;
					syncPills();
					updateDetailsBadge()
				};
				catPillsWrap.appendChild(pill)
			}
			syncPills()
		};
		catSel.addEventListener("change", () => {
			catPillsWrap.querySelectorAll(".pa-cat-pill").forEach(btn => {
				btn.toggleClass("active", btn.getAttribute("data-cat") === catSel.value)
			});
			updateDetailsBadge()
		});

		const syncVisibility = () => {
			const ty = this.type;
			const isFin = isFinanceType(ty);
			const isTr = ty === "transfer";
			const isPay = ty === "payment_received" || ty === "payment_made";
			const isOrig = ty === "receivable" || ty === "debt";

			accRowWrap.toggleClass("pa-hidden", !(s.enableFinance && isFin));
			accRowWrap.toggleClass("pa-acc-row-split", isTr);
			if (accLabelEl) accLabelEl.setText(isTr ? t("fFromAccount") : t("fAccount"));
			toAccFieldWrap.toggleClass("pa-hidden", !isTr);
			personWrap.toggleClass("pa-hidden", isFin);
			payAccField.toggleClass("pa-hidden", !(s.enableFinance && !isFin));
			if (payAccLabelEl && !isFin) {
				const isIn = ty === "debt" || ty === "payment_received";
				payAccLabelEl.setText(isIn
					? (fa ? "واریز به حساب (اختیاری)" : "Deposit to account (optional)")
					: (fa ? "برداشت از حساب (اختیاری)" : "Withdraw from account (optional)")
				)
			}
			catField.toggleClass("pa-hidden", isTr);
			dueField.toggleClass("pa-hidden", !isOrig);
			rebuildCategories();
			updateDetailsBadge()
		};

		desc.addEventListener("input", updateDetailsBadge);
		renderTypeButtons();
		syncVisibility();

		const submit = async () => {
			if (!dateCtl.validate()) return;
			if ((this.type === "receivable" || this.type === "debt") && !dueCtl.validate()) {
				switchTab("details");
				return
			}
			const amountVal = parseAmount(amount.value);
			if (amountVal === null || amountVal <= 0) {
				switchTab("main");
				amount.focus();
				return fail(t("amountInvalid"))
			}

			let personId = lockedPersonId;
			let accountId = undefined;
			let toAccountId = undefined;

			if (isFinanceType(this.type)) {
				personId = "";
				accountId = accSel.value || undefined;
				if (accountsList.length > 0 && !accountId) {
					switchTab("main");
					return fail(t("accountRequired"))
				}
				if (this.type === "transfer") {
					toAccountId = toAccSel.value || undefined;
					if (!toAccountId) {
						switchTab("main");
						return fail(t("accountRequired"))
					}
					if (toAccountId === accountId) {
						switchTab("main");
						return fail(t("transferSameAccount"))
					}
				}
			} else {
				if (!personId) {
					const nameVal = personInput.value.trim();
					if (!nameVal) {
						switchTab("main");
						personInput.focus();
						return fail(t("personRequired"))
					}
					personId = (await this.store.ensurePerson(nameVal)).id
				}
				if (s.enableFinance) {
					accountId = payAccSel.value || undefined
				}
			}

			const origin = this.type === "receivable" || this.type === "debt";
			const common = {
				type: this.type,
				amount: amountVal,
				date: dateCtl.get() || todayISO(),
				accountId,
				toAccountId,
				category: this.type === "transfer" ? undefined : catSel.value || undefined,
				description: desc.value.trim() || undefined,
				dueDate: origin && dueCtl.get() ? dueCtl.get() : undefined
			};
			if (editing) await this.store.updateTransaction(this.existing.id, Object.assign({}, common, { personId }));
			else await this.store.addTransaction(Object.assign({}, common, { personId, linkedTo: preset.linkedTo }));
			new Notice(editing ? t("txUpdated") : t("txAdded"));
			if (this.opts.onSaved) this.opts.onSaved();
			this.close()
		};
		const actions = form.createDiv("pa-actions pa-modal-footer");
		const cancel = el("button", "pa-btn pa-btn-cancel", t("cancel"));
		cancel.type = "button";
		cancel.onclick = () => this.close();
		const saveBtn = el("button", "pa-btn primary pa-btn-submit");
		saveBtn.type = "button";
		setIcon(saveBtn.createSpan("pa-btn-icon"), editing ? "check" : "plus");
		saveBtn.createSpan().setText(editing ? t("save") : t("addTxTitle"));
		saveBtn.onclick = submit;
		actions.append(cancel, saveBtn);
		form.addEventListener("keydown", e => {
			if (e.key === "Enter" && e.target.tagName !== "TEXTAREA") {
				e.preventDefault();
				void submit()
			}
		});
		this.modalEl.addClass("pa-mobile-modal");
		this._cleanupKeyboard = attachMobileKeyboardHandler(this);
		amount.focus()
	}
	onClose() {
		if (this._cleanupKeyboard) this._cleanupKeyboard();
		closeActivePicker();
		for (const c of this._calCloses) { try { c() } catch (e) {} }
		this._calCloses = [];
		this.contentEl.empty()
	}
}

function transactionDateBadge(tx, fmt) {
	const payment = tx.type === "payment_received" || tx.type === "payment_made" || tx.type === "income";
	const fa = CURRENT.locale === "fa";
	const label = fa ? "تاریخ تراکنش" : "Transaction date";
	const badge = el("div", "pa-transaction-date" + (payment ? " pa-payment-date" : ""));
	const icon = el("span", "pa-transaction-date-icon");
	setIcon(icon, payment ? "calendar-check" : "calendar");
	badge.appendChild(icon);
	badge.setAttribute("aria-label", label + ": " + fmt.date(tx.date));
	badge.setAttribute("title", label);
	const value = el("time", "pa-transaction-date-value", fmt.date(tx.date));
	value.setAttribute("datetime", tx.date);
	badge.appendChild(value);
	return badge
}

class TransactionDetailModal extends Modal {
	constructor(app, store, tx, opts = {}) {
		super(app);
		this.store = store;
		this.tx = tx;
		this.opts = opts
	}
	onOpen() {
		modalRtl(this);
		const fmt = this.store.fmt;
		const tx = this.tx;
		const st = this.store.ledger ? this.store.ledger.states.get(tx.id) : null;
		const origin = tx.type === "receivable" || tx.type === "debt";
		this.titleEl.setText(typeLabel(tx.type));
		this.contentEl.appendChild(transactionDateBadge(tx, fmt));
		const box = this.contentEl.createDiv("pa-detail");
		const rows = [
			[t("dAmount"), fmt.amount(tx.amount)]
		];
		if (tx.accountId) rows.push([tx.type === "transfer" ? t("fFromAccount").replace(" *", "") : t("dAccount"), this.store.accountName(tx.accountId)]);
		if (tx.type === "transfer" && tx.toAccountId) rows.push([t("dToAccount"), this.store.accountName(tx.toAccountId)]);
		if (tx.personId) rows.push([t("dPerson"), this.store.personName(tx.personId)]);
		if (tx.category) rows.push([t("dCategory"), tx.category]);
		if (origin && st) {
			rows.push([t("dStatus"), st.status === "settled" ? t("settled") : st.status === "partial" ? t("statusPartial", {
				amt: fmt.amount(st.remaining)
			}) : t("statusOpen")]);
			if (tx.dueDate) {
				rows.push([t("dDue"), fmt.date(tx.dueDate) + (st.due && st.due.label ? " (" + st.due.label + ")" : "")])
			}
		}
		if (tx.description) rows.push([t("dDesc"), tx.description]);
		if (tx.linkedTo) rows.push([t("dLinked"), t("settleFor", { id: tx.linkedTo })]);
		for (const [k, v] of rows) {
			const r = box.createDiv("pa-detail-row");
			r.createDiv("pa-detail-key").setText(k);
			r.createDiv("pa-detail-val").setText(v)
		}
		const actions = this.contentEl.createDiv("pa-actions");
		const edit = el("button", "pa-btn", t("edit"));
		edit.onclick = () => {
			this.close();
			new TransactionFormModal(this.app, this.store, tx, { onSaved: this.opts.onChanged }).open()
		};
		actions.appendChild(edit);
		if (origin && st && st.remaining > EPS) {
			const settle = el("button", "pa-btn primary", t("settleRemaining"));
			attachTooltip(settle, t("tipSettleRemaining"), null, { both: true });
			settle.onclick = () => {
				this.close();
				new ConfirmModal(this.app, {
					title: t("settleTxTitle"),
					lines: [tx.type === "receivable" ? t("settleRecLine", {
						amt: fmt.amount(st.remaining),
						name: this.store.personName(tx.personId)
					}) : t("settleDebtLine", {
						amt: fmt.amount(st.remaining),
						name: this.store.personName(tx.personId)
					}), t("settleNote")],
					confirmLabel: t("settle"),
					onConfirm: () => this.store.settleTransaction(tx.id)
				}).open()
			};
			actions.appendChild(settle)
		}
		const del = el("button", "pa-btn danger", t("delete"));
		del.onclick = () => {
			this.close();
			const doDelete = async () => {
				await this.store.deleteTransaction(tx.id);
				new Notice(t("txDeleted"))
			};
			if (!this.store.confirmDelete) {
				void doDelete();
				return
			}
			new ConfirmModal(this.app, {
				title: t("deleteTxTitle"),
				lines: [tx.personId ? this.store.personName(tx.personId) : this.store.accountName(tx.accountId), fmt.amount(tx.amount) + " — " + (tx.description || typeLabel(tx.type)), t("deleteTxNote")],
				confirmLabel: t("delete"),
				danger: true,
				onConfirm: doDelete
			}).open()
		};
		actions.appendChild(del)
	}
	onClose() {
		this.contentEl.empty()
	}
}

const CHART_COLORS = ["#4e79a7", "#f28e2c", "#e15759", "#76b7b2", "#59a14f", "#edc949", "#af7aa1", "#ff9da7", "#9c755f", "#bab0ab"];

function svgEl(tag, attrs) {
	const e = document.createElementNS("http://www.w3.org/2000/svg", tag);
	if (attrs)
		for (const k in attrs) e.setAttribute(k, attrs[k]);
	return e
}

function svgText(txt, attrs) {
	const e = svgEl("text", attrs);
	e.textContent = txt;
	return e
}

function svgPath(d, attrs) {
	return svgEl("path", Object.assign({
		d
	}, attrs || {}))
}

function polarToCartesian(cx, cy, r, angleDeg) {
	const rad = (angleDeg - 90) * Math.PI / 180;
	return {
		x: cx + r * Math.cos(rad),
		y: cy + r * Math.sin(rad)
	}
}

function describeArc(cx, cy, r, startAngle, endAngle) {
	const start = polarToCartesian(cx, cy, r, endAngle);
	const end = polarToCartesian(cx, cy, r, startAngle);
	const largeArc = endAngle - startAngle <= 180 ? 0 : 1;
	return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y}`
}

function fmtShort(n) {
	const abs = Math.abs(n);
	if (abs >= 1e9) return (n / 1e9).toFixed(1) + "B";
	if (abs >= 1e6) return (n / 1e6).toFixed(1) + "M";
	if (abs >= 1e3) return (n / 1e3).toFixed(1) + "K";
	return String(Math.round(n))
}

function renderTrendChart(data, fmt) {
	const wrap = el("div", "pa-chart-wrap");
	const svg = svgEl("svg", {
		viewBox: "0 0 640 240",
		class: "pa-chart"
	});
	const W = 640,
		H = 240,
		PAD = {
			t: 20,
			r: 20,
			b: 30,
			l: 60
		};
	const months = new Map;
	for (const tx of data.transactions) {
		const key = tx.date.slice(0, 7);
		if (!months.has(key)) months.set(key, {
			rec: 0,
			debt: 0
		});
		const m = months.get(key);
		if (tx.type === "receivable") m.rec += tx.amount;
		else if (tx.type === "debt") m.debt += tx.amount
	}
	const keys = [...months.keys()].sort();
	if (!keys.length) {
		wrap.createDiv("pa-empty").setText(t("noTx"));
		return wrap
	}
	let cumRec = 0,
		cumDebt = 0;
	const seriesRec = [],
		seriesDebt = [];
	for (const k of keys) {
		cumRec += months.get(k).rec;
		cumDebt += months.get(k).debt;
		seriesRec.push(cumRec);
		seriesDebt.push(cumDebt)
	}
	const maxVal = Math.max(...seriesRec, ...seriesDebt, 1);
	const innerW = W - PAD.l - PAD.r;
	const innerH = H - PAD.t - PAD.b;
	const xStep = keys.length > 1 ? innerW / (keys.length - 1) : 0;
	const x = i => PAD.l + i * xStep;
	const y = v => PAD.t + innerH - v / maxVal * innerH;
	for (let i = 0; i <= 4; i++) {
		const gy = PAD.t + i * innerH / 4;
		svg.appendChild(svgEl("line", {
			x1: PAD.l,
			x2: W - PAD.r,
			y1: gy,
			y2: gy,
			stroke: "var(--background-modifier-border)",
			"stroke-dasharray": "2 4"
		}));
		const val = maxVal * (1 - i / 4);
		const txt = svgEl("text", {
			x: PAD.l - 6,
			y: gy + 3,
			"text-anchor": "end",
			"font-size": "10",
			fill: "var(--text-muted)"
		});
		txt.textContent = fmt.num(Math.round(val));
		svg.appendChild(txt)
	}
	const line = (series, color, label) => {
		const d = series.map((v, i) => `${i===0?"M":"L"} ${x(i)} ${y(v)}`).join(" ");
		svg.appendChild(svgEl("path", {
			d,
			fill: "none",
			stroke: color,
			"stroke-width": "2",
			"stroke-linejoin": "round"
		}));
		for (let i = 0; i < series.length; i++) {
			const c = svgEl("circle", {
				cx: x(i),
				cy: y(series[i]),
				r: 3.5,
				fill: color,
				stroke: "var(--background-primary)",
				"stroke-width": "1.5"
			});
			const tooltip = `${fmt.date(keys[i]+"-01")} — ${fmt.amount(series[i])}`;
			c.addEventListener("mouseenter", () => showTooltip(c, tooltip, label));
			c.addEventListener("mouseleave", hideTooltip);
			svg.appendChild(c)
		}
	};
	line(seriesRec, "var(--color-green)", t("filterRec"));
	line(seriesDebt, "var(--color-red)", t("filterDebt"));
	for (let i = 0; i < keys.length; i++) {
		if (keys.length > 8 && i % Math.ceil(keys.length / 8) !== 0 && i !== keys.length - 1) continue;
		const txt = svgEl("text", {
			x: x(i),
			y: H - 10,
			"text-anchor": "middle",
			"font-size": "10",
			fill: "var(--text-muted)"
		});
		txt.textContent = keys[i].slice(2);
		svg.appendChild(txt)
	}
	wrap.appendChild(svg);
	const legend = el("div", "pa-chart-legend");
	const item = (color, label) => {
		const w = el("span", "pa-legend-item");
		const dot = el("span", "pa-legend-dot");
		dot.style.background = color;
		w.append(dot, document.createTextNode(label));
		return w
	};
	legend.appendChild(item("var(--color-green)", t("filterRec")));
	legend.appendChild(item("var(--color-red)", t("filterDebt")));
	wrap.appendChild(legend);
	return wrap
}

function renderPieChart(data, fmt) {
	const wrap = el("div", "pa-chart-wrap");
	const svg = svgEl("svg", {
		viewBox: "0 0 320 260",
		class: "pa-chart"
	});
	const byCat = new Map;
	for (const tx of data.transactions) {
		if (tx.type !== "receivable" && tx.type !== "debt") continue;
		const c = tx.category || "—";
		byCat.set(c, (byCat.get(c) || 0) + tx.amount)
	}
	const items = [...byCat.entries()].sort((a, b) => b[1] - a[1]);
	if (!items.length) {
		wrap.createDiv("pa-empty").setText(t("noTx"));
		return wrap
	}
	const total = items.reduce((s, [, v]) => s + v, 0);
	const cx = 130,
		cy = 130,
		r = 90;
	let angle = -Math.PI / 2;
	for (let i = 0; i < items.length; i++) {
		const [cat, val] = items[i];
		const slice = val / total * Math.PI * 2;
		const x1 = cx + r * Math.cos(angle);
		const y1 = cy + r * Math.sin(angle);
		const x2 = cx + r * Math.cos(angle + slice);
		const y2 = cy + r * Math.sin(angle + slice);
		const large = slice > Math.PI ? 1 : 0;
		const color = CHART_COLORS[i % CHART_COLORS.length];
		const path = svgEl("path", {
			d: `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`,
			fill: color,
			stroke: "var(--background-primary)",
			"stroke-width": "2"
		});
		const pct = (val / total * 100).toFixed(1);
		path.addEventListener("mouseenter", () => showTooltip(path, cat, `${fmt.amount(val)} (${pct}%)`));
		path.addEventListener("mouseleave", hideTooltip);
		svg.appendChild(path);
		angle += slice
	}
	let ly = 30;
	for (let i = 0; i < items.length && i < 10; i++) {
		const [cat, val] = items[i];
		const color = CHART_COLORS[i % CHART_COLORS.length];
		svg.appendChild(svgEl("rect", {
			x: 240,
			y: ly - 8,
			width: 10,
			height: 10,
			rx: 2,
			fill: color
		}));
		const txt = svgEl("text", {
			x: 256,
			y: ly,
			"font-size": "10",
			fill: "var(--text-normal)"
		});
		const pct = (val / total * 100).toFixed(0);
		txt.textContent = `${cat.slice(0,10)} ${pct}%`;
		svg.appendChild(txt);
		ly += 18
	}
	wrap.appendChild(svg);
	return wrap
}

function renderBarChart(data, fmt) {
	const wrap = el("div", "pa-chart-wrap");
	const svg = svgEl("svg", {
		viewBox: "0 0 640 260",
		class: "pa-chart"
	});
	const byPerson = new Map;
	for (const p of data.people) byPerson.set(p.id, {
		name: p.name,
		rec: 0,
		debt: 0
	});
	for (const tx of data.transactions) {
		const b = byPerson.get(tx.personId);
		if (!b) continue;
		if (tx.type === "receivable") b.rec += tx.amount;
		else if (tx.type === "debt") b.debt += tx.amount
	}
	const items = [...byPerson.values()].map(b => ({
		name: b.name,
		net: b.rec - b.debt
	})).filter(x => Math.abs(x.net) > EPS).sort((a, b) => Math.abs(b.net) - Math.abs(a.net)).slice(0, 10);
	if (!items.length) {
		wrap.createDiv("pa-empty").setText(t("noTx"));
		return wrap
	}
	const W = 640,
		H = 260,
		PAD = 40;
	const maxAbs = Math.max(...items.map(i => Math.abs(i.net)), 1);
	const step = (W - PAD * 2) / items.length;
	const BAR_W = Math.min(36, step * .6);
	const mid = H / 2;
	svg.appendChild(svgEl("line", {
		x1: PAD,
		x2: W - PAD,
		y1: mid,
		y2: mid,
		stroke: "var(--background-modifier-border)",
		"stroke-width": "1"
	}));
	for (let i = 0; i < items.length; i++) {
		const it = items[i];
		const cx = PAD + i * step + step / 2;
		const h = Math.abs(it.net) / maxAbs * (H / 2 - PAD);
		const y = it.net >= 0 ? mid - h : mid;
		const color = it.net >= 0 ? "var(--color-green)" : "var(--color-red)";
		const rect = svgEl("rect", {
			x: cx - BAR_W / 2,
			y,
			width: BAR_W,
			height: h,
			fill: color,
			rx: 4
		});
		rect.addEventListener("mouseenter", () => showTooltip(rect, it.name, fmt.amount(Math.abs(it.net))));
		rect.addEventListener("mouseleave", hideTooltip);
		svg.appendChild(rect);
		const txt = svgEl("text", {
			x: cx,
			y: it.net >= 0 ? y - 4 : y + h + 12,
			"text-anchor": "middle",
			"font-size": "10",
			fill: "var(--text-muted)"
		});
		txt.textContent = it.name.slice(0, 8);
		svg.appendChild(txt)
	}
	wrap.appendChild(svg);
	return wrap
}

function renderKpiCards(data, fmt) {
	const wrap = el("div", "pa-kpi-grid");
	const today = todayISO();
	const states = computeTxStates(data, today, 7);
	let totalRec = 0,
		totalReceived = 0,
		totalDebt = 0,
		totalPaid = 0;
	let totalCount = 0,
		totalAmount = 0;
	for (const tx of data.transactions) {
		totalCount++;
		totalAmount += tx.amount;
		if (tx.type === "receivable") totalRec += tx.amount;
		else if (tx.type === "payment_received") totalReceived += tx.amount;
		else if (tx.type === "debt") totalDebt += tx.amount;
		else if (tx.type === "payment_made") totalPaid += tx.amount
	}
	const collectRate = totalRec > 0 ? Math.min(100, totalReceived / totalRec * 100) : 0;
	let settledOriginCount = 0;
	let originCount = 0;
	for (const tx of data.transactions) {
		if (tx.type === "receivable" || tx.type === "debt") {
			originCount++;
			const st = states.get(tx.id);
			if (st && st.status === "settled") settledOriginCount++
		}
	}
	const realSettleRate = originCount > 0 ? settledOriginCount / originCount * 100 : 0;
	const avgTx = totalCount > 0 ? totalAmount / totalCount : 0;
	const thisMonth = today.slice(0, 7);
	const lastMonthDate = new Date;
	lastMonthDate.setMonth(lastMonthDate.getMonth() - 1);
	const lastMonth = toISO(lastMonthDate).slice(0, 7);
	let thisVol = 0,
		lastVol = 0;
	for (const tx of data.transactions) {
		if (tx.date.startsWith(thisMonth)) thisVol += tx.amount;
		else if (tx.date.startsWith(lastMonth)) lastVol += tx.amount
	}
	const growth = lastVol > 0 ? (thisVol - lastVol) / lastVol * 100 : 0;
	const card = (label, value, sub, cls) => {
		const c = el("div", "pa-kpi" + (cls ? " " + cls : ""));
		c.createDiv("pa-kpi-label").setText(label);
		c.createDiv("pa-kpi-value").setText(value);
		if (sub) c.createDiv("pa-kpi-sub").setText(sub);
		return c
	};
	const fa = CURRENT.locale === "fa";
	const pct = (n, digits) => localizeDigits(n.toFixed(digits) + "%", fa);
	wrap.appendChild(card(t("chartKpiRec"), pct(collectRate, 0), fmt.amount(totalReceived, false) + " / " + fmt.amount(totalRec, false), collectRate >= 70 ? "good" : collectRate >= 40 ? "warn" : "bad"));
	wrap.appendChild(card(t("chartKpiSettle"), pct(realSettleRate, 0), settledOriginCount + " / " + originCount, realSettleRate >= 70 ? "good" : realSettleRate >= 40 ? "warn" : "bad"));
	wrap.appendChild(card(t("chartKpiAvg"), fmt.amount(avgTx), t("count") + ": " + localizeDigits(String(totalCount), fa)));
	const sign = growth >= 0 ? "+" : "−";
	wrap.appendChild(card(t("chartKpiGrowth"), sign + pct(growth, 1), t("vsLastMonth"), growth >= 0 ? "good" : "bad"));
	return wrap
}

function renderNetTrendChart(data, fmt) {
	const wrap = el("div", "pa-chart-wrap");
	const W = 640,
		H = 240,
		PAD = {
			t: 20,
			r: 20,
			b: 30,
			l: 60
		};
	const months = new Map;
	for (const tx of data.transactions) {
		const key = tx.date.slice(0, 7);
		if (!months.has(key)) months.set(key, {
			rec: 0,
			debt: 0
		});
		const m = months.get(key);
		if (tx.type === "receivable") m.rec += tx.amount;
		else if (tx.type === "payment_received") m.rec -= tx.amount;
		else if (tx.type === "debt") m.debt += tx.amount;
		else if (tx.type === "payment_made") m.debt -= tx.amount
	}
	const keys = [...months.keys()].sort();
	if (!keys.length) {
		wrap.createDiv("pa-empty").setText(t("noData"));
		return wrap
	}
	const nets = keys.map(k => months.get(k).rec - months.get(k).debt);
	const maxAbs = Math.max(...nets.map(Math.abs), 1);
	const innerW = W - PAD.l - PAD.r;
	const innerH = H - PAD.t - PAD.b;
	const xStep = keys.length > 1 ? innerW / (keys.length - 1) : 0;
	const x = i => PAD.l + i * xStep;
	const y = v => PAD.t + innerH / 2 - v / maxAbs * (innerH / 2);
	const svg = svgEl("svg", {
		viewBox: `0 0 ${W} ${H}`,
		class: "pa-chart"
	});
	const zeroY = y(0);
	svg.appendChild(svgEl("line", {
		x1: PAD.l,
		x2: W - PAD.r,
		y1: zeroY,
		y2: zeroY,
		stroke: "var(--background-modifier-border)",
		"stroke-width": "1"
	}));	for (let i = 0; i <= 4; i++) {
		const gy = PAD.t + i * innerH / 4;
		svg.appendChild(svgEl("line", {
			x1: PAD.l,
			x2: W - PAD.r,
			y1: gy,
			y2: gy,
			stroke: "var(--background-modifier-border)",
			"stroke-dasharray": "2 4",
			opacity: ".4"
		}));
		const val = maxAbs * (1 - i / 2);
		svg.appendChild(svgText(fmtShort(val), {
			x: PAD.l - 6,
			y: gy + 3,
			"text-anchor": "end",
			"font-size": "10",
			fill: "var(--text-muted)"
		}))
	}
	const posPath = [];
	const negPath = [];
	nets.forEach((v, i) => {
		posPath.push(`${i===0?"M":"L"} ${x(i)} ${v>=0?y(v):zeroY}`);
		negPath.push(`${i===0?"M":"L"} ${x(i)} ${v<0?y(v):zeroY}`)
	});
	posPath.push(`L ${x(nets.length-1)} ${zeroY} L ${x(0)} ${zeroY} Z`);
	negPath.push(`L ${x(nets.length-1)} ${zeroY} L ${x(0)} ${zeroY} Z`);
	svg.appendChild(svgPath(posPath.join(" "), {
		fill: "var(--color-green)",
		opacity: ".15"
	}));
	svg.appendChild(svgPath(negPath.join(" "), {
		fill: "var(--color-red)",
		opacity: ".15"
	}));
	const lineD = nets.map((v, i) => `${i===0?"M":"L"} ${x(i)} ${y(v)}`).join(" ");
	svg.appendChild(svgPath(lineD, {
		fill: "none",
		stroke: "var(--interactive-accent)",
		"stroke-width": "2.5",
		"stroke-linejoin": "round"
	}));
	nets.forEach((v, i) => {
		const c = svgEl("circle", {
			cx: x(i),
			cy: y(v),
			r: 4,
			fill: v >= 0 ? "var(--color-green)" : "var(--color-red)",
			stroke: "var(--background-primary)",
			"stroke-width": "2"
		});
		c.addEventListener("mouseenter", () => showTooltip(c, fmt.date(keys[i] + "-01"), fmt.amount(v)));
		c.addEventListener("mouseleave", hideTooltip);
		svg.appendChild(c)
	});
	const step = Math.max(1, Math.ceil(keys.length / 8));
	keys.forEach((k, i) => {
		if (i % step !== 0 && i !== keys.length - 1) return;
		svg.appendChild(svgText(k.slice(2), {
			x: x(i),
			y: H - 10,
			"text-anchor": "middle",
			"font-size": "10",
			fill: "var(--text-muted)"
		}))
	});
	wrap.appendChild(svg);
	return wrap
}

function renderAgingDonut(data, fmt) {
	const wrap = el("div", "pa-chart-wrap");
	const today = todayISO();
	const states = computeTxStates(data, today, 7);
	const buckets = {
		fresh: 0,
		mild: 0,
		old: 0,
		stale: 0
	};
	for (const tx of data.transactions) {
		if (tx.type !== "receivable" && tx.type !== "debt") continue;
		const st = states.get(tx.id);
		if (!st || st.status === "settled") continue;
		const age = diffDays(tx.date, today);
		if (age <= 30) buckets.fresh += st.remaining;
		else if (age <= 90) buckets.mild += st.remaining;
		else if (age <= 180) buckets.old += st.remaining;
		else buckets.stale += st.remaining
	}
	const items = [{
		label: t("ageFresh"),
		value: buckets.fresh,
		color: "#59a14f"
	}, {
		label: t("ageMild"),
		value: buckets.mild,
		color: "#edc949"
	}, {
		label: t("ageOld"),
		value: buckets.old,
		color: "#f28e2c"
	}, {
		label: t("ageStale"),
		value: buckets.stale,
		color: "#e15759"
	}].filter(x => x.value > 0);
	const total = items.reduce((s, x) => s + x.value, 0);
	if (!total) {
		wrap.createDiv("pa-empty").setText(t("noData"));
		return wrap
	}
	const container = el("div", "pa-donut-container");
	const svg = svgEl("svg", {
		viewBox: "0 0 200 200",
		class: "pa-donut"
	});
	const cx = 100,
		cy = 100,
		r = 70,
		stroke = 26;
	let angle = -90;
	for (const item of items) {
		const pct = item.value / total;
		const arc = pct * 360;
		const endAngle = angle + arc;
		const path = svgPath(describeArc(cx, cy, r - stroke / 2, angle, endAngle), {
			fill: "none",
			stroke: item.color,
			"stroke-width": stroke,
			"stroke-linecap": "butt"
		});
		path.addEventListener("mouseenter", () => showTooltip(path, item.label, fmt.amount(item.value) + " (" + (pct * 100).toFixed(1) + "%)"));
		path.addEventListener("mouseleave", hideTooltip);
		svg.appendChild(path);
		angle = endAngle
	}
	svg.appendChild(svgText(fmt.amount(total, false), {
		x: cx,
		y: cy - 4,
		"text-anchor": "middle",
		"font-size": "16",
		"font-weight": "700",
		fill: "var(--text-normal)"
	}));
	svg.appendChild(svgText(fmt.currencyLabel(), {
		x: cx,
		y: cy + 14,
		"text-anchor": "middle",
		"font-size": "10",
		fill: "var(--text-muted)"
	}));
	container.appendChild(svg);
	const legend = el("div", "pa-donut-legend");
	for (const item of items) {
		const row = el("div", "pa-donut-legend-row");
		const dot = el("span", "pa-legend-dot");
		dot.style.background = item.color;
		const label = el("span", "pa-donut-legend-label", item.label);
		const val = el("span", "pa-donut-legend-val", fmt.amount(item.value, false) + " (" + (item.value / total * 100).toFixed(0) + "%)");
		row.append(dot, label, val);
		legend.appendChild(row)
	}
	container.appendChild(legend);
	wrap.appendChild(container);
	return wrap
}

function renderTopBars(data, fmt, mode) {
	const wrap = el("div", "pa-chart-wrap");
	const balances = computeBalances(data);
	const items = [...balances.values()].map(b => ({
		name: b.person.name,
		value: mode === "debtors" ? b.remainingDebt : b.remainingReceivable
	})).filter(x => x.value > EPS).sort((a, b) => b.value - a.value).slice(0, 8);
	if (!items.length) {
		wrap.createDiv("pa-empty").setText(t("noData"));
		return wrap
	}
	const max = Math.max(...items.map(x => x.value));
	const color = mode === "debtors" ? "var(--color-red)" : "var(--color-green)";
	const list = el("div", "pa-hbar-list");
	for (const item of items) {
		const row = el("div", "pa-hbar-row");
		const name = el("div", "pa-hbar-name", item.name);
		const barWrap = el("div", "pa-hbar-track");
		const bar = el("div", "pa-hbar-fill");
		bar.style.width = item.value / max * 100 + "%";
		bar.style.background = color;
		barWrap.appendChild(bar);
		const val = el("div", "pa-hbar-value", fmt.amount(item.value, false));
		row.append(name, barWrap, val);
		list.appendChild(row)
	}
	wrap.appendChild(list);
	return wrap
}

function renderHeatmap(data, fmt) {
	const wrap = el("div", "pa-chart-wrap");
	const weeks = 26;
	const days = 7;
	const cells = new Map;
	const today = new Date;
	const start = new Date(today);
	start.setDate(start.getDate() - weeks * 7);
	let maxCount = 0;
	for (const tx of data.transactions) {
		const d = parseISO(tx.date);
		if (d === null) continue;
		const dDate = new Date(d);
		if (dDate < start) continue;
		const dayIdx = dDate.getUTCDay();
		const weekIdx = Math.floor((dDate - start) / (7 * 864e5));
		const key = weekIdx + "|" + dayIdx;
		const cur = cells.get(key) || 0;
		cells.set(key, cur + 1);
		if (cur + 1 > maxCount) maxCount = cur + 1
	}
	if (maxCount === 0) {
		wrap.createDiv("pa-empty").setText(t("noData"));
		return wrap
	}
	const svg = svgEl("svg", {
		viewBox: `0 0 ${weeks*14+40} 130`,
		class: "pa-chart"
	});
	const cellSize = 12,
		gap = 2;
	const wdLabels = CURRENT.locale === "fa" ? ["ی", "د", "س", "چ", "پ", "ج", "ش"] : ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
	for (let d = 0; d < days; d++) {
		svg.appendChild(svgText(wdLabels[d], {
			x: 4,
			y: 22 + d * (cellSize + gap) + cellSize / 2 + 4,
			"font-size": "9",
			fill: "var(--text-muted)"
		}))
	}
	for (let w = 0; w < weeks; w++) {
		for (let d = 0; d < days; d++) {
			const count = cells.get(w + "|" + d) || 0;
			const intensity = maxCount > 0 ? count / maxCount : 0;
			const x = 30 + w * (cellSize + gap);
			const y = 22 + d * (cellSize + gap);
			const opacity = count === 0 ? .06 : .2 + intensity * .8;
			const rect = svgEl("rect", {
				x,
				y,
				width: cellSize,
				height: cellSize,
				rx: 2,
				fill: "var(--interactive-accent)",
				opacity
			});
			if (count > 0) {
				rect.addEventListener("mouseenter", () => showTooltip(rect, count + " " + t("count"), ""));
				rect.addEventListener("mouseleave", hideTooltip)
			}
			svg.appendChild(rect)
		}
	}
	wrap.appendChild(svg);
	return wrap
}

function renderRadarChart(data, fmt) {
	const wrap = el("div", "pa-chart-wrap");
	const byCat = new Map;
	for (const tx of data.transactions) {
		if (tx.type !== "receivable" && tx.type !== "debt") continue;
		const cat = tx.category || (CURRENT.locale === "fa" ? "بدون دسته" : "Uncategorized");
		byCat.set(cat, (byCat.get(cat) || 0) + tx.amount)
	}
	const items = [...byCat.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
	if (items.length < 3) {
		wrap.createDiv("pa-empty").setText(t("noData"));
		return wrap
	}
	const W = 380,
		H = 320,
		cx = 190,
		cy = 160,
		r = 110;
	const N = items.length;
	const max = Math.max(...items.map(x => x[1]));
	const svg = svgEl("svg", {
		viewBox: `0 0 ${W} ${H}`,
		class: "pa-chart"
	});
	for (let ring = 1; ring <= 4; ring++) {
		const rr = ring / 4 * r;
		const points = [];
		for (let i = 0; i < N; i++) {
			const angle = i / N * 360 - 90;
			const p = polarToCartesian(cx, cy, rr, angle);
			points.push(`${p.x},${p.y}`)
		}
		svg.appendChild(svgEl("polygon", {
			points: points.join(" "),
			fill: "none",
			stroke: "var(--background-modifier-border)",
			"stroke-width": "1"
		}))
	}
	for (let i = 0; i < N; i++) {
		const angle = i / N * 360 - 90;
		const p = polarToCartesian(cx, cy, r, angle);
		svg.appendChild(svgEl("line", {
			x1: cx,
			y1: cy,
			x2: p.x,
			y2: p.y,
			stroke: "var(--background-modifier-border)",
			"stroke-width": "1"
		}));
		const lbl = polarToCartesian(cx, cy, r + 22, angle);
		svg.appendChild(svgText(items[i][0].slice(0, 12), {
			x: lbl.x,
			y: lbl.y + 4,
			"text-anchor": "middle",
			"font-size": "10",
			fill: "var(--text-muted)"
		}))
	}
	const points = [];
	for (let i = 0; i < N; i++) {
		const angle = i / N * 360 - 90;
		const val = items[i][1] / max;
		const p = polarToCartesian(cx, cy, r * val, angle);
		points.push(`${p.x},${p.y}`)
	}
	svg.appendChild(svgEl("polygon", {
		points: points.join(" "),
		fill: "var(--interactive-accent)",
		"fill-opacity": ".25",
		stroke: "var(--interactive-accent)",
		"stroke-width": "2"
	}));
	points.forEach((pt, i) => {
		const [x, y] = pt.split(",").map(Number);
		const c = svgEl("circle", {
			cx: x,
			cy: y,
			r: 4,
			fill: "var(--interactive-accent)"
		});
		c.addEventListener("mouseenter", () => showTooltip(c, items[i][0], fmt.amount(items[i][1])));
		c.addEventListener("mouseleave", hideTooltip);
		svg.appendChild(c)
	});
	wrap.appendChild(svg);
	return wrap
}

function renderWaterfallChart(data, fmt) {
	const wrap = el("div", "pa-chart-wrap");
	const months = new Map;
	for (const tx of data.transactions) {
		const key = tx.date.slice(0, 7);
		if (!months.has(key)) months.set(key, {
			inflow: 0,
			outflow: 0
		});
		const m = months.get(key);
		if (tx.type === "receivable") m.inflow += tx.amount;
		else if (tx.type === "payment_received") m.outflow += tx.amount
	}
	const keys = [...months.keys()].sort();
	if (!keys.length) {
		wrap.createDiv("pa-empty").setText(t("noData"));
		return wrap
	}
	const W = 640,
		H = 260,
		PAD = {
			t: 20,
			r: 20,
			b: 30,
			l: 60
		};
	const innerW = W - PAD.l - PAD.r;
	const innerH = H - PAD.t - PAD.b;
	let running = 0;
	const cumulatives = [];
	for (const k of keys) {
		running += months.get(k).inflow - months.get(k).outflow;
		cumulatives.push(running)
	}
	const maxAbs = Math.max(...cumulatives.map(Math.abs), 1);
	const xStep = keys.length > 1 ? innerW / (keys.length - 1) : 0;
	const x = i => PAD.l + i * xStep;
	const zeroY = PAD.t + innerH / 2;
	const y = v => zeroY - v / maxAbs * (innerH / 2);
	const svg = svgEl("svg", {
		viewBox: `0 0 ${W} ${H}`,
		class: "pa-chart"
	});
	svg.appendChild(svgEl("line", {
		x1: PAD.l,
		x2: W - PAD.r,
		y1: zeroY,
		y2: zeroY,
		stroke: "var(--background-modifier-border)"
	}));
	cumulatives.forEach((v, i) => {
		const yTop = v >= 0 ? y(v) : zeroY;
		const h = Math.abs(y(v) - zeroY);
		const barW = Math.min(40, xStep * .7);
		const rect = svgEl("rect", {
			x: x(i) - barW / 2,
			y: yTop,
			width: barW,
			height: h,
			fill: v >= 0 ? "var(--color-green)" : "var(--color-red)",
			rx: 3,
			opacity: ".85"
		});
		rect.addEventListener("mouseenter", () => showTooltip(rect, fmt.date(keys[i] + "-01"), fmt.amount(v)));
		rect.addEventListener("mouseleave", hideTooltip);
		svg.appendChild(rect);
		if (i < cumulatives.length - 1) {
			svg.appendChild(svgEl("line", {
				x1: x(i) + barW / 2,
				y1: v >= 0 ? y(v) : zeroY,
				x2: x(i + 1) - barW / 2,
				y2: cumulatives[i + 1] >= 0 ? y(cumulatives[i + 1]) : zeroY,
				stroke: "var(--text-muted)",
				"stroke-width": "1",
				"stroke-dasharray": "3 3"
			}))
		}
	});
	const step = Math.max(1, Math.ceil(keys.length / 8));
	keys.forEach((k, i) => {
		if (i % step !== 0 && i !== keys.length - 1) return;
		svg.appendChild(svgText(k.slice(2), {
			x: x(i),
			y: H - 10,
			"text-anchor": "middle",
			"font-size": "10",
			fill: "var(--text-muted)"
		}))
	});
	wrap.appendChild(svg);
	return wrap
}

function renderPaymentSpeedGauge(data, fmt) {
	const wrap = el("div", "pa-chart-wrap");
	const origins = new Map(data.transactions.filter(t => t.type === "receivable" || t.type === "debt").map(t => [t.id, t]));
	const payments = data.transactions.filter(t => t.type === "payment_received" || t.type === "payment_made");
	const speeds = [];
	for (const p of payments) {
		if (!p.linkedTo) continue;
		const origin = origins.get(p.linkedTo);
		if (!origin) continue;
		const d = diffDays(origin.date, p.date);
		if (d >= 0) speeds.push(d)
	}
	const avg = speeds.length ? speeds.reduce((s, x) => s + x, 0) / speeds.length : 0;
	const W = 300,
		H = 200,
		cx = 150,
		cy = 150,
		r = 100;
	const svg = svgEl("svg", {
		viewBox: `0 0 ${W} ${H}`,
		class: "pa-chart"
	});
	const arc = (start, end, color, width) => {
		const startP = polarToCartesian(cx, cy, r - width / 2, start);
		const endP = polarToCartesian(cx, cy, r - width / 2, end);
		const largeArc = end - start <= 180 ? 0 : 1;
		return svgPath(`M ${startP.x} ${startP.y} A ${r-width/2} ${r-width/2} 0 ${largeArc} 1 ${endP.x} ${endP.y}`, {
			fill: "none",
			stroke: color,
			"stroke-width": width,
			"stroke-linecap": "round"
		})
	};
	svg.appendChild(arc(-90, 90, "var(--background-modifier-border)", 20));
	const speedRatio = Math.min(1, avg / 90);
	const endAngle = -90 + speedRatio * 180;
	const color = avg < 15 ? "var(--color-green)" : avg < 45 ? "var(--color-yellow)" : "var(--color-red)";
	if (avg > 0) {
		svg.appendChild(arc(-90, endAngle, color, 20))
	}
	const needle = polarToCartesian(cx, cy, r - 30, endAngle);
	svg.appendChild(svgEl("line", {
		x1: cx,
		y1: cy,
		x2: needle.x,
		y2: needle.y,
		stroke: "var(--text-normal)",
		"stroke-width": "3",
		"stroke-linecap": "round"
	}));
	svg.appendChild(svgEl("circle", {
		cx,
		cy,
		r: 6,
		fill: "var(--text-normal)"
	}));
	svg.appendChild(svgText(fmt.num(Math.round(avg)), {
		x: cx,
		y: cy + 40,
		"text-anchor": "middle",
		"font-size": "24",
		"font-weight": "700",
		fill: color
	}));
	svg.appendChild(svgText(t("days"), {
		x: cx,
		y: cy + 60,
		"text-anchor": "middle",
		"font-size": "11",
		fill: "var(--text-muted)"
	}));
	wrap.appendChild(svg);
	if (!speeds.length) {
		wrap.createDiv("pa-empty").setText(t("noData"))
	}
	return wrap
}

function renderCategoryCompare(data, fmt) {
	const wrap = el("div", "pa-chart-wrap");
	const byCat = new Map;
	for (const tx of data.transactions) {
		if (tx.type !== "receivable" && tx.type !== "debt") continue;
		const cat = tx.category || "—";
		if (!byCat.has(cat)) byCat.set(cat, {
			rec: 0,
			debt: 0
		});
		const c = byCat.get(cat);
		if (tx.type === "receivable") c.rec += tx.amount;
		else c.debt += tx.amount
	}
	const items = [...byCat.entries()].sort((a, b) => b[1].rec + b[1].debt - (a[1].rec + a[1].debt)).slice(0, 8);
	if (!items.length) {
		wrap.createDiv("pa-empty").setText(t("noData"));
		return wrap
	}
	const W = 640,
		H = 260,
		PAD = {
			t: 20,
			r: 20,
			b: 50,
			l: 60
		};
	const innerW = W - PAD.l - PAD.r;
	const innerH = H - PAD.t - PAD.b;
	const max = Math.max(...items.map(x => x[1].rec + x[1].debt), 1);
	const svg = svgEl("svg", {
		viewBox: `0 0 ${W} ${H}`,
		class: "pa-chart"
	});
	for (let i = 0; i <= 4; i++) {
		const gy = PAD.t + i * innerH / 4;
		svg.appendChild(svgEl("line", {
			x1: PAD.l,
			x2: W - PAD.r,
			y1: gy,
			y2: gy,
			stroke: "var(--background-modifier-border)",
			"stroke-dasharray": "2 4",
			opacity: ".4"
		}));
		svg.appendChild(svgText(fmtShort(max * (1 - i / 4)), {
			x: PAD.l - 6,
			y: gy + 3,
			"text-anchor": "end",
			"font-size": "10",
			fill: "var(--text-muted)"
		}))
	}
	const step = innerW / items.length;
	const barW = Math.min(46, step * .6);
	items.forEach(([cat, vals], i) => {
		const cx = PAD.l + i * step + step / 2;
		const total = vals.rec + vals.debt;
		const totalH = total / max * innerH;
		const recH = vals.rec / total * totalH;
		const debtH = vals.debt / total * totalH;
		const yTop = PAD.t + innerH - totalH;
		const recRect = svgEl("rect", {
			x: cx - barW / 2,
			y: PAD.t + innerH - recH,
			width: barW,
			height: recH,
			fill: "var(--color-green)"
		});
		recRect.addEventListener("mouseenter", () => showTooltip(recRect, cat, t("receivable") + ": " + fmt.amount(vals.rec)));
		recRect.addEventListener("mouseleave", hideTooltip);
		svg.appendChild(recRect);
		const debtRect = svgEl("rect", {
			x: cx - barW / 2,
			y: yTop,
			width: barW,
			height: debtH,
			fill: "var(--color-red)",
			rx: "3 3 0 0"
		});
		debtRect.addEventListener("mouseenter", () => showTooltip(debtRect, cat, t("debt") + ": " + fmt.amount(vals.debt)));
		debtRect.addEventListener("mouseleave", hideTooltip);
		svg.appendChild(debtRect);
		svg.appendChild(svgText(cat.slice(0, 10), {
			x: cx,
			y: H - 20,
			"text-anchor": "middle",
			"font-size": "10",
			fill: "var(--text-muted)"
		}))
	});
	wrap.appendChild(svg);
	const legend = el("div", "pa-chart-legend");
	const mkItem = (color, label) => {
		const w = el("span", "pa-legend-item");
		const dot = el("span", "pa-legend-dot");
		dot.style.background = color;
		w.append(dot, document.createTextNode(label));
		return w
	};
	legend.appendChild(mkItem("var(--color-green)", t("filterRec")));
	legend.appendChild(mkItem("var(--color-red)", t("filterDebt")));
	wrap.appendChild(legend);
	return wrap
}
const FILTERS = [
	["all", "filterAll"],
	["receivables", "filterRec"],
	["debts", "filterDebt"],
	["settled", "filterSettled"],
	["unsettled", "filterUnsettled"],
	["overdue", "filterOverdue"],
	["due-soon", "filterDueSoon"]
];
const SORTS = [
	["newest", "sortNewest"],
	["oldest", "sortOldest"],
	["highest", "sortHighest"],
	["lowest", "sortLowest"],
	["due", "sortDue"]
];

function renderIncomeExpenseChart(data, fmt, calendar) {
	const wrap = el("div", "pa-chart-wrap");
	const months = new Map;
	for (const tx of data.transactions) {
		if (tx.type !== "income" && tx.type !== "expense") continue;
		const key = monthKeyForISO(tx.date, calendar);
		if (!months.has(key)) months.set(key, { inc: 0, exp: 0 });
		const m = months.get(key);
		if (tx.type === "income") m.inc += tx.amount;
		else m.exp += tx.amount
	}
	const keys = [...months.keys()].sort().slice(-12);
	if (!keys.length) {
		wrap.createDiv("pa-empty").setText(t("noData"));
		return wrap
	}
	const W = 640, H = 260, PAD = { t: 20, r: 20, b: 42, l: 60 };
	const innerW = W - PAD.l - PAD.r;
	const innerH = H - PAD.t - PAD.b;
	const maxVal = Math.max(...keys.map(k => Math.max(months.get(k).inc, months.get(k).exp)), 1);
	const svg = svgEl("svg", { viewBox: `0 0 ${W} ${H}`, class: "pa-chart" });
	for (let i = 0; i <= 4; i++) {
		const gy = PAD.t + i * innerH / 4;
		svg.appendChild(svgEl("line", {
			x1: PAD.l, x2: W - PAD.r, y1: gy, y2: gy,
			stroke: "var(--background-modifier-border)", "stroke-dasharray": "2 4", opacity: ".45"
		}));
		svg.appendChild(svgText(fmtShort(maxVal * (1 - i / 4)), {
			x: PAD.l - 6, y: gy + 3, "text-anchor": "end", "font-size": "10", fill: "var(--text-muted)"
		}))
	}
	const step = innerW / keys.length;
	const barW = Math.min(22, step * .34);
	keys.forEach((k, i) => {
		const m = months.get(k);
		const cx = PAD.l + i * step + step / 2;
		const incH = m.inc / maxVal * innerH;
		const expH = m.exp / maxVal * innerH;
		const r1 = svgEl("rect", {
			x: cx - barW - 2, y: PAD.t + innerH - incH, width: barW, height: incH,
			fill: "var(--color-green)", rx: 3
		});
		r1.addEventListener("mouseenter", () => showTooltip(r1, formatMonthKey(k, calendar), t("typeIncome") + ": " + fmt.amount(m.inc)));
		r1.addEventListener("mouseleave", hideTooltip);
		svg.appendChild(r1);
		const r2 = svgEl("rect", {
			x: cx + 2, y: PAD.t + innerH - expH, width: barW, height: expH,
			fill: "var(--color-red)", rx: 3
		});
		r2.addEventListener("mouseenter", () => showTooltip(r2, formatMonthKey(k, calendar), t("typeExpense") + ": " + fmt.amount(m.exp)));
		r2.addEventListener("mouseleave", hideTooltip);
		svg.appendChild(r2);
		svg.appendChild(svgText(k.slice(2), {
			x: cx, y: H - 14, "text-anchor": "middle", "font-size": "10", fill: "var(--text-muted)"
		}))
	});
	wrap.appendChild(svg);
	const legend = el("div", "pa-chart-legend");
	const mkItem = (color, label) => {
		const w = el("span", "pa-legend-item");
		const dot = el("span", "pa-legend-dot");
		dot.style.background = color;
		w.append(dot, document.createTextNode(label));
		return w
	};
	legend.appendChild(mkItem("var(--color-green)", t("typeIncome")));
	legend.appendChild(mkItem("var(--color-red)", t("typeExpense")));
	wrap.appendChild(legend);
	return wrap
}

function renderExpensePieChart(data, fmt) {
	const wrap = el("div", "pa-chart-wrap");
	const byCat = new Map;
	for (const tx of data.transactions) {
		if (tx.type !== "expense") continue;
		const c = tx.category || (CURRENT.locale === "fa" ? "بدون دسته" : "Uncategorized");
		byCat.set(c, (byCat.get(c) || 0) + tx.amount)
	}
	const items = [...byCat.entries()].sort((a, b) => b[1] - a[1]);
	if (!items.length) {
		wrap.createDiv("pa-empty").setText(t("noData"));
		return wrap
	}
	const total = items.reduce((s, [, v]) => s + v, 0);
	const container = el("div", "pa-donut-container");
	const svg = svgEl("svg", { viewBox: "0 0 200 200", class: "pa-donut" });
	const cx = 100, cy = 100, r = 70, stroke = 26;
	let angle = -90;
	items.forEach(([cat, val], i) => {
		const pct = val / total;
		const arc = Math.min(359.9, pct * 360);
		const color = CHART_COLORS[i % CHART_COLORS.length];
		const path = svgPath(describeArc(cx, cy, r - stroke / 2, angle, angle + arc), {
			fill: "none", stroke: color, "stroke-width": stroke, "stroke-linecap": "butt"
		});
		path.addEventListener("mouseenter", () => showTooltip(path, cat, fmt.amount(val) + " (" + (pct * 100).toFixed(1) + "%)"));
		path.addEventListener("mouseleave", hideTooltip);
		svg.appendChild(path);
		angle += pct * 360
	});
	svg.appendChild(svgText(fmtShort(total), {
		x: cx, y: cy - 4, "text-anchor": "middle", "font-size": "16", "font-weight": "700", fill: "var(--text-normal)"
	}));
	svg.appendChild(svgText(fmt.currencyLabel(), {
		x: cx, y: cy + 14, "text-anchor": "middle", "font-size": "10", fill: "var(--text-muted)"
	}));
	container.appendChild(svg);
	const legend = el("div", "pa-donut-legend");
	items.slice(0, 8).forEach(([cat, val], i) => {
		const row = el("div", "pa-donut-legend-row");
		const dot = el("span", "pa-legend-dot");
		dot.style.background = CHART_COLORS[i % CHART_COLORS.length];
		row.append(dot, el("span", "pa-donut-legend-label", cat), el("span", "pa-donut-legend-val", fmt.amount(val, false) + " (" + (val / total * 100).toFixed(0) + "%)"));
		legend.appendChild(row)
	});
	container.appendChild(legend);
	wrap.appendChild(container);
	return wrap
}

class AccountsView extends ItemView {
	constructor(leaf, plugin) {
		super(leaf);
		this.plugin = plugin;
		this.navigation = true;
		this.nav = {
			screen: "dashboard",
			personId: null,
			search: "",
			filter: "all",
			sort: "newest",
			analyticsTab: "overview",
			categoryFilter: "",
			accountFilter: "",
			dateRange: "all",
			dateFrom: "",
			dateTo: "",
			dashRange: "month",
			dashFrom: "",
			dashTo: ""
		};
		this.unsub = null
	}
	getViewType() {
		return VIEW_TYPE_PERSONAL_ACCOUNTS
	}
	getDisplayText() {
		return t("appTitle")
	}
	getIcon() {
		return "wallet"
	}
	async onOpen() {
		this.contentEl.addClass("pa-view");
		this.unsub = this.plugin.accounts.subscribe(() => this.render());
		await this.plugin.accounts.reload();
		this.render()
	}
	async onClose() {
		if (this.unsub) this.unsub()
	}
	navigate(patch) {
		Object.assign(this.nav, patch);
		this.render()
	}
	render() {
		const root = this.contentEl;
		root.empty();
		const s = this.plugin.settings;
		root.toggleClass("pa-compact", s.compact);
		root.toggleClass("pa-rtl", CURRENT.locale === "fa");
		if (this.nav.screen === "accounts" && !s.enableFinance) this.nav.screen = "dashboard";
		if ((this.nav.screen === "people" || this.nav.screen === "person") && !s.enableDebts) this.nav.screen = "dashboard";

		const store = this.plugin.accounts;
		const header = root.createDiv("pa-header");
		header.createDiv("pa-title").setText(t("appTitle"));
		const tabs = header.createDiv("pa-tabs");
		const mkTab = (label, screen, tipKey) => {
			const active = this.nav.screen === screen || screen === "people" && this.nav.screen === "person";
			const tab = el("div", "pa-tab" + (active ? " active" : ""), label);
			tab.onclick = () => this.navigate({ screen });
			if (tipKey) attachTooltip(tab, t(tipKey), null, { both: true });
			tabs.appendChild(tab)
		};
		mkTab(t("tabDashboard"), "dashboard", "tipDashboard");
		if (s.enableFinance) mkTab(t("tabAccounts"), "accounts", "tipAccounts");
		if (s.enableDebts) mkTab(t("tabPeople"), "people", "tipPeople");
		mkTab(t("tabTransactions"), "transactions", "tipTransactions");
		mkTab(t("tabAnalytics"), "analytics", "tipAnalytics");

		const addBtn = el("button", "pa-btn primary", t("addTx"));
		addBtn.onclick = () => new TransactionFormModal(this.app, store, null, {}).open();
		attachTooltip(addBtn, t("tipAddTx"), null, { both: true });
		header.appendChild(addBtn);
		header.appendChild(iconButton("sliders-horizontal", t("changeModeBtn"), () => {
			new ModeSetupModal(this.app, this.plugin, () => this.render()).open()
		}));
		header.appendChild(iconButton("file-text", t("openMasterFile"), async () => {
			try {
				const path = this.plugin.repo.masterPath();
				let file = this.app.vault.getAbstractFileByPath(path);
				if (!(file instanceof TFile)) {
					await this.plugin.repo.save(store.data, { full: true });
					file = this.app.vault.getAbstractFileByPath(path)
				}
				if (file instanceof TFile) await this.app.workspace.getLeaf("tab").openFile(file)
			} catch (e) {
				new Notice(String(e instanceof Error ? e.message : e))
			}
		}, "tipOpenNote"));
		header.appendChild(iconButton("refresh-cw", t("reload"), () => { void store.reload() }, "tipReload"));

		const body = root.createDiv("pa-body");
		if (store.error) {
			this.renderError(body);
			return
		}
		switch (this.nav.screen) {
			case "dashboard": this.renderDashboard(body); break;
			case "accounts": this.renderAccounts(body); break;
			case "people": this.renderPeople(body); break;
			case "person": this.renderPerson(body); break;
			case "transactions": this.renderTransactions(body); break;
			case "analytics": this.renderAnalytics(body); break
		}
	}
	renderError(body) {
		const store = this.plugin.accounts;
		const card = body.createDiv("pa-card pa-error");
		card.createDiv("pa-card-title").setText(t("dataProblem"));
		card.createDiv("pa-muted").setText(store.error || t("unknownError"));
		const actions = card.createDiv("pa-actions");
		const retry = el("button", "pa-btn", t("retry"));
		retry.onclick = () => { void store.reload() };
		actions.appendChild(retry)
	}
	dueChipFor(tx) {
		const st = this.plugin.accounts.ledger ? this.plugin.accounts.ledger.states.get(tx.id) : null;
		if (!st || !st.due) return null;
		return dueChip(st.due, this.plugin.accounts.fmt.date(tx.dueDate))
	}
	cardTitle(card, textKey, helpKey) {
		const title = card.createDiv("pa-card-title");
		title.setText(t(textKey));
		if (helpKey) title.appendChild(helpIcon(this.app, helpKey));
		return title
	}
	txRow(tx, showPerson) {
		const store = this.plugin.accounts;
		const fmt = store.fmt;
		const st = store.ledger ? store.ledger.states.get(tx.id) : null;
		const row = el("div", "pa-row");
		const main = row.createDiv("pa-row-main");
		let title = tx.description || typeLabel(tx.type);
		if (tx.type === "transfer") {
			const fromN = store.accountName(tx.accountId) || "?";
			const toN = store.accountName(tx.toAccountId) || "?";
			title = fromN + " → " + toN + (tx.description ? " — " + tx.description : "")
		} else if (showPerson && tx.personId) {
			title = store.personName(tx.personId) + " — " + title
		}
		main.createDiv("pa-row-title").setText(title);
		main.appendChild(transactionDateBadge(tx, fmt));
		const sub = main.createDiv("pa-row-sub");
		sub.appendChild(el("span", "pa-chip pa-chip-type-" + tx.type, typeLabel(tx.type)));
		if (tx.accountId && tx.type !== "transfer") sub.appendChild(el("span", "pa-chip", store.accountName(tx.accountId)));
		if (tx.category) sub.appendChild(el("span", "pa-chip", tx.category));
		const chip = this.dueChipFor(tx);
		if (chip) sub.appendChild(chip);
		if (st && st.status === "partial") {
			sub.appendChild(el("span", "pa-money dim", t("remainingLabel") + " " + fmt.amount(st.remaining)))
		}
		if (st && st.status === "settled") {
			sub.appendChild(el("span", "pa-chip settled", t("settled")))
		}
		if (st && st.status === "settled") {
			sub.appendChild(el("span", "pa-chip settled", t("settled")))
		}
		const financeMode = !!this.plugin.settings.enableFinance;
		const positive = financeMode
			? (tx.type === "income" || tx.type === "debt" || tx.type === "payment_received")
			: (tx.type === "receivable" || tx.type === "payment_made");
			const neutral = tx.type === "transfer";
		const amt = row.createDiv("pa-row-amt pa-money " + (neutral ? "dim" : positive ? "pos" : "neg"));
		amt.setText((neutral ? "⇄ " : positive ? "+" : "−") + fmt.amount(tx.amount, false));
		attachTooltip(amt, fmt.amount(tx.amount), fmt.date(tx.date));
		attachTooltip(row, t("tipTxRow"), title, { both: true, delay: 500 });
		row.onclick = () => new TransactionDetailModal(this.app, store, tx, {}).open();
		return row
	}
	personRow(b) {
		const fmt = this.plugin.accounts.fmt;
		const row = el("div", "pa-row");
		const main = row.createDiv("pa-row-main");
		main.createDiv("pa-row-title").setText(b.person.name);
		if (b.person.tags && b.person.tags.length) {
			const sub = main.createDiv("pa-row-sub");
			for (const tag of b.person.tags) sub.appendChild(el("span", "pa-chip", tag))
		}
		const wrap = row.createDiv("pa-row-amt");
		if (Math.abs(b.net) <= EPS) {
			if (b.txCount > 0) wrap.appendChild(el("span", "pa-chip settled", t("settled")));
			else wrap.appendChild(el("span", "pa-money dim", t("noBalance")))
		} else {
			const pos = b.net > 0;
			wrap.appendChild(el("div", "pa-money " + (pos ? "pos" : "neg"), fmt.amount(Math.abs(b.net))));
			wrap.createDiv("pa-row-sub").setText(pos ? t("receivable") : t("debt"))
		}
		attachTooltip(row, t("tipOpenPerson"), b.person.name, { both: true, delay: 500 });
		row.onclick = () => this.openPerson(b.person.id);
		return row
	}
	attentionRow(item) {
		const fmt = this.plugin.accounts.fmt;
		const row = el("div", "pa-row");
		const main = row.createDiv("pa-row-main");
		main.createDiv("pa-row-title").setText(item.personName + " — " + fmt.amount(item.remaining));
		const sub = main.createDiv("pa-row-sub");
		sub.createSpan().setText(item.tx.description || typeLabel(item.tx.type));
		sub.appendChild(dueChip(item.due, fmt.date(item.tx.dueDate)));
		row.onclick = () => this.openPerson(item.tx.personId);
		return row
	}
	stat(parent, label, value, accent, tipKey, extraCls, iconName) {
		const d = parent.createDiv("pa-stat" + (accent ? " " + accent : "") + (extraCls ? " " + extraCls : ""));
		const labelRow = d.createDiv("pa-stat-label");
		if (iconName) {
			const iconWrap = labelRow.createSpan("pa-stat-icon");
			setIcon(iconWrap, iconName);
			labelRow.createSpan("pa-stat-label-text").setText(label)
		} else {
			labelRow.setText(label)
		}
		d.createDiv("pa-stat-value").setText(value);
		if (tipKey) attachTooltip(d, t(tipKey), label, { both: true });
		return d
	}
	openPerson(personId) {
		this.navigate({ screen: "person", personId })
	}
	renderBudgetRow(parent, u, withActions) {
		const store = this.plugin.accounts;
		const fmt = store.fmt;
		const fa = CURRENT.locale === "fa";
		const pctClamped = Math.min(100, Math.max(0, u.pct));
		const statusCls = u.pct >= 100 ? "over" : u.pct >= 75 ? "warn" : "ok";
		const item = parent.createDiv("pa-budget-item");
		const top = item.createDiv("pa-budget-top");
		const left = top.createDiv("pa-budget-cat");
		left.setText(u.budget.category);		if (u.pct >= 100) left.appendChild(el("span", "pa-chip overdue", t("overBudget")));
		const right = top.createDiv("pa-budget-nums");
		right.setText(t("spentOf", { spent: fmt.amount(u.spent, false), limit: fmt.amount(u.budget.limit) }) + " (" + localizeDigits(Math.round(u.pct) + "%", fa) + ")");
		if (withActions) {
			right.appendChild(iconButton("pencil", t("edit"), () => new BudgetModal(this.app, store, u.budget).open()));
			right.appendChild(iconButton("trash-2", t("delete"), () => {
				new ConfirmModal(this.app, {
					title: t("deleteBudgetTitle"),
					lines: [t("deleteBudgetLine", { name: u.budget.category })],
					confirmLabel: t("delete"),
					danger: true,
					onConfirm: () => store.deleteBudget(u.budget.id)
				}).open()
			}))
		}
		const track = item.createDiv("pa-budget-track");
		const fill = track.createDiv("pa-budget-fill " + statusCls);
		fill.style.width = pctClamped + "%"
	}
	renderDashboard(body) {
		const store = this.plugin.accounts;
		const fmt = store.fmt;
		const L = store.ledger;
		const s = L.stats;
		const f = L.finance;
		const cfg = this.plugin.settings;
		const fa = CURRENT.locale === "fa";
		const faNum = n => localizeDigits(String(n), fa);

		const tIso = todayISO();
		const tWd = isoWeekday(tIso);
		const tDate = calDateFromISO(tIso, cfg.calendar);
		const evs = tDate ? Cal.eventsOf(tDate) : [];
		body.createDiv("pa-todayline").setText(fmt.date(tIso) + (tWd === null ? "" : " · " + Cal.weekdayName(tWd)) + (evs.length ? "  •  " + evs.slice(0, 2).join(" • ") : ""));
// نوار انتخاب بازهٔ زمانی داشبورد
		const rangeBar = body.createDiv("pa-range-bar");
		const rangeOpts = [
			["week", t("rangeWeek")],
			["month", t("rangeMonth")],
			["all", t("rangeAll")],
			["custom", t("rangeCustom")]
		];
		for (const [val, lbl] of rangeOpts) {
			const b = el("button", "pa-btn small" + (this.nav.dashRange === val ? " primary" : ""), lbl);
			b.onclick = () => this.navigate({ dashRange: val });
			rangeBar.appendChild(b);
		}
		if (this.nav.dashRange === "custom") {
			const cRow = body.createDiv("pa-range-custom");
			const fromCtl = createDatePicker(cfg.calendar, fa);
			const toCtl = createDatePicker(cfg.calendar, fa);
			fromCtl.set(this.nav.dashFrom || "");
			toCtl.set(this.nav.dashTo || "");
			const applyBtn = el("button", "pa-btn small primary", t("applyRange"));
			applyBtn.onclick = () => {
				if (!fromCtl.validate() || !toCtl.validate()) return;
				const from = fromCtl.get(), to = toCtl.get();
				if (!from || !to) { new Notice(fa ? "هر دو تاریخ شروع و پایان را انتخاب کنید." : "Choose both a start and end date."); return; }
				if (from > to) { new Notice(fa ? "تاریخ شروع باید قبل از تاریخ پایان باشد." : "Start date must be before end date."); return; }
				this.navigate({ dashFrom: from, dashTo: to });
			};
			cRow.append(el("span", "pa-muted", t("rangeFrom")), fromCtl.el, el("span", "pa-muted", t("rangeTo")), toCtl.el, applyBtn);
		}

		// محاسبهٔ آمار مالی و طلب/بدهی بر اساس بازهٔ انتخاب‌شده
		const dashBounds = getDateRangeBounds(this.nav.dashRange, this.nav.dashFrom, this.nav.dashTo, cfg.calendar);
		let rIncome = 0, rExpense = 0, rTxCount = 0;
		let rRec = 0, rDebt = 0, rGot = 0, rPaid = 0;
		for (const tx of store.data.transactions || []) {
			if (!inDateRange(tx.date, dashBounds)) continue;
			if (isFinanceType(tx.type)) {
				rTxCount++;
				if (tx.type === "income") rIncome += tx.amount;
				else if (tx.type === "expense") rExpense += tx.amount;
			} else if (isDebtType(tx.type)) {
				if (tx.type === "receivable") rRec += tx.amount;
				else if (tx.type === "debt") rDebt += tx.amount;
				else if (tx.type === "payment_received") rGot += tx.amount;
				else if (tx.type === "payment_made") rPaid += tx.amount;
			}
		}
		const rNet = rIncome - rExpense;
		const rSavings = rIncome > 0 ? Math.max(-100, Math.min(100, (rIncome - rExpense) / rIncome * 100)) : 0;

		let rangeDays = 1;
		if (this.nav.dashRange === "week") rangeDays = 7;
		else if (dashBounds.from && dashBounds.to) rangeDays = Math.max(1, diffDays(dashBounds.from, dashBounds.to) + 1);
		else if (dashBounds.from) rangeDays = Math.max(1, diffDays(dashBounds.from, tIso) + 1);
		else {
			const dates = (store.data.transactions || []).filter(tx => isFinanceType(tx.type)).map(tx => tx.date).sort();
			rangeDays = dates.length ? Math.max(1, diffDays(dates[0], tIso) + 1) : 1;
		}
		const rDailyAvg = rExpense / rangeDays;

		const dispRec = this.nav.dashRange === "all" ? s.totalReceivables : Math.max(0, rRec - rGot);
		const dispDebt = this.nav.dashRange === "all" ? s.totalDebts : Math.max(0, rDebt - rPaid);
		const dispDebtNet = dispRec - dispDebt;

		if (cfg.enableFinance && cfg.enableDebts) {
			const primary = body.createDiv("pa-stats-primary");
			this.stat(primary, t("statNetWorth"), fmt.amount(s.netWorth), "accent-net");
			this.stat(primary, t("statTotalBalance"), fmt.amount(f.totalBalance), "accent-rec");
			this.stat(primary, t("statNet"), fmt.amount(dispDebtNet), dispDebtNet >= 0 ? "accent-rec" : "accent-debt", "tipStatNet");
			const finRow = body.createDiv("pa-stats-primary");
			this.stat(finRow, t("statMonthIncome"), fmt.amount(rIncome), "accent-rec");
			this.stat(finRow, t("statMonthExpense"), fmt.amount(rExpense), "accent-debt");
			this.stat(finRow, t("statSavingsRate"), localizeDigits(rSavings.toFixed(0) + "%", fa), rSavings >= 20 ? "accent-rec" : "accent-net");
		} else if (cfg.enableFinance) {
			const primary = body.createDiv("pa-stats-primary");
			this.stat(primary, t("statTotalBalance"), fmt.amount(f.totalBalance), "accent-net");
			this.stat(primary, t("statMonthIncome"), fmt.amount(rIncome), "accent-rec");
			this.stat(primary, t("statMonthExpense"), fmt.amount(rExpense), "accent-debt");
			const secondary = body.createDiv("pa-stats-secondary");
			this.stat(secondary, t("statMonthNet"), fmt.amount(rNet, false), rNet < 0 ? "danger" : null, null, null, "scale");
			this.stat(secondary, t("statSavingsRate"), localizeDigits(rSavings.toFixed(0) + "%", fa), null, null, null, "piggy-bank");
			this.stat(secondary, t("statDailyAvg"), fmt.amount(Math.round(rDailyAvg), false), null, null, null, "flame");
			this.stat(secondary, t("statAccountsCount"), faNum(f.accountsCount), null, null, null, "credit-card");
			this.stat(secondary, t("statMonthTxCount"), faNum(rTxCount), null, null, null, "list");
		} else {
			const primary = body.createDiv("pa-stats-primary");
			this.stat(primary, t("statTotalRec"), fmt.amount(dispRec), "accent-rec", "tipStatRec");
			this.stat(primary, t("statTotalDebt"), fmt.amount(dispDebt), "accent-debt", "tipStatDebt");
			this.stat(primary, t("statNet"), fmt.amount(dispDebtNet), "accent-net", "tipStatNet");
			const secondary = body.createDiv("pa-stats-secondary");
			this.stat(secondary, t("statPeople"), faNum(s.peopleCount), null, "tipStatPeople", null, "users");
			this.stat(secondary, t("statUnsettled"), faNum(s.unpaidCount), null, "tipStatUnsettled", null, "circle-dot");
			this.stat(secondary, t("statSettled"), faNum(s.settledCount), null, "tipStatSettled", null, "check-circle-2");
			this.stat(secondary, t("statOverdue"), faNum(s.overdueCount), s.overdueCount > 0 ? "danger" : null, "tipStatOverdue", null, "alert-triangle");
			this.stat(secondary, t("statDueSoon"), faNum(s.dueSoonCount), s.dueSoonCount > 0 ? "warn" : null, "tipStatDueSoon", null, "clock");
		}
		if (cfg.enableFinance) {
			const accCard = body.createDiv("pa-card");
			const accTitle = accCard.createDiv("pa-card-title");
			accTitle.setText(t("accountsCard"));
			const allAcc = el("a", "pa-link", t("viewAll"));
			allAcc.onclick = () => this.navigate({ screen: "accounts" });
			accTitle.appendChild(allAcc);
			const accs = [...L.accountBalances.values()].sort((a, b) => (b.account.isDefault ? 1 : 0) - (a.account.isDefault ? 1 : 0));
			if (!accs.length) {
				accCard.createDiv("pa-empty").setText(t("noAccounts"))
			} else {
				const grid = accCard.createDiv("pa-acc-mini-grid");
				for (const ab of accs.slice(0, 6)) {
					const chip = grid.createDiv("pa-acc-mini" + (ab.account.isDefault ? " is-default" : ""));
					chip.createDiv("pa-acc-mini-name").setText((ab.account.isDefault ? "★ " : "") + ab.account.name);
					chip.createDiv("pa-acc-mini-type").setText(accountTypeLabel(ab.account.type));
					chip.createDiv("pa-acc-mini-bal pa-money " + (ab.balance >= 0 ? "pos" : "neg")).setText(fmt.amount(ab.balance));
					chip.onclick = () => this.navigate({ screen: "accounts" })
				}
			}
			if (f.budgetUsage.length) {
				const budCard = body.createDiv("pa-card");
				budCard.createDiv("pa-card-title").setText(t("budgetsTitle") + " — " + formatMonthKey(f.curMonth, cfg.calendar));
				for (const u of f.budgetUsage.slice(0, 5)) this.renderBudgetRow(budCard, u, false)
			}
		}

		if (cfg.enableDebts) {
			if (s.peopleCount === 0 && !cfg.enableFinance) {
				const c = body.createDiv("pa-card");
				c.createDiv("pa-empty").setText(t("getStarted"));
				return
			}
			const upc = body.createDiv("pa-card");
			upc.createDiv("pa-card-title").setText(t("upcoming"));
			if (!L.attention.length) {
				upc.createDiv("pa-empty").setText(t("nothingDue"))
			} else {
				const list = upc.createDiv("pa-scroll");
				for (const item of L.attention.slice(0, 10)) list.appendChild(this.attentionRow(item))
			}
			if (s.peopleCount > 0) {
				const pc = body.createDiv("pa-card");
				const title = pc.createDiv("pa-card-title");
				title.setText(t("peopleCard"));
				const all = el("a", "pa-link", t("viewAll"));
				all.onclick = () => this.navigate({ screen: "people" });
				title.appendChild(all);
				const balances = [...L.balances.values()].filter(b => b.txCount > 0).sort((a, b) => Math.abs(b.net) - Math.abs(a.net) || a.person.name.localeCompare(b.person.name));
				const rows = pc.createDiv("pa-scroll");
				for (const b of balances.slice(0, 8)) rows.appendChild(this.personRow(b))
			}
		}
	}
	renderAccounts(body) {
		const store = this.plugin.accounts;
		const fmt = store.fmt;
		const L = store.ledger;
		const f = L.finance;
		const fa = CURRENT.locale === "fa";

		/* ۱) کارت حساب‌ها و کیف‌پول‌ها */
		const accCard = body.createDiv("pa-card");
		const accHead = accCard.createDiv("pa-card-title");
		accHead.setText(t("accountsCard"));
		const addAccBtn = el("button", "pa-btn small primary", t("addAccountBtn"));
		addAccBtn.style.marginInlineStart = "auto";
		addAccBtn.onclick = () => new AccountModal(this.app, store, null).open();
		accHead.appendChild(addAccBtn);

		const accs = [...L.accountBalances.values()].sort((a, b) => (b.account.isDefault ? 1 : 0) - (a.account.isDefault ? 1 : 0));
		if (!accs.length) {
			accCard.createDiv("pa-empty").setText(t("noAccounts"))
		} else {
			const grid = accCard.createDiv("pa-acc-grid");
			for (const ab of accs) {
				const c = grid.createDiv("pa-acc-card" + (ab.account.isDefault ? " is-default" : ""));
				const top = c.createDiv("pa-acc-top");
				const info = top.createDiv();
				info.createDiv("pa-acc-name").setText(ab.account.name);
				const badges = info.createDiv("pa-acc-badges");
				badges.createSpan("pa-chip").setText(accountTypeLabel(ab.account.type));
				if (ab.account.isDefault) badges.createSpan("pa-chip pa-chip-default").setText("★ " + t("defaultAccBadge"));
				const btns = top.createDiv("pa-acc-btns");
				const starBtn = iconButton("star", t("setAsDefaultAcc"), async () => {
					await store.setDefaultAccount(ab.account.id);
					new Notice("★ " + ab.account.name + " — " + t("defaultAccSaved"))
				});
				if (ab.account.isDefault) starBtn.addClass("is-default-star");
				btns.appendChild(starBtn);
				btns.appendChild(iconButton("pencil", t("edit"), () => new AccountModal(this.app, store, ab.account).open()));
				btns.appendChild(iconButton("trash-2", t("delete"), () => {
					new ConfirmModal(this.app, {
						title: t("deleteAccountTitle"),
						lines: [t("deleteAccountLine", { name: ab.account.name })],
						confirmLabel: t("delete"),
						danger: true,
						onConfirm: () => store.deleteAccount(ab.account.id)
					}).open()
				}));
				c.createDiv("pa-acc-bal pa-money " + (ab.balance >= 0 ? "pos" : "neg")).setText(fmt.amount(ab.balance));
				if (ab.account.note) c.createDiv("pa-muted").setText(ab.account.note);
				const qActs = c.createDiv("pa-acc-actions");
				const bExp = el("button", "pa-btn small", "+ " + t("typeExpense"));
				bExp.onclick = () => new TransactionFormModal(this.app, store, null, { preset: { type: "expense", accountId: ab.account.id } }).open();
				const bInc = el("button", "pa-btn small", "+ " + t("typeIncome"));
				bInc.onclick = () => new TransactionFormModal(this.app, store, null, { preset: { type: "income", accountId: ab.account.id } }).open();
				const bTr = el("button", "pa-btn small", t("typeTransfer"));
				bTr.onclick = () => new TransactionFormModal(this.app, store, null, { preset: { type: "transfer", accountId: ab.account.id } }).open();
				qActs.append(bExp, bInc, bTr)
			}
		}

		/* ۲) بودجه‌های ماهانه */
		const budCard = body.createDiv("pa-card");
		const budHead = budCard.createDiv("pa-card-title");
		budHead.setText(t("budgetsTitle") + " — " + formatMonthKey(f.curMonth, this.plugin.settings.calendar));
		const addBudBtn = el("button", "pa-btn small primary", t("addBudgetBtn"));
		addBudBtn.style.marginInlineStart = "auto";
		addBudBtn.onclick = () => new BudgetModal(this.app, store, null).open();
		budHead.appendChild(addBudBtn);
		if (!f.budgetUsage.length) {
			budCard.createDiv("pa-empty").setText(t("noBudgets"))
		} else {
			for (const u of f.budgetUsage) this.renderBudgetRow(budCard, u, true)
		}

		/* ۳) تراکنش‌های تکراری */
		const recCard = body.createDiv("pa-card");
		const recHead = recCard.createDiv("pa-card-title");
		recHead.setText(t("recurringTitle"));
		const addRecBtn = el("button", "pa-btn small primary", t("addRecurringBtn"));
		addRecBtn.style.marginInlineStart = "auto";
		addRecBtn.onclick = () => new RecurringModal(this.app, store, null).open();
		recHead.appendChild(addRecBtn);
		const recs = store.data.recurring || [];
		if (!recs.length) {
			recCard.createDiv("pa-empty").setText(t("noRecurring"))
		} else {
			for (const r of recs) {
				const row = el("div", "pa-row");
				const main = row.createDiv("pa-row-main");
				main.createDiv("pa-row-title").setText(r.name);
				const sub = main.createDiv("pa-row-sub");
				sub.appendChild(el("span", "pa-chip", typeLabel(r.type)));
				sub.appendChild(el("span", "pa-chip", recurringScheduleLabel(r, this.plugin.settings.calendar)));
				if (r.category) sub.appendChild(el("span", "pa-chip", r.category));
				if (r.accountId) sub.appendChild(el("span", "pa-chip", store.accountName(r.accountId)));
				const amt = row.createDiv("pa-row-amt pa-money");
				amt.setText(fmt.amount(r.amount));
				const doneThisPeriod = r.lastRunMonth === recurringPeriodKey(r.frequency || "monthly", this.plugin.settings.calendar);
				const runBtn = el("button", "pa-btn small" + (doneThisPeriod ? "" : " primary"), doneThisPeriod ? "✓ " + t("recordedThisPeriod") : t("recordNowPeriod"));
				runBtn.onclick = async e => {
					e.stopPropagation();
					await store.runRecurring(r.id);
					new Notice(t("txAdded"))
				};
				row.appendChild(runBtn);
				row.appendChild(iconButton("pencil", t("edit"), e => {
					e.stopPropagation();
					new RecurringModal(this.app, store, r).open()
				}));
				row.appendChild(iconButton("trash-2", t("delete"), e => {
					e.stopPropagation();
					new ConfirmModal(this.app, {
						title: t("deleteRecurringTitle"),
						lines: [t("deleteRecurringLine", { name: r.name })],
						confirmLabel: t("delete"),
						danger: true,
						onConfirm: () => store.deleteRecurring(r.id)
					}).open()
				}));
				recCard.appendChild(row)
			}
		}
	}
	renderPeople(body) {
		const store = this.plugin.accounts;
		const L = store.ledger;
		const bar = body.createDiv("pa-toolbar");
		const search = el("input");
		search.type = "search";
		search.placeholder = t("searchPeople");
		search.value = this.nav.search;
		bar.appendChild(search);
		attachAvak(search, { mode: "replace" });
		const add = el("button", "pa-btn primary", t("addPersonBtn"));
		add.onclick = () => new PersonModal(this.app, store, null, {}).open();
		bar.appendChild(add);
		const listWrap = body.createDiv("pa-card");
		const renderList = () => {
			listWrap.empty();
			const q = this.nav.search.trim().toLowerCase();
			let people = [...store.data.people].sort((a, b) => {
				const ba = L.balances.get(a.id), bb = L.balances.get(b.id);
				const na = ba ? Math.abs(ba.net) : 0, nb = bb ? Math.abs(bb.net) : 0;
				return nb - na || a.name.localeCompare(b.name)
			});
			if (q) {
				people = people.filter(p =>
					p.name.toLowerCase().includes(q) ||
					(p.phone && p.phone.toLowerCase().includes(q)) ||
					(p.email && p.email.toLowerCase().includes(q)) ||
					(p.tags && p.tags.some(x => x.toLowerCase().includes(q))) ||
					(p.note && p.note.toLowerCase().includes(q))
				)
			}
			if (!people.length) { listWrap.createDiv("pa-empty").setText(t("noPeople")); return }
			for (const p of people) {
				const b = L.balances.get(p.id);
				const row = this.personRow(b || { person: p, net: 0, txCount: 0, remainingReceivable: 0, remainingDebt: 0 });
				row.appendChild(iconButton("pencil", t("edit"), e => { e.stopPropagation(); new PersonModal(this.app, store, p, {}).open() }, "tipEditPerson"));
				row.appendChild(iconButton("trash-2", t("delete"), e => { e.stopPropagation(); this.confirmDeletePerson(p.id, p.name) }, "tipDeletePerson"));
				listWrap.appendChild(row)
			}
		};
		search.oninput = () => { this.nav.search = search.value; renderList() };
		renderList()
	}
	confirmDeletePerson(id, name) {
		const store = this.plugin.accounts;
		const doDelete = async () => {
			await store.deletePerson(id);
			if (this.nav.personId === id) this.navigate({ screen: "people" })
		};
		if (!store.confirmDelete) { void doDelete(); return }
		new ConfirmModal(this.app, {
			title: t("deletePersonTitle"),
			lines: [t("deletePersonLine", { name }), t("deleteTxNote")],
			confirmLabel: t("delete"),
			danger: true,
			onConfirm: doDelete
		}).open()
	}
	renderPerson(body) {
		const store = this.plugin.accounts;
		const fmt = store.fmt;
		const L = store.ledger;
		const person = store.data.people.find(p => p.id === this.nav.personId);
		if (!person) { body.createDiv("pa-empty").setText(t("noPeople")); return }
		const b = L.balances.get(person.id) || { person, net: 0, txCount: 0, remainingReceivable: 0, remainingDebt: 0 };
		const back = el("button", "pa-btn small", t("back"));
		back.onclick = () => this.navigate({ screen: "people" });
		body.appendChild(back);
		const card = body.createDiv("pa-card");
		const head = card.createDiv("pa-person-head");
		const nameEl = head.createDiv("pa-row-title");
		nameEl.setText(person.name);
		nameEl.style.fontSize = "1.15em";
		head.appendChild(iconButton("pencil", t("edit"), () => new PersonModal(this.app, store, person, {}).open(), "tipEditPerson"));
		const info = card.createDiv("pa-person-info");
		if (person.phone) { const r = info.createDiv("pa-info-row"); r.createSpan({ cls: "pa-info-key" }).setText(t("fPhone") + ": "); r.createSpan().setText(person.phone) }
		if (person.email) { const r = info.createDiv("pa-info-row"); r.createSpan({ cls: "pa-info-key" }).setText(t("fEmail") + ": "); r.createSpan().setText(person.email) }
		if (person.tags && person.tags.length) {
			const r = info.createDiv("pa-info-row pa-tags");
			r.createSpan({ cls: "pa-info-key" }).setText(t("fTags") + ": ");
			for (const tag of person.tags) r.appendChild(el("span", "pa-tag", tag))
		}
		if (person.note) info.createDiv("pa-note").setText(person.note);
		const tiles = card.createDiv("pa-tiles");
		this.stat(tiles, t("recRemaining"), fmt.amount(b.remainingReceivable), "accent-rec", "tipStatRec");
		this.stat(tiles, t("debtRemaining"), fmt.amount(b.remainingDebt), "accent-debt", "tipStatDebt");
		const netWord = b.net > EPS ? " " + t("receivable") : b.net < -EPS ? " " + t("debt") : "";
		this.stat(tiles, t("net"), fmt.amount(b.net) + netWord, "accent-net", "tipStatNet");
		const actions = body.createDiv("pa-actions");
		const btn = (label, fn, cls, tipKey) => {
			const x = el("button", "pa-btn " + (cls || ""), label);
			x.onclick = fn;
			if (tipKey) attachTooltip(x, t(tipKey), null, { both: true });
			actions.appendChild(x)
		};
		btn(t("addRec"), () => new TransactionFormModal(this.app, store, null, { preset: { personId: person.id, type: "receivable", lockPerson: true } }).open(), "", "tipAddRec");
		btn(t("addDebt"), () => new TransactionFormModal(this.app, store, null, { preset: { personId: person.id, type: "debt", lockPerson: true } }).open(), "", "tipAddDebt");
		btn(t("recordPayment"), () => {
			const bb = store.ledger.balances.get(person.id);
			const type = bb.remainingReceivable > EPS ? "payment_received" : "payment_made";
			const amount = bb.remainingReceivable > EPS ? bb.remainingReceivable : bb.remainingDebt > EPS ? bb.remainingDebt : undefined;
			new TransactionFormModal(this.app, store, null, { preset: { personId: person.id, type, amount, lockPerson: true, paymentOnly: true } }).open()
		}, "", "tipRecordPayment");
		if (b.remainingReceivable > EPS || b.remainingDebt > EPS) {
			btn(t("settleAccount"), () => {
				const bb = store.ledger.balances.get(person.id);
				const lines = [];
				if (bb.remainingReceivable > EPS) lines.push(t("settleRecLine", { amt: fmt.amount(bb.remainingReceivable), name: person.name }));
				if (bb.remainingDebt > EPS) lines.push(t("settleDebtLine", { amt: fmt.amount(bb.remainingDebt), name: person.name }));
				new ConfirmModal(this.app, {
					title: t("settleAccount"),
					lines: [...lines, t("settleNote")],
					confirmLabel: t("settle"),
					onConfirm: () => store.settlePerson(person.id)
				}).open()
			}, "primary", "tipSettle")
		}
		btn(t("deletePersonBtn"), () => this.confirmDeletePerson(person.id, person.name), "danger", "tipDeletePerson");
		const hist = body.createDiv("pa-card");
		hist.createDiv("pa-card-title").setText(t("history"));
		const txs = store.data.transactions.filter(tx => tx.personId === person.id).sort((a, z) => z.date.localeCompare(a.date) || z.createdAt - a.createdAt);
		if (!txs.length) {
			hist.createDiv("pa-empty").setText(t("noTx"))
		} else {
			let lastDate = "";
			for (const tx of txs) {
				if (tx.date !== lastDate) { lastDate = tx.date; hist.createDiv("pa-date-group").setText(fmt.date(tx.date)) }
				hist.appendChild(this.txRow(tx, false))
			}
			const footer = hist.createDiv("pa-remaining");
			if (b.net > EPS) footer.setText(t("remainingLabel") + " " + fmt.amount(b.net) + " " + t("receivable"));
			else if (b.net < -EPS) footer.setText(t("remainingLabel") + " " + fmt.amount(-b.net) + " " + t("debt"));
			else footer.setText(t("settled"))
		}
	}
	renderTransactions(body) {
		const store = this.plugin.accounts;
		const fmt = store.fmt;
		const s = this.plugin.settings;
		const bar = body.createDiv("pa-toolbar");

		const search = el("input");
		search.type = "search";
		search.placeholder = t("searchTx");
		search.value = this.nav.search || "";
		bar.appendChild(search);
		attachAvak(search, { mode: "replace" });

		const filterSel = el("select");
		const dynFilters = [["all", "filterAll"]];
		if (s.enableFinance) dynFilters.push(["expense", "filterExpense"], ["income", "filterIncome"], ["transfer", "filterTransfer"]);
		if (s.enableDebts) dynFilters.push(["receivables", "filterRec"], ["debts", "filterDebt"], ["settled", "filterSettled"], ["unsettled", "filterUnsettled"], ["overdue", "filterOverdue"], ["due-soon", "filterDueSoon"]);
		for (const [v, key] of dynFilters) filterSel.appendChild(new Option(t(key), v));
		if (!dynFilters.some(([v]) => v === this.nav.filter)) this.nav.filter = "all";
		filterSel.value = this.nav.filter;
		bar.appendChild(filterSel);

		let accFilter = null;
		if (s.enableFinance && store.data.accounts.length) {
			accFilter = el("select");
			accFilter.appendChild(new Option(t("filterAccount"), ""));
			for (const a of store.data.accounts) accFilter.appendChild(new Option(a.name, a.id));
			accFilter.value = this.nav.accountFilter || "";
			bar.appendChild(accFilter);
		}

		const catFilter = el("select");
		catFilter.appendChild(new Option(t("filterCategory"), ""));
		const allCats = new Set();
		if (s.enableFinance) {
			for (const c of s.expenseCategories || []) allCats.add(c);
			for (const c of s.incomeCategories || []) allCats.add(c);
		}
		if (s.enableDebts) for (const c of s.categories || []) allCats.add(c);
		for (const c of allCats) catFilter.appendChild(new Option(c, c));
		catFilter.value = this.nav.categoryFilter || "";
		bar.appendChild(catFilter);

		const sortSel = el("select");
		for (const [v, key] of SORTS) sortSel.appendChild(new Option(t(key), v));
		sortSel.value = this.nav.sort || "newest";
		bar.appendChild(sortSel);

		const rangeSel = el("select");
		for (const [v, key] of [["all", "rangeAll"], ["week", "rangeWeek"], ["month", "rangeMonth"], ["custom", "rangeCustom"]]) rangeSel.appendChild(new Option(t(key), v));
		rangeSel.value = this.nav.dateRange || "all";
		bar.appendChild(rangeSel);

		if (s.savedViews.length) {
			const vSel = el("select");
			vSel.appendChild(new Option("— " + t("savedViews") + " —", ""));
			for (const v of s.savedViews) vSel.appendChild(new Option(v.name, v.id));
			vSel.onchange = () => {
				const v = s.savedViews.find(x => x.id === vSel.value);
				if (v) { this.nav.search = v.query || ""; this.nav.filter = v.filter || "all"; this.nav.sort = v.sort || "newest"; this.render(); }
			};
			bar.appendChild(vSel);
		}
		const saveViewBtn = el("button", "pa-btn small", "💾 " + t("saveView"));
		saveViewBtn.onclick = () => {
			new TextPromptModal(this.app, {
				title: t("saveView"), label: t("viewName"), placeholder: t("viewName"),
				requiredMsg: t("viewName"), confirmLabel: t("save"),
				onSubmit: async name => {
					const trimmed = name.trim();
					if (s.savedViews.some(v => v.name === trimmed)) { new Notice("⚠ " + trimmed); return; }
					s.savedViews.push({ id: randomId("v"), name: trimmed, query: this.nav.search, filter: this.nav.filter, sort: this.nav.sort });
					await this.plugin.saveSettings();
					new Notice(t("viewSaved"));
					this.render();
				}
			}).open();
		};
		bar.appendChild(saveViewBtn);

		let customRow = null;
		let fromCtl = null;
		let toCtl = null;
		if (this.nav.dateRange === "custom") {
			customRow = body.createDiv("pa-range-custom pa-transaction-range-custom");
			fromCtl = createDatePicker(s.calendar, CURRENT.locale === "fa");
			toCtl = createDatePicker(s.calendar, CURRENT.locale === "fa");
			fromCtl.set(this.nav.dateFrom || "");
			toCtl.set(this.nav.dateTo || "");
			const apply = el("button", "pa-btn small primary", t("applyRange"));
			customRow.append(el("span", "pa-muted", t("rangeFrom")), fromCtl.el, el("span", "pa-muted", t("rangeTo")), toCtl.el, apply);
			apply.onclick = () => {
				if (!fromCtl.validate() || !toCtl.validate()) return;
				const from = fromCtl.get(), to = toCtl.get();
				if (!from || !to) { new Notice(CURRENT.locale === "fa" ? "هر دو تاریخ شروع و پایان را انتخاب کنید." : "Choose both a start and end date."); return; }
				if (from > to) { new Notice(CURRENT.locale === "fa" ? "تاریخ شروع باید قبل از تاریخ پایان باشد." : "Start date must be before end date."); return; }
				this.nav.dateFrom = from;
				this.nav.dateTo = to;
				this.render();
			};
		}

		const resultCard = body.createDiv("pa-card pa-transactions-list");
		const resultHead = resultCard.createDiv("pa-card-title");
		const resultCount = resultHead.createSpan();
		const list = resultCard.createDiv("pa-scroll");

		const renderList = () => {
			this.nav.search = search.value;
			this.nav.filter = filterSel.value;
			this.nav.sort = sortSel.value;
			this.nav.categoryFilter = catFilter.value;
			this.nav.accountFilter = accFilter ? accFilter.value : "";
			const query = parseQuery(this.nav.search);
			const bounds = getDateRangeBounds(this.nav.dateRange, this.nav.dateFrom, this.nav.dateTo, s.calendar);
			let txs = store.visibleTransactions().filter(tx => {
				const st = store.ledger?.states?.get(tx.id);
				if (!inDateRange(tx.date, bounds)) return false;
				if (!matchesQuery(tx, query, store)) return false;
				if (this.nav.categoryFilter && tx.category !== this.nav.categoryFilter) return false;
				if (this.nav.accountFilter && tx.accountId !== this.nav.accountFilter && tx.toAccountId !== this.nav.accountFilter) return false;
				const f = this.nav.filter;
				if (f === "expense" || f === "income" || f === "transfer") return tx.type === f;
				if (f === "receivables") return tx.type === "receivable" || tx.type === "payment_received";
				if (f === "debts") return tx.type === "debt" || tx.type === "payment_made";
				if (f === "settled") return !!st && st.status === "settled";
				if (f === "unsettled") return !!st && st.status !== "settled";
				if (f === "overdue") return !!st?.due && st.due.kind === "overdue";
				if (f === "due-soon") return !!st?.due && (st.due.kind === "today" || st.due.kind === "soon");
				return true;
			});
			txs.sort((a, b) => {
				if (this.nav.sort === "oldest") return a.date.localeCompare(b.date);
				if (this.nav.sort === "highest") return b.amount - a.amount;
				if (this.nav.sort === "lowest") return a.amount - b.amount;
				if (this.nav.sort === "due") return (a.dueDate || "9999-99-99").localeCompare(b.dueDate || "9999-99-99");
				return b.date.localeCompare(a.date);
			});
			list.empty();
			resultCount.setText((CURRENT.locale === "fa" ? "تراکنش‌ها" : "Transactions") + " · " + localizeDigits(String(txs.length), CURRENT.locale === "fa"));
			if (!txs.length) list.createDiv("pa-empty").setText(this.nav.search || this.nav.filter !== "all" || this.nav.dateRange !== "all" ? t("noTxMatch") : t("noTx"));
			else for (const tx of txs) list.appendChild(this.txRow(tx, true));
		};

		search.addEventListener("input", renderList);
		filterSel.onchange = renderList;
		if (accFilter) accFilter.onchange = renderList;
		catFilter.onchange = renderList;
		sortSel.onchange = renderList;
		rangeSel.onchange = () => {
			this.nav.dateRange = rangeSel.value;
			this.render();
		};
		renderList();
	}
	renderAnalytics(body) {
		const store = this.plugin.accounts;
		const fmt = store.fmt;
		const data = store.data;
		const s = this.plugin.settings;
		if (!store.visibleTransactions().length) {
			body.createDiv("pa-empty").setText(t("noTx"));
			return
		}
		if (s.enableDebts) {
			const kpiCard = body.createDiv("pa-card pa-kpi-card");
			kpiCard.appendChild(renderKpiCards(data, fmt))
		}
		const tabs = [];
		if (s.enableFinance) tabs.push(["finance", t("anaFinance")]);
		if (s.enableDebts) tabs.push(["overview", t("anaOverview")], ["trends", t("anaTrends")], ["breakdown", t("anaBreakdown")], ["cashflow", t("anaCashflow")]);
		tabs.push(["report", t("anaReport")]);

		if (!tabs.some(([id]) => id === this.nav.analyticsTab)) this.nav.analyticsTab = tabs[0][0];
		const current = this.nav.analyticsTab;
		const sub = body.createDiv("pa-analytics-tabs");
		for (const [id, label] of tabs) {
			const b = el("button", "pa-btn" + (id === current ? " active" : ""), label);
			b.onclick = () => { this.nav.analyticsTab = id; this.render() };
			sub.appendChild(b)
		}
		if (current === "finance") this.renderAnaFinance(body, data, fmt);
		else if (current === "overview") this.renderAnaOverview(body, data, fmt);
		else if (current === "trends") this.renderAnaTrends(body, data, fmt);
		else if (current === "breakdown") this.renderAnaBreakdown(body, data, fmt);
		else if (current === "cashflow") this.renderAnaCashflow(body, data, fmt);
		else if (current === "report") this.renderMonthlyReport(body, data, fmt)
	}
	renderAnaFinance(body, data, fmt) {
		const c1 = body.createDiv("pa-card");
		this.cardTitle(c1, "chartIncomeExpense", "helpIncomeExpense");
		c1.appendChild(renderIncomeExpenseChart(data, fmt, this.plugin.settings.calendar));
		const c2 = body.createDiv("pa-card");
		this.cardTitle(c2, "chartExpensePie", "helpExpensePie");
		c2.appendChild(renderExpensePieChart(data, fmt))
	}
	renderAnaOverview(body, data, fmt) {
		const row1 = body.createDiv("pa-grid-2");
		const c1 = row1.createDiv("pa-card");
		this.cardTitle(c1, "chartTopDebtors", "helpTopDebtors");
		c1.appendChild(renderTopBars(data, fmt, "debtors"));
		const c2 = row1.createDiv("pa-card");
		this.cardTitle(c2, "chartTopCreditors", "helpTopCreditors");
		c2.appendChild(renderTopBars(data, fmt, "creditors"));
		const row2 = body.createDiv("pa-grid-2");
		const c3 = row2.createDiv("pa-card");
		this.cardTitle(c3, "chartAge", "helpAge");
		c3.appendChild(renderAgingDonut(data, fmt));
		const c4 = row2.createDiv("pa-card");
		this.cardTitle(c4, "chartPaymentSpeed", "helpPaymentSpeed");
		c4.appendChild(renderPaymentSpeedGauge(data, fmt))
	}
	renderAnaTrends(body, data, fmt) {
		const c1 = body.createDiv("pa-card");
		this.cardTitle(c1, "chartTrendCum", "helpTrendCum");
		c1.appendChild(renderTrendChart(data, fmt));
		const c2 = body.createDiv("pa-card");
		this.cardTitle(c2, "chartTrendNet", "helpTrendNet");
		c2.appendChild(renderNetTrendChart(data, fmt));
		const c3 = body.createDiv("pa-card");
		this.cardTitle(c3, "chartHeatmap", "helpHeatmap");
		c3.appendChild(renderHeatmap(data, fmt))
	}
	renderAnaBreakdown(body, data, fmt) {
		const row1 = body.createDiv("pa-grid-2");
		const c1 = row1.createDiv("pa-card");
		this.cardTitle(c1, "chartPie", "helpPie");
		c1.appendChild(renderPieChart(data, fmt));
		const c2 = row1.createDiv("pa-card");
		this.cardTitle(c2, "chartRadial", "helpRadar");
		c2.appendChild(renderRadarChart(data, fmt));
		const c3 = body.createDiv("pa-card");
		this.cardTitle(c3, "chartCatCompare", "helpCatCompare");
		c3.appendChild(renderCategoryCompare(data, fmt));
		const c4 = body.createDiv("pa-card");
		this.cardTitle(c4, "chartBar", "helpBarPerson");
		c4.appendChild(renderBarChart(data, fmt))
	}
	renderAnaCashflow(body, data, fmt) {
		const c1 = body.createDiv("pa-card");
		this.cardTitle(c1, "chartWaterfall", "helpWaterfall");
		c1.appendChild(renderWaterfallChart(data, fmt));
		this.renderCashFlowContent(body, data, fmt)
	}
	renderMonthlyReport(body, data, fmt) {
		const s = this.plugin.settings;
		const cal = s.calendar;
		const visible = this.plugin.accounts.visibleTransactions();
		const months = new Set;
		for (const tx of visible) months.add(monthKeyForISO(tx.date, cal));
		const list = [...months].sort().reverse();
		if (!list.length) { body.createDiv("pa-empty").setText(t("noTx")); return }
		const bar = body.createDiv("pa-toolbar");
		const sel = el("select");
		for (const m of list) sel.appendChild(new Option(formatMonthKey(m, cal), m));
		bar.appendChild(sel);
		const grid = body.createDiv("pa-report-grid");
		const listCard = body.createDiv("pa-card");
		listCard.createDiv("pa-card-title").setText(t("repTxList"));
		const listWrap = listCard.createDiv("pa-scroll");
		const render = () => {
			grid.empty();
			listWrap.empty();
			const mk = sel.value;
			const txs = visible.filter(tx => monthKeyForISO(tx.date, cal) === mk);
			const sum = type => txs.filter(x => x.type === type).reduce((acc, x) => acc + x.amount, 0);
			const tile = (label, value, cls) => {
				const d = el("div", "pa-stat" + (cls ? " " + cls : ""));
				d.createDiv("pa-stat-label").setText(label);
				d.createDiv("pa-stat-value").setText(value);
				grid.appendChild(d)
			};
			if (s.enableFinance) {
				const inc = sum("income"), exp = sum("expense");
				tile(t("typeIncome"), fmt.amount(inc), "accent-rec");
				tile(t("typeExpense"), fmt.amount(exp), "accent-debt");
				tile(t("statMonthNet"), fmt.amount(inc - exp), "accent-net")
			}
			if (s.enableDebts) {
				const rec = sum("receivable"), debt = sum("debt");
				const got = sum("payment_received"), paid = sum("payment_made");
				tile(t("statTotalRec"), fmt.amount(rec), "accent-rec");
				tile(t("statTotalDebt"), fmt.amount(debt), "accent-debt");
				tile(t("repGot"), fmt.amount(got), "accent-rec");
				tile(t("repPaid"), fmt.amount(paid), "accent-debt")
			}
			tile(t("repCount"), localizeDigits(String(txs.length), CURRENT.locale === "fa"));
			if (!txs.length) listWrap.createDiv("pa-empty").setText(t("noTx"));
			else for (const tx of txs.sort((a, b) => b.date.localeCompare(a.date))) listWrap.appendChild(this.txRow(tx, true))
		};
		sel.onchange = render;
		render()
	}
	renderCashFlowContent(body, data, fmt) {
		const periods = [
			{ days: 7, label: t("cfWeek") },
			{ days: 30, label: t("cfMonth") },
			{ days: 90, label: t("cfQuarter") }
		];
		const today = todayISO();
		const states = computeTxStates(data, today, 7);
		const names = new Map(data.people.map(p => [p.id, p.name]));
		const container = body.createDiv("pa-cashflow");
		for (const p of periods) {
			const end = toISO(new Date(Date.now() + p.days * 864e5));
			let inc = 0, out = 0;
			for (const tx of data.transactions) {
				if (!tx.dueDate || tx.dueDate < today || tx.dueDate > end) continue;
				const st = states.get(tx.id);
				if (!st || st.status === "settled") continue;
				if (tx.type === "receivable") inc += st.remaining;
				else if (tx.type === "debt") out += st.remaining
			}
			const row = el("div", "pa-cashflow-row " + (inc - out >= 0 ? "pos" : "neg"));
			row.createDiv("pa-cashflow-label").setText(p.label);
			row.createDiv("pa-cashflow-amt").setText("+" + fmt.amount(inc, false) + " / −" + fmt.amount(out, false));
			container.appendChild(row)
		}
		const detail = body.createDiv("pa-scroll");
		detail.style.marginTop = "12px";
		detail.createDiv("pa-card-title").setText(t("cfDetail"));
		const end30 = toISO(new Date(Date.now() + 30 * 864e5));
		const upcoming = [];
		for (const tx of data.transactions) {
			if (!tx.dueDate || tx.dueDate < today || tx.dueDate > end30) continue;
			const st = states.get(tx.id);
			if (!st || st.status === "settled") continue;
			upcoming.push({ tx, st })
		}
		upcoming.sort((a, b) => a.tx.dueDate.localeCompare(b.tx.dueDate));
		if (!upcoming.length) detail.createDiv("pa-empty").setText(t("nothingDue"));
		for (const { tx, st } of upcoming) {
			const row = el("div", "pa-row");
			const main = row.createDiv("pa-row-main");
			main.createDiv("pa-row-title").setText(names.get(tx.personId) + " — " + fmt.amount(st.remaining));
			const sub = main.createDiv("pa-row-sub");
			sub.appendChild(el("span", "pa-chip", fmt.date(tx.dueDate)));
			sub.appendChild(el("span", "pa-chip", typeLabel(tx.type)));
			row.onclick = () => new TransactionDetailModal(this.app, this.plugin.accounts, tx, {}).open();
			detail.appendChild(row)
		}
	}
}
const CHANGELOG_REPO = "singhaf9270/obsidian-personal-accounts";
const CHANGELOG_RAW_BASE = `https://raw.githubusercontent.com/${CHANGELOG_REPO}/main`;
const CHANGELOG_URL_FA = `${CHANGELOG_RAW_BASE}/CHANGELOG-fa.md`;
const CHANGELOG_URL_EN = `${CHANGELOG_RAW_BASE}/CHANGELOG.md`;
const CHANGELOG_RELEASES_URL = `https://github.com/${CHANGELOG_REPO}/releases`;
const CHANGELOG_GUIDE_URL_EN = `https://github.com/${CHANGELOG_REPO}/blob/main/README.md`;
const CHANGELOG_GUIDE_URL_FA = `https://github.com/${CHANGELOG_REPO}/blob/main/README.md`;

function parseChangelogMarkdown(rawMd) {
	const cleaned = String(rawMd || "").replace(/^---[\s\S]*?---\s*/, "").trim();
	if (!cleaned) return [];
	const entries = [];
	let current = null;
	for (const line of cleaned.split(/\r?\n/)) {
		const match = line.match(/^##\s+\[?v?([0-9]+(?:\.[0-9]+)+)\]?(?:\s*[-—–|·]\s*(.+))?$/i);
		if (match) {
			if (current) {
				current.body = current.lines.join("\n").trim();
				entries.push(current);
			}
			current = { version: match[1].trim(), date: (match[2] || "").trim(), lines: [] };
		} else if (current) current.lines.push(line);
	}
	if (current) {
		current.body = current.lines.join("\n").trim();
		entries.push(current);
	}
	if (!entries.length && cleaned) entries.push({ version: "", date: "", body: cleaned });
	return entries;
}

function parseChangelogSections(bodyMd) {
	const sections = [];
	let current = null;
	let structured = false;
	for (const rawLine of String(bodyMd || "").split(/\r?\n/)) {
		const line = rawLine.trim();
		if (!line || /^---+$/.test(line)) continue;
		const heading = line.match(/^###\s+(.+)$/);
		if (heading) {
			structured = true;
			current = { title: heading[1].trim(), items: [] };
			sections.push(current);
			continue;
		}
		const bullet = line.match(/^[-*+]\s+(.+)$/);
		if (bullet) {
			structured = true;
			if (!current) { current = { title: "", items: [] }; sections.push(current); }
			const content = bullet[1].trim();
			const split = content.match(/^\*\*(.+?)\*\*\s*[:：]?\s*(.*)$/);
			current.items.push(split
				? { title: split[1].replace(/[:：]+$/, "").trim(), desc: split[2].trim() }
				: { title: "", desc: content });
		} else if (current && current.items.length) {
			const last = current.items[current.items.length - 1];
			last.desc = last.desc ? `${last.desc} ${line}` : line;
		}
	}
	return structured && sections.some(section => section.items.length) ? sections : null;
}

function classifyChangelogSection(title) {
	const value = String(title || "").toLowerCase();
	if (/جدید|امکانات|اضافه|قابلیت|added|new|feature|✨/.test(value)) return { type: "feature", icon: "sparkles" };
	if (/سرعت|بهینه|عملکرد|بهبود|improv|performance|perf|speed|optim|⚡/.test(value)) return { type: "perf", icon: "zap" };
	if (/اصلاح|باگ|رفع|fixed|fix|bug|🛠/.test(value)) return { type: "fix", icon: "wrench" };
	return { type: "general", icon: "check-circle" };
}

function compareChangelogVersions(a, b) {
	const aa = String(a || "").split(".").map(Number);
	const bb = String(b || "").split(".").map(Number);
	for (let i = 0; i < Math.max(aa.length, bb.length); i++) {
		const diff = (aa[i] || 0) - (bb[i] || 0);
		if (diff) return diff > 0 ? 1 : -1;
	}
	return 0;
}

const CHANGELOG_API_RELEASES = `https://api.github.com/repos/${CHANGELOG_REPO}/releases?per_page=15`;

function isHtmlPayload(text) {
	return /^\s*(?:<!doctype\s+html|<html[\s>]|<head[\s>]|<meta\s)/i.test(String(text || ""));
}

async function fetchGitHubReleasesAsEntries(forceRefresh = false) {
	const url = CHANGELOG_API_RELEASES + (forceRefresh ? `&t=${Date.now()}` : "");
	const res = await requestUrl({
		url,
		method: "GET",
		headers: { Accept: "application/vnd.github+json" },
		throw: false
	});
	if (res.status < 200 || res.status >= 300 || !Array.isArray(res.json)) return [];
	return res.json
		.filter(r => r && !r.draft)
		.map(r => {
			const ver = String(r.tag_name || r.name || "").replace(/^v/i, "").trim();
			const date = r.published_at ? String(r.published_at).slice(0, 10) : "";
			const body = String(r.body || "").trim();
			return { version: ver, date, body };
		})
		.filter(e => e.version || e.body);
}

async function fetchPersonalAccountsChangelog(locale, forceRefresh = false) {
	const primary = locale === "fa" ? CHANGELOG_URL_FA : CHANGELOG_URL_EN;
	const fallback = locale === "fa" ? CHANGELOG_URL_EN : CHANGELOG_URL_FA;
	const suffix = forceRefresh ? `?t=${Date.now()}` : "";
	const fetchText = async url => {
		const response = await requestUrl({ url: url + suffix, method: "GET", throw: false });
		if (response.status < 200 || response.status >= 300 || !response.text?.trim() || isHtmlPayload(response.text)) {
			throw new Error(`Changelog request failed: HTTP ${response.status}`);
		}
		return response.text;
	};
	let entries = [];
	try {
		entries = parseChangelogMarkdown(await fetchText(primary));
	} catch (_) {
		try { entries = parseChangelogMarkdown(await fetchText(fallback)); } catch (__) {}
	}
	if (entries.length <= 1) {
		try {
			const relEntries = await fetchGitHubReleasesAsEntries(forceRefresh);
			if (relEntries.length > entries.length) {
				if (entries.length === 1 && entries[0].version) {
					const merged = [entries[0]];
					for (const r of relEntries) {
						if (compareChangelogVersions(r.version, entries[0].version) !== 0) merged.push(r);
					}
					return merged;
				}
				return relEntries;
			}
		} catch (_) {}
	}
	if (!entries.length) throw new Error("No changelog entries available");
	return entries;
}

function appendChangelogInlineText(el, value) {
	const parts = String(value || "").split(/(\`[^\`]+\`|\*\*[^*]+\*\*)/g);
	for (const part of parts) {
		if (!part) continue;
		if (part.startsWith("\`") && part.endsWith("\`") && part.length > 2) el.createEl("code", { text: part.slice(1, -1), cls: "pa-wn-inline-code", attr: { dir: "ltr" } });
		else if (part.startsWith("**") && part.endsWith("**") && part.length > 4) el.createEl("strong", { text: part.slice(2, -2) });
		else el.appendText(part);
	}
}
class WhatsNewModal extends Modal {
	constructor(app, plugin) {
		super(app); this.plugin = plugin; this.locale = CURRENT.locale === "fa" ? "fa" : "en"; this.fa = this.locale === "fa";
		this.entries = []; this.selectedIndex = 0; this.loadToken = 0;
	}
	onOpen() {
		const fa = this.fa;
		this.modalEl.addClass("pa-plugin-modal", "pa-whats-new-modal", "pa-wn-shell");
		this.modalEl.setAttr("dir", fa ? "rtl" : "ltr"); this.titleEl.empty(); this.contentEl.empty();
		this.contentEl.addClass("pa-whats-new", "pa-wn-container"); this.contentEl.setAttr("dir", fa ? "rtl" : "ltr");
		const header = this.contentEl.createDiv({ cls: "pa-wn-header" });
		const identity = header.createDiv({ cls: "pa-wn-identity" });
		const logo = identity.createDiv({ cls: "pa-wn-logo" }); setIcon(logo, "sparkles");
		const heading = identity.createDiv({ cls: "pa-wn-heading" });
		heading.createDiv({ text: fa ? "تازه‌ها و تاریخچه تغییرات حساب‌های شخصی" : "What's New in Personal Accounts", cls: "pa-wn-title" });
		heading.createDiv({ text: fa ? "تغییرات هر نسخه را جداگانه مشاهده کنید." : "Browse the improvements included in each release.", cls: "pa-wn-subtitle" });
		const actions = header.createDiv({ cls: "pa-wn-header-actions" });
		const refresh = actions.createEl("button", { cls: "pa-wn-refresh", attr: { type: "button", title: fa ? "دریافت دوباره از گیت‌هاب" : "Refresh from GitHub", "aria-label": fa ? "تازه‌سازی" : "Refresh" } });
		setIcon(refresh, "refresh-cw"); refresh.addEventListener("click", () => { void this.loadChangelog(true); });
		this.updateNoticeEl = this.contentEl.createDiv({ cls: "pa-wn-update-banner" }); this.updateNoticeEl.hide();
		this.tabsEl = this.contentEl.createDiv({ cls: "pa-wn-tabs" }); this.tabsEl.hide();
		this.bodyEl = this.contentEl.createDiv({ cls: "pa-wn-body" });
		const footer = this.contentEl.createDiv({ cls: "pa-changelog-footer pa-wn-footer" });
		const links = footer.createDiv({ cls: "pa-wn-links" });
		const guide = links.createEl("a", { cls: "pa-wn-footer-link", attr: { href: fa ? CHANGELOG_GUIDE_URL_FA : CHANGELOG_GUIDE_URL_EN, target: "_blank", rel: "noopener noreferrer" } });
		setIcon(guide.createSpan({ cls: "pa-wn-link-icon" }), "book-open"); guide.createSpan({ text: fa ? "راهنمای افزونه" : "User Guide" });
		const releases = links.createEl("a", { cls: "pa-wn-footer-link", attr: { href: CHANGELOG_RELEASES_URL, target: "_blank", rel: "noopener noreferrer" } });
		setIcon(releases.createSpan({ cls: "pa-wn-link-icon" }), "external-link"); releases.createSpan({ text: fa ? "صفحه انتشار نسخه‌ها" : "GitHub Releases" });
		const done = footer.createEl("button", { text: fa ? "متوجه شدم" : "Got it", cls: "mod-cta pa-whats-new-done pa-wn-close-btn", attr: { type: "button" } });
		done.addEventListener("click", () => this.close()); void this.loadChangelog(false);
	}
	async loadChangelog(forceRefresh = false) {
		const fa = this.fa, token = ++this.loadToken, cacheKey = "changelog:" + this.locale;
		this.bodyEl.empty(); this.tabsEl.empty(); this.tabsEl.hide(); this.updateNoticeEl.hide();
		const loading = this.bodyEl.createDiv({ cls: "pa-changelog-state pa-wn-state" });
		setIcon(loading.createSpan({ cls: "pa-changelog-spin" }), "loader-2");
		loading.createSpan({ text: fa ? "در حال دریافت تاریخچه نسخه‌ها از گیت‌هاب…" : "Loading changelog from GitHub…" });
		try {
			let entries = !forceRefresh ? this.plugin._changelogCache?.[cacheKey] : null;
			if (!entries) { entries = await fetchPersonalAccountsChangelog(this.locale, forceRefresh); if (!this.plugin._changelogCache) this.plugin._changelogCache = {}; this.plugin._changelogCache[cacheKey] = entries; }
			if (token !== this.loadToken) return;
			this.entries = entries; this.selectedIndex = 0;
			if (!entries.length) { this.bodyEl.empty(); this.bodyEl.createDiv({ cls: "pa-changelog-state pa-wn-state", text: fa ? "اطلاعاتی در فایل تغییرات یافت نشد." : "No changelog entries found." }); return; }
			const current = this.plugin.manifest?.version || "", latest = entries[0]?.version || "";
			if (current && latest && compareChangelogVersions(latest, current) > 0) {
				this.updateNoticeEl.empty();
				this.updateNoticeEl.createSpan({ text: fa ? "نسخه جدیدتر (v" + latest + ") در گیت‌هاب منتشر شده است." : "A newer version (v" + latest + ") is available on GitHub." });
				this.updateNoticeEl.createEl("a", { text: fa ? "دریافت نسخه ↗" : "Download ↗", cls: "pa-wn-update-link", attr: { href: CHANGELOG_RELEASES_URL, target: "_blank", rel: "noopener noreferrer" } });
				this.updateNoticeEl.show();
			}
			this.renderVersionTabs(); await this.renderSelectedEntry();
		} catch (error) {
			if (token !== this.loadToken) return;
			this.bodyEl.empty(); const box = this.bodyEl.createDiv({ cls: "pa-changelog-state pa-wn-state is-error" });
			setIcon(box.createSpan(), "wifi-off");
			box.createSpan({ text: fa ? "فایل تغییرات از گیت‌هاب بارگذاری نشد. اتصال اینترنت را بررسی کنید." : "Could not load changelog from GitHub. Please check your internet connection." });
			const retry = box.createEl("button", { text: fa ? "تلاش دوباره" : "Retry", cls: "pa-wn-retry", attr: { type: "button" } });
			retry.addEventListener("click", () => { void this.loadChangelog(true); }); console.warn("Personal Accounts changelog loading failed:", error);
		}
	}
	renderVersionTabs() {
		const fa = this.fa, current = this.plugin.manifest?.version || ""; this.tabsEl.empty();
		if (this.entries.length <= 1) { this.tabsEl.hide(); return; }
		this.entries.forEach((item, index) => {
			const button = this.tabsEl.createEl("button", { cls: "pa-wn-tab" + (index === this.selectedIndex ? " is-active" : ""), attr: { type: "button" } });
			button.createSpan({ text: item.version ? "v" + item.version : (fa ? "تغییرات" : "Changelog"), cls: "pa-wn-tab-ver", attr: { dir: "ltr" } });
			if (index === 0) button.createSpan({ text: fa ? "جدید" : "New", cls: "pa-wn-tab-badge" });
			else if (current && item.version && compareChangelogVersions(item.version, current) === 0) button.createSpan({ text: fa ? "فعلی" : "Current", cls: "pa-wn-tab-badge is-current" });
			button.addEventListener("click", () => { if (this.selectedIndex === index) return; this.selectedIndex = index; this.renderVersionTabs(); void this.renderSelectedEntry(); });
		});
		this.tabsEl.show();
	}
	async renderSelectedEntry() {
		const item = this.entries[this.selectedIndex]; this.bodyEl.empty(); if (!item) return;
		const fa = this.fa, current = this.plugin.manifest?.version || "";
		const latest = this.selectedIndex === 0, installed = Boolean(current && item.version && compareChangelogVersions(item.version, current) === 0);
		const meta = this.bodyEl.createDiv({ cls: "pa-wn-meta" }), left = meta.createDiv({ cls: "pa-wn-meta-left" });
		if (item.version) left.createSpan({ text: "v" + item.version, cls: "pa-wn-meta-version", attr: { dir: "ltr" } });
		if (latest) left.createSpan({ text: fa ? "جدیدترین نسخه" : "Latest Release", cls: "pa-wn-status is-latest" });
		if (installed) left.createSpan({ text: fa ? "نصب‌شده" : "Installed", cls: "pa-wn-status is-installed" });
		if (item.date) meta.createSpan({ text: item.date, cls: "pa-wn-meta-date" });
		const sections = parseChangelogSections(item.body);
		if (sections) {
			const grid = this.bodyEl.createDiv({ cls: "pa-wn-sections" });
			for (const section of sections) {
				const kind = classifyChangelogSection(section.title), card = grid.createDiv({ cls: "pa-wn-section is-" + kind.type });
				if (section.title) { const head = card.createDiv({ cls: "pa-wn-section-head" }), icon = head.createSpan({ cls: "pa-wn-section-icon" }); setIcon(icon, kind.icon); head.createSpan({ text: section.title.replace(/^[✨⚡🛠🚀🐛🔧]+\s*/, "").trim(), cls: "pa-wn-section-title" }); }
				const list = card.createDiv({ cls: "pa-wn-items" });
				for (const row of section.items) {
					const line = list.createDiv({ cls: "pa-wn-item" }); line.createSpan({ cls: "pa-wn-item-bullet" }); const text = line.createDiv({ cls: "pa-wn-item-text" });
					if (row.title) { text.createSpan({ text: row.title, cls: "pa-wn-item-title" }); if (row.desc) { const desc = text.createDiv({ cls: "pa-wn-item-desc" }); appendChangelogInlineText(desc, row.desc); } }
					else { const desc = text.createDiv({ cls: "pa-wn-item-desc" }); appendChangelogInlineText(desc, row.desc); }
				}
			}
		} else if (item.body) { const fallback = this.bodyEl.createDiv({ cls: "pa-wn-markdown markdown-rendered" }); await MarkdownRenderer.render(this.app, item.body, fallback, "", this.plugin); }
	}
	onClose() { this.modalEl.removeClass("pa-wn-shell"); this.contentEl.empty(); void this.plugin.markWhatsNewSeen(); }
}
class PersonalAccountsPlugin extends Plugin {
	async onload() {
		await this.loadSettings();
		this.fmt = new Fmt(() => this.settings);
		this.repo = new PluginDataStore(this.app, () => this.settings, this.fmt, this);
		this.accounts = new AccountsStore(this);
		Cal.appRef = this.app;
		Cal.refresh(this.app);
		this.app.workspace.onLayoutReady(() => { Cal.refresh(this.app) });
		this.registerView(VIEW_TYPE_PERSONAL_ACCOUNTS, leaf => new AccountsView(leaf, this));
		this.addRibbonIcon("wallet", t("ribDashboard"), () => { void this.openView("dashboard") });
		this.addRibbonIcon("banknote-arrow-up", t("ribQuickAdd"), () => { void this.quickAddTransaction() });
		this.addSettingTab(new PASettingTab(this.app, this));
		this.addCommand({
			id: "show-whats-new",
			name: CURRENT.locale === "fa" ? "نمایش تازه‌های نسخه" : "Show latest changes",
			callback: () => this.openWhatsNew()
		});
		this.addCommand({
			id: "switch-mode",
			name: t("setChangeMode"),
			callback: () => new ModeSetupModal(this.app, this).open()
		});
		this.addCommand({
			id: "open-dashboard",
			name: t("cmdOpen"),
			callback: () => { void this.openView("dashboard") }
		});
		this.addCommand({
			id: "add-transaction",
			name: t("cmdAddTx"),
			callback: () => { void this.quickAddTransaction() }
		});
		this.addCommand({
			id: "add-person",
			name: t("cmdAddPerson"),
			callback: () => new PersonModal(this.app, this.accounts, null, {}).open()
		});
		this.addCommand({
			id: "add-account",
			name: t("addAccountTitle"),
			callback: () => new AccountModal(this.app, this.accounts, null).open()
		});
		this.addCommand({
			id: "search-transactions",
			name: t("cmdSearch"),
			callback: () => { void this.openView("transactions") }
		});
		this.app.workspace.onLayoutReady(() => {
			setTimeout(() => {
				if (!this.settings.hasChosenMode) {
					new ModeSetupModal(this.app, this).open()
				} else if (this.settings.lastSeenChangelogVersion !== this.manifest.version) {
					this.openWhatsNew()
				}
			}, 3000)
		});
		if (!this.settings._migratedToMd) {
			setTimeout(() => this._migrateToMd(), 2e3)
		}
		this.app.workspace.onLayoutReady(() => {
			setTimeout(async () => {
				try {
					await this.accounts.ready();
					const L = this.accounts.ledger;
					if (!L) return;
				if (this.settings.enableDebts) {
						const { overdueCount, dueSoonCount } = L.stats;
						if (overdueCount > 0 || dueSoonCount > 0) {
							const fa = CURRENT.locale === "fa";
							const parts = [];
							if (overdueCount) parts.push(localizeDigits(String(overdueCount), fa) + " " + t("statOverdue"));
							if (dueSoonCount) parts.push(localizeDigits(String(dueSoonCount), fa) + " " + t("statDueSoon"));
							showRichNotice({
								icon: overdueCount > 0 ? "alert-triangle" : "clock",
								title: t("appTitle"),
								body: parts.join(" · "),
								accent: overdueCount > 0 ? "danger" : "warn",
								actionLabel: t("viewAll"),
								onAction: () => this.openView("dashboard"),
								duration: 8000
							});
						}
					}
					for (const tpl of this.accounts.data.recurring || []) {
						if (!isRecurringDueToday(tpl, this.settings.calendar)) continue;
						showRichNotice({
							icon: "repeat",
							title: tpl.name,
							body: `${t("recurringDue", { name: tpl.name })} · ${this.fmt.amount(tpl.amount)}`,
							accent: "info",
							actionLabel: t("recordNowPeriod"),
							onAction: async () => {
								await this.accounts.runRecurring(tpl.id);
								new Notice(t("txAdded"));
							},
							duration: 10000
						});
					}
				} catch (e) {}
			}, 3500)
		})
	}
	onunload() {}
	openWhatsNew() {
		new WhatsNewModal(this.app, this).open()
	}
	async markWhatsNewSeen() {
		if (this.settings.lastSeenChangelogVersion !== this.manifest.version) {
			this.settings.lastSeenChangelogVersion = this.manifest.version;
			await this.saveSettings()
		}
	}
	async _migrateToMd() {
		try {
			const raw = await this.loadData();
			if (raw && (Array.isArray(raw.people) || Array.isArray(raw.transactions))) {
				const oldData = sanitizeData(raw);
				if (oldData.people.length || oldData.transactions.length) {
					new ConfirmModal(this.app, {
						title: CURRENT.locale === "fa" ? "داده‌های قدیمی پیدا شد" : "Old data found",
						lines: [
							CURRENT.locale === "fa" ? "داده‌های قدیمی در data.json پیدا شد. به فایل‌های ماهانه منتقل شود؟" : "Old data found in data.json. Migrate to monthly MD files?",
							oldData.people.length + " " + t("tabPeople") + " · " + oldData.transactions.length + " " + t("tabTransactions")
						],
						confirmLabel: CURRENT.locale === "fa" ? "انتقال" : "Migrate",
						onConfirm: async () => {
							try {
								await this.repo.save(oldData, { full: true });
								await this.saveData({ settings: this.settings, settingsVersion: this.settings.settingsVersion });
								new Notice(CURRENT.locale === "fa" ? "✅ داده‌ها منتقل شد" : "✅ Data migrated");
								await this.accounts.reload()
							} catch (e) { console.error("Migration error:", e) }
						}
					}).open()
				}
			}
			this.settings._migratedToMd = true;
			await this.saveSettings()
		} catch (e) { console.error("Migration error:", e) }
	}
	async loadSettings() {
		const raw = await this.loadData() || {};
		const saved = raw.settings ? raw.settings : {};
		this.settings = Object.assign({}, DEFAULT_SETTINGS, saved);
		if (!this.settings.enableDebts && !this.settings.enableFinance) {
			this.settings.enableDebts = true
		}
		if (!Array.isArray(this.settings.categories) || this.settings.categories.length === 0) {
			this.settings.categories = this.settings.locale === "fa" ? [...DEFAULT_CATEGORIES_FA] : [...DEFAULT_CATEGORIES_EN]
		}
		if (!Array.isArray(this.settings.expenseCategories) || this.settings.expenseCategories.length === 0) {
			this.settings.expenseCategories = this.settings.locale === "fa" ? [...DEFAULT_EXPENSE_CATEGORIES_FA] : [...DEFAULT_EXPENSE_CATEGORIES_EN]
		}
		if (!Array.isArray(this.settings.incomeCategories) || this.settings.incomeCategories.length === 0) {
			this.settings.incomeCategories = this.settings.locale === "fa" ? [...DEFAULT_INCOME_CATEGORIES_FA] : [...DEFAULT_INCOME_CATEGORIES_EN]
		}
		this.settings.settingsVersion = 5;
		CURRENT.locale = this.settings.locale
	}
	async saveSettings() {
		const oldLocale = CURRENT.locale;
		CURRENT.locale = this.settings.locale;
		if (oldLocale !== this.settings.locale) {
			const swapDefault = (cur, faDef, enDef) => {
				const oldDef = oldLocale === "fa" ? faDef : enDef;
				const newDef = this.settings.locale === "fa" ? faDef : enDef;
				return JSON.stringify(cur) === JSON.stringify(oldDef) ? [...newDef] : cur
			};
			this.settings.categories = swapDefault(this.settings.categories, DEFAULT_CATEGORIES_FA, DEFAULT_CATEGORIES_EN);
			this.settings.expenseCategories = swapDefault(this.settings.expenseCategories, DEFAULT_EXPENSE_CATEGORIES_FA, DEFAULT_EXPENSE_CATEGORIES_EN);
			this.settings.incomeCategories = swapDefault(this.settings.incomeCategories, DEFAULT_INCOME_CATEGORIES_FA, DEFAULT_INCOME_CATEGORIES_EN)
		}
		await this.saveData({ settings: this.settings, settingsVersion: this.settings.settingsVersion });
		if (this.accounts) await this.accounts.reload()
	}
	async openView(screen) {
		try {
			const existing = this.app.workspace.getLeavesOfType(VIEW_TYPE_PERSONAL_ACCOUNTS);
			const leaf = existing.length ? existing[0] : this.app.workspace.getLeaf(this.app.isMobile ? false : true);
			await leaf.setViewState({ type: VIEW_TYPE_PERSONAL_ACCOUNTS, active: true });
			this.app.workspace.revealLeaf(leaf);
			if (leaf.view instanceof AccountsView) leaf.view.navigate({ screen: screen || "dashboard" })
		} catch (e) {
			new Notice("⚠ " + (e instanceof Error ? e.message : String(e)))
		}
	}
	async quickAddTransaction() {
		try {
			await this.accounts.ready();
			new TransactionFormModal(this.app, this.accounts, null, {
				onSaved: () => { if (this.settings.openAfterAdd) void this.openView("dashboard") }
			}).open()
		} catch (e) {
			new Notice("⚠ " + (e instanceof Error ? e.message : String(e)))
		}
	}
}
module.exports = PersonalAccountsPlugin;
module.exports.default = PersonalAccountsPlugin;


// Settings footer: three original channel logos and a separate support panel.
function renderCreatorSupport(container, language) {
  const fa = language === 'fa';
  const doc = container.ownerDocument;
  function el(parent, tag, cls, text) {
    const node = doc.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    parent.appendChild(node);
    return node;
  }
  function link(parent, cls, url, label) {
    const node = el(parent, 'a', cls);
    node.setAttribute('href', url);
    node.setAttribute('target', '_blank');
    node.setAttribute('rel', 'noopener noreferrer');
    node.setAttribute('aria-label', label);
    return node;
  }
  function logo(parent, type) {
    const svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', type === 'bale' ? '0 0 64 64' : '0 0 24 24');
    svg.setAttribute('width', '28');
    svg.setAttribute('height', '28');
    svg.setAttribute('aria-hidden', 'true');
    function shape(tag, attrs) {
      const node = doc.createElementNS('http://www.w3.org/2000/svg', tag);
      for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
      svg.appendChild(node);
    }
    if (type === 'bale') {
      shape('circle', { cx: '32', cy: '32', r: '30', fill: '#22A06B' });
      shape('path', { d: 'M20 33 L28 41 L46 23', fill: 'none', stroke: '#fff', 'stroke-width': '6', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    } else if (type === 'telegram') {
      shape('path', { fill: '#229ED9', d: 'M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z' });
    } else if (type === 'youtube') {
      shape('path', { fill: '#FF0000', d: 'M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8z' });
      shape('path', { fill: '#fff', d: 'M9.6 8.4v7.2l6.2-3.6z' });
    } else {
      shape('path', { d: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.6', 'stroke-linejoin': 'round' });
    }
    parent.appendChild(svg);
  }
  const root = el(container, 'section', 'ot-support');
  root.setAttribute('dir', fa ? 'rtl' : 'ltr');
  root.setAttribute('aria-label', fa ? 'ارتباط با ما و حمایت' : 'Connect and support');
  el(root, 'style', '', `
    .ot-support{margin-block:32px 16px;color:var(--text-normal)}
    .ot-support .ot-contact-heading{margin:0 0 6px;font-size:1.1em;font-weight:650;color:var(--text-normal)}
    .ot-support .ot-contact-intro{margin:0 0 16px;font-size:.88em;line-height:1.8;color:var(--text-muted)}
    .ot-support .ot-channel-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
    .ot-support a.ot-channel{display:flex;flex-direction:column;align-items:center;gap:8px;min-width:0;padding:18px 5px 12px;border:1px solid var(--background-modifier-border);border-radius:14px;background:var(--background-primary);color:var(--text-normal);text-decoration:none;box-shadow:0 3px 12px rgba(0,0,0,.025)}
    .ot-support .ot-channel-logo{display:flex;align-items:center;justify-content:center;width:46px;height:46px;border-radius:14px;background:var(--background-secondary)}
    .ot-support .ot-channel-logo svg{display:block;width:28px;height:28px;flex:none}
    .ot-support .ot-channel-name{font-size:.88em;font-weight:650;line-height:1.5;text-align:center}
    .ot-support .ot-channel-handle{font-size:clamp(9px,2.4vw,11px);color:var(--text-muted);direction:ltr;unicode-bidi:isolate;white-space:nowrap}
    .ot-support .ot-channel-join{margin-top:3px;font-size:.78em;color:var(--text-muted);line-height:1.8}
    .ot-support .ot-donation{display:flex;flex-wrap:wrap;align-items:center;gap:14px;margin-top:16px;padding:18px;border:1px solid var(--background-modifier-border);border-radius:14px;background:var(--background-secondary)}
    .ot-support .ot-donation-symbol{display:flex;align-items:center;justify-content:center;flex:0 0 42px;height:42px;border:1px solid var(--background-modifier-border);border-radius:50%;background:var(--background-primary);color:var(--text-accent)}
    .ot-support .ot-donation-symbol svg{width:21px;height:21px}
    .ot-support .ot-donation-copy{flex:1 1 150px;min-width:0}
    .ot-support .ot-donation-title{margin:0 0 4px;font-size:.95em;font-weight:650;color:var(--text-normal)}
    .ot-support .ot-donation-desc{margin:0;font-size:.82em;line-height:1.9;color:var(--text-muted)}
    .ot-support a.ot-donation-button{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:38px;padding:8px 18px;border-radius:9px;background:var(--interactive-accent);color:var(--text-on-accent);font-size:.85em;font-weight:600;text-decoration:none;white-space:nowrap;margin-inline-start:auto}
    .ot-support a:focus-visible{outline:2px solid var(--interactive-accent);outline-offset:4px}
  `);
  el(root, 'h3', 'ot-contact-heading', fa ? 'همراه ما باشید' : 'Stay connected');
  el(root, 'p', 'ot-contact-intro', fa ? 'آموزش‌ها، تازه‌ها و نکته‌های کاربردی ابسیدین را در کانال‌های ما دنبال کنید.' : 'Follow our channels for Obsidian tutorials, updates and practical tips.');
  const grid = el(root, 'div', 'ot-channel-grid');
  const channels = [
    ['bale', fa ? 'بله' : 'Bale', 'https://ble.ir/obsidiantut'],
    ['telegram', fa ? 'تلگرام' : 'Telegram', 'https://t.me/obsidiantut'],
    ['youtube', fa ? 'یوتیوب' : 'YouTube', 'https://youtube.com/@obsidiantut']
  ];
  for (const [type, name, url] of channels) {
    const card = link(grid, 'ot-channel', url, (fa ? 'عضویت در کانال ' : 'Join our ') + name);
    logo(el(card, 'span', 'ot-channel-logo'), type);
    el(card, 'span', 'ot-channel-name', name);
    const handle = el(card, 'span', 'ot-channel-handle', '@obsidiantut');
    handle.setAttribute('dir', 'ltr');
    el(card, 'span', 'ot-channel-join', fa ? 'عضویت در کانال ↗' : 'Join channel ↗');
  }
  const donate = el(root, 'div', 'ot-donation');
  logo(el(donate, 'span', 'ot-donation-symbol'), 'heart');
  const copy = el(donate, 'div', 'ot-donation-copy');
  el(copy, 'h4', 'ot-donation-title', fa ? 'با همراهی شما، ادامه می‌دهیم' : 'Help this project grow');
  el(copy, 'p', 'ot-donation-desc', fa ? 'اگر این افزونه برایتان مفید بوده، می‌توانید از ادامهٔ توسعهٔ آن حمایت کنید.' : 'If this plugin helps you, consider supporting its continued development.');
  const button = link(donate, 'ot-donation-button', 'https://reymit.ir/singhaf9270', fa ? 'حمایت مالی از سازنده در ریمیت' : 'Support the creator on Reymit');
  button.textContent = fa ? 'حمایت مالی ↗' : 'Donate ↗';
}



/* nosourcemap */

/* nosourcemap */
/* nosourcemap */