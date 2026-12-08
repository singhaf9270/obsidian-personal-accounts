# Personal Accounts Changelog

## [3.0.4] - 2026-12-08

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
