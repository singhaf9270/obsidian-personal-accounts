# Personal Accounts Plugin Changelog

## [3.0.6] - 2026-12-08

### New Features
- **Dashboard Date-Range Filter:** Added presets for This Week, This Month, All Time, and Custom Range.
- **Custom Range Picker:** Added start and end date pickers to define custom reporting periods.
- **Transactions Date Filter:** Added All Time, This Week, This Month, and Custom Range filters to the Transactions view.
- **Combined Filtering:** Use date filters simultaneously with search, category, account, transaction type, status, and sorting.

### Bug Fixes
- **Transactions List Display:** Fixed rendering of the transactions list and its associated controls.
- **Transaction Row Logic:** Completed the display logic for transaction rows in the updated codebase.
- **Custom Range Validation:** Required both start and end dates and prevented selecting a start date after the end date.
- **Cleaner Date Button:** Removed the extra dropdown caret from the date picker button to avoid clutter next to the calendar icon.

### UI & UX Improvements
- **Compact Custom Range Controls:** Placed the start date, end date, and Apply button on a single row when space allows.
- **Mobile Date-Picker Layout:** Improved date picker arrangement on smaller screens.
- **Simpler Calendar Buttons:** Centered the calendar icon and streamlined the appearance of date picker buttons.

### Core Plugin Highlights
- **Modular Usage:** Use the plugin for Debts & Receivables only, Personal Finance only, or both together.
- **Monthly Markdown Storage:** Transactions are stored in separate monthly files while core data lives in `Master.md`.
- **Accounts & Wallets:** Manage bank accounts and wallets, record income and expenses, and transfer funds between accounts.
- **Budgets & Recurring Items:** Set monthly category budgets and define recurring transaction templates.
- **Financial Overview:** Track account balances, budget usage, net worth, savings rate, and income vs. expense comparisons.
- **People & Due Dates:** Manage people, receivables, debts, due dates, partial payments, and full settlements.
- **Search & Saved Views:** Search, filter, sort, and save custom transaction views.
- **Dashboard & Analytics:** Includes trends, category breakdowns, cash flow, and monthly reports.
- **Jalali & Gregorian Calendars:** Full support for both calendars with automatic integration with the `Persian Calendar` plugin when installed.
- **Bilingual & Localized:** Persian and English interface, localized digits, and currency formatting.
- **Backup & CSV:** Full JSON backup/restore and CSV import/export with preview, duplicate detection, and automatic backups.
- **Quick Access & Responsive Design:** Quick transaction entry, `Command Palette` actions, ribbon shortcuts, and desktop/mobile responsive layouts.

## [3.0.3] - 2026-11-07

### New Features
- **Modular Mode Selection:** Switch between Debts & Receivables Only, Personal Finance Only, or All-in-One mode without deleting existing data.
- **Monthly Markdown Storage:** Organized data into `Master.md` and separate monthly transaction files.
- **Safe Legacy Migration:** Migrates data from the previous single-file structure while keeping the original file as a backup.
- **Accounts & Wallets:** Create bank accounts, cards, cash wallets, and savings accounts with automatic balance updates.
- **Income, Expense & Transfers:** Record daily financial activity and internal transfers between accounts.
- **Budgets & Recurring Transactions:** Define monthly category budgets and recurring templates.
- **Financial Dashboard & Analytics:** View net worth, savings rate, daily average expense, income vs. expense charts, and expense breakdowns.
- **Redesigned Transaction Form:** Updated transaction entry form and account selectors.

## [2.0.12] - 2026-11-07

### UI Improvements
- **Unified Visual Style:** Harmonized the design across the dashboard, people, transactions, analytics, settings, and modals.
- **Clearer Visual Hierarchy:** Applied a cohesive accent palette, softer surfaces, and rounded cards.
- **Date Picker Borders:** Made date picker borders more distinct in both default and active states.
- **Preserved Workflows:** Kept component ordering, button placement, form flows, and data behavior intact.

## [2.0.11] - 2026-11-07

### Improvements
- **Desktop Form Layout:** Refined the transaction form layout, button borders, and spacing on desktop.
- **Light Mode Readability:** Improved contrast for the selected transaction type and primary action button.
- **Reordered Form Fields:** Reorganized transaction fields for a clearer entry flow.
- **Mobile Keyboard Handling:** Improved viewport management when the on-screen keyboard opens so active fields remain accessible.
- **Responsive Two-Tab Form:** Refined the responsive layout of the two-tab form and footer buttons.

