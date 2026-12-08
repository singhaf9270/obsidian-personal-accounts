## 3.0.4

- Add dashboard date filters for This Week, This Month, All Time, and Custom Range.
- Add start and end date pickers for custom reporting periods.
- Add transaction date filters for all transactions, this week, this month, and a custom range.
- Combine date filtering with transaction search, category, account, type, status, and sorting controls.
- Fix transaction-list rendering and complete the display logic for transaction records and controls.
- Validate custom date ranges and remove the unnecessary dropdown arrow from the custom date button.
- Improve compact date controls and narrow-screen layouts.
- Redesign the in-app What's New window to match Avak's release-history interface, including version tabs, release status labels, categorized change cards, refresh, and GitHub links.
- Load the English changelog from `CHANGELOG.md` and the Persian changelog from `CHANGELOG-fa.md` according to the selected interface language.

### فارسی

- افزودن فیلتر بازه زمانی به داشبورد: این هفته، این ماه، همه زمان‌ها و بازه دلخواه.
- افزودن انتخاب‌گر تاریخ شروع و پایان برای تعیین بازه دلخواه گزارش‌ها.
- افزودن فیلتر زمانی به بخش تراکنش‌ها و امکان ترکیب آن با جست‌وجو، دسته‌بندی، حساب، نوع، وضعیت و مرتب‌سازی.
- اصلاح نمایش فهرست تراکنش‌ها و تکمیل منطق نمایش ردیف‌ها و کنترل‌های مربوط به آن.
- اعتبارسنجی بازه دلخواه و حذف فلش اضافی از دکمه انتخاب تاریخ.
- بهبود چیدمان فشرده کنترل‌های تاریخ در صفحه‌های کوچک.
- بازطراحی پنجره تازه‌های نسخه مطابق رابط تاریخچه انتشار Avak، همراه با تب نسخه‌ها، نشانگر وضعیت، کارت‌های دسته‌بندی‌شده، تازه‌سازی و لینک‌های گیت‌هاب.
- دریافت فایل انگلیسی از `CHANGELOG.md` و فایل فارسی از `CHANGELOG-fa.md` متناسب با زبان رابط کاربری.

Validation: `node --check main.js` and the release version registry are checked by the repository workflow. Desktop and mobile in-app visual verification is still recommended.

No data migration is required.
