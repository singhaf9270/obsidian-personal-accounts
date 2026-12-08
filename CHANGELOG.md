# Personal Accounts Changelog

## [3.0.4] - 2026-12-08

### ✨ New Features
- **Dashboard Date Range Filters:** Added date range selection to the dashboard with **This Week**, **This Month**, **All Time**, and **Custom Range** options.
- **Custom Date Range Selection:** Added start and end date pickers to apply a specific reporting period.
- **Transaction Date Filters:** Added date filtering to the Transactions section, allowing users to view all transactions, this week's transactions, this month's transactions, or a custom date range.
- **Transaction Period Filtering:** Transactions are now filtered using the selected date range alongside existing search, category, account, type, and sorting options.

### 🛠 Fixes
- **Transaction List Rendering:** Rebuilt the transaction rendering section to ensure transaction records are displayed correctly.
- **Incomplete Transaction View:** Fixed the incomplete transaction rendering logic that prevented the transaction list from being properly displayed in the supplied source files.
- **Custom Date Validation:** Added validation to ensure both start and end dates are selected and that the start date is not later than the end date.
- **Calendar Icon Display:** Removed the unnecessary dropdown arrow from custom date-range calendar buttons to prevent interference with the calendar icon.

### 🎨 UI & UX Improvements
- **Compact Custom Date Controls:** Redesigned the custom date-range controls to keep the start date, end date, and Apply button on a single row.
- **Responsive Date Picker Layout:** Improved spacing and sizing of date controls for narrower screens.
- **Cleaner Calendar Buttons:** Centered the calendar icon and removed unnecessary label and arrow styling for a cleaner appearance.

---