## [2.0.10] - 2026-11-07

### Improvements
- **Two-Tab Transaction Form:** Split the form into "Main Info" and "Details" tabs to reduce vertical height on mobile.
- **Field Grouping:** Placed transaction type, person, amount, and date in Main Info, and moved due date, category, and description to Details.
- **State Preservation & Validation:** Preserved entered values when switching tabs and automatically switched to Details on due-date validation errors.
- **Dark Mode Contrast:** Improved contrast of the primary transaction button in mobile dark mode.

## [2.0.9] - 2026-11-01

### Improvements & Fixes
- **Canonical ISO Date Storage:** Stored each transaction's standard Gregorian date in Markdown metadata, independent of the selected display calendar.
- **Stable Due Dates:** Stored due dates the same way so changing calendars only updates the displayed format, not the underlying day.
- **Backward Compatibility:** Reads canonical dates when present while remaining compatible with legacy Jalali and Gregorian numeric dates.

## [2.0.8] - 2026-10-25

### New Features
- **CSV Transaction Import:** Added CSV import in Settings with row preview, duplicate detection, and non-destructive merging.
- **Automatic JSON Backup:** Automatically creates a JSON backup before importing any CSV file.
- **Flexible CSV Parsing:** Supports Persian and English headers and digits, comma/semicolon/tab delimiters, and quoted multiline fields.

### Fixes
- **Named-Month Date Parsing:** Improved date parsing in ledger files for named Jalali and Gregorian months.
- **Date Validation:** Prevented loading or writing data when dates are invalid and saved stable numeric dates for new records.
- **Transaction Dates & Escaped Descriptions:** Simplified transaction date display and preserved descriptions containing escaped pipes.

## [2.0.7] - 2026-10-25

### New Features
- **Transaction Date Display:** Displayed transaction dates in monthly reports, the transactions list, and person history.
- **Payment Date Badge:** Added a payment date badge with a calendar icon and green accent.
- **Localized Detail Dates:** Displayed dates in transaction details according to the selected calendar and language.

## [2.0.6] - 2026-10-25

### New Features
- **Manual Date Entry:** Added manual date input alongside the calendar picker for transaction and due dates.
- **Flexible Date Formats:** Accepted Persian and English digits as well as `YYYY/MM/DD` and `YYYY-MM-DD` formats based on the active calendar.

### Fixes
- **Persian Settings Layout:** Fixed direction, headings, labels, and control alignment in Persian settings.
- **Date Synchronization:** Validated manually entered dates and kept them synced with the calendar picker.

## [2.0.5] - 2026-10-25

### Improvements
- **Original Channel Logos:** Restored original channel logo designs, including the white YouTube play icon.
- **Channel Cards Grid:** Arranged Bale, Telegram, and YouTube links in three equal-width cards above the support panel.
- **Dedicated Support Panel:** Redesigned the donation section as an independent full-width panel.
- **Themes & Accessibility:** Preserved light/dark mode styling, RTL labels, and keyboard accessibility.

## [2.0.4] - 2026-10-25

### Improvements
- **Settings Footer Redesign:** Redesigned the settings footer with matching Bale, Telegram, and YouTube cards.
- **Support Card:** Added a creator support card linking to the donation page.
- **Full Compatibility:** Supported light/dark modes, small screens, keyboard navigation, and bilingual labels.

## [2.0.3] - 2026-10-02

### Fixes
- **RTL Modals:** Fixed right-to-left alignment across transaction, person, detail, confirmation, help, and text-prompt modals.
- **Settings Isolation:** Prevented plugin modal RTL styles from affecting Obsidian's own settings pages.
- **Mobile Number Truncation:** Fixed clipped amounts and statistics on small screens.
- **Cash Flow Clicks:** Fixed click handling on upcoming cash flow items.
- **Data Stability:** Stabilized parser-generated timestamps and made person account settlements atomic.

### Improvements
- **JSON Import Confirmation:** Added a confirmation prompt before replacing existing data during JSON import.
- **Custom View Name Modal:** Replaced the browser `prompt` dialog for saved views with an in-app modal and duplicate-name check.
- **Migration Preview:** Added a confirmation and preview dialog when migrating legacy data.
- **Mobile Stats Layout:** Improved statistics layout on mobile devices.

### Internal Changes
- **Reusable Text Prompt Modal:** Added a general-purpose text input modal.
- **Scoped Responsive Styles:** Scoped RTL rules strictly to plugin modals and refined responsive styles.
