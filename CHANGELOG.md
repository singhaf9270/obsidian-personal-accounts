# Personal Accounts Changelog

## [3.0.6] - 2026-12-08

### Fixed
- Remove the redundant product-name reference from the plugin manifest description.
- Align the repository manifest, version registry, and release package metadata.
- Publish release assets with GitHub artifact attestations for provenance verification.

## [3.0.5] - 2026-12-08

### Added
- Added dashboard date filters for This Week, This Month, All Time, and Custom Range.
- Added start and end date pickers for custom reporting periods.
- Added transaction date filters for all transactions, this week, this month, and a custom range.
- Combined date filtering with the existing transaction search, category, account, type, status, and sorting controls.

### Fixed
- Fixed the transaction view rendering so transaction records and their controls are displayed correctly.
- Completed the transaction-list rendering logic in the updated source.
- Added validation for custom date ranges: both dates are required, and the start date cannot be later than the end date.
- Removed the unnecessary dropdown arrow from the custom date calendar button.

### Improved
- Made the custom date controls more compact, keeping the start date, end date, and Apply button on one row where space allows.
- Improved the date controls on narrow screens.
- Centered the calendar icon and simplified the calendar button appearance.

### Main Features
- Modular operation: use Debts & Receivables, Personal Finance, or both modules together.
- Monthly Markdown storage, with transaction files organized by month and shared information stored in Master.md.
- Accounts and wallets, income and expenses, and transfers between accounts.
- Monthly budgets and recurring transaction templates.
- Account balances, budget progress, net worth, savings, and income-versus-expense summaries.
- People management, debts and receivables, due dates, partial payments, and settlements.
- Transaction search, filtering, sorting, and saved views.
- Finance dashboard, analytics, trends, category breakdowns, cash-flow views, and monthly reports.
- Jalali and Gregorian calendar support, with Persian Calendar integration when that plugin is installed.
- Persian and English interface, localized digits, and currency formatting.
- JSON backup and restore, plus CSV import and export.
- CSV import preview, duplicate detection, and automatic backup before import.
- Quick transaction entry, command palette commands, and ribbon actions.
- Responsive desktop and mobile layouts.

---


## [3.0.3] - 2026-11-07

### New Features
- **Modular Mode Switcher:** Choose Debts & Receivables Only, Personal Finance Only, or Both without deleting existing data.
- **Monthly Markdown Storage:** Organize data in `Master.md` and separate monthly transaction files.
- **Automatic Safe Migration:** Migrate legacy data while preserving the original file as a backup.
- **Accounts & Wallets:** Manage bank accounts, cards, cash wallets, and savings accounts with automatically updated balances.
- **Income, Expenses & Internal Transfers:** Record financial activity and transfers between accounts.
- **Monthly Budgets & Recurring Transactions:** Set category budgets and create recurring transaction templates.
- **Enhanced Dashboard & Finance Analytics:** Track net worth, savings rate, daily average expenses, income versus expenses, and category breakdowns.
- **Cleaner Transaction Modal:** Improve the transaction form and account selectors.

---

## [2.0.12] - 2026-11-07

### Improvements
- Apply a unified visual style across the dashboard, people, transactions, analytics, settings, and dialogs.
- Use consistent accent colors, softer surfaces, rounded cards, clearer hierarchy, and refined hover/focus states.
- Make date-picker controls visibly outlined in idle and selected states.
- Preserve component order, button placement, form flow, and data behavior.

---

## [2.0.11] - 2026-11-07

### Improvements
- Improve desktop transaction form layout, button borders, and spacing.
- Improve light-theme contrast for the selected transaction type and primary action button.
- Reorder transaction fields for a clearer workflow.
- Improve mobile keyboard handling and focused-field scrolling.
- Refine the responsive two-tab form layout and action buttons.

---

## [2.0.10] - 2026-11-07

### Improvements
- Split the transaction form into Main and Details tabs to reduce its height on mobile.
- Keep transaction type, person, amount, and date in Main; move due date, category, and description to Details.
- Preserve entered values when switching tabs and open Details automatically when due-date validation fails.
- Improve the primary transaction button contrast in dark mode on mobile.

---

## [2.0.9] - 2026-11-01

### Fixes & Improvements
- Preserve each transaction's canonical Gregorian ISO date in Markdown metadata, independently of the selected display calendar.
- Preserve due dates in the same way, so changing calendars affects presentation rather than the underlying date.
- Read canonical dates when available and remain compatible with older numeric Gregorian and Jalali dates.

---

## [2.0.8] - 2026-10-25

### New Features
- Import UTF-8 CSV transactions from Settings with row preview, duplicate detection, and append-only merging.
- Automatically create a JSON backup beside the ledger before CSV import.
- Support Persian and English headers and digits, comma/semicolon/tab separators, quoted fields, and multiline fields.

### Fixes
- Improve ledger date parsing for named Jalali and Gregorian months.
- Stop loading and prevent writes when ledger dates cannot be parsed; save stable numeric dates for new records.
- Simplify transaction date presentation and preserve descriptions containing escaped table separators.

---

## [2.0.7] - 2026-10-25

### New Features
- Show transaction dates in monthly reports, transaction lists, and person history.
- Add a styled payment-date badge with a calendar icon and green accent.
- Display the same date badge in transaction details using the selected calendar and language.

---

## [2.0.6] - 2026-10-25

### New Features
- Add manual date entry alongside the calendar for transaction and due dates.
- Accept Persian and English digits and YYYY/MM/DD or YYYY-MM-DD formats in the selected calendar.

### Fixes
- Correct Persian settings direction, headings, labels, and control layout.
- Validate manually entered dates and synchronize them with the calendar.

---

## [2.0.5] - 2026-10-25

### Improvements
- Restore the original channel logo artwork, including the YouTube play symbol.
- Arrange Bale, Telegram, and YouTube links in three equal cards above the support section.
- Redesign donation support as a separate full-width panel.
- Preserve light/dark theme colors, RTL labels, and keyboard focus.

---

## [2.0.4] - 2026-10-25

### Improvements
- Redesign the settings footer with matching Bale, Telegram, and YouTube cards.
- Add a donation card linking to the developer support page.
- Support light/dark themes, narrow screens, keyboard focus, and Persian/English labels.

---

## [2.0.3] - 2026-10-02

### Fixes
- Fix RTL layout for transaction, person, detail, confirmation, help, and text-prompt modals.
- Prevent plugin modal RTL styles from affecting Obsidian Settings.
- Fix truncated amounts and statistics on mobile.
- Fix cash-flow detail click handling.
- Make parser timestamps deterministic and account settlement atomic.

### Improvements
- Ask for confirmation before replacing existing data during JSON import.
- Replace the browser prompt for saved-view names with an in-app modal and duplicate-name checking.
- Add a confirmation modal and migration preview for legacy data migration.
- Improve mobile statistics layout.

### Internal
- Add a reusable text-prompt modal.
- Scope modal RTL rules and improve responsive styles.

